import pytest

from app.models import Album, Artist, Track


@pytest.fixture(scope="module")
def catalog(test_db):
    artist = Artist(name="Banda Zulu")
    test_db.add(artist)
    test_db.commit()

    album = Album(title="Disco Quasar", artist_id=artist.id)
    test_db.add(album)
    test_db.commit()

    for title in ("Kiwi Um", "Kiwi Dois", "100% Kiwi"):
        test_db.add(Track(title=title, album_id=album.id, file_url="http://t/a.mp3"))
    test_db.commit()


def search(client, auth_headers, **params):
    response = client.get("/api/tracks", params=params, headers=auth_headers)
    assert response.status_code == 200
    return response.json()


@pytest.mark.parametrize("term", ["kiwi", "ZULU", "quasar", "  Zulu  "])
def test_search_by_title_artist_or_album(client, auth_headers, catalog, term):
    assert search(client, auth_headers, q=term)["total"] == 3


def test_search_without_results(client, auth_headers, catalog):
    assert search(client, auth_headers, q="inexistente") == {"items": [], "total": 0}


def test_wildcards_are_plain_text(client, auth_headers, catalog):
    data = search(client, auth_headers, q="100%")
    assert [t["title"] for t in data["items"]] == ["100% Kiwi"]
    assert search(client, auth_headers, q="_iwi")["total"] == 0


def test_pagination(client, auth_headers, catalog):
    data = search(client, auth_headers, q="zulu", limit=2, offset=2)
    assert data["total"] == 3
    assert [t["title"] for t in data["items"]] == ["100% Kiwi"]


@pytest.mark.parametrize("params", [{"limit": 0}, {"limit": 101}, {"offset": -1}])
def test_invalid_pagination(client, auth_headers, params):
    response = client.get("/api/tracks", params=params, headers=auth_headers)
    assert response.status_code == 422
