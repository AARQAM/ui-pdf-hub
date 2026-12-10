"""Endpoint login SSO UI.

Alur lengkap (lihat juga docs/SSO.md):
    Frontend  --klik "Masuk dengan SSO UI"-->  GET /api/auth/login?next=/alat/merge
    Backend   --redirect-->  https://sso.ui.ac.id/cas2/login?service=<backend>/api/auth/callback?next=...
    SSO UI    --redirect setelah login-->  GET /api/auth/callback?ticket=ST-...&next=...
    Backend   --validasi ticket, buat token-->  redirect ke <frontend>/auth/callback#token=...&next=...
    Frontend  --simpan token, kirim di header Authorization pada setiap request alat
"""

from typing import Annotated
from urllib.parse import quote, urlencode

from fastapi import APIRouter, Depends, Query, Request
from fastapi.responses import RedirectResponse

from app.config import settings
from app.services import sso
from app.utils.auth import create_token, current_user
from app.utils.errors import PDFHubError

router = APIRouter(prefix="/auth", tags=["Login SSO UI"])


def _safe_next(next_path: str | None) -> str:
    """Cegah open redirect: hanya izinkan path relatif seperti /alat/merge."""
    if not next_path or not next_path.startswith("/") or next_path.startswith("//") or "\\" in next_path:
        return "/"
    return next_path


def _service_url(request: Request, next_path: str) -> str:
    """URL callback yang didaftarkan sebagai 'service' ke CAS.

    URL ini HARUS sama persis saat login dan saat validasi ticket.
    """
    base = settings.public_api_url or str(request.base_url).rstrip("/")
    return f"{base}/api/auth/callback?next={quote(next_path, safe='')}"


def _to_frontend(**fragment: str) -> RedirectResponse:
    # Token ditaruh di fragment (#...), bukan query (?...), karena fragment
    # tidak pernah dikirim browser ke server mana pun dan tidak tercatat di log.
    return RedirectResponse(f"{settings.frontend_url}/auth/callback#{urlencode(fragment)}", status_code=302)


@router.get("/login", summary="Mulai login: redirect ke halaman SSO UI")
async def login(request: Request, next: Annotated[str | None, Query()] = None):
    next_path = _safe_next(next)
    return RedirectResponse(sso.login_url(_service_url(request, next_path)), status_code=302)


@router.get("/callback", summary="Dipanggil SSO UI setelah login (jangan dipanggil manual)")
async def callback(
    request: Request,
    ticket: Annotated[str | None, Query()] = None,
    next: Annotated[str | None, Query()] = None,
):
    next_path = _safe_next(next)
    if not ticket:
        return _to_frontend(error="Login dibatalkan atau tidak ada ticket dari SSO UI.")
    try:
        user = await sso.validate_ticket(ticket, _service_url(request, next_path))
    except PDFHubError as e:
        return _to_frontend(error=e.message)
    return _to_frontend(token=create_token(user.to_dict()), next=next_path)


@router.get("/me", summary="Data user yang sedang login")
async def me(user: Annotated[dict, Depends(current_user)]):
    return user


@router.get("/logout", summary="Keluar juga dari SSO UI (opsional)")
async def logout(next: Annotated[str | None, Query()] = None):
    return RedirectResponse(sso.logout_url(f"{settings.frontend_url}{_safe_next(next)}"), status_code=302)
