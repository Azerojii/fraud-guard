"""Train Random Forest baseline and save model + feature list."""
from __future__ import annotations

import json
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split

from preprocessing import load_data
from features import build_features, FEATURE_LABEL_MAP

MODELS_DIR = Path(__file__).resolve().parents[2] / "ml" / "models"
MODELS_DIR.mkdir(parents=True, exist_ok=True)


def train() -> tuple[RandomForestClassifier, list[str], dict, dict, pd.DataFrame, pd.Series]:
    """
    Load data, engineer features, train RF, save model artifacts.
    Returns (model, feature_names, mcc_risk_map, client_amount_stats, X_test, y_test)
    """
    print("Loading data...")
    df = load_data()

    y = df["is_fraud"].astype(int)
    df_train, df_test, y_train, y_test = train_test_split(
        df, y, test_size=0.2, stratify=y, random_state=42
    )
    df_train = df_train.reset_index(drop=True)
    df_test = df_test.reset_index(drop=True)
    y_train = y_train.reset_index(drop=True)
    y_test = y_test.reset_index(drop=True)

    print("Engineering features (fit on train)...")
    X_train, mcc_risk_map, client_amount_stats = build_features(df_train, fit=True)

    print("Engineering features (transform test)...")
    X_test, _, _ = build_features(
        df_test,
        mcc_risk_map=mcc_risk_map,
        client_amount_stats=client_amount_stats,
        fit=False,
    )

    feature_names = list(X_train.columns)

    print(f"Training RandomForest on {len(X_train):,} samples ({y_train.sum():,} fraud)...")
    model = RandomForestClassifier(
        n_estimators=300,
        class_weight="balanced",
        n_jobs=-1,
        random_state=42,
        min_samples_leaf=5,
    )
    model.fit(X_train, y_train)

    # Save artifacts
    joblib.dump(model, MODELS_DIR / "model.joblib")
    (MODELS_DIR / "feature_list.json").write_text(json.dumps(feature_names, indent=2))
    (MODELS_DIR / "mcc_risk_map.json").write_text(json.dumps({str(k): v for k, v in mcc_risk_map.items()}, indent=2))
    (MODELS_DIR / "client_amount_stats.json").write_text(
        json.dumps({str(k): list(v) for k, v in client_amount_stats.items()}, indent=2)
    )
    (MODELS_DIR / "feature_label_map.json").write_text(json.dumps(FEATURE_LABEL_MAP, indent=2))

    print(f"Model saved to {MODELS_DIR}")
    return model, feature_names, mcc_risk_map, client_amount_stats, X_test, y_test


if __name__ == "__main__":
    train()
