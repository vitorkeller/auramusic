from datetime import datetime, timezone

from sqlalchemy import BigInteger, Column, DateTime, ForeignKey, String

from app.core.database import Base


class Playlist(Base):
    __tablename__ = "playlists"

    id = Column(BigInteger, primary_key=True)
    name = Column(String, nullable=False)
    color = Column(String)
    user_id = Column(BigInteger, ForeignKey("users.id"), nullable=False, index=True)
    created_at = Column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )


class PlaylistTrack(Base):
    __tablename__ = "playlist_tracks"

    playlist_id = Column(BigInteger, ForeignKey("playlists.id"), primary_key=True)
    track_id = Column(BigInteger, ForeignKey("tracks.id"), primary_key=True)
    added_at = Column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )
