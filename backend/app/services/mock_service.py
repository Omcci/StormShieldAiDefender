from __future__ import annotations

from collections import defaultdict
from datetime import datetime, timedelta, timezone
import math
from random import Random


SECOND = 1000
MINUTE = 60 * SECOND
HOUR = 60 * MINUTE
DAY = 24 * HOUR

rng = Random(42)


def iso_utc(dt: datetime | None = None) -> str:
    if dt is None:
        dt = datetime.now(timezone.utc)
    return dt.astimezone(timezone.utc).isoformat().replace("+00:00", "Z")


def now() -> datetime:
    return datetime.now(timezone.utc)


def _count_by(items, key, values):
    result = {value: 0 for value in values}
    for item in items:
        if item.get(key) in result:
            result[item[key]] += 1
    return result


analysts = [
    {"id": "ana1", "name": "Alice Martin"},
    {"id": "ana2", "name": "Nora Patel"},
    {"id": "ana3", "name": "Jean Dubois"},
]

sources = [
    {"id": "fw-perim-01", "name": "Pare-feu périmètre", "kind": "firewall", "transport": "syslog", "status": "connected", "eventsPerSecond": 410, "throughput": [410, 430, 390, 405, 445, 420], "lastEventAt": iso_utc(now() - timedelta(seconds=2)), "statusDetail": None},
    {"id": "vpn-01", "name": "VPN", "kind": "vpn", "transport": "api", "status": "connected", "eventsPerSecond": 122, "throughput": [118, 121, 124, 119, 123, 120], "lastEventAt": iso_utc(now() - timedelta(seconds=8)), "statusDetail": None},
    {"id": "mail-gw", "name": "Mail gateway", "kind": "mail", "transport": "syslog", "status": "error", "eventsPerSecond": 0, "throughput": [0, 0, 0, 0, 0, 0], "lastEventAt": None, "statusDetail": "Jeton d’API expiré (HTTP 401)"},
    {"id": "proxy-01", "name": "Proxy", "kind": "proxy", "transport": "agent", "status": "connected", "eventsPerSecond": 265, "throughput": [260, 275, 270, 282, 279, 268], "lastEventAt": iso_utc(now() - timedelta(seconds=5)), "statusDetail": None},
    {"id": "linux-srv", "name": "Linux servers", "kind": "linux", "transport": "agent", "status": "disabled", "eventsPerSecond": 0, "throughput": [0, 0, 0, 0, 0, 0], "lastEventAt": None, "statusDetail": None},
]

alerts = [
    {"id": "ALR-2600", "timestamp": iso_utc(now() - timedelta(minutes=4)), "sourceId": "fw-perim-01", "sourceName": "Pare-feu périmètre", "type": "Tentative d'accès ", "severity": "critical", "status": "new", "assignee": None},
    {"id": "ALR-2599", "timestamp": iso_utc(now() - timedelta(minutes=12)), "sourceId": "vpn-01", "sourceName": "VPN", "type": "Connexion inhabituelle", "severity": "high", "status": "in_progress", "assignee": analysts[0]},
    {"id": "ALR-2598", "timestamp": iso_utc(now() - timedelta(minutes=34)), "sourceId": "mail-gw", "sourceName": "Mail gateway", "type": "Phishing", "severity": "medium", "status": "resolved", "assignee": analysts[1]},
    {"id": "ALR-2597", "timestamp": iso_utc(now() - timedelta(hours=2)), "sourceId": "proxy-01", "sourceName": "Proxy", "type": "Anomalie de navigation", "severity": "low", "status": "false_positive", "assignee": analysts[2]},
]

log_levels = ["critical", "error", "warning", "info", "debug"]


def build_overview(range_value: str):
    trend = [1200, 1300, 1280, 1330, 1400, 1450, 1420] if range_value == "24h" else [8500, 9200, 9300, 9800, 10100, 10050, 10400]
    anomaly_trend = [90, 120, 110, 135, 120, 150, 160] if range_value == "24h" else [560, 610, 680, 670, 710, 700, 750]
    timeline = [
        {"time": iso_utc(now() - timedelta(hours=(7 - i))), "events": trend[i] if i < len(trend) else 1000, "anomalies": anomaly_trend[i] if i < len(anomaly_trend) else 80}
        for i in range(7)
    ]
    open_alerts = {"critical": 1, "high": 1, "medium": 1, "low": 1}
    return {
        "range": range_value,
        "events": {"value": sum(trend), "deltaPct": 12.4, "trend": trend},
        "anomalies": {"value": sum(anomaly_trend), "deltaPct": 8.1, "trend": anomaly_trend},
        "openAlerts": {"value": 4, "bySeverity": open_alerts, "trend": [2, 3, 3, 4, 4, 4]},
        "sources": {"connected": 3, "total": 5, "error": 1, "disabled": 1, "trend": [410, 430, 390, 405, 445, 420]},
        "timeline": timeline,
    }


