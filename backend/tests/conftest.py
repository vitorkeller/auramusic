import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
from sqlalchemy.ext.compiler import compiles
from sqlalchemy import BigInteger
import os

# Valores só para teste; precisam existir antes de importar a aplicação
os.environ.setdefault("DATABASE_URL", "postgresql://test:test@localhost/test")
os.environ.setdefault("SECRET_KEY", "chave-exclusiva-para-testes-com-32-bytes")
# O TestClient usa http, e um cookie Secure não seria devolvido
os.environ["COOKIE_SECURE"] = "false"
from app.main import app
from app.core.database import Base
from app.api.deps import get_db
from app.core.security import create_access_token, hash_password
from app.models import Album, Artist, Track, User


@compiles(BigInteger, "sqlite")
def compile_big_integer(element, compiler, **kw):
    return "INTEGER"


SQLALCHEMY_DATABASE_URL = "sqlite:///:memory:"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base.metadata.create_all(bind=engine)


def override_get_db():
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db


@pytest.fixture(scope="session")
def client():
    with TestClient(app) as c:
        yield c


@pytest.fixture(autouse=True)
def clear_cookies(client):
    client.cookies.clear()  # um login feito em um teste não vaza para o próximo


@pytest.fixture(scope="session")
def test_db():
    db = TestingSessionLocal()
    yield db
    db.close()


@pytest.fixture(scope="session")
def test_user(test_db):
    user = User(
        username="usuarioteste", password_hash=hash_password("senha123"), role="USER"
    )
    test_db.add(user)
    test_db.commit()
    test_db.refresh(user)
    return user


@pytest.fixture(scope="session")
def auth_headers(test_user):
    token = create_access_token(test_user.username, test_user.role)
    return {"Cookie": f"session={token}"}


@pytest.fixture(scope="session")
def test_track(test_db):
    artist = Artist(name="Artista Teste")
    test_db.add(artist)
    test_db.commit()

    album = Album(title="Album Teste", artist_id=artist.id)
    test_db.add(album)
    test_db.commit()

    track = Track(
        title="Música Teste",
        album_id=album.id,
        file_url="http://teste.com/som.mp3",
        duration_seconds=120,
    )
    test_db.add(track)
    test_db.commit()
    test_db.refresh(track)

    return track
