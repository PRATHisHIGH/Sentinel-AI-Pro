import torch
import torch.nn as nn
import joblib
import pandas as pd

from pathlib import Path

MODEL_DIR = Path(__file__).resolve().parent.parent / "models"

config = joblib.load(MODEL_DIR / "forecast_config.pkl")
scaler = joblib.load(MODEL_DIR / "forecast_scaler.pkl")

features = list(config["features"])
sequence_length = config["sequence_length"]

ram_index = features.index("ram_percent")


class ForecastLSTM(nn.Module):

    def __init__(self):
        super().__init__()

        self.lstm = nn.LSTM(
            input_size=config["input_size"],
            hidden_size=config["hidden_size"],
            num_layers=config["num_layers"],
            batch_first=True
        )

        self.fc = nn.Linear(config["hidden_size"], 1)

    def forward(self, x):
        output, _ = self.lstm(x)
        output = output[:, -1, :]
        return self.fc(output).squeeze(-1)


model = ForecastLSTM()

model.load_state_dict(
    torch.load(
        MODEL_DIR / "lstm_forecast.pth",
        map_location="cpu",
        weights_only=True
    )
)

model.eval()


def forecast_ram(records):

    if len(records) < sequence_length:
        return {
            "status": "Collecting Observations",
            "required": sequence_length,
            "available": len(records)
        }

    df = pd.DataFrame(records).tail(sequence_length).copy()

    df["timestamp"] = pd.to_datetime(df["timestamp"])

    gaps = df["timestamp"].diff().dt.total_seconds().dropna()

    if ((gaps > 10) | (gaps <= 0)).any():
        return {
            "status": "Waiting for continuous observations"
        }

    latest = df[features]

    scaled = scaler.transform(latest)

    tensor = torch.tensor(
        scaled,
        dtype=torch.float32
    ).unsqueeze(0)

    with torch.no_grad():
        prediction = model(tensor).item()

    lstm_prediction = (
        prediction - scaler.min_[ram_index]
    ) / scaler.scale_[ram_index]

    current_ram = float(latest["ram_percent"].iloc[-1])

    persistence_prediction = current_ram

    moving_average_prediction = float(
        latest["ram_percent"].tail(5).mean()
    )

    predictions = {
        "Persistence": persistence_prediction,
        "Moving Average": moving_average_prediction,
        "LSTM": float(lstm_prediction)
    }

    selected_model = config["selected_model"]

    predicted_ram = predictions[selected_model]
    predicted_ram = max(0, min(100, predicted_ram))

    return {
        "status": "Ready",
        "current_ram": round(current_ram, 2),
        "predicted_ram": round(predicted_ram, 2),
        "expected_change": round(
            predicted_ram - current_ram, 2
        ),
        "selected_model": selected_model,
        "persistence_prediction": round(
            persistence_prediction, 2
        ),
        "moving_average_prediction": round(
            moving_average_prediction, 2
        ),
        "lstm_prediction": round(
            float(lstm_prediction), 2
        ),
        "forecast_horizon_seconds": config[
            "forecast_horizon_seconds"
        ]
    }