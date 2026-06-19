"""GET /health endpoint."""
from __future__ import annotations

from fastapi import APIRouter

from app.services.data_service import get_data_service

router = APIRouter()


@router.get("/health")
def health() -> dict:
    svc = get_data_service()
    return {
        "status": "ok",
        "dataset_loaded": svc.loaded and not svc.predictions.empty,
        "explanations_loaded": bool(svc.explanations),
        "total_transactions": int(len(svc.predictions)) if svc.loaded else 0,
        "high_risk_count": int(
            (svc.predictions["priority"] == "high").sum()
        ) if svc.loaded and not svc.predictions.empty else 0,
    }
