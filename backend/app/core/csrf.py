"""Proteção contra CSRF: confere a origem das requisições que alteram dados."""

from urllib.parse import urlsplit

from fastapi import Request
from fastapi.responses import JSONResponse

from app.core.config import get_settings

SAFE_METHODS = {"GET", "HEAD", "OPTIONS"}


async def check_origin(request: Request, call_next):
    # Navegadores enviam Origin em POST, PUT e DELETE, e a página não consegue forjá-lo.
    # Clientes sem navegador (curl, testes) não o enviam e não sofrem CSRF.
    origin = request.headers.get("origin")
    if request.method not in SAFE_METHODS and origin:
        same_host = urlsplit(origin).netloc == request.headers.get("host")
        if not same_host and origin not in get_settings().allowed_origin_list:
            return JSONResponse(
                status_code=403, content={"detail": "Origem não permitida"}
            )
    return await call_next(request)
