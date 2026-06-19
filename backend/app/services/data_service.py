"""
Loads predictions.parquet and explanations.json once at startup.
All API endpoints query these in-memory structures — no live retraining.
"""
from __future__ import annotations

import json
from pathlib import Path

import pandas as pd

from app.core.config import EXPLANATIONS_JSON, PIPELINE_SUMMARY_JSON, PREDICTIONS_PARQUET


class DataService:
    def __init__(self) -> None:
        self.predictions: pd.DataFrame = pd.DataFrame()
        self.explanations: dict[str, list[dict]] = {}
        self.summary: dict = {}
        self.loaded = False

    def load(self) -> None:
        if not PREDICTIONS_PARQUET.exists():
            raise FileNotFoundError(
                f"predictions.parquet not found at {PREDICTIONS_PARQUET}. "
                "Run: python ml/src/pipeline.py"
            )
        self.predictions = pd.read_parquet(PREDICTIONS_PARQUET)
        # Ensure consistent string status column (will be merged with SQLite reviews)
        if "status" not in self.predictions.columns:
            self.predictions["status"] = "new"

        if EXPLANATIONS_JSON.exists():
            self.explanations = json.loads(EXPLANATIONS_JSON.read_text(encoding="utf-8"))

        if PIPELINE_SUMMARY_JSON.exists():
            self.summary = json.loads(PIPELINE_SUMMARY_JSON.read_text(encoding="utf-8"))

        self.loaded = True

    def get_transaction(self, transaction_id: int) -> dict | None:
        row = self.predictions[self.predictions["id"] == transaction_id]
        if row.empty:
            return None
        return row.iloc[0].to_dict()

    def get_explanation(self, transaction_id: int) -> list[dict] | None:
        return self.explanations.get(str(transaction_id))


# Singleton — loaded once at app startup
_service = DataService()


def get_data_service() -> DataService:
    return _service
