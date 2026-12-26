from sqlalchemy.orm import Session

from app.core.exceptions import NotFoundError
from app.repositories import favorite as favorite_repository
from app.repositories import track as track_repository
from app.schemas.track import TrackResponse
from app.services.track import to_response


def list_favorites(db: Session, user_id: int) -> list[TrackResponse]:
    return [to_response(t) for t in track_repository.list_favorites(db, user_id)]


def add_favorite(db: Session, user_id: int, track_id: int) -> None:
    if not track_repository.exists(db, track_id):
        raise NotFoundError("Música não encontrada")

    if not favorite_repository.get(db, user_id, track_id):
        favorite_repository.add(db, user_id, track_id)
        db.commit()


def remove_favorite(db: Session, user_id: int, track_id: int) -> None:
    favorite = favorite_repository.get(db, user_id, track_id)
    if favorite:
        db.delete(favorite)
        db.commit()
