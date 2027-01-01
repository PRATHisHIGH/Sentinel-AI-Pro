import psutil
import numpy as np
import time

from backend.intelligence import (
    predict_anomaly,
    explain_prediction
)


def calculate_health(cpu, ram, disk, anomaly=False):

    cpu_penalty = np.clip((cpu - 50) / 50, 0, 1) * 30
    ram_penalty = np.clip((ram - 60) / 40, 0, 1) * 30
    disk_penalty = np.clip((disk - 70) / 30, 0, 1) * 25

    anomaly_penalty = 15 if anomaly else 0

    score = 100 - (
        cpu_penalty + ram_penalty +
        disk_penalty + anomaly_penalty
    )

    return round(float(np.clip(score, 0, 100)), 2)


def health_status(score):

    if score >= 80:
        return "Healthy"
    elif score >= 60:
        return "Moderate"
    elif score >= 40:
        return "Warning"

    return "Critical"


def classify_severity(resource, value):

    thresholds = {
        "CPU": [70, 85, 95],
        "RAM": [75, 85, 95],
        "Disk": [80, 90, 95]
    }

    warning, high, critical = thresholds[resource]

    if value >= critical:
        return "Critical"
    elif value >= high:
        return "High"
    elif value >= warning:
        return "Warning"

    return "Normal"


def generate_alerts(metrics):

    resources = {
        "CPU": metrics["cpu_percent"],
        "RAM": metrics["ram_percent"],
        "Disk": metrics["disk_percent"]
    }

    alerts = []

    for resource, value in resources.items():

        severity = classify_severity(resource, value)

        if severity != "Normal":

            alerts.append({
                "resource": resource,
                "usage": value,
                "severity": severity
            })

    return alerts


def inspect_processes():

    processes = []

    for proc in psutil.process_iter():

        try:
            if proc.pid == 0:
                continue

            proc.cpu_percent(interval=None)
            processes.append(proc)

        except (psutil.NoSuchProcess, psutil.AccessDenied):
            continue

    time.sleep(1)

    records = []
    cores = psutil.cpu_count() or 1

    for proc in processes:

        try:
            records.append({
                "pid": proc.pid,
                "name": proc.name(),
                "cpu_percent": round(
                    proc.cpu_percent(interval=None) / cores, 2
                ),
                "ram_mb": round(
                    proc.memory_info().rss / 1024**2, 2
                ),
                "status": proc.status()
            })

        except (psutil.NoSuchProcess, psutil.AccessDenied):
            continue

    return records


def classify_anomaly(alerts, anomaly, explanations):

    if alerts:
        return "Resource Pressure"

    if anomaly is None:
        return "Collecting Observations"

    if not anomaly:
        return "Normal"

    unusual = [
        item for item in explanations
        if abs(item["z_score"]) >= 3
    ]

    benign_features = {
        "cpu_percent",
        "cpu_lag_1",
        "cpu_rolling_mean",
        "ram_percent",
        "ram_lag_1",
        "ram_rolling_mean",
        "disk_percent"
    }

    if unusual and all(
        item["feature"] in benign_features
        and item["z_score"] < 0
        for item in unusual
    ):
        return "Likely Benign Deviation"

    return "Unusual Behaviour"


def generate_recommendations(alerts, classification):

    recommendations = []

    rules = {
        "CPU": [
            "Inspect high CPU-consuming processes.",
            "Save work before closing unused applications."
        ],

        "RAM": [
            "Review memory-intensive applications.",
            "Close unnecessary browser tabs."
        ],

        "Disk": [
            "Review large videos and photos.",
            "Review screenshots and voice recordings.",
            "Check duplicate files and old downloads.",
            "Consider moving suitable files to another drive."
        ]
    }

    for alert in alerts:

        recommendations.append({
            "resource": alert["resource"],
            "severity": alert["severity"],
            "actions": rules[alert["resource"]]
        })

    if classification == "Likely Benign Deviation":

        recommendations.append({
            "resource": "AI Analysis",
            "severity": "Information",
            "actions": [
                "Resource usage is below the historical baseline.",
                "No immediate recovery action recommended.",
                "Continue monitoring."
            ]
        })

    elif classification == "Unusual Behaviour":

        recommendations.append({
            "resource": "AI Analysis",
            "severity": "Warning",
            "actions": [
                "Review unusual feature contributions.",
                "Check whether current activity is intentional."
            ]
        })

    return recommendations


def diagnose_system(records):

    if not records:
        return {"status": "Collecting Observations"}

    metrics = records[-1]

    ai = predict_anomaly(records)
    explanations = explain_prediction(records)

    alerts = generate_alerts(metrics)

    classification = classify_anomaly(
        alerts, ai["anomaly"], explanations
    )

    penalty = (
        ai["anomaly"] is True
        and classification != "Likely Benign Deviation"
    )

    health = calculate_health(
        metrics["cpu_percent"],
        metrics["ram_percent"],
        metrics["disk_percent"],
        penalty
    )

    priority = {
        "Normal": 0,
        "Information": 1,
        "Warning": 2,
        "High": 3,
        "Critical": 4
    }

    severity = max(
        [a["severity"] for a in alerts],
        key=lambda x: priority[x],
        default="Normal"
    )

    if classification == "Likely Benign Deviation":
        severity = "Information"

    elif classification == "Unusual Behaviour":
        severity = "Warning"

    return {
        "status": ai["status"],
        "metrics": metrics,
        "health_score": health,
        "health_status": health_status(health),
        "anomaly": ai["anomaly"],
        "decision_score": ai["decision_score"],
        "classification": classification,
        "severity": severity,
        "alerts": alerts,
        "explanations": explanations,
        "recommendations": generate_recommendations(
            alerts, classification
        )
    }