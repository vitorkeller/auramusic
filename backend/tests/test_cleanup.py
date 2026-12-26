from itertools import count

import cloudinary.uploader
import pytest

from app.core.config import get_settings
from app.core.security import create_access_token
from app.integrations import cloudinary as integration
from app.models import (
    Album,
    Artist,
    FavoriteTrack,
    Playlist,
    PlaylistTrack,
    Track,
    User,
)

BASE = "https://res.cloudinary.com/demo"
numbers = count(1)


@pytest.fixture
def destroyed(monkeypatch):
    """Simula o Cloudinary e anota o que seria apagado."""
    calls = []

    def fake_destroy(public_id, resource_type, invalidate):
        calls.append((resource_type, public_id))
        return {"result": "ok"}

    monkeypatch.setattr(get_settings(), "cloudinary_url", "cloudinary://k:s@demo")
    monkeypatch.setattr(cloudinary.uploader, "destroy", fake_destroy)
    return calls


def make_user(db, role):
    user = User(username=f"limpeza{next(numbers)}", password_hash="x", role=role)
    db.add(user)
    db.commit()
    return user


def cookie(user):
    return {"Cookie": f"session={create_access_token(user.username, user.role)}"}


def make_album(db, cover=f"{BASE}/image/upload/v1/auramusic/covers/capa.jpg"):
    n = next(numbers)
    album = Album(
        title=f"Álbum {n}",
        artist=Artist(name=f"Artista limpeza {n}"),
        cover_image_url=cover and cover.replace("capa", f"capa{n}"),
    )
    db.add(album)
    db.commit()
    return album


def make_track(db, album, url=None):
    n = next(numbers)
    url = url or f"{BASE}/video/upload/v1/auramusic/tracks/audio{n}.mp3"
    track = Track(title=f"Faixa {n}", album=album, file_url=url)
    db.add(track)
    db.commit()
    return track


@pytest.mark.parametrize(
    "url, expected",
    [
        (
            f"{BASE}/video/upload/v12/auramusic/tracks/a.mp3",
            ("video", "auramusic/tracks/a"),
        ),
        (f"{BASE}/image/upload/c_fill,w_200/v12/pasta/c.d.png", ("image", "pasta/c.d")),
        ("https://res.cloudinary.com/outra/video/upload/v1/a.mp3", None),
        ("https://exemplo.com/demo/video/upload/v1/a.mp3", None),
    ],
)
def test_parse_url(destroyed, url, expected):
    assert integration.parse_url(url) == expected


def test_user_cannot_delete_track(client, test_db, destroyed):
    track = make_track(test_db, make_album(test_db))
    response = client.delete(
        f"/api/tracks/{track.id}", headers=cookie(make_user(test_db, "USER"))
    )
    assert response.status_code == 403
    assert destroyed == []


def test_delete_unknown_track(client, test_db, destroyed):
    admin = make_user(test_db, "ADMIN")
    assert client.delete("/api/tracks/999999", headers=cookie(admin)).status_code == 404


def test_delete_last_track_removes_files_and_links(client, test_db, destroyed):
    admin = make_user(test_db, "ADMIN")
    album = make_album(test_db)
    track = make_track(test_db, album)
    playlist = Playlist(name="P", user_id=admin.id)
    test_db.add(playlist)
    test_db.commit()
    test_db.add_all(
        [
            FavoriteTrack(user_id=admin.id, track_id=track.id),
            PlaylistTrack(playlist_id=playlist.id, track_id=track.id),
        ]
    )
    test_db.commit()
    ids = track.id, album.id, album.artist_id

    response = client.delete(f"/api/tracks/{track.id}", headers=cookie(admin))

    assert response.status_code == 200
    assert response.json()["warnings"] == []
    assert [kind for kind, _ in destroyed] == ["video", "image"]
    test_db.expire_all()
    assert test_db.get(Track, ids[0]) is None
    assert test_db.get(Album, ids[1]) is None
    assert test_db.get(Artist, ids[2]) is None
    assert test_db.query(FavoriteTrack).filter_by(track_id=ids[0]).count() == 0
    assert test_db.query(PlaylistTrack).filter_by(track_id=ids[0]).count() == 0


def test_delete_keeps_shared_cover_and_audio(client, test_db, destroyed):
    admin = make_user(test_db, "ADMIN")
    album = make_album(test_db)
    first = make_track(test_db, album)
    make_track(test_db, album, url=first.file_url)

    assert (
        client.delete(f"/api/tracks/{first.id}", headers=cookie(admin)).status_code
        == 200
    )
    assert destroyed == []


def test_cloudinary_failure_becomes_warning(client, test_db, destroyed, monkeypatch):
    def fail(*args, **kwargs):
        raise RuntimeError("fora do ar")

    monkeypatch.setattr(cloudinary.uploader, "destroy", fail)
    track = make_track(test_db, make_album(test_db, cover=None))

    response = client.delete(
        f"/api/tracks/{track.id}", headers=cookie(make_user(test_db, "ADMIN"))
    )

    assert response.status_code == 200
    assert len(response.json()["warnings"]) == 1


@pytest.mark.parametrize(
    "old, expected",
    [
        (f"{BASE}/image/upload/v1/antiga/foto.jpg", [("image", "antiga/foto")]),
        ("mesmo-arquivo", []),  # sobrescrito pelo envio: não pode ser apagado
        ("https://exemplo.com/foto.jpg", []),
        (None, []),
    ],
)
def test_new_photo_discards_the_old_one(
    client, test_db, destroyed, monkeypatch, old, expected
):
    user = make_user(test_db, "USER")
    path = f"{BASE}/image/upload/v%s/auramusic/avatars/user_{user.id}.png"
    user.photo_url = path % 1 if old == "mesmo-arquivo" else old
    test_db.commit()
    monkeypatch.setattr(integration, "upload_image", lambda file, public_id: path % 2)

    response = client.post(
        "/api/profile/photo",
        headers=cookie(user),
        files={"file": ("f.png", b"x", "image/png")},
    )

    assert response.status_code == 200
    assert response.json()["photo_url"] == path % 2
    assert destroyed == expected


def test_register_uses_username_and_name_is_locked(client, test_db):
    body = {"username": "nomefixo", "password": "senha12345"}
    assert client.post("/api/auth/register", json=body).status_code in (200, 201)
    headers = cookie(test_db.query(User).filter_by(username="nomefixo").one())

    client.put(
        "/api/profile", headers=headers, json={"display_name": "Outro", "bio": "oi"}
    )

    data = client.get("/api/profile", headers=headers).json()
    assert (data["display_name"], data["bio"]) == ("nomefixo", "oi")
