"""Synthetic prototype endpoints for KÔMA Local (C12.03 — no real payments, no PDV mutation)."""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter(prefix="/api/prototype", tags=["prototype"])

SYNTHETIC_RESTAURANTS = [
    {
        "id": "rest-01",
        "slug": "brasa-do-vale",
        "name": "Brasa do Vale Burger",
        "city": "Limoeiro do Norte",
        "category": "Hamburgueria",
        "price_tier": "$$",
        "is_partner": True,
        "uses_koma_pdv": True,
        "is_open": True,
        "rating_verified": 4.9,
        "club_discount_pct": 20,
        "menu": [
            {"id": "item-01", "name": "Smash Duplo da Casa", "price_cents": 3000, "club_price_cents": 2400, "stock": 12},
            {"id": "item-02", "name": "Fritas Rústicas", "price_cents": 1600, "club_price_cents": None, "stock": 25},
        ],
    },
    {
        "id": "rest-02",
        "slug": "marmitaria-raiz",
        "name": "Marmitaria Raiz",
        "city": "Limoeiro do Norte",
        "category": "Marmitaria",
        "price_tier": "$",
        "is_partner": True,
        "uses_koma_pdv": False,
        "is_open": True,
        "rating_verified": 4.8,
        "club_discount_pct": 15,
        "menu": [
            {"id": "item-03", "name": "Marmita M Frango Grelhado", "price_cents": 2200, "club_price_cents": 1870, "stock": 30},
        ],
    },
    {
        "id": "rest-03",
        "slug": "cantina-sertao",
        "name": "Cantina do Sertão (Catalogado)",
        "city": "Russas",
        "category": "Regional",
        "price_tier": "$$",
        "is_partner": False,
        "uses_koma_pdv": False,
        "is_open": True,
        "rating_verified": None,
        "club_discount_pct": 0,
        "menu": [],
    },
]


class SimulatedCheckout(BaseModel):
    restaurant_id: str
    item_id: str
    expected_price_cents: int
    origin: str = "MARKETPLACE_DISCOVERY"
    apply_club: bool = False


@router.get("/restaurants")
def list_restaurants(city: str | None = None):
    if city:
        return [r for r in SYNTHETIC_RESTAURANTS if r["city"].lower() == city.lower()]
    return SYNTHETIC_RESTAURANTS


@router.post("/checkout/simulate")
def simulate_checkout(payload: SimulatedCheckout):
    rest = next((r for r in SYNTHETIC_RESTAURANTS if r["id"] == payload.restaurant_id), None)
    if not rest or not rest["is_partner"]:
        raise HTTPException(status_code=400, detail="Estabelecimento não habilitado para checkout")
    if not rest["is_open"]:
        raise HTTPException(status_code=409, detail="STORE_CLOSED")
    item = next((m for m in rest["menu"] if m["id"] == payload.item_id), None)
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    if item["stock"] <= 0:
        raise HTTPException(status_code=409, detail="OUT_OF_STOCK")

    authoritative_price = (
        item["club_price_cents"] if payload.apply_club and item["club_price_cents"] else item["price_cents"]
    )
    if payload.expected_price_cents != authoritative_price:
        raise HTTPException(
            status_code=409,
            detail={
                "error": "PRICE_CHANGED",
                "authoritative_price_cents": authoritative_price,
            },
        )
    comm_rate = 0.0 if payload.origin.startswith("OWN_CHANNEL_") else (0.04 if rest["uses_koma_pdv"] else 0.09)
    return {
        "simulated": True,
        "payment_executed": False,
        "attribution_origin": payload.origin,
        "commission_rate": comm_rate,
        "commission_cents": round(authoritative_price * comm_rate),
        "total_cents": authoritative_price,
    }
