"""Pydantic schemas for alerts."""
from __future__ import annotations

from typing import Optional
from pydantic import BaseModel


class AlertItem(BaseModel):
    transaction_id: int
    score: float
    priority: str
    amount: float
    date: str
    merchant_city: str
    mcc: int
    mcc_label: str
    use_chip: str
    status: str  # from review record, default "new"


class AlertListResponse(BaseModel):
    items: list[AlertItem]
    total: int


class AlertDetail(AlertItem):
    client_id: int
    card_id: int
    merchant_id: int
    merchant_state: Optional[str]
    errors: Optional[str]
    is_fraud: int  # ground truth — shown in academic demo only
