"""Evaluate model and save metrics to reports/metrics.json."""
from __future__ import annotations

import json
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.metrics import (
    average_precision_score,
    classification_report,
    confusion_matrix,
    f1_score,
    precision_recall_curve,
    precision_score,
    recall_score,
    roc_auc_score,
)

REPORTS_DIR = Path(__file__).resolve().parents[2] / "ml" / "reports"
REPORTS_DIR.mkdir(parents=True, exist_ok=True)


def evaluate(model, X_test: pd.DataFrame, y_test: pd.Series, threshold: float = 0.3) -> dict:
    """
    Compute and save evaluation metrics. Uses precision/recall/PR-AUC as primary
    metrics (not accuracy — dataset is highly imbalanced).
    """
    y_prob = model.predict_proba(X_test)[:, 1]
    y_pred = (y_prob >= threshold).astype(int)

    # Core metrics
    roc_auc = roc_auc_score(y_test, y_prob)
    pr_auc = average_precision_score(y_test, y_prob)
    precision = precision_score(y_test, y_pred, zero_division=0)
    recall = recall_score(y_test, y_pred, zero_division=0)
    f1 = f1_score(y_test, y_pred, zero_division=0)

    cm = confusion_matrix(y_test, y_pred).tolist()
    tn, fp, fn, tp = cm[0][0], cm[0][1], cm[1][0], cm[1][1]

    # Threshold sweep (F1 at various thresholds)
    thresholds = np.linspace(0.1, 0.9, 17)
    threshold_sweep = []
    for t in thresholds:
        yp = (y_prob >= t).astype(int)
        threshold_sweep.append({
            "threshold": round(float(t), 2),
            "precision": round(float(precision_score(y_test, yp, zero_division=0)), 4),
            "recall": round(float(recall_score(y_test, yp, zero_division=0)), 4),
            "f1": round(float(f1_score(y_test, yp, zero_division=0)), 4),
        })

    metrics = {
        "test_samples": int(len(y_test)),
        "test_fraud": int(y_test.sum()),
        "threshold": threshold,
        "roc_auc": round(roc_auc, 4),
        "pr_auc": round(pr_auc, 4),
        "precision": round(precision, 4),
        "recall": round(recall, 4),
        "f1": round(f1, 4),
        "confusion_matrix": {"tn": tn, "fp": fp, "fn": fn, "tp": tp},
        "threshold_sweep": threshold_sweep,
    }

    out_path = REPORTS_DIR / "metrics.json"
    out_path.write_text(json.dumps(metrics, indent=2))
    print(f"\n=== Evaluation (threshold={threshold}) ===")
    print(f"  ROC-AUC  : {roc_auc:.4f}")
    print(f"  PR-AUC   : {pr_auc:.4f}")
    print(f"  Precision: {precision:.4f}")
    print(f"  Recall   : {recall:.4f}")
    print(f"  F1       : {f1:.4f}")
    print(f"  Confusion: TN={tn}, FP={fp}, FN={fn}, TP={tp}")
    print(f"  Metrics saved to {out_path}")
    return metrics


if __name__ == "__main__":
    import joblib
    from pathlib import Path as P
    import sys
    sys.path.insert(0, str(P(__file__).parent))
    from train_model import train
    model, feature_names, mcc_risk_map, client_amount_stats, X_test, y_test = train()
    evaluate(model, X_test, y_test)
