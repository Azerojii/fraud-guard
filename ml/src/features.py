"""
Feature engineering for Fraud Guard.
All leakage-safe: target-encoding and z-score stats are fit on train only.
"""
from __future__ import annotations

import numpy as np
import pandas as pd


# Map technical feature names -> readable analyst labels
FEATURE_LABEL_MAP: dict[str, str] = {
    "amount": "Transaction amount",
    "amount_log": "Transaction amount (log)",
    "amount_zscore": "Unusual amount for this customer",
    "hour": "Unusual transaction hour",
    "dayofweek": "Day of week",
    "month": "Month",
    "is_weekend": "Weekend transaction",
    "use_chip_online": "Online transaction",
    "use_chip_swipe": "Swipe transaction",
    "use_chip_chip": "Chip transaction",
    "is_online": "Merchant is online",
    "state_missing": "No merchant state",
    "zip_missing": "No merchant ZIP",
    "has_error": "Transaction error present",
    "errors_bad_cvv": "Card verification error",
    "errors_insufficient_balance": "Insufficient balance error",
    "errors_bad_pin": "Bad PIN error",
    "errors_bad_expiration": "Bad expiration error",
    "errors_bad_zipcode": "Bad ZIP code error",
    "errors_technical_glitch": "Technical glitch",
    "mcc_risk": "Merchant category fraud rate",
    "credit_limit": "Card credit limit",
    "income_ratio": "Amount vs. annual income",
}


def _parse_errors(errors_series: pd.Series) -> pd.DataFrame:
    """
    Expand the comma-separated `errors` field into binary indicator columns.
    """
    known_errors = {
        "Bad CVV": "errors_bad_cvv",
        "Insufficient Balance": "errors_insufficient_balance",
        "Bad PIN": "errors_bad_pin",
        "Bad Expiration": "errors_bad_expiration",
        "Bad Zipcode": "errors_bad_zipcode",
        "Technical Glitch": "errors_technical_glitch",
    }
    result = {}
    for raw_name, col_name in known_errors.items():
        result[col_name] = errors_series.str.contains(raw_name, na=False, regex=False).astype("int8")
    return pd.DataFrame(result)


def build_features(
    df: pd.DataFrame,
    mcc_risk_map: dict[int, float] | None = None,
    client_amount_stats: dict[int, tuple[float, float]] | None = None,
    fit: bool = True,
) -> tuple[pd.DataFrame, dict, dict]:
    """
    Build feature matrix from loaded data.

    Parameters
    ----------
    df : DataFrame from preprocessing.load_data()
    mcc_risk_map : pre-computed {mcc: fraud_rate} — provide when fit=False
    client_amount_stats : pre-computed {client_id: (mean, std)} — provide when fit=False
    fit : if True, compute mcc_risk_map and client_amount_stats from df (train set only)

    Returns
    -------
    X : feature DataFrame
    mcc_risk_map : dict (for saving and reuse on test/prod)
    client_amount_stats : dict (for saving and reuse on test/prod)
    """
    feat = pd.DataFrame(index=df.index)

    # --- Amount features ---
    feat["amount"] = df["amount"].astype("float32")
    feat["amount_log"] = np.log1p(df["amount"].clip(lower=0)).astype("float32")

    # Customer-relative z-score (fit on train only to avoid leakage)
    if fit:
        client_amount_stats = (
            df.groupby("client_id")["amount"]
            .agg(["mean", "std"])
            .fillna({"std": 1.0})
            .replace({"std": {0.0: 1.0}})
            .to_dict(orient="index")
        )
        client_amount_stats = {
            k: (v["mean"], v["std"]) for k, v in client_amount_stats.items()
        }
    global_mean = df["amount"].mean()
    global_std = df["amount"].std() or 1.0
    client_means = df["client_id"].map(lambda c: client_amount_stats.get(c, (global_mean, global_std))[0])
    client_stds = df["client_id"].map(lambda c: client_amount_stats.get(c, (global_mean, global_std))[1])
    feat["amount_zscore"] = ((df["amount"] - client_means) / client_stds).clip(-10, 10).astype("float32")

    # --- Temporal features ---
    dt = pd.to_datetime(df["date"], errors="coerce")
    feat["hour"] = dt.dt.hour.astype("int8")
    feat["dayofweek"] = dt.dt.dayofweek.astype("int8")
    feat["month"] = dt.dt.month.astype("int8")
    feat["is_weekend"] = (dt.dt.dayofweek >= 5).astype("int8")

    # --- Chip/mode features ---
    chip = df["use_chip"].astype(str).str.lower()
    feat["use_chip_online"] = chip.str.contains("online").astype("int8")
    feat["use_chip_swipe"] = chip.str.contains("swipe").astype("int8")
    feat["use_chip_chip"] = chip.str.contains("chip").astype("int8")

    # --- Location features ---
    feat["is_online"] = (
        df["merchant_city"].astype(str).str.upper().str.strip() == "ONLINE"
    ).astype("int8")
    feat["state_missing"] = df["merchant_state"].isna().astype("int8")
    feat["zip_missing"] = df["zip"].isna().astype("int8")

    # --- Error features ---
    error_flags = _parse_errors(df["errors"].fillna(""))
    feat["has_error"] = error_flags.any(axis=1).astype("int8")
    feat = pd.concat([feat, error_flags], axis=1)

    # --- MCC target-encoding (leakage-safe: fit on train only) ---
    if fit:
        mcc_fraud_rate = df.groupby("mcc")["is_fraud"].mean()
        mcc_risk_map = mcc_fraud_rate.to_dict()
    global_fraud_rate = df["is_fraud"].mean() if fit else 0.0015  # fallback prior
    feat["mcc_risk"] = (
        df["mcc"].map(mcc_risk_map).fillna(global_fraud_rate).astype("float32")
    )

    # --- Card/user numeric context ---
    feat["credit_limit"] = df["credit_limit"].fillna(0.0).astype("float32")
    yearly_income = df.get("yearly_income", pd.Series(0.0, index=df.index)).fillna(1.0)
    feat["income_ratio"] = (df["amount"] / yearly_income.replace(0, 1.0)).clip(0, 10).astype("float32")

    return feat, mcc_risk_map or {}, client_amount_stats or {}


def get_feature_names() -> list[str]:
    return list(FEATURE_LABEL_MAP.keys())
