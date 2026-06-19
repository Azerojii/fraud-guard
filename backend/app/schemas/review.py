"""Pydantic schemas for analyst review actions."""
from __future__ import annotations

from typing import Literal, Optional
from pydantic import BaseModel

ReviewStatus = Literal["new", "reviewed", "normal", "escalated"]


class ReviewRequest(BaseModel):
    status: ReviewStatus
    comment: Optional[str] = None


class ReviewResponse(BaseModel):
    transaction_id: int
    status: str
    saved: bool
