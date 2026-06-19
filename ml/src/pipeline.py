"""
Fraud Guard ML Pipeline — one-shot runner.

Runs the full pipeline:
  load data -> feature engineering -> train RF -> evaluate -> score all ->
  generate explanations -> write demo cache

Run from fraud-guard/ root:
  python ml/src/pipeline.py
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

# Ensure ml/src is on the path
sys.path.insert(0, str(Path(__file__).parent))

import joblib
import pandas as pd

from preprocessing import load_data
from features import build_features, FEATURE_LABEL_MAP
from train_model import train
from evaluate_model import evaluate
from explain_model import generate_explanations, save_explanations

PROCESSED_DIR = Path(__file__).resolve().parents[2] / "data" / "processed"
MODELS_DIR = Path(__file__).resolve().parents[2] / "ml" / "models"
PROCESSED_DIR.mkdir(parents=True, exist_ok=True)

# Fraud score threshold for "high-risk" priority label
HIGH_RISK_THRESHOLD = 0.4
MEDIUM_RISK_THRESHOLD = 0.2


def assign_priority(score: float) -> str:
    if score >= HIGH_RISK_THRESHOLD:
        return "high"
    if score >= MEDIUM_RISK_THRESHOLD:
        return "medium"
    return "low"


def run_pipeline() -> None:
    print("=" * 60)
    print("Fraud Guard ML Pipeline")
    print("=" * 60)

    model_path = MODELS_DIR / "model.joblib"
    mcc_path = MODELS_DIR / "mcc_risk_map.json"
    stats_path = MODELS_DIR / "client_amount_stats.json"
    fl_path = MODELS_DIR / "feature_list.json"

    if model_path.exists() and mcc_path.exists() and stats_path.exists():
        print("\n[1/5] Loading saved model (skipping retrain)...")
        model = joblib.load(model_path)
        mcc_risk_map = {int(k): v for k, v in json.loads(mcc_path.read_text()).items()}
        raw_stats = json.loads(stats_path.read_text())
        client_amount_stats = {int(k): tuple(v) for k, v in raw_stats.items()}
        feature_names = json.loads(fl_path.read_text())
        # Re-build test set for evaluation
        from preprocessing import load_data as _ld
        from sklearn.model_selection import train_test_split as _tts
        df_eval = _ld()
        y_all = df_eval["is_fraud"].astype(int)
        _, df_test, _, y_test = _tts(df_eval, y_all, test_size=0.2, stratify=y_all, random_state=42)
        df_test = df_test.reset_index(drop=True)
        y_test = y_test.reset_index(drop=True)
        X_test, _, _ = build_features(df_test, mcc_risk_map=mcc_risk_map, client_amount_stats=client_amount_stats, fit=False)
    else:
        print("\n[1/5] Training model...")
        model, feature_names, mcc_risk_map, client_amount_stats, X_test, y_test = train()

    # 2. Evaluate
    print("\n[2/5] Evaluating...")
    metrics = evaluate(model, X_test, y_test, threshold=HIGH_RISK_THRESHOLD)

    # 3. Score full dataset
    print("\n[3/5] Scoring full dataset...")
    df_full = load_data()
    X_full, _, _ = build_features(
        df_full,
        mcc_risk_map=mcc_risk_map,
        client_amount_stats=client_amount_stats,
        fit=False,
    )
    scores = model.predict_proba(X_full)[:, 1]
    df_full["score"] = scores.round(4)
    df_full["priority"] = [assign_priority(s) for s in scores]

    # Build predictions cache (display-safe columns only)
    predictions = df_full[[
        "id", "date", "client_id", "card_id", "amount", "use_chip",
        "merchant_id", "merchant_city", "merchant_state", "mcc", "mcc_label",
        "errors", "is_fraud", "score", "priority",
    ]].copy()
    predictions["date"] = predictions["date"].astype(str)

    pred_path = PROCESSED_DIR / "predictions.parquet"
    predictions.to_parquet(pred_path, index=False)
    print(f"  Predictions saved: {len(predictions):,} rows -> {pred_path}")

    high_risk = predictions[predictions["priority"] == "high"]
    print(f"  High-risk alerts: {len(high_risk):,}")

    # 4. Generate explanations for high-risk alerts
    print("\n[4/5] Generating explanations for high-risk alerts...")
    df_high = df_full[df_full["priority"] == "high"].reset_index(drop=True)
    X_high, _, _ = build_features(
        df_high,
        mcc_risk_map=mcc_risk_map,
        client_amount_stats=client_amount_stats,
        fit=False,
    )
    explanations = generate_explanations(model, df_high, X_high, FEATURE_LABEL_MAP, max_explain=500)
    save_explanations(explanations)

    # 5. Save pipeline summary
    print("\n[5/5] Saving pipeline summary...")
    summary = {
        "total_transactions": int(len(predictions)),
        "high_risk_count": int(len(high_risk)),
        "medium_risk_count": int((predictions["priority"] == "medium").sum()),
        "explained_count": len(explanations),
        "fraud_rate_pct": round(predictions["is_fraud"].mean() * 100, 4),
        "model_roc_auc": metrics["roc_auc"],
        "model_pr_auc": metrics["pr_auc"],
        "model_recall": metrics["recall"],
        "model_precision": metrics["precision"],
        "model_f1": metrics["f1"],
        "thresholds": {
            "high_risk": HIGH_RISK_THRESHOLD,
            "medium_risk": MEDIUM_RISK_THRESHOLD,
        },
    }
    (PROCESSED_DIR / "pipeline_summary.json").write_text(json.dumps(summary, indent=2))

    print("\n" + "=" * 60)
    print("Pipeline complete!")
    print(f"  ROC-AUC : {metrics['roc_auc']}")
    print(f"  PR-AUC  : {metrics['pr_auc']}")
    print(f"  Recall  : {metrics['recall']}")
    print(f"  F1      : {metrics['f1']}")
    print(f"  High-risk alerts: {len(high_risk):,}")
    print(f"  Explained: {len(explanations):,}")
    print("=" * 60)


if __name__ == "__main__":
    run_pipeline()
