"""Catalog and order simulator for KÔMA Local."""
from decimal import Decimal, ROUND_HALF_UP
from hashlib import sha256
import json
import os
from pathlib import Path
from typing import Annotated, Literal
from uuid import uuid4

from fastapi import APIRouter, Depends, Header, HTTPException
from pydantic import BaseModel, ConfigDict, Field, StringConstraints
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from .db import get_db
from .models import PrototypeOrder, PrototypeOrderEvent


def prototype_enabled() -> bool:
    return os.getenv("KOMA_ENV", "development").lower() != "production"


def require_prototype():
    if not prototype_enabled():
        raise HTTPException(status_code=404, detail="Not found")


router = APIRouter(
    prefix="/api/prototype", tags=["prototype"], dependencies=[Depends(require_prototype)]
)

_REPOSITORY_ROOT = Path(__file__).resolve().parents[3]
with (_REPOSITORY_ROOT / "packages/domain/prototype-catalog.json").open(encoding="utf-8") as catalog_file:
    CATALOG = json.load(catalog_file)
with (_REPOSITORY_ROOT / "contracts/b2c-commercial-contract.json").open(encoding="utf-8") as contract_file:
    COMMERCIAL_POLICY = json.load(contract_file, parse_float=Decimal)

# Preserve the original restaurant response used by the demo management views.
SYNTHETIC_RESTAURANTS = [
    {
        "id": restaurant["id"],
        "slug": restaurant["slug"],
        "name": restaurant["name"],
        "city": restaurant["city"],
        "category": restaurant["category"],
        "price_tier": restaurant["priceTier"],
        "is_partner": restaurant["isPartner"],
        "uses_koma_pdv": restaurant["usesKomaPdv"],
        "is_open": restaurant["isOpen"],
        "rating_verified": restaurant["verifiedRating"],
        "club_discount_pct": max(
            (
                round(100 * (item["priceCents"] - item["clubPriceCents"]) / item["priceCents"])
                for item in restaurant["menu"]
                if "clubPriceCents" in item and item["priceCents"] > 0
            ),
            default=0,
        ),
        "menu": [
            {
                "id": item["id"],
                "name": item["name"],
                "price_cents": item["priceCents"],
                "club_price_cents": item.get("clubPriceCents"),
                "stock": item["stock"],
            }
            for item in restaurant["menu"]
        ],
    }
    for restaurant in CATALOG
]
_MODALITY_LABELS = {"delivery": "Delivery", "retirada": "Retirada", "presencial": "Salão"}
_CatalogId = Annotated[str, StringConstraints(min_length=1, max_length=96)]
FulfillmentModality = Literal["delivery", "retirada", "presencial"]


class LegacyCheckoutPreview(BaseModel):
    restaurant_id: str
    item_id: str
    expected_price_cents: int
    origin: str = "MARKETPLACE_DISCOVERY"
    apply_club: bool = False


class PrototypeOrderLine(BaseModel):
    model_config = ConfigDict(extra="forbid")

    item_id: _CatalogId
    quantity: Annotated[int, Field(ge=1, le=99, strict=True)]
    size_id: _CatalogId | None = None
    addon_ids: Annotated[list[_CatalogId], Field(max_length=20)] = Field(default_factory=list)
    expected_unit_price_cents: Annotated[int, Field(ge=0, strict=True)] | None = None


class PrototypeOrderRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    restaurant_id: _CatalogId
    lines: Annotated[list[PrototypeOrderLine], Field(min_length=1, max_length=30)]
    expected_total_cents: Annotated[int, Field(ge=0, strict=True)]
    fulfillment_modality: FulfillmentModality = "retirada"


def conflict(code: str, **details):
    raise HTTPException(status_code=409, detail={"error": code, **details})


def checkout_restaurant(restaurant_id: str) -> dict:
    restaurant = next((entry for entry in CATALOG if entry["id"] == restaurant_id), None)
    if not restaurant or not restaurant["isPartner"]:
        raise HTTPException(status_code=400, detail={"error": "RESTAURANT_NOT_ORDERABLE"})
    if not restaurant["isOpen"] or (restaurant.get("marketplace") or {}).get("onlineOrdersPaused") is True:
        conflict("STORE_CLOSED")
    return restaurant


