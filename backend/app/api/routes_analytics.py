"""GET /analytics/* — aggregate stats for the dashboard."""
from __future__ import annotations

import json
from collections import defaultdict

from fastapi import APIRouter, Depends

from app.core.config import PIPELINE_SUMMARY_JSON
from app.services.data_service import DataService, get_data_service

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("/summary")
def get_summary(svc: DataService = Depends(get_data_service)):
    summary = svc.summary or {}
    return {
        "total_transactions": summary.get("total_transactions", 0),
        "high_risk_count": summary.get("high_risk_count", 0),
        "medium_risk_count": summary.get("medium_risk_count", 0),
        "fraud_rate_pct": summary.get("fraud_rate_pct", 0),
        "model_roc_auc": summary.get("model_roc_auc", 0),
        "model_pr_auc": summary.get("model_pr_auc", 0),
        "model_recall": summary.get("model_recall", 0),
        "model_precision": summary.get("model_precision", 0),
        "model_f1": summary.get("model_f1", 0),
        "explained_count": summary.get("explained_count", 0),
    }


@router.get("/shap-summary")
def get_shap_summary(svc: DataService = Depends(get_data_service)):
    """Aggregate SHAP-like feature impacts across all cached explanations."""
    if not svc.explanations:
        return {"factors": []}

    totals: dict[str, float] = defaultdict(float)
    counts: dict[str, int] = defaultdict(int)

    for reasons in svc.explanations.values():
        for r in reasons:
            lbl = r.get("label", r.get("feature", "unknown"))
            totals[lbl] += abs(r.get("impact", 0))
            counts[lbl] += 1

    grand = sum(totals.values()) or 1.0
    factors = sorted(
        [{"label": k, "pct": round(v / grand * 100, 2)} for k, v in totals.items()],
        key=lambda x: x["pct"],
        reverse=True,
    )[:6]
    return {"factors": factors}


@router.get("/score-distribution")
def get_score_distribution(svc: DataService = Depends(get_data_service)):
    """Histogram of fraud scores in 10 buckets for bar/area charts."""
    if svc.predictions.empty:
        return {"buckets": []}
    df = svc.predictions
    bins = [i / 10 for i in range(11)]
    labels = [f"{int(b*100)}-{int(bins[i+1]*100)}%" for i, b in enumerate(bins[:-1])]
    counts = []
    for i in range(10):
        lo, hi = bins[i], bins[i + 1]
        mask = (df["score"] >= lo) & (df["score"] < hi if hi < 1 else df["score"] <= hi)
        counts.append({"range": labels[i], "count": int(mask.sum())})
    return {"buckets": counts}
