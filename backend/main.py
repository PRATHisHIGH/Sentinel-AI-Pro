from fastapi import FastAPI, WebSocket
from contextlib import asynccontextmanager

import psutil

from backend.monitoring import (
    start_monitoring,
    stop_monitoring,
    get_latest_metrics,
    get_history
)

from backend.intelligence import (
    predict_anomaly,
    explain_prediction
)

from backend.diagnostics import (
    diagnose_system,
    inspect_processes
)

from backend.forecasting import forecast_ram

from backend.streaming import stream_system


@asynccontextmanager
async def lifespan(app):

    start_monitoring()

    try:
        yield
    finally:
        stop_monitoring()


app = FastAPI(
    title="Sentinel AI Pro",
    description="AI-powered infrastructure intelligence",
    version="1.0.0",
    lifespan=lifespan
)


@app.get("/")
def home():

    return {
        "application": "Sentinel AI Pro",
        "status": "Online",
        "version": "1.0.0"
    }


@app.get("/api/metrics")
def get_metrics():

    return get_latest_metrics()


@app.get("/api/history")
def metrics_history():

    return get_history()


@app.get("/api/device")
def get_device():

    return {
        "logical_cores": psutil.cpu_count(),
        "physical_cores": psutil.cpu_count(logical=False),
        "total_ram_gb": round(
            psutil.virtual_memory().total / 1024**3, 2
        ),
        "total_disk_gb": round(
            psutil.disk_usage("C:/").total / 1024**3, 2
        )
    }


@app.get("/api/anomaly")
def anomaly_analysis():

    return predict_anomaly(get_history())


@app.get("/api/explanation")
def anomaly_explanation():

    return explain_prediction(get_history())


@app.get("/api/diagnostics")
def system_diagnostics():

    return diagnose_system(get_history())


@app.get("/api/processes")
def running_processes():

    processes = inspect_processes()

    return sorted(
        processes,
        key=lambda x: x["ram_mb"],
        reverse=True
    )


@app.get("/api/forecast")
def system_forecast():

    return forecast_ram(get_history())


@app.websocket("/ws/live")
async def live_dashboard(websocket: WebSocket):

    await stream_system(websocket)