from sqlalchemy import (
    BigInteger,
    Column,
    Date,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    String,
    func,
)
from sqlalchemy.orm import relationship

from app.core.database import Base


class Artist(Base):
    __tablename__ = "artists"

    id = Column(BigInteger, primary_key=True)
    name = Column(String, nullable=False)
    bio = Column(String)
    image_url = Column(String)


class Category(Base):
    __tablename__ = "categories"

    id = Column(BigInteger, primary_key=True)
    name = Column(String, nullable=False, unique=True)


class Album(Base):
    __tablename__ = "albums"

    id = Column(BigInteger, primary_key=True)
    title = Column(String, nullable=False)
    artist_id = Column(BigInteger, ForeignKey("artists.id"))
    release_date = Column(Date)
    cover_image_url = Column(String)

    artist = relationship("Artist")


class Track(Base):
    __tablename__ = "tracks"

    id = Column(BigInteger, primary_key=True)
    title = Column(String, nullable=False)
    album_id = Column(BigInteger, ForeignKey("albums.id"))
    category_id = Column(BigInteger, ForeignKey("categories.id"))
    file_url = Column(String, nullable=False)
    duration_seconds = Column(Integer)
    created_at = Column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    created_by = Column(
        BigInteger, ForeignKey("users.id", name="fk_tracks_created_by_users")
    )

    album = relationship("Album")


# Nomes únicos sem diferenciar maiúsculas
Index("uq_artists_name_lower", func.lower(Artist.name), unique=True)
Index(
    "uq_albums_artist_title_lower",
    Album.artist_id,
    func.lower(Album.title),
    unique=True,
)
