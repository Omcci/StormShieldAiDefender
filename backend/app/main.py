from __future__ import annotations

from datetime import datetime, timezone
import logging

import psycopg
from fastapi import Depends, FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.routes import (
    alerts_router,
    appliances_router,
    audit_logs_router,
    auth_router,
    firewall_rules_router,
    logs_router,
    models_router,
    overview_router,
    sources_router,
    system_router,
    users_router,
)
from app.core.config import settings
from app.core.security import get_current_session, require_role

logger = logging.getLogger(__name__)

app = FastAPI(
    title=settings.app_name,
    version="1.0.0",
    description=(
        "Backend FastAPI de StormShield AI Defender.\n\n"
        "Pour tester les routes protégées, appelez d'abord `POST /api/auth/login` "
        "(le cookie de session est posé automatiquement par Swagger)."
    ),
)


@app.exception_handler(psycopg.Error)
async def database_error_handler(request: Request, exc: psycopg.Error):
    logger.error("Erreur base de données sur %s %s : %s", request.method, request.url.path, exc)
    return JSONResponse(
        status_code=503,
        content={"success": False, "message": "Base de données indisponible. Vérifiez DATABASE_URL."},
    )

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root():
    return {
        "success": True,
        "message": "API StormShield AI Defender prête.",
        "version": "1.0.0",
    }


@app.get("/health")
async def health():
    return {
        "success": True,
        "data": {
            "status": "ok",
            "service": "stormshield-ai-defender-api",
            "timestamp": datetime.now(timezone.utc).isoformat(),
        },
    }


app.include_router(auth_router, prefix=settings.api_prefix)
app.include_router(system_router, prefix=settings.api_prefix)
app.include_router(overview_router, prefix=settings.api_prefix, dependencies=[Depends(get_current_session)])
app.include_router(alerts_router, prefix=settings.api_prefix, dependencies=[Depends(get_current_session)])
app.include_router(logs_router, prefix=settings.api_prefix, dependencies=[Depends(get_current_session)])
app.include_router(models_router, prefix=settings.api_prefix, dependencies=[Depends(get_current_session)])
app.include_router(sources_router, prefix=settings.api_prefix, dependencies=[Depends(get_current_session)])
app.include_router(appliances_router, prefix=settings.api_prefix, dependencies=[Depends(get_current_session)])
app.include_router(firewall_rules_router, prefix=settings.api_prefix, dependencies=[Depends(get_current_session)])
app.include_router(audit_logs_router, prefix=settings.api_prefix, dependencies=[Depends(get_current_session)])
app.include_router(users_router, prefix=settings.api_prefix, dependencies=[Depends(require_role("ADMIN"))])

if __name__ == "__main__":
    import uvicorn

    uvicorn.run("app.main:app", host="0.0.0.0", port=5100, reload=True)
