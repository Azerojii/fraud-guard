# Fraud Guard — Codex Handoff

**Project:** Explainable AI for Banking Fraud Detection  
**Team:** Hassen Ben Amor · Dalil Adimi · Khalil Haouari  
**Course:** EFREI S8 Innovation Project  
**Stack:** Python 3.13 · FastAPI · SQLite · React 18 · Vite

---

## What this project does

Fraud Guard is an analyst-facing fraud review dashboard. A Random Forest model scores 685,767 transactions for fraud risk, SHAP factors explain each high-risk alert in plain English, and analysts can triage/escalate/review alerts through a React dashboard backed by a FastAPI REST API.

This is an **academic MVP** — synthetic dataset, no real bank integration, no production security.

---

## Hard constraints (never violate)

1. **No card number, CVV, or raw address as model features.** The dataset has them; the feature engineering intentionally excludes them.
2. **Never report accuracy as the headline metric.** The dataset is highly imbalanced (0.15% fraud rate). Primary metrics are PR-AUC, Recall, F1, ROC-AUC.
3. **No live retraining.** Predictions and explanations are cached at build time. The backend serves frozen artifacts.

---

## Repository layout

```
fraud-guard/
├── CODEX.md                    ← this file
├── README.md
├── scripts/
│   ├── run_backend.ps1
│   └── run_frontend.ps1
│
├── ml/
│   └── src/
│       ├── pipeline.py         ← one-shot runner: data → model → caches
│       ├── preprocessing.py    ← loads parquet, joins MCC codes
│       ├── features.py         ← feature engineering (leakage-safe)
│       ├── train_model.py      ← RandomForest training + serialisation
│       ├── evaluate_model.py   ← metrics report → reports/metrics.json
│       └── explain_model.py    ← SHAP / fallback explanations
│
├── backend/
│   ├── requirements.txt
│   └── app/
│       ├── main.py             ← FastAPI app + CORS + lifespan
│       ├── core/config.py      ← FRONTEND_ORIGIN, paths
│       ├── db/
│       │   ├── database.py     ← SQLAlchemy engine + init_db()
│       │   └── models.py       ← Review ORM model
│       ├── schemas/
│       │   ├── alert.py
│       │   ├── explanation.py
│       │   └── review.py
│       ├── services/
│       │   ├── data_service.py  ← loads predictions.parquet + explanations.json at startup
│       │   └── review_service.py← SQLite CRUD for analyst review status
│       └── api/
│           ├── routes_health.py
│           ├── routes_alerts.py
│           ├── routes_explanations.py
│           ├── routes_reviews.py
│           └── routes_analytics.py
│
└── frontend/
    └── src/
        ├── App.jsx             ← tab routing + dark/light theme toggle
        ├── main.jsx
        ├── api/client.js       ← axios, base URL http://localhost:8000
        ├── styles/
        │   └── theme.css       ← full CSS custom property design system
        ├── components/
        │   ├── NavBar.jsx      ← tabs, theme toggle (☀/🌙), keyboard shortcuts 1-5
        │   ├── AlertQueue.jsx  ← sortable/filterable alert list
        │   ├── DetailPanel.jsx ← transaction detail + score gauge
        │   ├── ExplanationPanel.jsx ← SHAP factor bars
        │   ├── ReviewControls.jsx   ← status buttons + comment textarea
        │   ├── charts/
        │   │   ├── RiskTimeline.jsx    ← dual Y-axis line chart (score% + txn volume)
        │   │   ├── VolumeChart.jsx     ← grouped bar (total vs flagged)
        │   │   └── TpFpChart.jsx       ← monthly TP/FP rate trend
        │   └── widgets/
        │       ├── AnalystStats.jsx    ← live clock + session stats
        │       ├── ThreatMatrix.jsx    ← heatmap grid (MCC × month)
        │       ├── AlertDistribution.jsx ← risk tier + asset type bars
        │       ├── ShapDonut.jsx       ← donut chart of SHAP factor breakdown
        │       └── AIAssistant.jsx     ← chat widget (POST /chat via backend)
        └── pages/
            ├── OverviewDashboard.jsx  ← main landing: KPI strip + charts + sidebar
            ├── AlertQueuePage.jsx     ← full-page alert queue + detail/explanation panes
            ├── ShapAnalyticsPage.jsx  ← factor-by-factor SHAP breakdown
            └── ModelHealthPage.jsx    ← metric cards + confusion matrix + score distribution
```

---

## ML pipeline

### Running

```powershell
# From fraud-guard/ root, with .venv activated
.\.venv\Scripts\python ml\src\pipeline.py
```

Takes ~2–5 minutes first run. Writes:
- `data/processed/predictions.parquet` — 685,767 rows with `transaction_id`, `score`, `priority`, display fields
- `data/processed/explanations.json` — `{transaction_id: [{label, feature, impact}]}` for top high-risk alerts
- `ml/models/model.joblib` + `feature_list.json`
- `ml/reports/metrics.json`

