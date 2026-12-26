from sqlalchemy import BigInteger, Column, String

from app.core.database import Base


def _username(context):
    return context.get_current_parameters()["username"]


class User(Base):
    __tablename__ = "users"

    id = Column(BigInteger, primary_key=True)
    username = Column(String, nullable=False, unique=True)
    password_hash = Column(String, nullable=False)
    role = Column(String, nullable=False, default="USER")
    display_name = Column(String, default=_username)
    bio = Column(String)
    photo_url = Column(String)
