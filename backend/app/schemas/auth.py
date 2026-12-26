from typing import Annotated

from pydantic import BaseModel, StringConstraints, field_validator

Username = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=3, max_length=30)
]


class LoginRequest(BaseModel):
    username: Annotated[str, StringConstraints(strip_whitespace=True)]
    password: str


class RegisterRequest(BaseModel):
    username: Username
    password: Annotated[str, StringConstraints(min_length=8)]

    @field_validator("password")
    @classmethod
    def password_fits_bcrypt(cls, value: str) -> str:
        # O bcrypt só considera os primeiros 72 bytes
        if len(value.encode()) > 72:
            raise ValueError("A senha deve ter no máximo 72 bytes")
        return value


class UserResponse(BaseModel):
    username: str
    role: str


class RegisterResponse(BaseModel):
    message: str
    username: str
