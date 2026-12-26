from typing import Annotated

import jwt
from fastapi import Depends, HTTPException
from fastapi.security import APIKeyCookie
from sqlalchemy.orm import Session

from app.api.cookies import SESSION_COOKIE
from app.core.database import SessionLocal
from app.core.security import decode_access_token
from app.models import User
from app.repositories import user as user_repository

session_cookie = APIKeyCookie(name=SESSION_COOKIE, auto_error=False)


def get_db():
    with SessionLocal() as db:
        yield db


DbSession = Annotated[Session, Depends(get_db)]


def get_current_user(
    db: DbSession,
    token: Annotated[str | None, Depends(session_cookie)],
) -> User:
    if not token:
        raise HTTPException(status_code=401, detail="Não autenticado")

    try:
        payload = decode_access_token(token)
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expirado")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Token inválido")

    user = user_repository.get_by_username(db, payload["sub"])
    if not user:
        raise HTTPException(status_code=401, detail="Token inválido")
    return user


CurrentUser = Annotated[User, Depends(get_current_user)]


def require_admin(user: CurrentUser) -> User:
    # O papel vem do banco, então promover um usuário vale na hora
    if user.role != "ADMIN":
        raise HTTPException(status_code=403, detail="Apenas administradores")
    return user


AdminUser = Annotated[User, Depends(require_admin)]
