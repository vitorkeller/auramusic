"""Único lugar que define como o cookie de sessão é criado e removido."""

from fastapi import Response

from app.core.config import get_settings

SESSION_COOKIE = "session"


def _attributes() -> dict:
    return {
        "httponly": True,  # o JavaScript não consegue ler
        "secure": get_settings().cookie_secure,  # só trafega em HTTPS
        "samesite": "lax",  # não acompanha POST vindo de outro site
        "path": "/",
    }


def set_session_cookie(response: Response, token: str) -> None:
    max_age = get_settings().access_token_expire_minutes * 60
    response.set_cookie(SESSION_COOKIE, token, max_age=max_age, **_attributes())


def clear_session_cookie(response: Response) -> None:
    response.delete_cookie(SESSION_COOKIE, **_attributes())
