"""
ChargeSmart — EV charging demand model (real data).

Trains and evaluates a short-term station-occupancy forecaster on the
real-world ST-EVCDP dataset (247 public charging stations in Shenzhen,
30 days at 5-minute resolution).

Source: IntelligentSystemsLab/ST-EVCDP (GitHub), a published real-world
spatio-temporal EV charging demand dataset.

Task
----
Predict each station's next-hour occupancy rate (fraction of piles in use)
from recent history + temporal + station features. Benchmarked against two
honest baselines:
  - persistence  : next hour == current hour
  - daily-naive  : next hour == same hour yesterday

Every metric is measured on a held-out time split and written to metrics.json.
"""

import json
import numpy as np
import pandas as pd
from sklearn.metrics import mean_absolute_error, mean_squared_error
from xgboost import XGBRegressor

DATA = "data/"


def load_hourly():
    occ = pd.read_csv(DATA + "occupancy.csv")
    tim = pd.read_csv(DATA + "time.csv")
    info = pd.read_csv(DATA + "information.csv")

    station_cols = [c for c in occ.columns if c != "timestamp"]
    # total piles per station (grid id == column name)
    info = info.set_index(info["grid"].astype(str))
    capacity = info["count"].reindex(station_cols).astype(float)
    capacity[capacity <= 0] = np.nan

    # occupancy rate = occupied piles / capacity, clipped to [0, 1]
    rate = occ[station_cols].div(capacity.values, axis=1).clip(0, 1)

    # build a proper datetime index, resample to hourly mean
    dt = pd.to_datetime(tim[["year", "month", "day", "hour", "minute", "second"]])
    rate.index = dt
    hourly = rate.resample("1h").mean()

    return hourly, station_cols, info


def build_features(hourly, station_cols, info):
    rows = []
    info_idx = info  # indexed by grid id (str)
    for sid in station_cols:
        s = hourly[sid].dropna()
        if len(s) < 60:
            continue
        df = pd.DataFrame({"y": s})
        df["lag1"] = s.shift(1)
        df["lag2"] = s.shift(2)
        df["lag3"] = s.shift(3)
        df["lag24"] = s.shift(24)          # same hour, previous day
        df["roll3"] = s.shift(1).rolling(3).mean()
        df["roll6"] = s.shift(1).rolling(6).mean()
        df["hour"] = df.index.hour
        df["dow"] = df.index.dayofweek
        df["hour_sin"] = np.sin(2 * np.pi * df["hour"] / 24)
        df["hour_cos"] = np.cos(2 * np.pi * df["hour"] / 24)
        # station attributes
        df["capacity"] = float(info_idx.loc[sid, "count"]) if sid in info_idx.index else np.nan
        fast = float(info_idx.loc[sid, "fast_count"]) if sid in info_idx.index else 0.0
        cap = float(info_idx.loc[sid, "count"]) if sid in info_idx.index else 1.0
        df["fast_ratio"] = fast / cap if cap > 0 else 0.0
        df["cbd"] = float(info_idx.loc[sid, "CBD"]) if sid in info_idx.index else 0.0
        df["station"] = sid
        rows.append(df)
    full = pd.concat(rows).dropna()
    return full


def evaluate():
    hourly, station_cols, info = load_hourly()
    data = build_features(hourly, station_cols, info)

    feature_cols = ["lag1", "lag2", "lag3", "lag24", "roll3", "roll6",
                    "hour_sin", "hour_cos", "dow", "capacity", "fast_ratio", "cbd"]

    # time-based split: last 20% of the timeline is the test set
    tmin, tmax = data.index.min(), data.index.max()
    cutoff = tmin + (tmax - tmin) * 0.8
    train = data[data.index <= cutoff]
    test = data[data.index > cutoff]

    X_train, y_train = train[feature_cols], train["y"]
    X_test, y_test = test[feature_cols], test["y"]

    model = XGBRegressor(n_estimators=400, learning_rate=0.05, max_depth=6,
                         subsample=0.9, colsample_bytree=0.9, random_state=42,
                         n_jobs=4)
    model.fit(X_train, y_train)
    pred = model.predict(X_test)

    # baselines
    persistence = test["lag1"].values
    daily_naive = test["lag24"].values

    def m(actual, p):
        return {
            "mae": float(mean_absolute_error(actual, p)),
            "rmse": float(np.sqrt(mean_squared_error(actual, p))),
        }

    model_m = m(y_test, pred)
    pers_m = m(y_test, persistence)
    daily_m = m(y_test, daily_naive)

    # occupancy is a rate in [0,1]; report MAE in percentage points too
    impr_vs_pers = (pers_m["mae"] - model_m["mae"]) / pers_m["mae"] * 100
    impr_vs_daily = (daily_m["mae"] - model_m["mae"]) / daily_m["mae"] * 100

    # "busy" classification view (>=80% occupied) for an intuitive accuracy number
    busy_actual = (y_test.values >= 0.8).astype(int)
    busy_pred = (pred >= 0.8).astype(int)
    busy_acc = float((busy_actual == busy_pred).mean())

    summary = {
        "dataset": "ST-EVCDP (Shenzhen) — 247 real public charging stations, 30 days @ 5-min",
        "n_stations": int(data["station"].nunique()),
        "train_rows": int(len(train)),
        "test_rows": int(len(test)),
        "target": "next-hour station occupancy rate (0-1)",
        "model": {"type": "XGBoost regressor", **model_m,
                  "mae_pct_points": round(model_m["mae"] * 100, 2)},
        "baseline_persistence": pers_m,
        "baseline_daily_naive": daily_m,
        "improvement_over_persistence_pct": round(impr_vs_pers, 1),
        "improvement_over_daily_naive_pct": round(impr_vs_daily, 1),
        "busy_state_accuracy": round(busy_acc * 100, 1),
    }

    with open("metrics.json", "w") as f:
        json.dump(summary, f, indent=2)

    model.save_model("ev_demand_model.json")

    print("===== ChargeSmart demand model (real data) =====")
    print(f"Stations            : {summary['n_stations']}")
    print(f"Train / test rows   : {summary['train_rows']} / {summary['test_rows']}")
    print(f"Model MAE           : {model_m['mae']:.4f}  ({summary['model']['mae_pct_points']} pts)")
    print(f"Model RMSE          : {model_m['rmse']:.4f}")
    print(f"Persistence MAE     : {pers_m['mae']:.4f}")
    print(f"Daily-naive MAE     : {daily_m['mae']:.4f}")
    print(f"Improvement vs pers : {summary['improvement_over_persistence_pct']}%")
    print(f"Improvement vs daily: {summary['improvement_over_daily_naive_pct']}%")
    print(f"Busy-state accuracy : {summary['busy_state_accuracy']}%")
    print("Wrote metrics.json and ev_demand_model.json")


if __name__ == "__main__":
    evaluate()
