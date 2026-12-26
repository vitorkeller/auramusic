from app.integrations import cloudinary
from app.schemas.track import UploadSignature

# tipo pedido: (resource_type no Cloudinary, pasta, formatos aceitos)
_KINDS = {
    "audio": ("video", "auramusic/tracks", "mp3,m4a,ogg,wav,flac"),  # áudio é "video"
    "cover": ("image", "auramusic/covers", "jpg,png,webp"),
}


def sign(kind: str) -> UploadSignature:
    url, fields = cloudinary.sign_upload(*_KINDS[kind])
    return UploadSignature(upload_url=url, fields=fields)
