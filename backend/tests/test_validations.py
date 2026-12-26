def test_register_rejects_short_password(client):
    response = client.post(
        "/api/auth/register", json={"username": "curta", "password": "123"}
    )
    assert response.status_code == 422


def test_favorite_unknown_track(client, auth_headers):
    response = client.post("/api/favorites/999999", headers=auth_headers)
    assert response.status_code == 404


def test_playlist_with_unknown_track_is_not_saved(client, auth_headers):
    before = client.get("/api/playlists", headers=auth_headers).json()
    response = client.post(
        "/api/playlists",
        headers=auth_headers,
        json={
            "name": "Inválida",
            "color": "from-blue-600 to-indigo-900",
            "tracks": [999999],
        },
    )
    assert response.status_code == 404
    assert client.get("/api/playlists", headers=auth_headers).json() == before


def test_upload_rejects_non_image(client, auth_headers):
    files = {"file": ("nota.txt", b"texto", "text/plain")}
    response = client.post("/api/profile/photo", headers=auth_headers, files=files)
    assert response.status_code == 415


def test_token_of_missing_user(client):
    from app.core.security import create_access_token

    token = create_access_token("fantasma", "USER")
    response = client.get("/api/profile", headers={"Cookie": f"session={token}"})
    assert response.status_code == 401


def test_login_with_oversized_password(client):
    response = client.post(
        "/api/auth/login", json={"username": "usuarioteste", "password": "a" * 100}
    )
    assert response.status_code == 400