def line_unit_price(item: dict, line: PrototypeOrderLine) -> int:
    sizes = item.get("sizes", [])
    sizes_by_id = {size["id"]: size for size in sizes}
    if line.size_id is not None and line.size_id not in sizes_by_id:
        conflict("INVALID_CONFIGURATION", item_id=line.item_id)
    addons = {addon["id"]: addon for addon in item.get("addons", [])}
    selected_addons = set(line.addon_ids)
    if len(selected_addons) != len(line.addon_ids) or not selected_addons.issubset(addons):
        conflict("INVALID_CONFIGURATION", item_id=line.item_id)
    required_options = item.get("requiredAddonGroup", {}).get("optionIds", [])
    selected_required = selected_addons.intersection(required_options)
    if len(selected_required) > 1:
        conflict("INVALID_CONFIGURATION", item_id=line.item_id)
    if (sizes and item.get("requiresConfiguration") and line.size_id is None) or (
        required_options and not selected_required
    ):
        conflict("CONFIGURATION_REQUIRED", item_id=line.item_id)

    size = sizes_by_id[line.size_id] if line.size_id is not None else (sizes[0] if sizes else None)
    size_delta = size["priceDeltaCents"] if size else 0
    addons_delta = sum(addons[addon_id]["priceDeltaCents"] for addon_id in selected_addons)
    return item["priceCents"] + size_delta + addons_delta


def resolve_order_lines(restaurant: dict, lines: list[PrototypeOrderLine]) -> list[dict]:
    restaurant_items = {item["id"]: item for item in restaurant["menu"]}
    other_restaurant_items = {
        item["id"]
        for entry in CATALOG if entry["id"] != restaurant["id"]
        for item in entry["menu"]
    }
    quantities: dict[str, int] = {}
    resolved_lines = []
    for line in lines:
        item = restaurant_items.get(line.item_id)
        if item is None:
            if line.item_id in other_restaurant_items:
                conflict("MIXED_RESTAURANTS", item_id=line.item_id)
            raise HTTPException(status_code=404, detail={"error": "ITEM_NOT_FOUND", "item_id": line.item_id})

        requested_quantity = quantities.get(line.item_id, 0) + line.quantity
        quantities[line.item_id] = requested_quantity
        if not item.get("available", True) or requested_quantity > item["stock"]:
            conflict("OUT_OF_STOCK", item_id=line.item_id)

        unit_price = line_unit_price(item, line)
        resolved_lines.append({
            "item_id": line.item_id,
            "quantity": line.quantity,
            "size_id": line.size_id,
            "addon_ids": sorted(line.addon_ids),
            "unit_price_cents": unit_price,
            "line_total_cents": unit_price * line.quantity,
        })
    return resolved_lines


def normalized_fingerprint(payload: PrototypeOrderRequest) -> str:
    content = payload.model_dump()
    for line in content["lines"]:
        line["addon_ids"].sort()
    content["lines"].sort(key=lambda line: json.dumps(line, sort_keys=True))
    return sha256(json.dumps(content, sort_keys=True, separators=(",", ":")).encode()).hexdigest()


def simulated_commercial_snapshot(restaurant: dict, total: int, modality: FulfillmentModality) -> dict:
    # This route represents the synthetic KÔMA Local storefront only. Own-channel
    # evidence, campaign QR, memberships and gateway data are outside this simulation.
    origin = "MARKETPLACE_DISCOVERY"
    evidence = f"prototype-storefront:{restaurant['id']}"
    # Partner identity in the fixture denotes an integrated demo store. Its
    # specific PDV plan matters for the snapshot even though all PDV rates agree.
    partner_plan_id = restaurant.get("demoPartnerPlanId", "local_entrada")
    plan = COMMERCIAL_POLICY["partner_plans"][partner_plan_id]
    rate = plan["marketplace_commission_rate"]
    return {
        "commercial_policy_version": COMMERCIAL_POLICY["version"],
        "attribution_origin": origin,
        "attribution_evidence_hash": sha256(evidence.encode()).hexdigest(),
        "partner_plan_id": partner_plan_id,
        "items_subtotal_cents": total,
        "restaurant_discount_cents": 0,
        "third_party_discount_cents": 0,
        "delivery_fee_cents": 0,
        "commission_base_cents": total,
        "commission_rate_bps": int(rate * 10_000),
        "commission_amount_cents": int((total * rate).quantize(Decimal("1"), rounding=ROUND_HALF_UP)),
        "gateway_fee_bearer": COMMERCIAL_POLICY["payment_gateway_fee_borne_by"]["marketplace_orders"],
        "fulfillment_modality": modality,
    }


def replay_order(order: PrototypeOrder, fingerprint: str) -> dict:
    if order.request_fingerprint != fingerprint:
        conflict("IDEMPOTENCY_CONFLICT")
    return order.response


@router.get("/restaurants")
def list_restaurants(city: str | None = None):
    if city:
        return [restaurant for restaurant in SYNTHETIC_RESTAURANTS if restaurant["city"].lower() == city.lower()]
    return SYNTHETIC_RESTAURANTS


