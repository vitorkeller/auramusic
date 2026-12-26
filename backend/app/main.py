from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

from app.api.routes import auth, favorites, playlists, profile, tracks, uploads
from app.core.csrf import check_origin
from app.core.exceptions import AppError

app = FastAPI(title="AuraMusic API")

app.middleware("http")(check_origin)


@app.exception_handler(AppError)
def handle_app_error(request: Request, error: AppError):
    return JSONResponse(status_code=error.status_code, content={"detail": error.detail})


for module in (auth, tracks, favorites, playlists, profile, uploads):
    app.include_router(module.router)
