import hmac
from typing import Annotated

from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from itsdangerous import BadSignature, SignatureExpired, URLSafeTimedSerializer

from .config import settings

bearer = HTTPBearer(auto_error=False)


def _serializer():
    if len(settings.secret_key) < 32:
        raise HTTPException(status_code=503, detail="Admin authentication is not configured. Set a SECRET_KEY of at least 32 characters.")
    return URLSafeTimedSerializer(settings.secret_key, salt="health-awareness-admin")


def issue_token() -> str:
    return _serializer().dumps({"sub": settings.admin_username, "role": "admin"})


def require_admin(credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)]):
    if not credentials:
        raise HTTPException(status_code=401, detail="Admin sign-in required")
    try:
        payload = _serializer().loads(credentials.credentials, max_age=12 * 60 * 60)
    except SignatureExpired as exc:
        raise HTTPException(status_code=401, detail="Session expired. Please sign in again.") from exc
    except BadSignature as exc:
        raise HTTPException(status_code=401, detail="Invalid admin session") from exc
    if payload.get("role") != "admin" or payload.get("sub") != settings.admin_username:
        raise HTTPException(status_code=403, detail="Admin access required")
    return payload


def validate_login(username: str, password: str) -> bool:
    if not settings.admin_username or not settings.admin_password or not settings.secret_key:
        raise HTTPException(status_code=503, detail="Admin authentication is not configured. Set ADMIN_USERNAME, ADMIN_PASSWORD, and SECRET_KEY.")
    if len(settings.admin_password) < 12:
        raise HTTPException(status_code=503, detail="ADMIN_PASSWORD must be at least 12 characters.")
    if len(settings.secret_key) < 32:
        raise HTTPException(status_code=503, detail="SECRET_KEY must be at least 32 characters.")
    return hmac.compare_digest(username.encode("utf-8"), settings.admin_username.encode("utf-8")) and hmac.compare_digest(password.encode("utf-8"), settings.admin_password.encode("utf-8"))
