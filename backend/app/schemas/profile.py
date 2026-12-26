from typing import Annotated

from pydantic import BaseModel, StringConstraints


class ProfileUpdate(BaseModel):
    # Sem display_name: o nome é o username. Se vier no corpo, é ignorado
    bio: Annotated[str, StringConstraints(max_length=300)]


class ProfileResponse(BaseModel):
    display_name: str | None
    bio: str | None
    photo_url: str | None
    playlist_count: int
    liked_count: int


class PhotoResponse(BaseModel):
    photo_url: str
