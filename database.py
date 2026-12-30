import sqlite3
from pathlib import Path

db = Path(__file__).resolve().parent / "data" / "sentinel.db"
db.parent.mkdir(exist_ok=True)

conn = sqlite3.connect(db)
cursor = conn.cursor()

cursor.execute("""
CREATE TABLE IF NOT EXISTS system_metrics (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp TEXT,
    cpu_percent REAL,
    ram_percent REAL,
    disk_percent REAL,
    upload_kib_s REAL,
    download_kib_s REAL
)
""")

conn.commit()
conn.close()

print("Sentinel AI Pro database created successfully!")