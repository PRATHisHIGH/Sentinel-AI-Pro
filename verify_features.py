import pandas as pd
import numpy as np

from backend.intelligence import prepare_features, features

raw = pd.read_csv("data/system_metrics.csv")
processed = pd.read_csv("data/processed_metrics.csv")

raw["timestamp"] = pd.to_datetime(raw["timestamp"])
processed["timestamp"] = pd.to_datetime(processed["timestamp"])

raw = raw.sort_values("timestamp")

checked = 0
matched = 0

for _, row in processed.tail(30).iterrows():

    window = raw[
        raw["timestamp"] <= row["timestamp"]
    ].tail(3)

    if len(window) < 3:
        continue

    if window["timestamp"].iloc[-1] != row["timestamp"]:
        continue

    calculated = prepare_features(
        window.to_dict("records")
    )

    if calculated is None:
        continue

    expected = row[features].to_numpy(dtype=float)
    actual = calculated.iloc[0].to_numpy(dtype=float)

    checked += 1

    if np.allclose(actual, expected, atol=0.001):
        matched += 1

print("Observations checked:", checked)
print("Matching observations:", matched)
print("Verification passed:", checked > 0 and checked == matched)