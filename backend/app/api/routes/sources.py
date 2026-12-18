from __future__ import annotations

from fastapi import APIRouter, HTTPException

from app.services.mock_service import build_sources

router = APIRouter(tags=["sources"])


@router.get("/sources")
async def list_sources():
    return build_sources()


@router.patch("/sources/{source_id}")
async def update_source(source_id: str, body: dict):
    if source_id not in {item["id"] for item in build_sources()}:
        raise HTTPException(status_code=404, detail={"message": "Source introuvable."})
    if "enabled" not in body:
        raise HTTPException(status_code=400, detail={"message": "Champ « enabled » attendu."})
    payload = {"id": source_id, "enabled": bool(body["enabled"])}
    return payload


@router.post("/sources")
async def create_source(body: dict):
    if not body.get("name"):
        raise HTTPException(status_code=400, detail={"message": "Nom de source invalide."})
    source = {
        "id": f"source-{len(build_sources()) + 1}",
        "name": body["name"],
        "kind": body.get("kind", "firewall"),
        "transport": body.get("transport", "syslog"),
        "status": "connected",
        "eventsPerSecond": 0,
        "throughput": [0, 0, 0, 0, 0, 0],
        "lastEventAt": None,
        "statusDetail": None,
    }
    return source
