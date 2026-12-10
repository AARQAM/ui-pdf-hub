"""Login SSO UI memakai protokol CAS 2.0.

Alur CAS (Central Authentication Service):
    1. Backend mengarahkan browser ke  https://sso.ui.ac.id/cas2/login?service=<URL callback kita>
    2. User login di halaman resmi SSO UI (password TIDAK pernah lewat server kita)
    3. SSO UI mengarahkan balik ke  <URL callback>?ticket=ST-xxxx
    4. Backend menukar ticket itu ke  /cas2/serviceValidate  (server ke server)
    5. SSO UI membalas XML berisi username, nama, NPM, peran (mahasiswa/staff), kode organisasi

Referensi alur dan atribut: RistekCSUI/django-sso-ui dan ristekoss/SSO (lisensi MIT).
Data kode organisasi (app/data/org_codes.json) diambil dari ristekoss/SSO.
"""

import json
from dataclasses import asdict, dataclass
from functools import lru_cache
from pathlib import Path

import httpx
from defusedxml import ElementTree

from app.config import settings
from app.utils.errors import PDFHubError

CAS_NS = {"cas": "http://www.yale.edu/tp/cas"}
ORG_CODES_FILE = Path(__file__).resolve().parent.parent / "data" / "org_codes.json"


@dataclass
class SSOUser:
    username: str
    name: str
    role: str
    npm: str | None = None
    org_code: str | None = None
    faculty: str | None = None
    study_program: str | None = None
    educational_program: str | None = None

    def to_dict(self) -> dict:
        return asdict(self)


@lru_cache
def _org_codes() -> dict:
    with ORG_CODES_FILE.open(encoding="utf-8") as f:
        return json.load(f)


def login_url(service_url: str) -> str:
    return str(httpx.URL(f"{settings.sso_cas_url}/login", params={"service": service_url}))


def logout_url(redirect_to: str) -> str:
    return str(httpx.URL(f"{settings.sso_cas_url}/logout", params={"url": redirect_to}))


def parse_cas_response(xml_text: str) -> SSOUser:
    """Ubah balasan XML serviceValidate menjadi SSOUser.

    defusedxml dipakai (bukan xml bawaan) supaya aman dari serangan XML
    seperti "billion laughs" atau XXE.
    """
    try:
        root = ElementTree.fromstring(xml_text)
    except Exception:
        raise PDFHubError("Balasan SSO UI tidak bisa dibaca.", status_code=502)

    success = root.find("cas:authenticationSuccess", CAS_NS)
    if success is None:
        failure = root.find("cas:authenticationFailure", CAS_NS)
        code = failure.get("code") if failure is not None else "UNKNOWN"
        raise PDFHubError(f"Login SSO gagal ({code}). Silakan coba login lagi.", status_code=401)

    username = (success.findtext("cas:user", default="", namespaces=CAS_NS) or "").strip().lower()
    attrs_el = success.find("cas:attributes", CAS_NS)
    attrs: dict[str, str] = {}
    if attrs_el is not None:
        for child in attrs_el:
            key = child.tag.split("}", 1)[-1]  # buang namespace "{http://...}nama" -> "nama"
            attrs[key] = (child.text or "").strip()

    user = SSOUser(
        username=username,
        name=attrs.get("nama") or username,
        role=attrs.get("peran_user", ""),
        npm=attrs.get("npm") or None,
        org_code=attrs.get("kd_org") or None,
    )
    if user.org_code and (info := _org_codes().get(user.org_code)):
        user.faculty = info.get("faculty")
        user.study_program = info.get("study_program")
        user.educational_program = info.get("educational_program")
    return user


async def validate_ticket(ticket: str, service_url: str) -> SSOUser:
    """Tukar ticket ke server SSO UI (komunikasi server ke server)."""
    try:
        async with httpx.AsyncClient(timeout=15) as client:
            res = await client.get(
                f"{settings.sso_cas_url}/serviceValidate",
                params={"ticket": ticket, "service": service_url},
            )
    except httpx.HTTPError:
        raise PDFHubError("Tidak bisa menghubungi server SSO UI. Coba lagi nanti.", status_code=502)
    if res.status_code != 200:
        raise PDFHubError("Server SSO UI sedang bermasalah. Coba lagi nanti.", status_code=502)

    user = parse_cas_response(res.text)
    if not user.username:
        raise PDFHubError("Akun SSO UI tidak valid.", status_code=401)
    # "*" = semua akun UI yang valid boleh masuk (mahasiswa, dosen, staf).
    allowed = settings.sso_allowed_roles
    if "*" not in allowed and user.role not in allowed:
        raise PDFHubError(
            f"Maaf, akun dengan peran '{user.role or 'tidak diketahui'}' tidak diizinkan memakai UI PDF Hub.",
            status_code=403,
        )
    return user