@router.post("/checkout/simulate")
def preview_legacy_checkout(payload: LegacyCheckoutPreview):
    """Compatibility quote. A client claim never resolves attribution."""
    restaurant = checkout_restaurant(payload.restaurant_id)
    item = next((entry for entry in restaurant["menu"] if entry["id"] == payload.item_id), None)
    if item is None:
        raise HTTPException(status_code=404, detail="Item not found")
    if not item.get("available", True) or item["stock"] <= 0:
        conflict("OUT_OF_STOCK")
    authoritative_price = item.get("clubPriceCents", item["priceCents"]) if payload.apply_club else item["priceCents"]
    if payload.expected_price_cents != authoritative_price:
        conflict("PRICE_CHANGED", authoritative_price_cents=authoritative_price)
    return {
        "preview_only": True,
        "simulated": True,
        "payment_executed": False,
        "attribution_origin": "UNDETERMINED",
        "commission_rate": 0.0,
        "commission_cents": 0,
        "total_cents": authoritative_price,
    }


@router.post("/orders/simulate")
def simulate_order(
    payload: PrototypeOrderRequest,
    idempotency_key: Annotated[str, Header(min_length=16, max_length=128, pattern=r"^[A-Za-z0-9_-]+$")],
    db: Annotated[Session, Depends(get_db)],
):
    key_hash = sha256(idempotency_key.encode()).hexdigest()
    fingerprint = normalized_fingerprint(payload)
    existing_order = db.get(PrototypeOrder, key_hash)
    if existing_order is not None:
        return replay_order(existing_order, fingerprint)

    restaurant = checkout_restaurant(payload.restaurant_id)
    if _MODALITY_LABELS[payload.fulfillment_modality] not in restaurant["modalities"]:
        conflict("FULFILLMENT_UNAVAILABLE")

    lines = resolve_order_lines(restaurant, payload.lines)
    total = sum(line["line_total_cents"] for line in lines)
    unit_price_changed = any(
        request_line.expected_unit_price_cents is not None
        and request_line.expected_unit_price_cents != resolved_line["unit_price_cents"]
        for request_line, resolved_line in zip(payload.lines, lines, strict=True)
    )
    if payload.expected_total_cents != total or unit_price_changed:
        conflict("PRICE_CHANGED", authoritative_total_cents=total, lines=lines)

    snapshot = simulated_commercial_snapshot(restaurant, total, payload.fulfillment_modality)
    response = {
        "order_id": uuid4().hex,
        "restaurant_id": restaurant["id"],
        "fulfillment_modality": payload.fulfillment_modality,
        "lines": lines,
        "total_cents": total,
        "simulated": True,
        "payment_executed": False,
        "payment_status": "SIMULATED_CONFIRMED",
        "fulfillment_status": "AWAITING_RESTAURANT_ACCEPTANCE",
        "commercial_snapshot": snapshot,
    }
    db.add(PrototypeOrder(idempotency_key_hash=key_hash, request_fingerprint=fingerprint, response=response))
    try:
        db.commit()
    except IntegrityError:
        # Concurrent requests can pass the initial read. The unique key permits
        # one append, and the competing request resolves against that result.
        db.rollback()
        existing_order = db.get(PrototypeOrder, key_hash)
        if existing_order is None:
            raise
        return replay_order(existing_order, fingerprint)

    return response


class SimulationAction(BaseModel):
    model_config = ConfigDict(extra="forbid")

    action: Literal["refresh", "advance", "cancel"]
    expected: Literal["pending", "accepted", "ready", "out", "complete", "cancelled"]


@router.post("/orders/{order_id}/simulation")
def move_simulation(
    order_id: str,
    payload: SimulationAction,
    idempotency_key: Annotated[str, Header(min_length=16, max_length=128, pattern=r"^[A-Za-z0-9_-]+$")],
    db: Annotated[Session, Depends(get_db)],
):
    """Local QA only. No operator, payment provider or PDV participates in this state machine."""
    key = sha256(idempotency_key.encode()).hexdigest()
    order = db.get(PrototypeOrder, key)
    if order is None or order.response["order_id"] != order_id:
        raise HTTPException(status_code=404, detail="Not found")
    latest = (db.query(PrototypeOrderEvent).filter_by(order_hash=key)
              .order_by(PrototypeOrderEvent.sequence.desc()).first())
    state = latest.state if latest else "pending"
    if payload.action != "refresh":
        if state != payload.expected:
            conflict("SIMULATION_STALE")
        delivery = order.response["fulfillment_modality"] == "delivery"
        transitions = {"pending": "accepted", "accepted": "ready",
                       "ready": "out" if delivery else "complete", "out": "complete"}
        if payload.action == "cancel":
            if state != "pending":
                conflict("SIMULATION_CANNOT_CANCEL")
            state = "cancelled"
        elif state in transitions:
            state = transitions[state]
        else:
            conflict("SIMULATION_ENDED")
        db.add(PrototypeOrderEvent(order_hash=key, sequence=latest.sequence + 1 if latest else 1, state=state))
        try:
            db.commit()
        except IntegrityError:
            db.rollback()
            conflict("SIMULATION_STALE")
    return {"order_id": order_id, "state": state, "simulated": True, "payment_executed": False}
