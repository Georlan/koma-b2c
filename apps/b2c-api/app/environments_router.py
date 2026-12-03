"""Environment-scoped API routes with server-side auth & tenant isolation for Gestor, Admin & Dev."""
import hmac
import os
from fastapi import APIRouter, Depends, Header, HTTPException, Query
from pydantic import BaseModel

from .campaigns_router import require_admin
from .prototype_router import SYNTHETIC_RESTAURANTS

router = APIRouter(tags=["environments"])

GESTOR_TOKEN = os.getenv("B2C_GESTOR_TOKEN", "koma-local-dev-gestor")
KOMA_ENV = os.getenv("KOMA_ENV", "development").lower()

# Synthetic in-memory restaurant orders for Fluxo B demo (strictly scoped by restaurant_id)
_GESTOR_ORDERS = [
    {
        "order_id": "1042",
        "restaurant_id": "rest-01",
        "customer_alias": "Cliente #A1",
        "items_summary": "1x Smash Duplo da Casa",
        "total_cents": 3000,
        "origin": "MARKETPLACE_DISCOVERY",
        "modality": "delivery",
        "status": "aguardando",
    },
    {
        "order_id": "1043",
        "restaurant_id": "rest-02",
        "customer_alias": "Cliente #B7",
        "items_summary": "1x Marmita M Frango Grelhado",
        "total_cents": 2200,
        "origin": "MARKETPLACE_DISCOVERY",
        "modality": "retirada",
        "status": "em_preparo",
    },
]


class GestorStatusUpdate(BaseModel):
    status: str


def require_gestor(
    x_gestor_token: str | None = Header(default=None),
    x_gestor_restaurant_id: str | None = Header(default=None),
) -> str:
    """Validate merchant token and return the authorized restaurant_id."""
    if not x_gestor_token or not hmac.compare_digest(x_gestor_token, GESTOR_TOKEN):
        raise HTTPException(status_code=401, detail="Gestor token required")
    if not x_gestor_restaurant_id:
        raise HTTPException(status_code=403, detail="Restaurant scope header required")
    return x_gestor_restaurant_id


@router.get("/api/gestor/orders")
def list_gestor_orders(
    restaurant_id: str | None = Query(default=None),
    authorized_restaurant_id: str = Depends(require_gestor),
):
    if restaurant_id and restaurant_id != authorized_restaurant_id:
        raise HTTPException(status_code=403, detail="Cross-restaurant access forbidden")
    rest = next((r for r in SYNTHETIC_RESTAURANTS if r["id"] == authorized_restaurant_id), None)
    if not rest:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    orders = [o for o in _GESTOR_ORDERS if o["restaurant_id"] == authorized_restaurant_id]
    return {
        "restaurant_id": rest["id"],
        "restaurant_name": rest["name"],
        "uses_koma_pdv": rest["uses_koma_pdv"],
        "orders": orders,
    }


@router.post("/api/gestor/orders/{order_id}/status")
def update_gestor_order_status(
    order_id: str,
    payload: GestorStatusUpdate,
    authorized_restaurant_id: str = Depends(require_gestor),
):
    allowed = {"aguardando", "em_preparo", "pronto", "em_entrega", "concluido"}
    if payload.status not in allowed:
        raise HTTPException(status_code=400, detail="Invalid order status")
    order = next((o for o in _GESTOR_ORDERS if o["order_id"] == order_id), None)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    if order["restaurant_id"] != authorized_restaurant_id:
        raise HTTPException(status_code=403, detail="Cross-restaurant mutation forbidden")
    order["status"] = payload.status
    return {"order_id": order_id, "restaurant_id": authorized_restaurant_id, "status": order["status"]}


@router.get("/api/admin/overview", dependencies=[Depends(require_admin)])
def admin_overview():
    partners = [r for r in SYNTHETIC_RESTAURANTS if r["is_partner"]]
    return {
        "environment": KOMA_ENV,
        "partners_total": len(partners),
        "catalog_only_total": len(SYNTHETIC_RESTAURANTS) - len(partners),
        "moderation_pending": 0,
        "commercial_rates": {"local_entrada": 0.09, "pdv_integrado": 0.04, "canal_proprio": 0.0},
        "pii_exposed": False,
    }


@router.get("/api/dev/status")
def dev_status():
    if KOMA_ENV == "production":
        raise HTTPException(status_code=404, detail="Not found")
    return {
        "environment": KOMA_ENV,
        "demo_only": True,
        "routes": ["/app", "/gestor", "/admin", "/admin/campaigns", "/dev"],
    }
