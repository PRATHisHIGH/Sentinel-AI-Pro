import psutil
import time
import csv
import threading

from datetime import datetime
from pathlib import Path
from collections import deque

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
DATA_DIR.mkdir(exist_ok=True)

CSV_FILE = DATA_DIR / "system_metrics.csv"

history = deque(maxlen=360)
latest_metrics = {}

lock = threading.Lock()
stop_event = threading.Event()
worker = None


def collect_metrics():

    net_before = psutil.net_io_counters()
    start = time.monotonic()

    cpu = psutil.cpu_percent(interval=1)

    net_after = psutil.net_io_counters()
    elapsed = time.monotonic() - start

    return {
        "timestamp": datetime.now().strftime(
            "%Y-%m-%d %H:%M:%S"
        ),
        "cpu_percent": cpu,
        "ram_percent": psutil.virtual_memory().percent,
        "disk_percent": psutil.disk_usage("C:/").percent,
        "upload_kib_s": round(
            max(0, net_after.bytes_sent - net_before.bytes_sent)
            / (1024 * elapsed), 2
        ),
        "download_kib_s": round(
            max(0, net_after.bytes_recv - net_before.bytes_recv)
            / (1024 * elapsed), 2
        )
    }


def save_metrics(metrics):

    write_header = (
        not CSV_FILE.exists()
        or CSV_FILE.stat().st_size == 0
    )

    with open(CSV_FILE, "a", newline="") as file:

        writer = csv.DictWriter(
            file, fieldnames=list(metrics.keys())
        )

        if write_header:
            writer.writeheader()

        writer.writerow(metrics)


def monitoring_loop():

    while not stop_event.is_set():

        start = time.monotonic()

        metrics = collect_metrics()

        save_metrics(metrics)

        with lock:
            latest_metrics.update(metrics)
            history.append(metrics)

        print("Monitoring:", metrics)

        elapsed = time.monotonic() - start

        stop_event.wait(max(0, 5 - elapsed))


def start_monitoring():

    global worker

    if worker is not None and worker.is_alive():
        return

    stop_event.clear()

    worker = threading.Thread(
        target=monitoring_loop,
        daemon=True
    )

    worker.start()


def stop_monitoring():

    stop_event.set()

    if worker is not None:
        worker.join()


def get_latest_metrics():

    with lock:
        return latest_metrics.copy()


def get_history():

    with lock:
        return list(history)