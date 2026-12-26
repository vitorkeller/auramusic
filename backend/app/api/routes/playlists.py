from fastapi import APIRouter

from app.api.deps import CurrentUser, DbSession
from app.schemas.playlist import (
    PlaylistCreate,
    PlaylistCreated,
    PlaylistDetail,
    PlaylistSummary,
)
from app.services import playlist as playlist_service

router = APIRouter(prefix="/api/playlists", tags=["Playlists"])


@router.get("", response_model=list[PlaylistSummary])
def list_playlists(db: DbSession, user: CurrentUser):
    return playlist_service.list_playlists(db, user.id)


@router.post("", response_model=PlaylistCreated)
def create_playlist(data: PlaylistCreate, db: DbSession, user: CurrentUser):
    playlist_id = playlist_service.create_playlist(db, user.id, data)
    return {"message": "Playlist criada", "id": playlist_id}


@router.get("/{playlist_id}", response_model=PlaylistDetail)
def get_playlist(playlist_id: int, db: DbSession, user: CurrentUser):
    return playlist_service.get_playlist(db, user.id, playlist_id)


@router.delete("/{playlist_id}")
def delete_playlist(playlist_id: int, db: DbSession, user: CurrentUser):
    playlist_service.delete_playlist(db, user.id, playlist_id)
    return {"message": "Deletado com sucesso"}


@router.post("/{playlist_id}/tracks/{track_id}")
def add_track(playlist_id: int, track_id: int, db: DbSession, user: CurrentUser):
    playlist_service.add_track(db, user.id, playlist_id, track_id)
    return {"message": "Música adicionada à playlist"}


@router.delete("/{playlist_id}/tracks/{track_id}")
def remove_track(playlist_id: int, track_id: int, db: DbSession, user: CurrentUser):
    playlist_service.remove_track(db, user.id, playlist_id, track_id)
    return {"message": "Música removida da playlist"}
