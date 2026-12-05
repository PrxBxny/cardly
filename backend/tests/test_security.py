def test_security_headers_present(client):
    resp = client.get("/api/health")
    assert resp.status_code == 200
    assert resp.headers["x-content-type-options"] == "nosniff"
    assert resp.headers["x-frame-options"] == "DENY"
    assert resp.headers["referrer-policy"] == "strict-origin-when-cross-origin"


def test_me_requires_valid_token(client):
    resp_no_token = client.get("/api/me")
    assert resp_no_token.status_code == 401

    resp_bad_token = client.get(
        "/api/me",
        headers={"Authorization": "Bearer invalid.jwt.token"},
    )
    assert resp_bad_token.status_code == 401


def test_user_responses_never_expose_password_hash(client):
    reg = client.post(
        "/api/auth/register",
        json={
            "email": "sec@example.com",
            "name": "Sec User",
            "password": "password123",
        },
    )
    assert reg.status_code == 201
    reg_data = reg.json()
    assert "password_hash" not in reg_data
    assert "password" not in reg_data

    login = client.post(
        "/api/auth/login",
        json={"email": "sec@example.com", "password": "password123"},
    )
    token = login.json()["access_token"]

    me = client.get("/api/me", headers={"Authorization": f"Bearer {token}"})
    assert me.status_code == 200
    me_data = me.json()
    assert "password_hash" not in me_data
    assert "password" not in me_data
