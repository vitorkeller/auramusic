"""Único arquivo que conhece o SDK do Cloudinary."""

import logging
import re
import time
from typing import BinaryIO
from urllib.parse import unquote, urlparse

import cloudinary
import cloudinary.uploader
import cloudinary.utils

from app.core.config import get_settings
from app.core.exceptions import UploadError

logger = logging.getLogger(__name__)


def _configure() -> None:
    url = get_settings().cloudinary_url  # cloudinary://api_key:api_secret@cloud_name
    if not url:
        raise UploadError("Upload não está configurado")

    parsed = urlparse(url)
    cloudinary.config(
        cloud_name=parsed.hostname,
        api_key=parsed.username,
        api_secret=parsed.password,
        secure=True,
    )


def parse_url(url: str) -> tuple[str, str] | None:
    """(resource_type, public_id) de um arquivo da NOSSA conta, ou None.

    Ex.: https://res.cloudinary.com/<cloud>/video/upload/v1/auramusic/tracks/abc.mp3
    vira ("video", "auramusic/tracks/abc").
    """
    ours = urlparse(get_settings().cloudinary_url or "").hostname
    parsed = urlparse(url)
    parts = unquote(parsed.path).strip("/").split("/")
    if parsed.hostname != "res.cloudinary.com" or len(parts) < 4:
        return None

    cloud, resource_type, delivery, *rest = parts
    # Outra conta nunca é apagada, mesmo que tenha um public_id igual a um nosso
    if not ours or cloud.lower() != ours or delivery != "upload":
        return None
    if resource_type not in ("image", "video", "raw"):
        return None

    # O que vem antes da versão (v123) são transformações
    for index, part in enumerate(rest):
        if re.fullmatch(r"v\d+", part):
            rest = rest[index + 1 :]
            break

    public_id = "/".join(rest)
    if resource_type != "raw":  # só em "raw" a extensão faz parte do id
        public_id = re.sub(r"\.[^./]+$", "", public_id)
    return (resource_type, public_id) if public_id else None


def destroy(resource_type: str, public_id: str) -> bool:
    """Apaga o arquivo. Nunca levanta erro: registra no log e devolve False."""
    try:
        _configure()
        result = cloudinary.uploader.destroy(
            public_id, resource_type=resource_type, invalidate=True  # limpa o CDN
        )
    except Exception:
        logger.exception("Falha ao apagar %s/%s", resource_type, public_id)
        return False

    status = result.get("result")
    if status not in ("ok", "not found"):
        logger.error("Cloudinary não apagou %s/%s: %s", resource_type, public_id, result)
        return False
    if status == "not found":
        logger.warning("Arquivo já não existia: %s/%s", resource_type, public_id)
    return True


def upload_image(file: BinaryIO, public_id: str) -> str:
    """Envia a imagem e devolve a URL pública."""
    _configure()
    try:
        result = cloudinary.uploader.upload(
            file, public_id=public_id, overwrite=True, resource_type="image"
        )
    except Exception as error:
        logger.exception("Erro no upload para o Cloudinary")
        raise UploadError("Erro ao fazer upload da imagem") from error
    return result["secure_url"]


def sign_upload(
    resource_type: str, folder: str, allowed_formats: str
) -> tuple[str, dict[str, str]]:
    """Autoriza o navegador a enviar um arquivo direto, sem ver o api_secret."""
    _configure()
    config = cloudinary.config()
    params = {
        "allowed_formats": allowed_formats,
        "folder": folder,
        "timestamp": str(int(time.time())),  # a assinatura vale por 1 hora
    }
    signature = cloudinary.utils.api_sign_request(params, config.api_secret)
    url = f"https://api.cloudinary.com/v1_1/{config.cloud_name}/{resource_type}/upload"
    return url, {**params, "api_key": config.api_key, "signature": signature}
