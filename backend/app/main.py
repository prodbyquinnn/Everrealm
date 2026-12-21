"""Everrealm API foundation.

This service deliberately exposes no player-state mutation endpoints yet.
Game commands must not be trusted until their rules have been ported, tested,
and made authoritative on this server.
"""
from __future__ import annotations

import os
from functools import lru_cache
from typing import Any

import jwt
from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jwt import PyJWKClient, PyJWTError
from pydantic import BaseModel

app = FastAPI(
    title="Everrealm API",
    version="0.1.0",
    description="Server-side foundation. Player game-state mutations are not enabled yet.",
)

origins = [
    origin.strip()
    for origin in os.getenv("EVERREALM_CORS_ORIGINS", "").split(",")
    if origin.strip()
]
if origins:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=origins,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "DELETE"],
        allow_headers=["Authorization", "Content-Type"],
    )

bearer = HTTPBearer(auto_error=False)


class PlayerIdentity(BaseModel):
    user_id: str
    email: str | None = None
    role: str = "player"


@lru_cache(maxsize=1)
def _jwks_client() -> PyJWKClient:
    project_url = os.getenv("SUPABASE_URL", "").rstrip("/")
    if not project_url:
        raise RuntimeError("SUPABASE_URL is not configured")
    return PyJWKClient(f"{project_url}/auth/v1/.well-known/jwks.json")


def verify_access_token(token: str) -> dict[str, Any]:
    """Verify a Supabase access token against the project's published JWKS."""
    project_url = os.getenv("SUPABASE_URL", "").rstrip("/")
    if not project_url:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Authentication is not configured",
        )
    try:
        signing_key = _jwks_client().get_signing_key_from_jwt(token)
        header = jwt.get_unverified_header(token)
        algorithm = header.get("alg")
        if algorithm not in {"ES256", "RS256"}:
            raise PyJWTError("Unsupported signing algorithm")
        return jwt.decode(
            token,
            signing_key.key,
            algorithms=[algorithm],
            audience="authenticated",
            issuer=f"{project_url}/auth/v1",
            options={"require": ["exp", "iat", "sub", "iss", "aud"]},
        )
    except (PyJWTError, Exception) as exc:
        # Do not expose token contents, key details, or decoder internals.
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired access token",
            headers={"WWW-Authenticate": "Bearer"},
        ) from exc


def current_player(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
) -> PlayerIdentity:
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required",
            headers={"WWW-Authenticate": "Bearer"},
        )
    claims = verify_access_token(credentials.credentials)
    subject = claims.get("sub")
    if not isinstance(subject, str) or not subject:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid player identity")
    app_metadata = claims.get("app_metadata") or {}
    # Never trust user-editable user_metadata for authorization.
    role = app_metadata.get("role", "player") if isinstance(app_metadata, dict) else "player"
    if role not in {"player", "owner"}:
        role = "player"
    return PlayerIdentity(user_id=subject, email=claims.get("email"), role=role)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "everrealm-api"}


@app.get("/v1/me", response_model=PlayerIdentity)
def who_am_i(player: PlayerIdentity = Depends(current_player)) -> PlayerIdentity:
    """Return the identity proven by the Supabase-signed access token."""
    return player

from datetime import datetime, timezone
import httpx
from pydantic import Field


class SaveCreate(BaseModel):
    slot_number: int = Field(ge=1, le=2)
    slot_name: str = Field(min_length=1, max_length=48)
    save_version: int = Field(ge=1)
    save_data: dict[str, Any]


class SaveUpdate(BaseModel):
    save_version: int = Field(ge=1)
    save_data: dict[str, Any]
    expected_updated_at: datetime


def _save_headers(access_token: str) -> dict[str, str]:
    project_url = os.getenv("SUPABASE_URL", "").rstrip("/")
    anon_key = os.getenv("SUPABASE_ANON_KEY", "")
    if not project_url or not anon_key:
        raise HTTPException(status_code=503, detail="Cloud save storage is not configured")
    return {"apikey": anon_key, "Authorization": f"Bearer {access_token}",
            "Content-Type": "application/json", "Accept": "application/json"}


