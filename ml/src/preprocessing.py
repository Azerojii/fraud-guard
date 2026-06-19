"""Load and join the Fraud Guard prototype parquet dataset."""
from __future__ import annotations

import json
from pathlib import Path

import pandas as pd


DATA_DIR = Path(__file__).resolve().parents[2] / "data" / "interim" / "archive_prototype_parquet"
MCC_JSON = DATA_DIR / "mcc_codes.json"

# Columns from cards/users that are safe to join (no raw card number / CVV / address)
SAFE_CARD_COLS = ["id", "credit_limit"]
SAFE_USER_COLS = ["id", "per_capita_income", "yearly_income", "total_debt"]


def load_mcc_labels() -> dict[int, str]:
    """Return {mcc_code: description} from the JSON file."""
    raw = json.loads(MCC_JSON.read_text(encoding="utf-8"))
    # Keys are strings in JSON
    return {int(k): v for k, v in raw.items()}


def load_data() -> pd.DataFrame:
    """
    Load transactions, join MCC labels and safe card/user numeric fields.
    Returns a DataFrame ready for feature engineering.
    """
    tx = pd.read_parquet(DATA_DIR / "transactions_data_prototype.parquet")
    cards = pd.read_parquet(DATA_DIR / "cards_data_prototype.parquet")[SAFE_CARD_COLS].rename(
        columns={"id": "card_id"}
    )
    users = pd.read_parquet(DATA_DIR / "users_data_prototype.parquet")[SAFE_USER_COLS].rename(
        columns={"id": "client_id"}
    )
    mcc_labels = load_mcc_labels()

    # Join safe card and user context
    tx = tx.merge(cards, on="card_id", how="left")
    tx = tx.merge(users, on="client_id", how="left")

    # Attach human-readable MCC label
    tx["mcc_label"] = tx["mcc"].map(mcc_labels).fillna("Unknown")

    # Ensure is_fraud is integer (0/1)
    tx["is_fraud"] = tx["is_fraud"].astype(int)

    return tx


if __name__ == "__main__":
    df = load_data()
    print(f"Rows: {len(df):,}  |  Fraud: {df['is_fraud'].sum():,}  |  Columns: {list(df.columns)}")
