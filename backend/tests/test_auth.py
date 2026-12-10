"""Test login SSO UI. Server SSO UI asli diganti tiruan (mock) supaya test tidak butuh internet."""

from urllib.parse import parse_qs, urlparse

import httpx
import pytest

from app.config import settings
from app.services import sso
from app.utils.auth import create_token
from tests.conftest import make_pdf

MAHASISWA_XML = """<cas:serviceResponse xmlns:cas='http://www.yale.edu/tp/cas'>
  <cas:authenticationSuccess>
    <cas:user>Budi.Santoso</cas:user>
    <cas:attributes>
      <cas:ldap_cn>Budi Santoso</cas:ldap_cn>
      <cas:kd_org>01.00.12.01</cas:kd_org>
      <cas:peran_user>mahasiswa</cas:peran_user>
      <cas:nama>Budi Santoso</cas:nama>
      <cas:npm>2306123456</cas:npm>
    </cas:attributes>
  </cas:authenticationSuccess>
</cas:serviceResponse>"""

STAFF_XML = MAHASISWA_XML.replace("mahasiswa", "staff")

FAILURE_XML = """<cas:serviceResponse xmlns:cas='http://www.yale.edu/tp/cas'>
  <cas:authenticationFailure code="INVALID_TICKET">Ticket not recognized</cas:authenticationFailure>
</cas:serviceResponse>"""


def set_setting(name, value):
    object.__setattr__(settings, name, value)  # settings bersifat frozen


@pytest.fixture
def auth_on():
    old = settings.auth_required
    set_setting("auth_required", True)
    yield
    set_setting("auth_required", old)


@pytest.fixture
def fake_cas(monkeypatch):
    """Ganti server SSO UI dengan tiruan. Atur balasan lewat fake_cas['xml']."""
    state = {"xml": MAHASISWA_XML, "requests": []}

    def handler(request: httpx.Request) -> httpx.Response:
        state["requests"].append(request)
        return httpx.Response(200, text=state["xml"])

    real_client = httpx.AsyncClient
    monkeypatch.setattr(
        sso.httpx, "AsyncClient", lambda **kw: real_client(transport=httpx.MockTransport(handler), **kw)
    )
    return state


def fragment(response) -> dict:
    location = response.headers["location"]
    return {k: v[0] for k, v in parse_qs(urlparse(location).fragment).items()}


def test_parse_mahasiswa():
    user = sso.parse_cas_response(MAHASISWA_XML)
    assert user.username == "budi.santoso"
    assert user.npm == "2306123456"
    assert user.role == "mahasiswa"


def test_parse_failure():
    with pytest.raises(Exception, match="INVALID_TICKET"):
        sso.parse_cas_response(FAILURE_XML)


def test_login_redirects_to_sso(client):
    r = client.get("/api/auth/login", params={"next": "/alat/merge"}, follow_redirects=False)
    assert r.status_code == 302
    location = r.headers["location"]
    assert location.startswith("https://sso.ui.ac.id/cas2/login?service=")
    service = parse_qs(urlparse(location).query)["service"][0]
    assert service.endswith("/api/auth/callback?next=%2Falat%2Fmerge")


def test_login_blocks_open_redirect(client):
    r = client.get("/api/auth/login", params={"next": "https://jahat.com"}, follow_redirects=False)
    service = parse_qs(urlparse(r.headers["location"]).query)["service"][0]
    assert service.endswith("next=%2F")


def test_callback_success_gives_token(client, fake_cas):
    r = client.get("/api/auth/callback", params={"ticket": "ST-1", "next": "/alat/merge"}, follow_redirects=False)
    assert r.status_code == 302
    assert r.headers["location"].startswith(f"{settings.frontend_url}/auth/callback#")
    data = fragment(r)
    assert data["next"] == "/alat/merge"

    # Ticket divalidasi dengan service URL yang sama persis
    sent = fake_cas["requests"][0].url
    assert sent.params["ticket"] == "ST-1"
    assert sent.params["service"].endswith("/api/auth/callback?next=%2Falat%2Fmerge")

    me = client.get("/api/auth/me", headers={"Authorization": f"Bearer {data['token']}"})
    assert me.status_code == 200
    assert me.json()["npm"] == "2306123456"


def test_callback_allows_any_ui_account_by_default(client, fake_cas):
    fake_cas["xml"] = STAFF_XML
    r = client.get("/api/auth/callback", params={"ticket": "ST-2"}, follow_redirects=False)
    assert "token" in fragment(r)


def test_callback_can_restrict_roles(client, fake_cas):
    old = settings.sso_allowed_roles
    set_setting("sso_allowed_roles", ["mahasiswa"])
    try:
        fake_cas["xml"] = STAFF_XML
        r = client.get("/api/auth/callback", params={"ticket": "ST-2"}, follow_redirects=False)
        assert "token" not in fragment(r)
        assert "tidak diizinkan" in fragment(r)["error"]
    finally:
        set_setting("sso_allowed_roles", old)


def test_callback_invalid_ticket(client, fake_cas):
    fake_cas["xml"] = FAILURE_XML
    r = client.get("/api/auth/callback", params={"ticket": "ST-x"}, follow_redirects=False)
    assert "INVALID_TICKET" in fragment(r)["error"]


def test_me_requires_token(client):
    assert client.get("/api/auth/me").status_code == 401
    r = client.get("/api/auth/me", headers={"Authorization": "Bearer palsu"})
    assert r.status_code == 401


def test_tools_open_when_auth_disabled(client):
    r = client.post("/api/rotate", files={"file": ("a.pdf", make_pdf(1), "application/pdf")})
    assert r.status_code == 200


def test_tools_locked_when_auth_enabled(client, auth_on):
    files = {"file": ("a.pdf", make_pdf(1), "application/pdf")}
    r = client.post("/api/rotate", files=files)
    assert r.status_code == 401
    assert "login" in r.json()["detail"].lower()

    token = create_token(sso.parse_cas_response(MAHASISWA_XML).to_dict())
    r = client.post("/api/rotate", files=files, headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 200

    # health tetap terbuka dan memberi tahu frontend bahwa login wajib
    assert client.get("/api/health").json()["auth_required"] is True


def test_guest_rate_limit(client):
    from app.utils.ratelimit import guest_limiter

    old = settings.guest_rate_limit
    set_setting("guest_rate_limit", 2)
    guest_limiter.reset()
    try:
        files = {"file": ("a.pdf", make_pdf(1), "application/pdf")}
        assert client.post("/api/rotate", files=files).status_code == 200
        assert client.post("/api/rotate", files=files).status_code == 200
        r = client.post("/api/rotate", files=files)
        assert r.status_code == 429
        assert "Batas pemakaian tamu" in r.json()["detail"]

        # User yang login tidak kena batas tamu
        token = create_token(sso.parse_cas_response(MAHASISWA_XML).to_dict())
        r = client.post("/api/rotate", files=files, headers={"Authorization": f"Bearer {token}"})
        assert r.status_code == 200
    finally:
        set_setting("guest_rate_limit", old)
        guest_limiter.reset()
