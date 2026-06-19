"""PATCH /reviews/{transaction_id} endpoint."""
from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.schemas.review import ReviewRequest, ReviewResponse
from app.services.data_service import DataService, get_data_service
from app.services.review_service import upsert_review

router = APIRouter(prefix="/reviews", tags=["reviews"])


@router.patch("/{transaction_id}", response_model=ReviewResponse)
def update_review(
    transaction_id: int,
    body: ReviewRequest,
    db: Session = Depends(get_db),
    svc: DataService = Depends(get_data_service),
):
    # Validate transaction exists
    if svc.get_transaction(transaction_id) is None:
        raise HTTPException(status_code=404, detail="Transaction not found")

    record = upsert_review(db, transaction_id, body.status, body.comment)
    return ReviewResponse(
        transaction_id=transaction_id,
        status=record.status,
        saved=True,
    )
