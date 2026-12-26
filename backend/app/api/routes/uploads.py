from fastapi import APIRouter, Depends

from app.api.deps import require_admin
from app.schemas.track import UploadRequest, UploadSignature
from app.services import upload as upload_service

router = APIRouter(
    prefix="/api/uploads", tags=["Uploads"], dependencies=[Depends(require_admin)]
)


@router.post("/signature", response_model=UploadSignature)
def create_signature(data: UploadRequest):
    return upload_service.sign(data.kind)
