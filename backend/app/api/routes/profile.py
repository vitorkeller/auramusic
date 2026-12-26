from fastapi import APIRouter, UploadFile

from app.api.deps import CurrentUser, DbSession
from app.schemas.profile import PhotoResponse, ProfileResponse, ProfileUpdate
from app.services import profile as profile_service

router = APIRouter(prefix="/api/profile", tags=["Profile"])


@router.get("", response_model=ProfileResponse)
def get_profile(db: DbSession, user: CurrentUser):
    return profile_service.get_profile(db, user)


@router.put("")
def update_profile(data: ProfileUpdate, db: DbSession, user: CurrentUser):
    profile_service.update_profile(db, user, data)
    return {"message": "Perfil atualizado com sucesso"}


@router.post("/photo", response_model=PhotoResponse)
def upload_photo(file: UploadFile, db: DbSession, user: CurrentUser):
    url = profile_service.update_photo(
        db, user, file.file, file.content_type, file.size
    )
    return {"photo_url": url}
