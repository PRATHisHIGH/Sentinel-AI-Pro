import asyncio

from fastapi import WebSocket, WebSocketDisconnect

from backend.monitoring import get_history
from backend.diagnostics import diagnose_system
from backend.forecasting import forecast_ram


def build_live_payload():

    records = get_history()

    if not records:
        return {
            "status": "Collecting Observations"
        }

    return {
        "status": "Ready",
        "metrics": records[-1],
        "history": records,
        "diagnostics": diagnose_system(records),
        "forecast": forecast_ram(records)
    }


async def stream_system(websocket: WebSocket):

    await websocket.accept()

    print("Dashboard connected")

    try:

        while True:

            payload = await asyncio.to_thread(
                build_live_payload
            )

            await websocket.send_json(payload)

            await asyncio.sleep(5)

    except (WebSocketDisconnect, OSError):

        pass

    finally:

        print("Dashboard disconnected")