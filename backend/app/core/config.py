"""Application configuration."""
from __future__ import annotations

from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]  # fraud-guard/

PROCESSED_DIR = ROOT / "data" / "processed"
PREDICTIONS_PARQUET = PROCESSED_DIR / "predictions.parquet"
EXPLANATIONS_JSON = PROCESSED_DIR / "explanations.json"
PIPELINE_SUMMARY_JSON = PROCESSED_DIR / "pipeline_summary.json"

DATABASE_URL = f"sqlite:///{PROCESSED_DIR / 'reviews.db'}"

# CORS origin for Vite dev server
FRONTEND_ORIGIN = "http://localhost:5173"
