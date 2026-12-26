# Importar todos aqui registra as tabelas no Base.metadata (usado pelo Alembic e pelos testes)
from app.models.favorite import FavoriteTrack
from app.models.playlist import Playlist, PlaylistTrack
from app.models.track import Album, Artist, Category, Track
from app.models.user import User

__all__ = [
    "Album",
    "Artist",
    "Category",
    "FavoriteTrack",
    "Playlist",
    "PlaylistTrack",
    "Track",
    "User",
]
