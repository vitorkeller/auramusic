from sqlalchemy.orm import Session

from app.core.exceptions import AppError
from app.core.security import create_access_token, hash_password, verify_password
from app.models import User
from app.repositories import user as user_repository


def register(db: Session, username: str, password: str) -> User:
    if user_repository.get_by_username(db, username):
        raise AppError("Usuário já existe")

    user = user_repository.add(db, username, hash_password(password))
    db.commit()
    return user


def login(db: Session, username: str, password: str) -> tuple[User, str]:
    """Devolve o usuário e o token de sessão."""
    user = user_repository.get_by_username(db, username)
    if not user or not verify_password(password, user.password_hash):
        raise AppError("Credenciais inválidas")

    return user, create_access_token(user.username, user.role)
