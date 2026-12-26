import pytest

from app.core.security import create_access_token, hash_password
from app.models import PlaylistTrack, Track, User


@pytest.fixture
def second_track(test_db, test_track):
    track = Track(
        title="Segunda Faixa",
        album_id=test_track.album_id,
        file_url="http://teste.com/2.mp3",
        duration_seconds=90,
    )
    test_db.add(track)
    test_db.commit()
    yield track
    test_db.query(PlaylistTrack).filter_by(track_id=track.id).delete()
    test_db.delete(track)
    test_db.commit()


@pytest.fixture
def playlist_url(client, auth_headers):
    """Playlist vazia, apagada no fim para não afetar os outros testes."""
    response = client.post(
        "/api/playlists",
        headers=auth_headers,
        json={"name": "Edição", "color": "x", "tracks": []},
    )
    url = f"/api/playlists/{response.json()['id']}"
    yield url
    client.delete(url, headers=auth_headers)


@pytest.fixture
def intruder_headers(test_db):
    user = User(username="intruso", password_hash=hash_password("senha123"))
    test_db.add(user)
    test_db.commit()
    yield {"Cookie": f"session={create_access_token(user.username, 'USER')}"}
    test_db.delete(user)
    test_db.commit()


def song_ids(client, url, headers):
    return [s["id"] for s in client.get(url, headers=headers).json()["songs"]]


def test_add_keeps_the_order_of_addition(
    client, auth_headers, playlist_url, test_track, second_track
):
    # a de id maior entra primeiro, para a ordem não coincidir com a dos ids
    for track in (second_track, test_track):
        response = client.post(
            f"{playlist_url}/tracks/{track.id}", headers=auth_headers
        )
        assert response.status_code == 200

    ids = song_ids(client, playlist_url, auth_headers)
    assert ids == [second_track.id, test_track.id]


def test_add_and_remove_twice_is_harmless(
    client, auth_headers, playlist_url, test_track
):
    url = f"{playlist_url}/tracks/{test_track.id}"
    assert client.post(url, headers=auth_headers).status_code == 200
    assert client.post(url, headers=auth_headers).status_code == 200
    assert song_ids(client, playlist_url, auth_headers) == [test_track.id]

    assert client.delete(url, headers=auth_headers).status_code == 200
    assert client.delete(url, headers=auth_headers).status_code == 200
    assert song_ids(client, playlist_url, auth_headers) == []


def test_add_unknown_track(client, auth_headers, playlist_url):
    response = client.post(f"{playlist_url}/tracks/999999", headers=auth_headers)
    assert response.status_code == 404


def test_only_the_owner_can_edit(
    client, auth_headers, intruder_headers, playlist_url, test_track
):
    url = f"{playlist_url}/tracks/{test_track.id}"
    assert client.post(url, headers=intruder_headers).status_code == 404

    client.post(url, headers=auth_headers)
    assert client.delete(url, headers=intruder_headers).status_code == 404
    assert song_ids(client, playlist_url, auth_headers) == [test_track.id]


def test_edit_requires_login(client, playlist_url, test_track):
    url = f"{playlist_url}/tracks/{test_track.id}"
    assert client.post(url).status_code == 401
    assert client.delete(url).status_code == 401
