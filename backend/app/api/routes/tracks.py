from typing import Annotated, Literal

from fastapi import APIRouter, Depends, Query

from app.api.deps import AdminUser, DbSession, get_current_user
from app.schemas.track import TrackCreate, TrackDeleted, TrackPage, TrackResponse
from app.services import track as track_service

router = APIRouter(
    prefix="/api/tracks", tags=["Tracks"], dependencies=[Depends(get_current_user)]
)


@router.get("", response_model=TrackPage)
def list_tracks(
    db: DbSession,
    q: Annotated[str, Query(max_length=100)] = "",
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
    offset: Annotated[int, Query(ge=0)] = 0,
    sort: Literal["id", "recent"] = "id",
):
    return track_service.search_tracks(db, q, limit, offset, sort == "recent")


@router.post("", response_model=TrackResponse)
def create_track(data: TrackCreate, db: DbSession, user: AdminUser):
    return track_service.create_track(db, user, data)


@router.delete("/{track_id}", response_model=TrackDeleted)
def delete_track(track_id: int, db: DbSession, user: AdminUser):
    warnings = track_service.delete_track(db, track_id)
    return {"message": "Música removida", "warnings": warnings}
