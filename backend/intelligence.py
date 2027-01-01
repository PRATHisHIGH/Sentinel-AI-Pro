import joblib
import pandas as pd
import numpy as np

from pathlib import Path

MODEL_DIR = Path(__file__).resolve().parent.parent / "models"

svm_model = joblib.load(MODEL_DIR / "svm_model.pkl")
scaler = joblib.load(MODEL_DIR / "scaler.pkl")
features = list(joblib.load(MODEL_DIR / "features.pkl"))


def prepare_features(records):

    if len(records) < 3:
        return None

    df = pd.DataFrame(records).copy()

    df["timestamp"] = pd.to_datetime(df["timestamp"])

    df = df.sort_values("timestamp")

    gaps = df["timestamp"].diff().dt.total_seconds()

    df["session"] = ((gaps > 10) | (gaps <= 0)).cumsum()

    df = df[df["session"] == df["session"].iloc[-1]].copy()

    if len(df) < 3:
        return None

    df["cpu_rolling_mean"] = df["cpu_percent"].rolling(3).mean()
    df["ram_rolling_mean"] = df["ram_percent"].rolling(3).mean()

    df["cpu_lag_1"] = df["cpu_percent"].shift(1)
    df["ram_lag_1"] = df["ram_percent"].shift(1)

    df["cpu_change"] = df["cpu_percent"].diff()
    df["ram_change"] = df["ram_percent"].diff()
    df["disk_change"] = df["disk_percent"].diff()

    df["cpu_rolling_std"] = df["cpu_percent"].rolling(3).std()

    prepared = df[features].tail(1)

    if not np.isfinite(prepared.to_numpy()).all():
        return None

    return prepared


def predict_anomaly(records):

    prepared = prepare_features(records)

    if prepared is None:
        return {
            "status": "Collecting observations",
            "anomaly": None,
            "decision_score": None
        }

    scaled = scaler.transform(prepared)

    prediction = svm_model.predict(scaled)[0]

    score = svm_model.decision_function(scaled)[0]

    return {
        "status": "Ready",
        "anomaly": bool(prediction == -1),
        "decision_score": round(float(score), 4)
    }


def explain_prediction(records):

    prepared = prepare_features(records)

    if prepared is None:
        return []

    scaled = scaler.transform(prepared)

    original_score = svm_model.decision_function(scaled)[0]

    contributions = []

    for i, feature in enumerate(features):

        modified = scaled.copy()
        modified[0, i] = 0

        new_score = svm_model.decision_function(modified)[0]

        contributions.append({
            "feature": feature,
            "contribution": round(
                float(new_score - original_score), 6
            ),
            "z_score": round(float(scaled[0, i]), 4)
        })

    contributions.sort(
        key=lambda x: x["contribution"],
        reverse=True
    )

    return contributions