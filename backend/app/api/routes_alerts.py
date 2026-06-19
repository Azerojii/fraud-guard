"""GET /alerts and GET /alerts/{id} endpoints."""
from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.schemas.alert import AlertDetail, AlertItem, AlertListResponse
from app.services.data_service import DataService, get_data_service
from app.services.review_service import get_all_reviews

router = APIRouter(prefix="/alerts", tags=["alerts"])


def _row_to_alert_item(row: dict, status: str) -> AlertItem:
    return AlertItem(
        transaction_id=int(row["id"]),
        score=float(row["score"]),
        priority=str(row["priority"]),
        amount=float(row["amount"]),
        date=str(row["date"]),
        merchant_city=str(row.get("merchant_city", "")),
        mcc=int(row["mcc"]),
        mcc_label=str(row.get("mcc_label", "Unknown")),
        use_chip=str(row.get("use_chip", "")),
        status=status,
    )


@router.get("", response_model=AlertListResponse)
def list_alerts(
    limit: int = Query(50, ge=1, le=1000),
    min_score: Optional[float] = Query(None, ge=0.0, le=1.0),
    status: Optional[str] = Query(None),
    priority: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    svc: DataService = Depends(get_data_service),
):
    df = svc.predictions.copy()

    # Merge review status from SQLite
    reviews = get_all_reviews(db)  # {transaction_id: status}
    df["review_status"] = df["id"].map(lambda tid: reviews.get(int(tid), "new"))

    # Filters
    if min_score is not None:
        df = df[df["score"] >= min_score]
    if priority:
        df = df[df["priority"] == priority]
    if status:
        df = df[df["review_status"] == status]

    # Sort by score descending
    df = df.sort_values("score", ascending=False).head(limit)

    items = [
        _row_to_alert_item(row.to_dict(), row["review_status"])
        for _, row in df.iterrows()
    ]
    return AlertListResponse(items=items, total=len(items))


@router.get("/{transaction_id}", response_model=AlertDetail)
def get_alert(
    transaction_id: int,
    db: Session = Depends(get_db),
    svc: DataService = Depends(get_data_service),
):
    row = svc.get_transaction(transaction_id)
    if row is None:
        raise HTTPException(status_code=404, detail="Transaction not found")

    reviews = get_all_reviews(db)
    status = reviews.get(transaction_id, "new")

    return AlertDetail(
        transaction_id=int(row["id"]),
        score=float(row["score"]),
        priority=str(row["priority"]),
        amount=float(row["amount"]),
        date=str(row["date"]),
        merchant_city=str(row.get("merchant_city", "")),
        mcc=int(row["mcc"]),
        mcc_label=str(row.get("mcc_label", "Unknown")),
        use_chip=str(row.get("use_chip", "")),
        status=status,
        client_id=int(row["client_id"]),
        card_id=int(row["card_id"]),
        merchant_id=int(row["merchant_id"]),
        merchant_state=str(row["merchant_state"]) if row.get("merchant_state") else None,
        errors=str(row["errors"]) if row.get("errors") else None,
        is_fraud=int(row["is_fraud"]),
    )
