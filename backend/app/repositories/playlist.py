from sqlalchemy import delete, func, select
from sqlalchemy.orm import Session

from app.models import Playlist, PlaylistTrack


def list_with_track_count(db: Session, user_id: int):
    """Pares (playlist, total de músicas), em uma única consulta."""
    query = (
        select(Playlist, func.count(PlaylistTrack.track_id))
        .outerjoin(PlaylistTrack, PlaylistTrack.playlist_id == Playlist.id)
        .where(Playlist.user_id == user_id)
        .group_by(Playlist.id)
        .order_by(Playlist.created_at.desc())
    )
    return db.execute(query).all()


def count_by_user(db: Session, user_id: int) -> int:
    return db.scalar(
        select(func.count()).select_from(Playlist).where(Playlist.user_id == user_id)
    )


def get_owned(db: Session, playlist_id: int, user_id: int) -> Playlist | None:
    query = select(Playlist).where(
        Playlist.id == playlist_id, Playlist.user_id == user_id
    )
    return db.scalar(query)


def add(
    db: Session, user_id: int, name: str, color: str, track_ids: list[int]
) -> Playlist:
    playlist = Playlist(name=name, color=color, user_id=user_id)
    db.add(playlist)
    db.flush()  # gera o id sem encerrar a transação
    db.add_all(PlaylistTrack(playlist_id=playlist.id, track_id=t) for t in track_ids)
    return playlist


def get_track(db: Session, playlist_id: int, track_id: int) -> PlaylistTrack | None:
    return db.get(PlaylistTrack, (playlist_id, track_id))


def add_track(db: Session, playlist_id: int, track_id: int) -> None:
    db.add(PlaylistTrack(playlist_id=playlist_id, track_id=track_id))


def delete_with_tracks(db: Session, playlist: Playlist) -> None:
    db.execute(delete(PlaylistTrack).where(PlaylistTrack.playlist_id == playlist.id))
    db.delete(playlist)
