from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_is_public():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok", "service": "everrealm-api"}


def test_player_identity_requires_authentication():
    response = client.get("/v1/me")
    assert response.status_code == 401
    assert response.json()["detail"] == "Authentication required"
