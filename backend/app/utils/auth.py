"""Token login (JWT) dan dependency FastAPI untuk melindungi endpoint.

Kenapa JWT, bukan session cookie?
Frontend (vercel.app) dan backend (onrender.com) beda domain. Cookie lintas
domain sering diblokir browser (terutama Safari). Jadi setelah login, backend
memberi token bertanda tangan digital (JWT). Frontend menyimpannya dan
mengirimnya di header:  Authorization: Bearer <token>

JWT tidak dienkripsi, hanya DITANDATANGANI dengan JWT_SECRET. Isinya bisa
dibaca siapa saja, tapi tidak bisa diubah tanpa ketahuan. Karena itu JWT_SECRET
wajib rahasia dan isi token tidak boleh memuat data sensitif seperti password.
"""

from datetime import UTC, datetime, timedelta
from typing import Annotated

import jwt
from fastapi import Depends, Header, Request

from app.config import settings
from app.utils.errors import PDFHubError
from app.utils.ratelimit import guest_limiter

ALGORITHM = "HS256"


def create_token(user: dict) -> str:
    now = datetime.now(UTC)
    payload = {
        "sub": user["username"],
        "user": user,
        "iat": now,
        "exp": now + timedelta(hours=settings.token_hours),
    }
    return jwt.encode(payload, settings.jwt_secret, algorithm=ALGORITHM)


def decode_token(token: str) -> dict:
    try:
        payload = jwt.decode(token, settings.jwt_secret, algorithms=[ALGORITHM])
    except jwt.ExpiredSignatureError:
        raise PDFHubError("Sesi login sudah habis. Silakan login lagi.", status_code=401)
    except jwt.InvalidTokenError:
        raise PDFHubError("Token login tidak valid. Silakan login lagi.", status_code=401)
    return payload["user"]


def _token_from_header(authorization: str | None) -> str | None:
    if authorization and authorization.lower().startswith("bearer "):
        return authorization[7:].strip() or None
    return None


async def current_user(authorization: Annotated[str | None, Header()] = None) -> dict:
    """Wajib login. Dipakai oleh GET /api/auth/me."""
    token = _token_from_header(authorization)
    if not token:
        raise PDFHubError("Silakan login dengan SSO UI terlebih dahulu.", status_code=401)
    return decode_token(token)


async def require_user_if_enabled(
    request: Request, authorization: Annotated[str | None, Header()] = None
) -> dict | None:
    """Dipasang di semua router alat PDF.

    - AUTH_REQUIRED=true  : hanya user dengan token valid (login SSO UI).
    - AUTH_REQUIRED=false : semua orang boleh, termasuk tamu. Tamu (tanpa token)
      dibatasi GUEST_RATE_LIMIT proses per jam per alamat IP.
    """
    if settings.auth_required:
        return await current_user(authorization)

    token = _token_from_header(authorization)
    if token:
        try:
            return decode_token(token)  # user login tidak kena batas tamu
        except PDFHubError:
            pass  # token kedaluwarsa: perlakukan sebagai tamu

    if settings.guest_rate_limit > 0:
        ip = request.client.host if request.client else "unknown"
        allowed, retry_after = guest_limiter.hit(ip, settings.guest_rate_limit)
        if not allowed:
            minutes = max(1, retry_after // 60)
            raise PDFHubError(
                f"Batas pemakaian tamu tercapai ({settings.guest_rate_limit} proses per jam). "
                f"Coba lagi dalam {minutes} menit, atau masuk dengan SSO UI.",
                status_code=429,
            )
    return None


RequireUser = Depends(require_user_if_enabled)
