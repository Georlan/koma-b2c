from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path
from threading import Barrier
from uuid import uuid4

from fastapi.testclient import TestClient
import pytest

from app import prototype_router
from app.db import SessionLocal
from app.main import app
from app.models import PrototypeOrder

ORDER_URL = "/api/prototype/orders/simulate"
client = TestClient(app)
LIMONADA = {"item_id": "item-04", "quantity": 1}
MARMITA = {"item_id": "item-03", "quantity": 1, "size_id": "sz-m", "addon_ids": ["ad-baiao"]}
SMASH = {"item_id": "item-01", "quantity": 2, "size_id": "sz-triplo", "addon_ids": ["ad-bacon"]}
CONTRACT_PATH = Path(__file__).resolve().parents[3] / "contracts/order-attribution-contract.json"


def order_payload(restaurant="rest-01", lines=None, total=950, modality="retirada"):
    return {
        "restaurant_id": restaurant,
        "lines": [LIMONADA] if lines is None else lines,
        "expected_total_cents": total,
        "fulfillment_modality": modality,
    }


def post_order(payload, key=None):
    return client.post(ORDER_URL, headers={"Idempotency-Key": key or uuid4().hex}, json=payload)


def test_order_total_and_payment_are_independent_from_acceptance():
    result = post_order(order_payload(lines=[LIMONADA, SMASH], total=9550))
    assert result.status_code == 200
    order = result.json()
    assert order["total_cents"] == 9550
    assert order["lines"][1]["unit_price_cents"] == 4300
    assert order["lines"][1]["line_total_cents"] == 8600
    assert order["restaurant_id"] == "rest-01"
    assert order["fulfillment_modality"] == "retirada"
    assert order["payment_status"] == "SIMULATED_CONFIRMED"
    assert order["payment_executed"] is False
    assert order["fulfillment_status"] == "AWAITING_RESTAURANT_ACCEPTANCE"
    assert order["simulated"] is True

    contract = json.loads(CONTRACT_PATH.read_text(encoding="utf-8"))
    snapshot = order["commercial_snapshot"]
    assert set(snapshot) == set(contract["immutable_order_snapshot_fields"])
    assert snapshot["attribution_origin"] == "MARKETPLACE_DISCOVERY"
    assert snapshot["commission_rate_bps"] == 400
    assert snapshot["commission_amount_cents"] == 382
    assert snapshot["delivery_fee_cents"] == 0

    entrada = post_order(order_payload("rest-02", [MARMITA], 2200, "delivery"))
    assert entrada.status_code == 200
    assert entrada.json()["commercial_snapshot"]["commission_rate_bps"] == 900


@pytest.mark.parametrize(
    ("payload", "expected_error"),
    [
        (order_payload(lines=[LIMONADA, MARMITA]), "MIXED_RESTAURANTS"),
        (order_payload("rest-04", [{"item_id": "item-05", "quantity": 1}], 1900), "STORE_CLOSED"),
        (order_payload(lines=[{"item_id": "item-06", "quantity": 1}]), "OUT_OF_STOCK"),
        (
            order_payload(lines=[{**SMASH, "quantity": 7}, {**SMASH, "quantity": 6, "addon_ids": []}]),
            "OUT_OF_STOCK",
        ),
        (order_payload(lines=[{"item_id": "item-01", "quantity": 1}]), "CONFIGURATION_REQUIRED"),
        (order_payload("rest-02", [{**MARMITA, "addon_ids": ["ad-ovo"]}]), "CONFIGURATION_REQUIRED"),
        (
            order_payload("rest-02", [{**MARMITA, "addon_ids": ["ad-baiao", "ad-arroz-branco"]}]),
            "INVALID_CONFIGURATION",
        ),
        (order_payload(lines=[{**SMASH, "addon_ids": ["ad-bacon", "ad-bacon"]}]), "INVALID_CONFIGURATION"),
        (order_payload(lines=[{**SMASH, "addon_ids": ["ad-ovo"]}]), "INVALID_CONFIGURATION"),
        (order_payload(lines=[{**SMASH, "size_id": "sz-g"}]), "INVALID_CONFIGURATION"),
        (order_payload("rest-02", [MARMITA], 2200, "presencial"), "FULFILLMENT_UNAVAILABLE"),
    ],
)
def test_order_rejects_invalid_catalog_and_configuration(payload, expected_error):
    result = post_order(payload)
    assert result.status_code == 409
    assert result.json()["detail"]["error"] == expected_error


def test_rejects_unorderable_unknown_or_client_priced_requests():
    assert post_order(order_payload("rest-03")).status_code == 400
    assert post_order(order_payload(lines=[{"item_id": "inexistente", "quantity": 1}])).status_code == 404
    assert post_order(order_payload(lines=[])).status_code == 422
    assert post_order(order_payload(lines=[{**LIMONADA, "quantity": True}])).status_code == 422
    assert post_order(order_payload(lines=[{**LIMONADA, "unit_price_cents": 0}])).status_code == 422
    assert post_order({**order_payload(), "origin": "OWN_CHANNEL_LINK"}).status_code == 422
    assert post_order({**order_payload(), "apply_club": True}).status_code == 422
    assert client.post(ORDER_URL, json=order_payload()).status_code == 422


def test_price_change_requires_review_and_does_not_consume_idempotency_key():
    key = uuid4().hex
    stale_price = post_order(order_payload(lines=[LIMONADA, SMASH], total=9000), key)
    assert stale_price.status_code == 409
    error = stale_price.json()["detail"]
    assert error["error"] == "PRICE_CHANGED"
    assert error["authoritative_total_cents"] == 9550
    assert error["lines"][1]["unit_price_cents"] == 4300
    corrected = post_order(order_payload(lines=[LIMONADA, SMASH], total=9550), key)
    assert corrected.status_code == 200


