from sqlalchemy.orm import Session

from app.core.exceptions import NotFoundError
from app.integrations import cloudinary
from app.models import Album, Artist, Track, User
from app.repositories import track as track_repository
from app.schemas.track import TrackCreate, TrackPage, TrackResponse

DEFAULT_COVER = "from-gray-700 to-gray-900"  # gradiente usado quando não há álbum


def format_duration(seconds: int | None) -> str:
    minutes, rest = divmod(seconds or 0, 60)
    return f"{minutes}:{rest:02d}"


def to_response(track: Track) -> TrackResponse:
    album = track.album
    artist = album.artist if album else None
    return TrackResponse(
        id=track.id,
        title=track.title,
        artist=artist.name if artist else "Desconhecido",
        album=album.title if album else "Single",
        duration=format_duration(track.duration_seconds),
        cover=(album and album.cover_image_url) or DEFAULT_COVER,
        file_url=track.file_url,
    )


def search_tracks(
    db: Session, term: str, limit: int, offset: int, recent: bool = False
) -> TrackPage:
    tracks, total = track_repository.search(db, term.strip(), limit, offset, recent)
    return TrackPage(items=[to_response(t) for t in tracks], total=total)


def create_track(db: Session, user: User, data: TrackCreate) -> TrackResponse:
    """Cadastra a música, reaproveitando artista e álbum que já existam."""
    artist = track_repository.find_artist(db, data.artist)
    if not artist:
        artist = Artist(name=data.artist)
        db.add(artist)
        db.flush()  # gera o id sem encerrar a transação

    album = track_repository.find_album(db, artist.id, data.album)
    if not album:
        album = Album(title=data.album, artist_id=artist.id)
        db.add(album)
    if data.cover_url and not album.cover_image_url:  # não troca capa existente
        album.cover_image_url = str(data.cover_url)

    track = Track(
        title=data.title,
        album=album,
        file_url=str(data.file_url),
        duration_seconds=data.duration_seconds,
        created_by=user.id,
    )
    db.add(track)
    db.commit()  # artista, álbum e música são salvos juntos, ou nada é salvo
    return to_response(track)


def delete_track(db: Session, track_id: int) -> list[str]:
    """Remove a faixa e os arquivos que só ela usava. Devolve os avisos."""
    track = db.get(Track, track_id)
    if not track:
        raise NotFoundError("Música não encontrada")

    album = track.album
    files = [(track.file_url, track_repository.audio_in_use)]

    track_repository.delete_links(db, track.id)
    db.delete(track)
    db.flush()

    # A capa é do álbum: só sai junto com a última faixa dele
    if album and not track_repository.album_has_tracks(db, album.id):
        artist = album.artist
        if album.cover_image_url:
            files.append((album.cover_image_url, track_repository.cover_in_use))
        db.delete(album)
        db.flush()
        if artist and not track_repository.artist_has_albums(db, artist.id):
            db.delete(artist)
            db.flush()

    # Outro registro pode apontar para o mesmo arquivo: nesse caso ele fica
    orphans = []
    for url, in_use in files:
        asset = cloudinary.parse_url(url)
        if asset and not in_use(db, asset[1]):
            orphans.append(asset)
    db.commit()

    # Só depois do commit: se o banco falhar, nenhum arquivo é perdido
    return [
        f"Não foi possível apagar do Cloudinary: {resource_type}/{public_id}"
        for resource_type, public_id in orphans
        if not cloudinary.destroy(resource_type, public_id)
    ]
