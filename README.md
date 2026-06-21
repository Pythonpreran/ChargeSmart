# ChargeSmart ⚡

An EV charging and route-planning platform that helps drivers find stations,
book charging slots, and plan routes with optimized charging stops to avoid
range anxiety — backed by a real-data charging-demand model.

> **Recognition:** Developed for the **Infosys Global Hackathon** and advanced
> to the **national finals in Hyderabad** — selected among the **top 33 of
> ~1,900 teams**, and the only student team representing Mysuru.

---

## ✨ Features
- **Station discovery** — browse and search charging stations on an interactive map.
- **Slot booking** — reserve a charging slot at a chosen station.
- **Route planning** — generate routes with optimized charging stops so the
  battery never runs out en route.
- **Demand prediction** — forecast station occupancy so users can avoid busy
  stations and operators can assess utilization.
- **Admin dashboard & analytics** — utilization views and station insights.

## 🧠 Charging-demand model (real data)
The occupancy/demand predictions are grounded in a model trained and evaluated
on a **real-world dataset** — not synthetic data.

- **Dataset:** [ST-EVCDP](https://github.com/IntelligentSystemsLab/ST-EVCDP),
  247 real public charging stations in Shenzhen, 30 days at 5-minute resolution.
- **Model:** XGBoost regressor predicting next-hour station occupancy rate from
  lagged occupancy, time-of-day, and station attributes.
- **Measured results (held-out time split):** **MAE 0.023** (≈2.3 occupancy
  points), **20% lower error than a persistence baseline** and **64% lower than
  a daily-naive baseline**.

Full training, evaluation, and metrics live in [`ml/`](ml/README.md)
(`python ml/train_model.py`).

### How the real data reaches the web app
The React demo runs entirely in the browser (no server), so it does not call the
Python model live. Instead, the demo's occupancy patterns are **derived from the
real Shenzhen dataset offline**:

1. `ml/derive_profiles.py` computes the real average daily occupancy-rate curves
   from the 247 stations, clusters them into four demand archetypes, and maps
   each to a demo area type (tech / commercial / residential / entertainment).
2. It writes `src/utils/realOccupancyProfiles.ts`, which the client-side
   predictor (`hybridMLPredictor.ts`) uses to drive every station's behavior.

So while the Bangalore stations themselves are illustrative, their **occupancy
patterns are real** — taken from actual charging-station demand curves rather
than invented. Regenerate them with `python ml/derive_profiles.py`.

## 🛠️ Tech stack
**Frontend:** Vite · TypeScript · React · shadcn-ui · Tailwind CSS
**ML / data:** Python · pandas · scikit-learn · XGBoost

## ▶️ Run the web app
Requires Node.js & npm.
```sh
npm install
npm run dev      # http://localhost:5173
```

## ▶️ Run / reproduce the demand model
```sh
cd ml
pip install pandas numpy scikit-learn xgboost
python train_model.py   # prints metrics, writes metrics.json + ev_demand_model.json
```

## 📁 Structure
| Path | Purpose |
|---|---|
| `src/` | React app (components, pages, hooks, map, predictors) |
| `src/utils/` | Client-side prediction utilities used by the live demo |
| `ml/` | Real-data demand model: training, evaluation, metrics |
