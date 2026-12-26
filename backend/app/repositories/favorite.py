from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import FavoriteTrack


def get(db: Session, user_id: int, track_id: int) -> FavoriteTrack | None:
    return db.get(FavoriteTrack, (user_id, track_id))


def add(db: Session, user_id: int, track_id: int) -> None:
    db.add(FavoriteTrack(user_id=user_id, track_id=track_id))


def count_by_user(db: Session, user_id: int) -> int:
    query = (
        select(func.count())
        .select_from(FavoriteTrack)
        .where(FavoriteTrack.user_id == user_id)
    )
    return db.scalar(query)
