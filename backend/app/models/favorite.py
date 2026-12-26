from datetime import datetime, timezone

from sqlalchemy import BigInteger, Column, DateTime, ForeignKey

from app.core.database import Base


class FavoriteTrack(Base):
    __tablename__ = "favorite_tracks"

    user_id = Column(BigInteger, ForeignKey("users.id"), primary_key=True)
    track_id = Column(BigInteger, ForeignKey("tracks.id"), primary_key=True)
    added_at = Column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )
