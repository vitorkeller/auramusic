from sqlalchemy import delete, func, or_, select
from sqlalchemy.orm import Session, joinedload

from app.models import Album, Artist, FavoriteTrack, PlaylistTrack, Track

# Carrega música, álbum e artista em uma única consulta (evita o N+1)
_query = (
    select(Track)
    .options(joinedload(Track.album).joinedload(Album.artist))
    .order_by(Track.id)
)


def _matches(term: str):
    """Termo no título, no álbum ou no artista, sem diferenciar maiúsculas."""
    # autoescape: % e _ digitados pelo usuário são texto, não curingas
    return or_(
        Track.title.icontains(term, autoescape=True),
        Track.album.has(Album.title.icontains(term, autoescape=True)),
        Track.album.has(Album.artist.has(Artist.name.icontains(term, autoescape=True))),
    )


def search(
    db: Session, term: str, limit: int, offset: int, recent: bool = False
) -> tuple[list[Track], int]:
    """Uma página de músicas e o total encontrado. Termo vazio traz todas."""
    filters = [_matches(term)] if term else []
    total = db.scalar(select(func.count()).select_from(Track).where(*filters))
    query = _query
    if recent:
        query = query.order_by(None).order_by(Track.created_at.desc(), Track.id.desc())
    page = db.scalars(query.where(*filters).limit(limit).offset(offset))
    return list(page), total


def list_favorites(db: Session, user_id: int) -> list[Track]:
    query = _query.join(FavoriteTrack, FavoriteTrack.track_id == Track.id)
    return list(db.scalars(query.where(FavoriteTrack.user_id == user_id)))


def list_by_playlist(db: Session, playlist_id: int) -> list[Track]:
    """Na ordem em que as músicas foram adicionadas."""
    query = (
        _query.join(PlaylistTrack, PlaylistTrack.track_id == Track.id)
        .where(PlaylistTrack.playlist_id == playlist_id)
        .order_by(None)  # descarta a ordenação por id da consulta base
        .order_by(PlaylistTrack.added_at, Track.id)
    )
    return list(db.scalars(query))


def exists(db: Session, track_id: int) -> bool:
    return db.get(Track, track_id) is not None


def count_existing(db: Session, track_ids: list[int]) -> int:
    return db.scalar(
        select(func.count()).select_from(Track).where(Track.id.in_(track_ids))
    )


def find_artist(db: Session, name: str) -> Artist | None:
    query = select(Artist).where(func.lower(Artist.name) == func.lower(name))
    return db.scalar(query)


def find_album(db: Session, artist_id: int, title: str) -> Album | None:
    query = select(Album).where(
        Album.artist_id == artist_id, func.lower(Album.title) == func.lower(title)
    )
    return db.scalar(query)


def delete_links(db: Session, track_id: int) -> None:
    """Favoritos e playlists apontam para a faixa e não têm exclusão em cascata."""
    db.execute(delete(FavoriteTrack).where(FavoriteTrack.track_id == track_id))
    db.execute(delete(PlaylistTrack).where(PlaylistTrack.track_id == track_id))


def album_has_tracks(db: Session, album_id: int) -> bool:
    return db.scalar(select(Track.id).where(Track.album_id == album_id).limit(1)) is not None


def artist_has_albums(db: Session, artist_id: int) -> bool:
    return db.scalar(select(Album.id).where(Album.artist_id == artist_id).limit(1)) is not None


def audio_in_use(db: Session, public_id: str) -> bool:
    query = select(Track.id).where(Track.file_url.contains(public_id, autoescape=True))
    return db.scalar(query.limit(1)) is not None


def cover_in_use(db: Session, public_id: str) -> bool:
    query = select(Album.id).where(
        Album.cover_image_url.contains(public_id, autoescape=True)
    )
    return db.scalar(query.limit(1)) is not None