def test_offsetting_line_price_changes_require_review_even_if_total_matches():
    stale_lines = [
        {**LIMONADA, "expected_unit_price_cents": 1150},
        {**SMASH, "expected_unit_price_cents": 4200},
    ]
    result = post_order(order_payload(lines=stale_lines, total=9550))
    assert result.status_code == 409
    assert result.json()["detail"]["error"] == "PRICE_CHANGED"
    assert result.json()["detail"]["authoritative_total_cents"] == 9550


def test_idempotent_replay_handles_reordered_lines_and_preserves_snapshot(monkeypatch):
    key = uuid4().hex
    original = post_order(order_payload(lines=[LIMONADA, SMASH], total=9550), key)
    assert original.status_code == 200

    monkeypatch.setitem(prototype_router.CATALOG[0], "isOpen", False)
    replay = post_order(order_payload(lines=[SMASH, LIMONADA], total=9550), key)
    conflict = post_order(order_payload(), key)
    assert replay.status_code == 200
    assert replay.json() == original.json()
    assert conflict.status_code == 409
    assert conflict.json()["detail"]["error"] == "IDEMPOTENCY_CONFLICT"
    with SessionLocal() as db:
        saved_order = db.get(PrototypeOrder, prototype_router.sha256(key.encode()).hexdigest())
        assert saved_order.response == original.json()


def test_concurrent_requests_commit_a_single_order(monkeypatch):
    key = uuid4().hex
    ready_to_write = Barrier(2)
    make_snapshot = prototype_router.simulated_commercial_snapshot

    def synchronized_snapshot(*args):
        ready_to_write.wait(timeout=5)
        return make_snapshot(*args)

    monkeypatch.setattr(prototype_router, "simulated_commercial_snapshot", synchronized_snapshot)
    with ThreadPoolExecutor(max_workers=2) as workers:
        responses = list(workers.map(lambda _: post_order(order_payload(), key), range(2)))
    assert [response.status_code for response in responses] == [200, 200]
    assert responses[0].json() == responses[1].json()


def test_routes_disable_simulation_in_production(monkeypatch):
    monkeypatch.setenv("KOMA_ENV", "production")
    assert post_order(order_payload()).status_code == 404
    assert client.get("/api/prototype/restaurants").status_code == 404
    assert client.post("/api/prototype/checkout/simulate", json={
        "restaurant_id": "rest-01",
        "item_id": "item-04",
        "expected_price_cents": 950,
    }).status_code == 404


def test_online_pause_blocks_checkout_even_when_the_restaurant_is_open(monkeypatch):
    store = next(store for store in prototype_router.CATALOG if store["id"] == "rest-01")
    monkeypatch.setitem(store, "marketplace", {"onlineOrdersPaused": True})
    assert store["isOpen"]
    result = post_order(order_payload())
    assert result.status_code == 409
    assert result.json()["detail"]["error"] == "STORE_CLOSED"


@pytest.mark.parametrize("mode", ["delivery", "retirada", "presencial"])
def test_simulated_progress_is_separate_from_initial_receipt(mode, monkeypatch):
    key = uuid4().hex
    req = order_payload(modality=mode)
    receipt = post_order(req, key).json()
    url = "/api/prototype/orders/" + receipt["order_id"] + "/simulation"

    def act(action, state, proof=key):
        return client.post(url, headers={"Idempotency-Key": proof}, json={"action": action, "expected": state})

    assert act("refresh", "pending", uuid4().hex).status_code == 404
    assert act("advance", "pending").json()["state"] == "accepted"
    assert act("advance", "pending").status_code == 409
    assert act("cancel", "accepted").status_code == 409
    assert act("advance", "accepted").json()["state"] == "ready"
    if mode == "delivery":
        assert act("advance", "ready").json()["state"] == "out"
        final = act("advance", "out")
    else:
        final = act("advance", "ready")
    assert final.json()["state"] == "complete"
    assert final.json()["payment_executed"] is False
    assert act("advance", "complete").status_code == 409
    assert post_order(req, key).json() == receipt
    assert act("refresh", "pending").json()["state"] == "complete"
    monkeypatch.setenv("KOMA_ENV", "production")
    assert act("refresh", "pending").status_code == 404


def test_simulation_can_only_be_cancelled_while_pending():
    key = uuid4().hex
    receipt = post_order(order_payload(), key).json()
    url = "/api/prototype/orders/" + receipt["order_id"] + "/simulation"
    headers = {"Idempotency-Key": key}
    assert client.post(url, headers=headers, json={"action": "cancel", "expected": "pending"}).json()["state"] == "cancelled"
    assert client.post(url, headers=headers, json={"action": "advance", "expected": "cancelled"}).status_code == 409
    assert client.post(url, headers=headers, json={"action": "cancel", "expected": "pending"}).status_code == 409


def test_profile_preview_cors_allows_only_the_explicit_development_origin():
    headers = {"Origin": "http://127.0.0.1:3101", "Access-Control-Request-Method": "POST",
               "Access-Control-Request-Headers": "content-type,idempotency-key"}
    allowed = client.options(ORDER_URL, headers=headers)
    assert allowed.status_code == 200
    assert allowed.headers["access-control-allow-origin"] == headers["Origin"]
    denied = client.options(ORDER_URL, headers={**headers, "Origin": "https://unrelated.invalid"})
    assert denied.status_code == 400
    assert "access-control-allow-origin" not in denied.headers
