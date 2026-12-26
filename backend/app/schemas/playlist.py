from typing import Annotated

from pydantic import BaseModel, StringConstraints

from app.schemas.track import TrackResponse


class PlaylistCreate(BaseModel):
    name: Annotated[
        str, StringConstraints(strip_whitespace=True, min_length=1, max_length=60)
    ]
    color: str
    tracks: list[int]


class PlaylistCreated(BaseModel):
    message: str
    id: int


class PlaylistSummary(BaseModel):
    id: int
    title: str
    color: str | None
    tracks: int


class PlaylistDetail(BaseModel):
    id: int
    title: str
    color: str | None
    songs: list[TrackResponse]