def build_alerts(query: dict | None):
    items = list(alerts)
    severity = query.get("severity") if query else None
    statuses = query.get("status") if query else None
    source_id = query.get("sourceId") if query else None
    type_filter = query.get("type") if query else None
    assignee_id = query.get("assigneeId") if query else None
    sort = query.get("sort", "-timestamp") if query else "-timestamp"
    page = int(query.get("page", 1)) if query else 1
    page_size = int(query.get("pageSize", 20)) if query else 20
    if severity:
        items = [item for item in items if item["severity"] == severity]
    if isinstance(statuses, list):
        items = [item for item in items if item["status"] in statuses]
    elif isinstance(statuses, str):
        items = [item for item in items if item["status"] == statuses]
    if source_id:
        items = [item for item in items if item["sourceId"] == source_id]
    if type_filter:
        items = [item for item in items if item["type"] == type_filter]
    if assignee_id:
        if assignee_id == "unassigned":
            items = [item for item in items if item["assignee"] is None]
        elif assignee_id == "me":
            items = [item for item in items if item["assignee"] and item["assignee"]["id"] == "ana1"]
        else:
            items = [item for item in items if item["assignee"] and item["assignee"]["id"] == assignee_id]
    if sort == "timestamp":
        items = sorted(items, key=lambda x: x["timestamp"])
    else:
        order = {"critical": 0, "high": 1, "medium": 2, "low": 3}
        items = sorted(items, key=lambda x: (order.get(x["severity"], 99), x["timestamp"]), reverse=False if sort == "severity" else True)
    if sort == "-timestamp":
        items = sorted(items, key=lambda x: x["timestamp"], reverse=True)
    if sort == "-severity":
        items = sorted(items, key=lambda x: (order.get(x["severity"], 99), x["timestamp"]), reverse=False)
    if sort == "severity":
        items = sorted(items, key=lambda x: (order.get(x["severity"], 99), x["timestamp"]), reverse=True)
    total = len(items)
    page_start = (page - 1) * page_size
    page_items = items[page_start:page_start + page_size]
    return {
        "items": page_items,
        "total": total,
        "page": page,
        "pageSize": page_size,
        "severityCounts": {"critical": 1, "high": 1, "medium": 1, "low": 1},
        "statusCounts": {"new": 1, "in_progress": 1, "resolved": 1, "false_positive": 1},
    }


def build_alert_types():
    return sorted({item["type"] for item in alerts})


def build_logs(query: dict | None):
    params = query or {}
    q = params.get("q")
    source_ids = params.get("sourceId") if isinstance(params.get("sourceId"), list) else ([params.get("sourceId")] if params.get("sourceId") else [])
    levels = params.get("level") if isinstance(params.get("level"), list) else ([params.get("level")] if params.get("level") else [])
    period = params.get("period", "1h")
    page = int(params.get("page", 1))
    page_size = int(params.get("pageSize", 50))
    entries = []
    now_dt = now()
    period_map = {"15m": 15, "1h": 60, "24h": 1440, "7d": 10080}
    window_minutes = period_map.get(period, 60)
    for idx in range(120):
        stamp = now_dt - timedelta(minutes=window_minutes * (idx / 120))
        entries.append({
            "id": f"log-{idx}",
            "timestamp": iso_utc(stamp),
            "sourceId": sources[idx % len(sources)]["id"],
            "level": log_levels[idx % len(log_levels)],
            "message": f"Event {idx} on {sources[idx % len(sources)]['name']}",
        })
    if q:
        entries = [item for item in entries if q.lower() in item["message"].lower() or q.lower() in item["sourceId"].lower()]
    if source_ids:
        entries = [item for item in entries if item["sourceId"] in source_ids]
    if levels:
        entries = [item for item in entries if item["level"] in levels]
    total = len(entries)
    start = (page - 1) * page_size
    page_items = entries[start:start + page_size]
    return {
        "items": page_items,
        "total": total,
        "page": page,
        "pageSize": page_size,
        "period": period,
        "histogram": [{"time": iso_utc(now_dt - timedelta(minutes=window_minutes * (idx / 20))), "count": 10 + idx, "anomalous": idx % 3 == 0} for idx in range(20)],
        "sourceCounts": [{"sourceId": item["id"], "name": item["name"], "count": 6} for item in sources],
    }


def build_models():
    return [
        {"id": "mdl-01", "name": "Anomaly detector", "version": "v2.7.1", "algorithm": "XGBoost", "status": "production", "metrics": {"precision": 0.94, "recall": 0.91, "f1": 0.92}, "driftThreshold": 0.88, "lastTrainedAt": iso_utc(now() - timedelta(days=2)), "training": None},
        {"id": "mdl-02", "name": "Firewall clustering", "version": "v1.9.0", "algorithm": "Isolation Forest", "status": "drift", "metrics": {"precision": 0.81, "recall": 0.77, "f1": 0.79}, "driftThreshold": 0.82, "lastTrainedAt": iso_utc(now() - timedelta(days=11)), "training": None},
        {"id": "mdl-03", "name": "Threat predictor", "version": "v3.2.0", "algorithm": "LSTM", "status": "training", "metrics": {"precision": 0.9, "recall": 0.88, "f1": 0.89}, "driftThreshold": 0.86, "lastTrainedAt": iso_utc(now() - timedelta(days=4)), "training": {"epoch": 12, "totalEpochs": 50}},
    ]


def build_model_history(model_id: str, range_value: str):
    dates = []
    for days_ago in range(30 if range_value == "30d" else 90 if range_value == "90d" else 365, 0, -1):
        dates.append((now() - timedelta(days=days_ago)).strftime("%Y-%m-%d"))
    points = []
    for date in dates:
        points.append({"date": date, "precision": 0.83 + rng.random() * 0.12, "recall": 0.79 + rng.random() * 0.12, "f1": 0.8 + rng.random() * 0.12})
    return {"modelId": model_id, "range": range_value, "points": points[:min(len(points), 30 if range_value == "30d" else 90 if range_value == "90d" else 365)], "releases": [{"date": dates[0], "version": "v1.0.0"}]}


def build_system_status():
    connected = sum(1 for source in sources if source["status"] == "connected")
    return {
        "ingestion": "active" if connected >= 2 else "degraded",
        "eventsPerSecond": sum(source["eventsPerSecond"] for source in sources if source["status"] == "connected"),
        "latencyMs": 142,
        "activeModels": 2,
        "newAlerts": 1,
        "lastSyncAt": iso_utc(now()),
        "environment": "Démo",
    }


def build_sources():
    return sources
