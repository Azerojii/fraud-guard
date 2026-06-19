"""Pydantic schemas for explanations."""
from __future__ import annotations

from pydantic import BaseModel


class ReasonFactor(BaseModel):
    label: str
    feature: str
    impact: float


class ExplanationResponse(BaseModel):
    transaction_id: int
    score: float
    reasons: list[ReasonFactor]
