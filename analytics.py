import sqlite3
from pathlib import Path

db = Path(__file__).resolve().parent / "data" / "sentinel.db"

conn = sqlite3.connect(db)
cursor = conn.cursor()

print("===== SENTINEL AI PRO ANALYTICS =====")

cursor.execute("SELECT COUNT(*) FROM system_metrics")
print("Total observations:", cursor.fetchone()[0])

cursor.execute("SELECT AVG(cpu_percent) FROM system_metrics")
print("Average CPU:", round(cursor.fetchone()[0], 2), "%")

cursor.execute("SELECT AVG(ram_percent) FROM system_metrics")
print("Average RAM:", round(cursor.fetchone()[0], 2), "%")

cursor.execute("SELECT MAX(cpu_percent) FROM system_metrics")
print("Maximum CPU:", cursor.fetchone()[0], "%")

cursor.execute("SELECT MAX(disk_percent) FROM system_metrics")
print("Maximum Disk Usage:", cursor.fetchone()[0], "%")

print("\nLatest 5 observations:")

cursor.execute("""
SELECT * FROM system_metrics
ORDER BY id DESC
LIMIT 5
""")

for row in cursor.fetchall():
    print(row)

conn.close()