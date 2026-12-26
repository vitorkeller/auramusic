from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import User


def get_by_username(db: Session, username: str) -> User | None:
    return db.scalar(select(User).where(User.username == username))


def add(db: Session, username: str, password_hash: str) -> User:
    user = User(username=username, password_hash=password_hash, role="USER")
    db.add(user)
    return user
