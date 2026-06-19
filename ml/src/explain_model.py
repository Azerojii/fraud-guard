"""
Generate SHAP explanations for high-risk alerts and save to cache.
Falls back to feature-importance weighting if SHAP is unavailable.
"""
from __future__ import annotations

import json
import warnings
from pathlib import Path

import numpy as np
import pandas as pd

PROCESSED_DIR = Path(__file__).resolve().parents[2] / "data" / "processed"
MODELS_DIR = Path(__file__).resolve().parents[2] / "ml" / "models"
TOP_N_REASONS = 5


def _shap_explanations(model, X: pd.DataFrame, feature_label_map: dict[str, str]) -> list[list[dict]]:
    """Return per-row top-5 SHAP explanations."""
    import shap
    explainer = shap.TreeExplainer(model)
    with warnings.catch_warnings():
        warnings.simplefilter("ignore")
        shap_values = explainer.shap_values(X)

    # shap_values may be a list [class0, class1] or a single array
    if isinstance(shap_values, list):
        shap_fraud = shap_values[1]  # fraud class
    else:
        shap_fraud = shap_values

    feature_names = list(X.columns)
    results = []
    for i in range(len(X)):
        row_shap = shap_fraud[i]
        top_idx = np.argsort(np.abs(row_shap))[::-1][:TOP_N_REASONS]
        reasons = []
        for j in top_idx:
            fname = feature_names[j]
            impact = float(row_shap[j])
            reasons.append({
                "label": feature_label_map.get(fname, fname),
                "feature": fname,
                "impact": round(impact, 4),
            })
        results.append(reasons)
    return results


def _fallback_explanations(model, X: pd.DataFrame, feature_label_map: dict[str, str]) -> list[list[dict]]:
    """
    Fallback when SHAP is unavailable: weight feature importances by the
    row's feature values (normalised). Less precise than SHAP but API-compatible.
    """
    feature_names = list(X.columns)
    importances = model.feature_importances_
    results = []
    X_arr = X.values.astype(float)
    for i in range(len(X)):
        row = X_arr[i]
        # Score each feature as importance * |z-normalised value|
        abs_row = np.abs(row - X_arr.mean(axis=0)) / (X_arr.std(axis=0) + 1e-9)
        score = importances * abs_row
        top_idx = np.argsort(score)[::-1][:TOP_N_REASONS]
        reasons = []
        for j in top_idx:
            fname = feature_names[j]
            reasons.append({
                "label": feature_label_map.get(fname, fname),
                "feature": fname,
                "impact": round(float(score[j]), 4),
            })
        results.append(reasons)
    return results


def generate_explanations(
    model,
    df_alerts: pd.DataFrame,
    X_alerts: pd.DataFrame,
    feature_label_map: dict[str, str],
    max_explain: int = 500,
) -> dict[int, list[dict]]:
    """
    Compute explanations for up to max_explain high-risk rows.
    Returns {transaction_id: [reason_dicts]}.
    """
    # Take the top max_explain alerts by score (already scored in df_alerts)
    if len(X_alerts) > max_explain:
        if "score" in df_alerts.columns:
            top_idx = df_alerts.nlargest(max_explain, "score").index
        else:
            top_idx = X_alerts.head(max_explain).index
        X_sample = X_alerts.loc[top_idx]
        df_sample = df_alerts.loc[top_idx]
    else:
        X_sample = X_alerts
        df_sample = df_alerts

    print(f"  Explaining {len(X_sample)} alerts...")
    try:
        import shap  # noqa: F401
        explanations_list = _shap_explanations(model, X_sample, feature_label_map)
        print("  Using SHAP TreeExplainer.")
    except Exception as e:
        print(f"  SHAP unavailable ({e}). Using fallback feature-importance explanations.")
        explanations_list = _fallback_explanations(model, X_sample, feature_label_map)

    tx_ids = df_sample["id"].tolist()
    return {int(tid): reasons for tid, reasons in zip(tx_ids, explanations_list)}


def save_explanations(explanations: dict[int, list[dict]]) -> Path:
    PROCESSED_DIR.mkdir(parents=True, exist_ok=True)
    out = PROCESSED_DIR / "explanations.json"
    # JSON keys must be strings
    out.write_text(json.dumps({str(k): v for k, v in explanations.items()}, indent=2))
    print(f"  Explanations saved: {len(explanations)} alerts -> {out}")
    return out