async def _save_rest(method: str, access_token: str, params: dict[str, str],
                     payload: dict[str, Any] | None = None,
                     prefer: str | None = None) -> list[dict[str, Any]]:
    base = os.getenv("SUPABASE_URL", "").rstrip("/")
    headers = _save_headers(access_token)
    if prefer:
        headers["Prefer"] = prefer
    try:
        async with httpx.AsyncClient(timeout=12.0) as client:
            response = await client.request(method, f"{base}/rest/v1/cloud_saves",
                                            headers=headers, params=params, json=payload)
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=502, detail="Cloud save service is temporarily unavailable") from exc
    if response.status_code >= 400:
        if response.status_code == 409:
            raise HTTPException(status_code=409, detail="That life slot already exists or changed elsewhere")
        if response.status_code in {401, 403}:
            raise HTTPException(status_code=403, detail="Cloud save access was denied")
        raise HTTPException(status_code=502, detail="Cloud save request could not be completed")
    if not response.content:
        return []
    try:
        data = response.json()
    except ValueError as exc:
        raise HTTPException(status_code=502, detail="Cloud save service returned an invalid response") from exc
    return data if isinstance(data, list) else []


def _bearer_token(credentials: HTTPAuthorizationCredentials | None) -> str:
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise HTTPException(status_code=401, detail="Authentication required")
    return credentials.credentials


@app.get("/v1/saves")
async def list_player_saves(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
    player: PlayerIdentity = Depends(current_player),
) -> list[dict[str, Any]]:
    return await _save_rest("GET", _bearer_token(credentials), {
        "select": "id,slot_number,slot_name,save_version,created_at,updated_at",
        "user_id": f"eq.{player.user_id}", "order": "slot_number.asc",
    })


@app.post("/v1/saves", status_code=201)
async def create_player_save(
    save: SaveCreate,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
    player: PlayerIdentity = Depends(current_player),
) -> dict[str, Any]:
    rows = await _save_rest("POST", _bearer_token(credentials), {
        "select": "id,slot_number,slot_name,save_version,created_at,updated_at",
    }, {"user_id": player.user_id, "slot_number": save.slot_number,
        "slot_name": save.slot_name.strip(), "save_version": save.save_version,
        "save_data": save.save_data}, "return=representation")
    if not rows:
        raise HTTPException(status_code=502, detail="Cloud save was not confirmed")
    return rows[0]


@app.get("/v1/saves/{slot_id}")
async def read_player_save(
    slot_id: str,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
    player: PlayerIdentity = Depends(current_player),
) -> dict[str, Any]:
    rows = await _save_rest("GET", _bearer_token(credentials), {
        "select": "id,slot_number,slot_name,save_version,save_data,created_at,updated_at",
        "id": f"eq.{slot_id}", "user_id": f"eq.{player.user_id}", "limit": "1",
    })
    if not rows:
        raise HTTPException(status_code=404, detail="Life slot not found")
    return rows[0]


@app.put("/v1/saves/{slot_id}")
async def update_player_save(
    save: SaveUpdate,
    slot_id: str,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
    player: PlayerIdentity = Depends(current_player),
) -> dict[str, Any]:
    rows = await _save_rest("PATCH", _bearer_token(credentials), {
        "id": f"eq.{slot_id}", "user_id": f"eq.{player.user_id}",
        "updated_at": f"eq.{save.expected_updated_at.isoformat()}",
        "select": "id,slot_number,slot_name,save_version,created_at,updated_at",
    }, {"save_version": save.save_version, "save_data": save.save_data,
        "updated_at": datetime.now(timezone.utc).isoformat()}, "return=representation")
    if not rows:
        raise HTTPException(status_code=409, detail="This life slot changed or no longer exists. Refresh before saving.")
    return rows[0]


@app.delete("/v1/saves/{slot_id}", status_code=204)
async def delete_player_save(
    slot_id: str,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
    player: PlayerIdentity = Depends(current_player),
) -> None:
    rows = await _save_rest("DELETE", _bearer_token(credentials), {
        "id": f"eq.{slot_id}", "user_id": f"eq.{player.user_id}",
    }, prefer="return=representation")
    if not rows:
        raise HTTPException(status_code=404, detail="Life slot not found")
