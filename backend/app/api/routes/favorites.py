from fastapi import APIRouter

from app.api.deps import CurrentUser, DbSession
from app.schemas.track import TrackResponse
from app.services import favorite as favorite_service

router = APIRouter(prefix="/api/favorites", tags=["Favorites"])


@router.get("", response_model=list[TrackResponse])
def list_favorites(db: DbSession, user: CurrentUser):
    return favorite_service.list_favorites(db, user.id)


@router.post("/{track_id}")
def add_favorite(track_id: int, db: DbSession, user: CurrentUser):
    favorite_service.add_favorite(db, user.id, track_id)
    return {"message": "Adicionado aos favoritos"}


@router.delete("/{track_id}")
def remove_favorite(track_id: int, db: DbSession, user: CurrentUser):
    favorite_service.remove_favorite(db, user.id, track_id)
    return {"message": "Removido dos favoritos"}
