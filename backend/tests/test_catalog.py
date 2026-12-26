import pytest

from app.cli import promote
from app.core.config import get_settings
from app.core.security import create_access_token, hash_password
from app.models import Album, Artist, Track, User

SONG = {
    "title": "Nova Aurora",
    "artist": "Coletivo Teste",
    "album": "Primeiro Disco",
    "duration_seconds": 95,
    "file_url": "https://exemplo.com/a.mp3",
}


def headers_for(user):
    return {"Cookie": f"session={create_access_token(user.username, user.role)}"}


@pytest.fixture
def admin(test_db):
    user = User(username="chefe", password_hash=hash_password("senha123"))
    test_db.add(user)
    test_db.commit()
    assert promote(test_db, "chefe")
    yield headers_for(user)
    # apaga o que o teste cadastrou, para não mudar as contagens dos outros
    test_db.query(Track).filter_by(created_by=user.id).delete()
    artist = test_db.query(Artist).filter_by(name=SONG["artist"]).first()
    if artist:
        test_db.query(Album).filter_by(artist_id=artist.id).delete()
        test_db.delete(artist)
    test_db.delete(user)
    test_db.commit()


def create(client, headers, **changes):
    return client.post("/api/tracks", json={**SONG, **changes}, headers=headers)


def test_only_admin_can_register(client, auth_headers):
    assert create(client, {}).status_code == 401
    assert create(client, auth_headers).status_code == 403
    response = client.post(
        "/api/uploads/signature", json={"kind": "audio"}, headers=auth_headers
    )
    assert response.status_code == 403


def test_artist_and_album_are_reused(client, admin, test_db):
    first = create(client, admin)
    assert first.status_code == 200
    assert first.json()["duration"] == "1:35"
    assert first.json()["cover"].startswith("from-")  # sem capa

    cover = "https://exemplo.com/capa.jpg"
    second = create(
        client,
        admin,
        title="Outra",
        artist="  coletivo TESTE ",
        album="primeiro disco",
        cover_url=cover,
    )
    assert second.json()["artist"] == SONG["artist"]
    assert second.json()["cover"] == cover
    artist = test_db.query(Artist).filter_by(name=SONG["artist"]).one()
    assert test_db.query(Album).filter_by(artist_id=artist.id).count() == 1


@pytest.mark.parametrize(
    "changes",
    [
        {"title": "   "},
        {"duration_seconds": 0},
        {"file_url": "http://exemplo.com/a.mp3"},
        {"cover_url": "javascript:alert(1)"},
    ],
)
def test_invalid_data(client, admin, changes):
    assert create(client, admin, **changes).status_code == 422


def test_recent_tracks_come_first(client, admin, test_track):
    create(client, admin)
    response = client.get("/api/tracks?sort=recent&limit=1", headers=admin)
    assert response.json()["items"][0]["title"] == SONG["title"]


def test_upload_signature(client, admin, monkeypatch):
    settings = get_settings()
    monkeypatch.setattr(settings, "cloudinary_url", "cloudinary://chave:segredo@nuvem")
    response = client.post(
        "/api/uploads/signature", json={"kind": "audio"}, headers=admin
    )
    assert response.status_code == 200
    data = response.json()
    assert data["upload_url"].endswith("/nuvem/video/upload")
    assert data["fields"]["api_key"] == "chave"
    assert data["fields"]["signature"]
    assert "segredo" not in response.text

    monkeypatch.setattr(settings, "cloudinary_url", None)
    response = client.post(
        "/api/uploads/signature", json={"kind": "cover"}, headers=admin
    )
    assert response.status_code == 500


def test_promote_unknown_user(test_db):
    assert promote(test_db, "ninguem") is False
