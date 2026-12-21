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
        allow_methods=["GET", "POST"],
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
