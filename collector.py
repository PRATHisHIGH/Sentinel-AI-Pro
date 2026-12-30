
import psutil
import time
import csv
import sqlite3
from pathlib import Path
from datetime import datetime

folder = Path(__file__).resolve().parent / "data"
folder.mkdir(exist_ok=True)

file = folder / "system_metrics.csv"
db = folder / "sentinel.db"

conn = sqlite3.connect(db)
cursor = conn.cursor()

if not file.exists() or file.stat().st_size == 0:
    with open(file, "w", newline="") as f:
        writer = csv.writer(f)
        writer.writerow([
            "timestamp", "cpu_percent", "ram_percent",
            "disk_percent", "upload_kib_s", "download_kib_s"
        ])

print("===== SENTINEL AI PRO =====")
print("Data collection started")

try:
    while True:
        net_before = psutil.net_io_counters()
        start = time.monotonic()

        cpu = psutil.cpu_percent(interval=1)
        ram = psutil.virtual_memory().percent
        disk = psutil.disk_usage("C:\\").percent

        net_after = psutil.net_io_counters()
        elapsed = time.monotonic() - start

        upload = round((net_after.bytes_sent - net_before.bytes_sent) / (1024 * elapsed), 2)
        download = round((net_after.bytes_recv - net_before.bytes_recv) / (1024 * elapsed), 2)

        timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

        row = (timestamp, cpu, ram, disk, upload, download)

        with open(file, "a", newline="") as f:
            writer = csv.writer(f)
            writer.writerow(row)

        cursor.execute("""
            INSERT INTO system_metrics
            (timestamp, cpu_percent, ram_percent,
            disk_percent, upload_kib_s, download_kib_s)
            VALUES (?, ?, ?, ?, ?, ?)
        """, row)

        conn.commit()

        print(timestamp)
        print("CPU:", cpu, "| RAM:", ram, "| Disk:", disk)
        print("Upload:", upload, "| Download:", download)
        print("Saved to CSV and SQLite")
        print("-" * 50)

        time.sleep(4)

except KeyboardInterrupt:
    print("\nData collection stopped successfully.")

finally:
    conn.close()
