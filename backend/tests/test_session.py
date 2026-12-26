def login(client, test_user):
    return client.post(
        "/api/auth/login", json={"username": "usuarioteste", "password": "senha123"}
    )


def test_cookie_keeps_the_session_until_logout(client, test_user):
    assert login(client, test_user).status_code == 200
    assert client.get("/api/auth/me").json()["username"] == "usuarioteste"

    assert client.post("/api/auth/logout").status_code == 200
    assert client.get("/api/auth/me").status_code == 401


def test_bearer_header_is_no_longer_accepted(client, auth_headers):
    token = auth_headers["Cookie"].removeprefix("session=")
    response = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert response.status_code == 401


def test_post_from_unknown_origin_is_blocked(client, auth_headers):
    headers = {**auth_headers, "Origin": "https://site-malicioso.example"}
    response = client.post("/api/auth/logout", headers=headers)
    assert response.status_code == 403


def test_post_from_allowed_or_same_origin_passes(client):
    for origin in ("http://localhost:3000", "http://testserver"):
        response = client.post("/api/auth/logout", headers={"Origin": origin})
        assert response.status_code == 200
