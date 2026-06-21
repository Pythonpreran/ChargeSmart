"""
Derive real occupancy-pattern archetypes from the ST-EVCDP (Shenzhen) dataset
and map them to the demo's area types, so the ChargeSmart frontend's occupancy
patterns are GROUNDED IN REAL DATA rather than hand-invented.

Method:
1. Compute occupancy rate (occupied/capacity) per real station per 5-min step.
2. Aggregate to an average weekday and weekend 24-hour profile per station.
3. Cluster the 247 stations by daily-occupancy SHAPE into 4 archetypes (KMeans).
4. Map each archetype to one of the demo's area types
   (tech / commercial / residential / entertainment) via an interpretable
   affinity score + optimal 1-to-1 assignment.
5. Emit real_occupancy_profiles.json + a TypeScript module the app imports.

Output curves are normalized to [0,1] (peak = 1.0), matching the frontend's
hourlyPattern convention.
"""

import json
import numpy as np
import pandas as pd
from sklearn.cluster import KMeans
from scipy.optimize import linear_sum_assignment

DATA = "data/"
AREA_TYPES = ["tech", "commercial", "residential", "entertainment"]


def hourly_profiles():
    occ = pd.read_csv(DATA + "occupancy.csv")
    tim = pd.read_csv(DATA + "time.csv")
    info = pd.read_csv(DATA + "information.csv")

    station_cols = [c for c in occ.columns if c != "timestamp"]
    info_idx = info.set_index(info["grid"].astype(str))
    capacity = info_idx["count"].reindex(station_cols).astype(float)
    capacity[capacity <= 0] = np.nan

    rate = occ[station_cols].div(capacity.values, axis=1).clip(0, 1)
    dt = pd.to_datetime(tim[["year", "month", "day", "hour", "minute", "second"]])
    hours = dt.dt.hour.values
    is_weekend = dt.dt.dayofweek.isin([5, 6]).values

    weekday, weekend = {}, {}
    for sid in station_cols:
        col = rate[sid].values
        if np.isnan(col).all():
            continue
        wd = np.array([np.nanmean(col[(hours == h) & (~is_weekend)]) for h in range(24)])
        we = np.array([np.nanmean(col[(hours == h) & (is_weekend)]) for h in range(24)])
        if np.isnan(wd).any() or np.isnan(we).any():
            continue
        weekday[sid] = wd
        weekend[sid] = we
    return weekday, weekend


def affinity(curve_norm, weekend_mult):
    """Interpretable affinity of a real archetype curve to each demo area type."""
    w = curve_norm
    commute = (w[8] + w[9] + w[18] + w[19]) / 4.0       # double rush peak
    midday = w[11:17].mean()                             # daytime plateau
    evening = w[18:23].mean()                            # evening peak
    late = np.concatenate([w[20:24], w[0:2]]).mean()     # late-night activity
    morning = w[7:10].mean()
    wknd = min(weekend_mult, 1.5)
    return {
        # offices: strong commute peaks, quieter on weekends
        "tech": commute * (1.6 - wknd) + (morning - 0.0),
        # shops: busy midday, busier on weekends
        "commercial": midday * (0.6 + 0.6 * wknd),
        # homes: single evening peak, low mornings
        "residential": evening * (0.7 + 0.4 * wknd) - 0.4 * morning,
        # nightlife: late-night activity dominates
        "entertainment": late * 1.5,
    }


def main():
    weekday, weekend = hourly_profiles()
    sids = list(weekday.keys())
    wd_mat = np.array([weekday[s] for s in sids])
    we_mat = np.array([weekend[s] for s in sids])

    # cluster on SHAPE (normalize each station's weekday curve to its max)
    shape = wd_mat / (wd_mat.max(axis=1, keepdims=True) + 1e-9)
    km = KMeans(n_clusters=4, random_state=42, n_init=10)
    labels = km.fit_predict(shape)

    # per-cluster real curves
    clusters = []
    for c in range(4):
        idx = labels == c
        wd_curve = wd_mat[idx].mean(axis=0)
        we_curve = we_mat[idx].mean(axis=0)
        base = float(wd_curve.mean())
        wknd_mult = float(we_curve.mean() / (wd_curve.mean() + 1e-9))
        norm = wd_curve / (wd_curve.max() + 1e-9)
        clusters.append({
            "n_stations": int(idx.sum()),
            "curve_raw": wd_curve,
            "curve_norm": norm,
            "base_occupancy": base,
            "weekend_multiplier": round(wknd_mult, 3),
        })

    # optimal 1-to-1 assignment cluster -> area type (maximize affinity)
    score = np.zeros((4, 4))
    for ci, cl in enumerate(clusters):
        aff = affinity(cl["curve_norm"], cl["weekend_multiplier"])
        for ti, t in enumerate(AREA_TYPES):
            score[ci, ti] = aff[t]
    row, col = linear_sum_assignment(-score)  # maximize

    profiles = {}
    for ci, ti in zip(row, col):
        t = AREA_TYPES[ti]
        cl = clusters[ci]
        profiles[t] = {
            "hourlyPattern": [round(float(x), 4) for x in cl["curve_norm"]],
            "weekendMultiplier": cl["weekend_multiplier"],
            "baseOccupancy": round(cl["base_occupancy"], 4),
            "derived_from_real_stations": cl["n_stations"],
        }

    meta = {
        "source": "ST-EVCDP (Shenzhen) — 247 real public charging stations, 30 days @ 5-min",
        "method": "occupancy-rate daily profiles, KMeans(4) on shape, mapped to area types by affinity",
        "profiles": profiles,
    }
    with open("real_occupancy_profiles.json", "w") as f:
        json.dump(meta, f, indent=2)

    # emit a TypeScript module for the frontend
    ts = [
        "// AUTO-GENERATED by ml/derive_profiles.py - DO NOT EDIT BY HAND.",
        "// Real occupancy-pattern archetypes derived from the ST-EVCDP (Shenzhen)",
        "// real-world EV charging dataset (247 stations, 30 days). Each Bangalore",
        "// demo station uses the archetype matching its area type, so the demo's",
        "// occupancy behavior is grounded in real data instead of invented numbers.",
        "",
        "export interface AreaProfile {",
        "  hourlyPattern: number[];   // 24 values, normalized to peak = 1.0",
        "  weekendMultiplier: number;",
        "  baseOccupancy: number;",
        "}",
        "",
        "export const REAL_AREA_PROFILES: Record<string, AreaProfile> = {",
    ]
    for t in AREA_TYPES:
        p = profiles[t]
        ts.append(f"  {t}: {{")
        ts.append(f"    hourlyPattern: {p['hourlyPattern']},")
        ts.append(f"    weekendMultiplier: {p['weekendMultiplier']},")
        ts.append(f"    baseOccupancy: {p['baseOccupancy']},")
        ts.append("  },")
    ts.append("};")
    ts.append("")
    with open("../src/utils/realOccupancyProfiles.ts", "w") as f:
        f.write("\n".join(ts))

    print("Area-type -> real archetype mapping:")
    for t in AREA_TYPES:
        p = profiles[t]
        peak = int(np.argmax(p["hourlyPattern"]))
        print(f"  {t:13s}: peak hour {peak:2d}, weekend x{p['weekendMultiplier']}, "
              f"from {p['derived_from_real_stations']} real stations")
    print("Wrote real_occupancy_profiles.json and src/utils/realOccupancyProfiles.ts")


if __name__ == "__main__":
    main()
