"""Automated tests for KÔMA Campaigns (security, persistence, QR lifecycle) & Prototype."""
import os
import tempfile
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

_tmp = tempfile.NamedTemporaryFile(suffix=".db", delete=False)
_tmp.close()
os.environ["B2C_DATABASE_URL"] = f"sqlite:///{_tmp.name}"

from fastapi.testclient import TestClient  # noqa: E402
from app.main import app  # noqa: E402
from app.models import CampaignLead, CampaignQRCode  # noqa: E402

client = TestClient(app)
ADMIN = {"x-admin-token": "koma-local-dev-admin"}


def test_health():
    r = client.get("/health")
    assert r.status_code == 200


def test_admin_endpoints_require_auth():
    assert client.get("/api/campaigns/report").status_code == 401
    assert client.get("/api/campaigns/leads").status_code == 401
    assert client.post("/api/campaigns", json={}).status_code == 401
    assert client.delete("/api/campaigns/leads/1").status_code == 401


def test_qr_lifecycle_allowlist_and_export():
    r = client.post("/api/campaigns", headers=ADMIN, json={
        "code": "CAMP_A",
        "name": "Curiosidade gastronomica",
        "target_audience": "consumer",
        "headline": "Voce conhece mesmo sua cidade?",
    })
    assert r.status_code == 201

    r_evil = client.post("/api/campaigns/qr", headers=ADMIN, json={
        "public_code": "a001",
        "name": "Adesivo 01",
        "campaign_code": "CAMP_A",
        "target_audience": "consumer",
        "city": "Tabuleiro do Norte",
        "install_location": "Barbearia Central",
        "material_format": "adesivo_p",
        "creative_variant": "komandinha_curioso",
        "target_url": "https://evil-phishing.example.com/steal",
    })
    assert r_evil.status_code == 400

    r_ok = client.post("/api/campaigns/qr", headers=ADMIN, json={
        "public_code": "a001",
        "name": "Adesivo 01",
        "campaign_code": "CAMP_A",
        "target_audience": "consumer",
        "city": "Tabuleiro do Norte",
        "install_location": "Barbearia Central",
        "material_format": "adesivo_p",
        "creative_variant": "komandinha_curioso",
        "target_url": "https://komafood.com.br/para-voce",
    })
    assert r_ok.status_code == 201

    r_redir = client.get("/q/a001", follow_redirects=False)
    assert r_redir.status_code == 302
    assert r_redir.headers["location"].startswith("https://komafood.com.br/para-voce?qr=a001")
    assert "no-store" in r_redir.headers["cache-control"]

    r_patch = client.patch("/api/campaigns/qr/a001/target", headers=ADMIN, json={
        "target_url": "https://komafood.com.br/clube",
        "changed_by": "founder",
    })
    assert r_patch.status_code == 200
    assert client.get("/q/a001", follow_redirects=False).headers["location"].startswith("https://komafood.com.br/clube?qr=a001")

    assert b"<svg" in client.get("/api/campaigns/qr/a001/export?fmt=svg").content
    assert client.get("/api/campaigns/qr/a001/export?fmt=png").content[:8] == b"\x89PNG\r\n\x1a\n"

    assert client.post("/api/campaigns/qr/a001/deactivate", headers=ADMIN).status_code == 200
    assert "status=inactive" in client.get("/q/a001", follow_redirects=False).headers["location"]


def test_lead_consent_dedup_demo_isolation_and_lgpd_delete():
    r_no = client.post("/api/campaigns/leads", json={
        "lead_type": "merchant_b2c",
        "name_or_business": "Pizzaria Teste",
        "city": "Limoeiro do Norte",
        "contact": "88999991234",
        "consent_marketing": False,
    })
    assert r_no.status_code == 400

    # Real lead
    r1 = client.post("/api/campaigns/leads", json={
        "lead_type": "merchant_b2c",
        "name_or_business": "Pizzaria Real",
        "city": "Limoeiro do Norte",
        "contact": "88999991234",
        "current_system": "BeeFood",
        "source_qr_code": "a001",
        "consent_marketing": True,
        "is_demo": False,
    })
    assert r1.status_code == 201
    assert r1.json()["deduplicated"] is False
    assert r1.json()["contact_masked"] == "***-1234"
    lead_id = r1.json()["id"]

    # Demo lead separated from real leads report
    r_demo = client.post("/api/campaigns/leads", json={
        "lead_type": "merchant_b2c",
        "name_or_business": "Demo Store",
        "city": "Russas",
        "contact": "88988880000",
        "consent_marketing": True,
        "is_demo": True,
    })
    assert r_demo.status_code == 201
    real_leads = client.get("/api/campaigns/leads", headers=ADMIN).json()
    assert len(real_leads) == 1
    assert real_leads[0]["name_or_business"] == "Pizzaria Real"

    # Deduplicate same contact
    r2 = client.post("/api/campaigns/leads", json={
        "lead_type": "merchant_b2c",
        "name_or_business": "Pizzaria Real",
        "city": "Limoeiro do Norte",
        "contact": "88999991234",
        "consent_marketing": True,
    })
    assert r2.json()["deduplicated"] is True

    # Persistence check across fresh SQLAlchemy engine (simulating server restart)
    fresh_engine = create_engine(f"sqlite:///{_tmp.name}", future=True)
    FreshSession = sessionmaker(bind=fresh_engine)
    with FreshSession() as s:
        assert s.query(CampaignQRCode).filter_by(public_code="a001").count() == 1
        assert s.query(CampaignLead).filter_by(id=lead_id).count() == 1
    fresh_engine.dispose()

    # LGPD delete requires admin
    r_del = client.delete(f"/api/campaigns/leads/{lead_id}", headers=ADMIN)
    assert r_del.status_code == 200
    assert r_del.json()["deleted"] is True


def test_prototype_checkout_attribution_and_authoritative_price():
    r_own = client.post("/api/prototype/checkout/simulate", json={
        "restaurant_id": "rest-01",
        "item_id": "item-01",
        "expected_price_cents": 3000,
        "origin": "OWN_CHANNEL_LINK",
    })
    assert r_own.status_code == 200
    assert r_own.json()["commission_cents"] == 0

    r_stale = client.post("/api/prototype/checkout/simulate", json={
        "restaurant_id": "rest-01",
        "item_id": "item-01",
        "expected_price_cents": 2500,
        "origin": "MARKETPLACE_DISCOVERY",
    })
    assert r_stale.status_code == 409
