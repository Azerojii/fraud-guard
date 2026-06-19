# Fraud Guard

**Explainable AI for Banking Fraud Detection** — EFREI Innovation Project, S8  
Team: Hassen Ben Amor · Dalil Adimi · Khalil Haouari

---

## Project overview

Fraud Guard adds readable explanation factors to the fraud alert review workflow. Rather than showing a score alone, analysts see *why* a transaction was flagged — top SHAP factors mapped to plain language — and can triage, review, or escalate alerts from a single dashboard.

## Features

- Stratified prototype dataset (685 k transactions, ~0.15 % fraud rate)
- Random Forest baseline with `class_weight="balanced"`
- SHAP TreeExplainer — top-5 reasons per high-risk alert, mapped to readable labels
- FastAPI backend — `/health`, `/alerts`, `/alerts/{id}`, `/explanations/{id}`, `PATCH /reviews/{id}`
- SQLite persistence for analyst review status (new / reviewed / normal / escalated)
- React analyst dashboard — alert queue, detail panel, explanation bar chart, review controls

## Architecture

```
Parquet data → preprocessing → feature engineering → Random Forest
    → SHAP explanations → cached predictions.parquet + explanations.json
    → FastAPI backend → React analyst dashboard
```

## Tech stack

| Layer | Technology |
|-------|-----------|
| ML | Python 3.13, pandas, scikit-learn, SHAP, joblib |
| Backend | FastAPI, SQLAlchemy, SQLite, Pydantic |
| Frontend | Vite, React 18, axios |

## Dataset

Stratified 1/13 subset of the CaixaBank Tech hackathon archive (seed 42).  
**⚠ Do not use card number, CVV, or raw address as model features.**  
**⚠ Accuracy is not a meaningful metric — use PR-AUC, recall, F1.**

## Setup

```powershell
# 1. Create venv and install dependencies (already done if built from package)
python -m venv .venv
.\.venv\Scripts\pip install -r backend\requirements.txt

# 2. Run the ML pipeline (train model + cache predictions + explanations)
#    From fraud-guard/ root:
.\.venv\Scripts\python ml\src\pipeline.py
```

## Running the backend

```powershell
# From fraud-guard/backend/
.\.venv\Scripts\uvicorn app.main:app --reload
# or use the helper script:
.\scripts\run_backend.ps1
```

API docs at: http://localhost:8000/docs

## Running the frontend

```powershell
cd frontend
npm install
npm run dev
# or:
.\scripts\run_frontend.ps1
```

Dashboard at: http://localhost:5173

## Demo workflow

1. `python ml/src/pipeline.py` — train and cache (takes ~2–5 min first time)
2. Start backend (`uvicorn`) and verify `/health` returns `dataset_loaded: true`
3. Start frontend (`npm run dev`) and open `http://localhost:5173`
4. Filter to **High** priority alerts; select one
5. View score + transaction details + SHAP explanation factors
6. Set status to **Escalated** with a comment → persists across refresh

## Limitations

- Academic synthetic dataset — not validated on real bank data
- No real-time payment blocking or bank integration
- No production security certification
- SHAP explanations reflect the Random Forest model, not ground truth causation
