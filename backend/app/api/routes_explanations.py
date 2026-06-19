"""GET /explanations/{transaction_id} endpoint."""
from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException

from app.schemas.explanation import ExplanationResponse, ReasonFactor
from app.services.data_service import DataService, get_data_service

router = APIRouter(prefix="/explanations", tags=["explanations"])


@router.get("/{transaction_id}", response_model=ExplanationResponse)
def get_explanation(
    transaction_id: int,
    svc: DataService = Depends(get_data_service),
):
    reasons_raw = svc.get_explanation(transaction_id)
    tx = svc.get_transaction(transaction_id)

    if tx is None:
        raise HTTPException(status_code=404, detail="Transaction not found")

    if reasons_raw is None:
        raise HTTPException(
            status_code=404,
            detail=(
                "No explanation cached for this transaction. "
                "Only high-risk alerts have pre-computed explanations."
            ),
        )

    reasons = [ReasonFactor(**r) for r in reasons_raw]
    return ExplanationResponse(
        transaction_id=transaction_id,
        score=float(tx["score"]),
        reasons=reasons,
    )