### Features (in `features.py`)

| Feature | Description |
|---------|-------------|
| `amount`, `amount_log` | Raw and log-scaled transaction amount |
| `amount_zscore` | Per-client z-score (fit on train only) |
| `hour`, `dayofweek`, `month`, `is_weekend` | Temporal features |
| `use_chip_online/swipe/chip` | One-hot of transaction mode |
| `is_online` | merchant_city == "ONLINE" |
| `state_missing`, `zip_missing` | Missing merchant location flags |
| `has_error`, `errors_*` | Error type binary indicators |
| `mcc_risk` | Merchant category target-encoded fraud rate (train only) |
| `credit_limit`, `income_ratio` | Customer context (no PII) |

**Excluded:** card number, CVV, raw address, expiry, PIN.

### Model

```python
RandomForestClassifier(
    n_estimators=300,
    class_weight="balanced",
    n_jobs=-1,
    random_state=42
)
```

Stratified 80/20 split. Threshold: 0.40 for `high` priority.

### Known metrics (from ml/reports/metrics.json)

| Metric | Value |
|--------|-------|
| ROC-AUC | 0.9764 |
| PR-AUC | 0.2739 |
| Recall | 69.76% |
| Precision | 15.01% |
| F1 | 0.2470 |
| Fraud rate | 0.15% |

### SHAP status

SHAP TreeExplainer is unavailable on Python 3.13. `explain_model.py` falls back to feature-importance-weighted contributions. The API shape is identical — frontend is unaffected.

---

## API contract

Base URL: `http://localhost:8000`

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | `{status, dataset_loaded, model_loaded, ...}` |
| GET | `/alerts?limit&min_score&status&priority` | Ranked alert list |
| GET | `/alerts/{id}` | Single transaction detail |
| GET | `/explanations/{id}` | SHAP factors for alert |
| PATCH | `/reviews/{id}` | `{status, comment}` → upsert SQLite |
| GET | `/analytics/summary` | Aggregate metrics for dashboard KPIs |
| GET | `/analytics/shap-summary` | Top SHAP factors + pct weights |
| GET | `/analytics/score-distribution` | Score histogram buckets |
| GET | `/analytics/risk-timeline` | Time-series risk score data |

Interactive docs: `http://localhost:8000/docs`

---

## Frontend theming

The entire UI uses **CSS custom properties** for theming. A `data-theme="dark"/"light"` attribute on the root `<div>` in `App.jsx` switches the palette. The toggle button (☀/🌙) is in `NavBar.jsx`, state is in `App.jsx`, persisted to `localStorage` as `fg-theme`.

**CSS variables (defined in `styles/theme.css`):**

| Variable | Dark | Light |
|----------|------|-------|
| `--bg` | `#0C0F13` | `#F2F4F7` |
| `--surface` | `#14171A` | `#FFFFFF` |
| `--surface-2` | `#1A1E24` | `#F7F9FC` |
| `--surface-3` | `#1E2530` | `#EDF1F7` |
| `--border` | `#1E2530` | `#D4DCE9` |
| `--text` | `#E8EDF5` | `#0D1117` |
| `--text-muted` | `#8892A0` | `#6B7280` |
| `--text-dim` | `#4A5568` | `#9CA3AF` |
| `--mono` | JetBrains Mono | same |

**Rule:** All background/border/text colors in React inline styles use `"var(--name)"` strings. Semantic accent colors (`#E74C3C` red, `#2ECC71` green, `#F39C12` amber, `#3498DB` blue) are hardcoded — they're intentional and look correct in both themes. Buttons with colored backgrounds keep `color: "#FFF"` for readability.

---

## Keyboard shortcuts (NavBar)

Keys `1`–`5` switch tabs: Overview / Alert Queue / SHAP Analytics / Model Health / System Logs.  
Only active when no text input is focused.

---

## Running the full stack

```powershell
# Terminal 1 — backend
cd fraud-guard/backend
..\.venv\Scripts\uvicorn app.main:app --reload

# Terminal 2 — frontend
cd fraud-guard/frontend
npm run dev
```

Or use the helper scripts in `fraud-guard/scripts/`.

---

## Known issues / future work

- SHAP TreeExplainer not available on Python 3.13 — upgrade to 3.12 or wait for SHAP compatibility
- `Dashboard.jsx` and `MetricsHeader.jsx` in `src/pages/` and `src/components/` are legacy files not imported by `App.jsx` — safe to delete
- `AIAssistant.jsx` chat widget uses a `/chat` endpoint not yet implemented in the backend (returns placeholder responses)
- No auth, no rate limiting — this is a demo tool, not a production API
- Test coverage: zero. Priority for next iteration would be pytest for `data_service.py` and `review_service.py`
