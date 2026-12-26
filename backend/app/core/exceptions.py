class AppError(Exception):
    """Erro de negócio. O main.py o transforma em resposta HTTP."""

    status_code = 400

    def __init__(self, detail: str):
        super().__init__(detail)
        self.detail = detail


class NotFoundError(AppError):
    status_code = 404


class FileTooLargeError(AppError):
    status_code = 413


class UnsupportedFileError(AppError):
    status_code = 415


class UploadError(AppError):
    status_code = 500
