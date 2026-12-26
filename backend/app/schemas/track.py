from typing import Annotated, Literal

from pydantic import AnyUrl, BaseModel, Field, StringConstraints, UrlConstraints

Name = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=120)
]
# Só https: o navegador bloqueia áudio e imagem em http num site https
HttpsUrl = Annotated[AnyUrl, UrlConstraints(allowed_schemes=["https"], max_length=500)]


class TrackCreate(BaseModel):
    title: Name
    artist: Name
    album: Name = "Single"
    duration_seconds: Annotated[int, Field(ge=1, le=36_000)]
    file_url: HttpsUrl
    cover_url: HttpsUrl | None = None


class UploadRequest(BaseModel):
    kind: Literal["audio", "cover"]


class UploadSignature(BaseModel):
    upload_url: str
    fields: dict[str, str]  # enviados junto com o arquivo


class TrackResponse(BaseModel):
    id: int
    title: str
    artist: str
    album: str
    duration: str
    cover: str | None
    file_url: str


class TrackDeleted(BaseModel):
    message: str
    warnings: list[str]  # arquivos que ficaram no Cloudinary


class TrackPage(BaseModel):
    items: list[TrackResponse]
    total: int  # quantidade que atende à busca, contando todas as páginas
