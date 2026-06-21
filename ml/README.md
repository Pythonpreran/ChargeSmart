# ChargeSmart — Demand Model (real data)

This folder contains the **rigorous, real-data** EV charging demand model that
backs ChargeSmart's occupancy predictions. It is trained and evaluated offline
in Python; the React app ships a lightweight client-side approximation for live
demos, while the numbers below come from this model.

## Dataset (real, published)
**ST-EVCDP** — a real-world spatio-temporal EV charging demand dataset of
public charging stations in Shenzhen, China.
Source: [IntelligentSystemsLab/ST-EVCDP](https://github.com/IntelligentSystemsLab/ST-EVCDP).

- **247 stations**, 30 days, 5-minute resolution
- Station metadata: pile count, fast/slow split, location, CBD flag

## Task
Predict each station's **next-hour occupancy rate** (fraction of piles in use,
0–1) from recent history, time-of-day, and station attributes.

**Features:** lagged occupancy (t-1, t-2, t-3, t-24), 3h/6h rolling means,
cyclical hour encoding, day-of-week, station capacity, fast-charger ratio,
CBD flag.

**Model:** XGBoost regressor. Evaluated on a **time-based 80/20 split**
(train on earlier days, test on later days — no leakage).

## Results (measured on the held-out test set)
| Model | MAE | RMSE |
|---|---|---|
| **XGBoost (this model)** | **0.0233** (2.33 occupancy pts) | **0.0387** |
| Persistence baseline (t+1 = t) | 0.0292 | 0.0545 |
| Daily-naive baseline (same hour yesterday) | 0.0646 | 0.0977 |

- **20.4% lower MAE** than the persistence baseline
- **64.0% lower MAE** than the daily-naive baseline
- Trained on 137.6k station-hours, tested on 34.3k

Reproduce with `python train_model.py` (writes `metrics.json` and
`ev_demand_model.json`).

## Files
| File | Purpose |
|---|---|
| `train_model.py` | Feature engineering, training, time-based evaluation |
| `derive_profiles.py` | Derives real daily occupancy archetypes and writes `src/utils/realOccupancyProfiles.ts` so the web demo's patterns are grounded in real data |
| `data/` | Real ST-EVCDP occupancy / time / station files |
| `metrics.json` | Measured metrics |
| `real_occupancy_profiles.json` | Real archetype curves (also emitted as a TS module for the app) |
| `ev_demand_model.json` | Saved XGBoost model |

## Requirements
`pip install -r requirements.txt`
