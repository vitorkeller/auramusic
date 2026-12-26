from sqlalchemy.orm import Session

from app.core.exceptions import NotFoundError
from app.models import Playlist
from app.repositories import playlist as playlist_repository
from app.repositories import track as track_repository
from app.schemas.playlist import PlaylistCreate, PlaylistDetail, PlaylistSummary
from app.services.track import to_response


def list_playlists(db: Session, user_id: int) -> list[PlaylistSummary]:
    rows = playlist_repository.list_with_track_count(db, user_id)
    return [
        PlaylistSummary(id=p.id, title=p.name, color=p.color, tracks=total)
        for p, total in rows
    ]


def create_playlist(db: Session, user_id: int, data: PlaylistCreate) -> int:
    track_ids = list(dict.fromkeys(data.tracks))  # remove repetidas, mantendo a ordem
    if track_repository.count_existing(db, track_ids) != len(track_ids):
        raise NotFoundError("Música não encontrada")

    playlist = playlist_repository.add(db, user_id, data.name, data.color, track_ids)
    db.commit()  # playlist e músicas são salvas juntas, ou nada é salvo
    return playlist.id


def _require_owned(db: Session, user_id: int, playlist_id: int) -> Playlist:
    # Playlist de outra pessoa responde igual a playlist inexistente
    playlist = playlist_repository.get_owned(db, playlist_id, user_id)
    if not playlist:
        raise NotFoundError("Playlist não encontrada")
    return playlist


def get_playlist(db: Session, user_id: int, playlist_id: int) -> PlaylistDetail:
    playlist = _require_owned(db, user_id, playlist_id)

    songs = [to_response(t) for t in track_repository.list_by_playlist(db, playlist.id)]
    return PlaylistDetail(
        id=playlist.id, title=playlist.name, color=playlist.color, songs=songs
    )


def add_track(db: Session, user_id: int, playlist_id: int, track_id: int) -> None:
    _require_owned(db, user_id, playlist_id)
    if not track_repository.exists(db, track_id):
        raise NotFoundError("Música não encontrada")

    if not playlist_repository.get_track(db, playlist_id, track_id):
        playlist_repository.add_track(db, playlist_id, track_id)
        db.commit()


def remove_track(db: Session, user_id: int, playlist_id: int, track_id: int) -> None:
    _require_owned(db, user_id, playlist_id)
    item = playlist_repository.get_track(db, playlist_id, track_id)
    if item:
        db.delete(item)
        db.commit()


def delete_playlist(db: Session, user_id: int, playlist_id: int) -> None:
    playlist = playlist_repository.get_owned(db, playlist_id, user_id)
    if playlist:
        playlist_repository.delete_with_tracks(db, playlist)
        db.commit()
