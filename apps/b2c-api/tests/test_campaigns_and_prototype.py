"""Automated tests for KÔMA Campaigns (QR Manager, Open Redirect, LGPD) and Synthetic Prototype."""
import os
import tempfile

# Isolate DB in temp file per test run
_tmp = tempfile.NamedTemporaryFile(suffix=".db", delete=False)
_tmp.close()
os.environ["B2C_DATABASE_URL"] = f"sqlite:///{_tmp.name}"

from fastapi.testclient import TestClient  # noqa: E402
from app.main import app  # noqa: E402

client = TestClient(app)
ADMIN = {"x-admin-token": "koma-local-dev-admin"}


def test_health():
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"


def test_qr_lifecycle_allowlist_and_export():
    # Create campaign
    r = client.post("/api/campaigns", headers=ADMIN, json={
        "code": "CAMP_A",
        "name": "Curiosidade gastronomica",
        "target_audience": "consumer",
        "headline": "Voce conhece mesmo sua cidade?",
    })
    assert r.status_code == 201

    # Reject open redirect / evil domain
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

    # Create valid QR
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

    # Batch create a002, a003
    r_batch = client.post("/api/campaigns/qr/batch", headers=ADMIN, json={
        "prefix": "a",
        "start_number": 2,
        "count": 2,
        "campaign_code": "CAMP_A",
        "target_audience": "consumer",
        "city": "Limoeiro do Norte",
        "material_format": "cartaz_a4",
        "creative_variant": "komandinha_curioso",
        "target_url": "https://komafood.com.br/para-voce",
    })
    assert r_batch.status_code == 201
    assert r_batch.json()["codes"] == ["a002", "a003"]

    # Redirect works with no-store cache header
    r_redir = client.get("/q/a001", follow_redirects=False)
    assert r_redir.status_code == 302
    assert r_redir.headers["location"].startswith("https://komafood.com.br/para-voce?qr=a001")
    assert "no-store" in r_redir.headers["cache-control"]

    # Edit destination preserving stable public_code a001
    r_patch = client.patch("/api/campaigns/qr/a001/target", headers=ADMIN, json={
        "target_url": "https://komafood.com.br/clube",
        "changed_by": "founder",
    })
    assert r_patch.status_code == 200
    r_redir2 = client.get("/q/a001", follow_redirects=False)
    assert r_redir2.headers["location"].startswith("https://komafood.com.br/clube?qr=a001")

    # Export SVG & PNG
    r_svg = client.get("/api/campaigns/qr/a001/export?fmt=svg")
    assert r_svg.status_code == 200
    assert b"<svg" in r_svg.content
    r_png = client.get("/api/campaigns/qr/a001/export?fmt=png")
    assert r_png.status_code == 200
    assert r_png.content[:8] == b"\x89PNG\r\n\x1a\n"

    # Deactivate -> safe fallback
    assert client.post("/api/campaigns/qr/a001/deactivate", headers=ADMIN).status_code == 200
    r_dead = client.get("/q/a001", follow_redirects=False)
    assert r_dead.status_code == 302
    assert "status=inactive" in r_dead.headers["location"]


def test_lead_consent_dedup_and_lgpd_delete():
    # Reject without consent
    r_no = client.post("/api/campaigns/leads", json={
        "lead_type": "merchant_b2c",
        "name_or_business": "Pizzaria Teste",
        "city": "Limoeiro do Norte",
        "contact": "88999991234",
        "current_system": "BeeFood",
        "source_qr_code": "a002",
        "consent_marketing": False,
    })
    assert r_no.status_code == 400

    # Create with consent
    r1 = client.post("/api/campaigns/leads", json={
        "lead_type": "merchant_b2c",
        "name_or_business": "Pizzaria Teste",
        "city": "Limoeiro do Norte",
        "contact": "88999991234",
        "current_system": "BeeFood",
        "source_qr_code": "a002",
        "consent_marketing": True,
    })
    assert r1.status_code == 201
    assert r1.json()["deduplicated"] is False
    lead_id = r1.json()["id"]

    # Deduplicate same contact
    r2 = client.post("/api/campaigns/leads", json={
        "lead_type": "merchant_b2c",
        "name_or_business": "Pizzaria Teste",
        "city": "Limoeiro do Norte",
        "contact": "88999991234",
        "consent_marketing": True,
    })
    assert r2.status_code == 201
    assert r2.json()["deduplicated"] is True

    # LGPD deletion
    r_del = client.delete(f"/api/campaigns/leads/{lead_id}")
    assert r_del.status_code == 200
    assert r_del.json()["deleted"] is True


def test_prototype_checkout_attribution_and_authoritative_price():
    # Own channel = 0% commission even if consumer came from campaign
    r_own = client.post("/api/prototype/checkout/simulate", json={
        "restaurant_id": "rest-01",
        "item_id": "item-01",
        "expected_price_cents": 3000,
        "origin": "OWN_CHANNEL_LINK",
        "apply_club": False,
    })
    assert r_own.status_code == 200
    assert r_own.json()["commission_cents"] == 0

    # Marketplace without PDV = 9%
    r_mkt = client.post("/api/prototype/checkout/simulate", json={
        "restaurant_id": "rest-02",
        "item_id": "item-03",
        "expected_price_cents": 2200,
        "origin": "MARKETPLACE_DISCOVERY",
        "apply_club": False,
    })
    assert r_mkt.status_code == 200
    assert r_mkt.json()["commission_rate"] == 0.09

    # Stale cached price -> 409 PRICE_CHANGED
    r_stale = client.post("/api/prototype/checkout/simulate", json={
        "restaurant_id": "rest-01",
        "item_id": "item-01",
        "expected_price_cents": 2500,
        "origin": "MARKETPLACE_DISCOVERY",
    })
    assert r_stale.status_code == 409
