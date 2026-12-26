from typing import BinaryIO

from sqlalchemy.orm import Session

from app.core.exceptions import FileTooLargeError, UnsupportedFileError
from app.integrations import cloudinary
from app.models import User
from app.repositories import favorite as favorite_repository
from app.repositories import playlist as playlist_repository
from app.schemas.profile import ProfileResponse, ProfileUpdate

ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp", "image/gif"}
MAX_PHOTO_BYTES = 10 * 1024 * 1024  # mesmo limite do frontend


def get_profile(db: Session, user: User) -> ProfileResponse:
    return ProfileResponse(
        display_name=user.display_name,
        bio=user.bio,
        photo_url=user.photo_url,
        playlist_count=playlist_repository.count_by_user(db, user.id),
        liked_count=favorite_repository.count_by_user(db, user.id),
    )


def update_profile(db: Session, user: User, data: ProfileUpdate) -> None:
    user.bio = data.bio
    db.commit()


def update_photo(
    db: Session, user: User, file: BinaryIO, content_type: str | None, size: int
) -> str:
    if content_type not in ALLOWED_IMAGE_TYPES:
        raise UnsupportedFileError("Envie uma imagem JPEG, PNG, WebP ou GIF")
    if size > MAX_PHOTO_BYTES:
        raise FileTooLargeError("A imagem deve ter no máximo 10 MB")

    old_url = user.photo_url
    user.photo_url = cloudinary.upload_image(file, f"auramusic/avatars/user_{user.id}")
    db.commit()
    if old_url:
        _discard_photo(old_url, user.photo_url)
    return user.photo_url


def _discard_photo(old_url: str, new_url: str) -> None:
    """Apaga a foto anterior. Falhar aqui não desfaz a troca (fica só no log)."""
    old = cloudinary.parse_url(old_url)
    # Mesmo public_id: o envio já sobrescreveu, e apagar removeria a foto NOVA
    if old and old != cloudinary.parse_url(new_url):
        cloudinary.destroy(*old)
