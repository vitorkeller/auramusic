from fastapi import APIRouter, Response

from app.api.cookies import clear_session_cookie, set_session_cookie
from app.api.deps import CurrentUser, DbSession
from app.schemas.auth import (
    LoginRequest,
    RegisterRequest,
    RegisterResponse,
    UserResponse,
)
from app.services import auth as auth_service

router = APIRouter(prefix="/api/auth", tags=["Auth"])


@router.post("/login", response_model=UserResponse)
def login(data: LoginRequest, response: Response, db: DbSession):
    user, token = auth_service.login(db, data.username, data.password)
    set_session_cookie(response, token)
    return {"username": user.username, "role": user.role}


@router.post("/logout")
def logout(response: Response):
    clear_session_cookie(response)
    return {"message": "Sessão encerrada"}


@router.get("/me", response_model=UserResponse)
def me(user: CurrentUser):
    return {"username": user.username, "role": user.role}


@router.post("/register", response_model=RegisterResponse)
def register(data: RegisterRequest, db: DbSession):
    user = auth_service.register(db, data.username, data.password)
    return {"message": "Usuário criado", "username": user.username}
