from fastapi.testclient import TestClient
from pydantic import ValidationError

from app.main import SaveCreate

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


def test_cloud_saves_require_authentication():
    response = client.get("/v1/saves")
    assert response.status_code == 401


def test_cloud_save_create_requires_authentication():
    response = client.post("/v1/saves", json={
        "slot_number": 1,
        "slot_name": "Test",
        "save_version": 1,
        "save_data": {"version": 1},
    })
    assert response.status_code == 401


def test_cloud_save_rejects_slot_outside_supported_range():
    try:
        SaveCreate(
            slot_number=3,
            slot_name="Third life",
            save_version=1,
            save_data={"version": 1},
        )
    except ValidationError:
        return
    raise AssertionError("Slot number 3 must be rejected")
