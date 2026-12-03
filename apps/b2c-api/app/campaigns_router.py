"""KÔMA Campaigns API: Editable QR Manager, safe redirector, rate-limit, SVG/PNG export & LGPD leads."""
from collections import defaultdict, deque
import hashlib
import hmac
import io
import os
import re
import time
from datetime import datetime, timezone
from urllib.parse import urlparse

import qrcode
import qrcode.image.svg
from fastapi import APIRouter, Depends, Header, HTTPException, Query, Request, Response
from fastapi.responses import RedirectResponse
from pydantic import BaseModel, Field
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from .db import get_db
from .models import Campaign, CampaignEvent, CampaignLead, CampaignQRCode, QRTargetHistory

router = APIRouter(tags=["campaigns"])

ADMIN_TOKEN = os.getenv("B2C_CAMPAIGNS_ADMIN_TOKEN", "koma-local-dev-admin")
ALLOWED_HOSTS = {
    "komafood.com.br",
    "www.komafood.com.br",
    "local.komafood.com.br",
    "app.komafood.com.br",
    "localhost",
    "127.0.0.1",
}
SAFE_FALLBACK_URL = os.getenv("B2C_SAFE_FALLBACK_URL", "https://local.komafood.com.br/para-voce?status=inactive")
PUBLIC_BASE_URL = os.getenv("B2C_PUBLIC_QR_BASE_URL", "https://local.komafood.com.br/q")
BOT_UA_RE = re.compile(r"(bot|crawler|spider|curl|wget|headless|uptime)", re.I)

_RATE_BUCKETS: dict[str, deque[float]] = defaultdict(deque)


def check_rate_limit(bucket_key: str, max_requests: int, window_seconds: int = 60) -> None:
    now = time.monotonic()
    q = _RATE_BUCKETS[bucket_key]
    while q and q[0] <= now - window_seconds:
        q.popleft()
    if len(q) >= max_requests:
        raise HTTPException(status_code=429, detail="Rate limit exceeded")
    q.append(now)


def require_admin(x_admin_token: str | None = Header(default=None)):
    if not x_admin_token or not hmac.compare_digest(x_admin_token, ADMIN_TOKEN):
        raise HTTPException(status_code=401, detail="Admin token required")


def validate_target_url(url: str) -> str:
    parsed = urlparse(url.strip())
    if parsed.scheme not in {"http", "https"} or not parsed.netloc:
        raise HTTPException(status_code=400, detail="Invalid URL scheme or host")
    hostname = (parsed.hostname or "").lower()
    if hostname not in ALLOWED_HOSTS:
        raise HTTPException(status_code=400, detail=f"Host '{hostname}' is not in redirect allowlist")
    if parsed.scheme == "http" and hostname not in {"localhost", "127.0.0.1"}:
        raise HTTPException(status_code=400, detail="HTTPS is required for external domains")
    return url.strip()


def mask_contact(value: str) -> str:
    v = value.strip()
    if "@" in v:
        user, domain = v.split("@", 1)
        return f"{user[:2]}***@{domain}"
    digits = re.sub(r"\D", "", v)
    if len(digits) >= 4:
        return f"***-{digits[-4:]}"
    return "***"


class CampaignCreate(BaseModel):
    code: str = Field(min_length=2, max_length=32)
    name: str = Field(min_length=2, max_length=120)
    target_audience: str = Field(pattern="^(consumer|merchant_b2c|pdv|club)$")
    headline: str = Field(min_length=4, max_length=180)
    is_demo: bool = False


class QRCreate(BaseModel):
    public_code: str = Field(min_length=3, max_length=32, pattern="^[a-z0-9-]+$")
    name: str = Field(min_length=2, max_length=120)
    campaign_code: str
    target_audience: str = Field(pattern="^(consumer|merchant_b2c|pdv|club)$")
    city: str = Field(min_length=2, max_length=80)
    install_location: str = Field(min_length=2, max_length=140)
    host_establishment_id: str | None = None
    material_format: str = Field(pattern="^(adesivo_p|adesivo_m|cartaz_a5|cartaz_a4|display_balcao|display_mesa)$")
    creative_variant: str = Field(min_length=2, max_length=60)
    target_url: str


class QRBatchCreate(BaseModel):
    prefix: str = Field(min_length=1, max_length=12, pattern="^[a-z0-9]+$")
    start_number: int = Field(ge=1, le=9999)
    count: int = Field(ge=1, le=100)
    campaign_code: str
    target_audience: str = Field(pattern="^(consumer|merchant_b2c|pdv|club)$")
    city: str
    install_location: str = "A definir na instalacao"
    material_format: str = Field(pattern="^(adesivo_p|adesivo_m|cartaz_a5|cartaz_a4|display_balcao|display_mesa)$")
    creative_variant: str
    target_url: str


class QRTargetUpdate(BaseModel):
    target_url: str
    changed_by: str = "admin"


class LeadCreate(BaseModel):
    lead_type: str = Field(pattern="^(consumer|merchant_b2c|pdv|club)$")
    name_or_business: str = Field(min_length=2, max_length=160)
    city: str = Field(min_length=2, max_length=80)
    contact: str = Field(min_length=5, max_length=120)
    current_system: str | None = None
    source_qr_code: str | None = None
    consent_marketing: bool
    is_demo: bool = False


class PublicEventCreate(BaseModel):
    event_name: str = Field(pattern="^(campaign_landing_viewed|campaign_cta_clicked|campaign_lead_started)$")
    public_code: str | None = None
    city: str | None = None
    landing_kind: str | None = None


@router.post("/api/campaigns", dependencies=[Depends(require_admin)], status_code=201)
def create_campaign(payload: CampaignCreate, db: Session = Depends(get_db)):
    if db.scalar(select(Campaign).where(Campaign.code == payload.code)):
        raise HTTPException(status_code=409, detail="Campaign code already exists")
    camp = Campaign(**payload.model_dump())
    db.add(camp)
    db.commit()
    db.refresh(camp)
    return {"id": camp.id, "code": camp.code, "name": camp.name, "is_demo": camp.is_demo}


@router.post("/api/campaigns/qr", dependencies=[Depends(require_admin)], status_code=201)
def create_qr(payload: QRCreate, db: Session = Depends(get_db)):
    camp = db.scalar(select(Campaign).where(Campaign.code == payload.campaign_code))
    if not camp:
        raise HTTPException(status_code=404, detail="Campaign not found")
    if db.scalar(select(CampaignQRCode).where(CampaignQRCode.public_code == payload.public_code)):
        raise HTTPException(status_code=409, detail="public_code already exists (reuse forbidden)")
    safe_url = validate_target_url(payload.target_url)
    qr = CampaignQRCode(
        public_code=payload.public_code,
        name=payload.name,
        campaign_id=camp.id,
        target_audience=payload.target_audience,
        city=payload.city,
        install_location=payload.install_location,
        host_establishment_id=payload.host_establishment_id,
        material_format=payload.material_format,
        creative_variant=payload.creative_variant,
        target_url=safe_url,
    )
    db.add(qr)
    db.commit()
    db.refresh(qr)
    return {"id": qr.id, "public_code": qr.public_code, "target_url": qr.target_url, "active": qr.active}


@router.post("/api/campaigns/qr/batch", dependencies=[Depends(require_admin)], status_code=201)
def create_qr_batch(payload: QRBatchCreate, db: Session = Depends(get_db)):
    camp = db.scalar(select(Campaign).where(Campaign.code == payload.campaign_code))
    if not camp:
        raise HTTPException(status_code=404, detail="Campaign not found")
    safe_url = validate_target_url(payload.target_url)
    created = []
    for idx in range(payload.start_number, payload.start_number + payload.count):
        code = f"{payload.prefix}{idx:03d}"
        if db.scalar(select(CampaignQRCode).where(CampaignQRCode.public_code == code)):
            raise HTTPException(status_code=409, detail=f"Collision on {code}")
        qr = CampaignQRCode(
            public_code=code,
            name=f"{payload.campaign_code}-{code}",
            campaign_id=camp.id,
            target_audience=payload.target_audience,
            city=payload.city,
            install_location=payload.install_location,
            material_format=payload.material_format,
            creative_variant=payload.creative_variant,
            target_url=safe_url,
        )
        db.add(qr)
        created.append(code)
    db.commit()
    return {"created_count": len(created), "codes": created}


@router.patch("/api/campaigns/qr/{public_code}/target", dependencies=[Depends(require_admin)])
def update_qr_target(public_code: str, payload: QRTargetUpdate, db: Session = Depends(get_db)):
    qr = db.scalar(select(CampaignQRCode).where(CampaignQRCode.public_code == public_code))
    if not qr:
        raise HTTPException(status_code=404, detail="QR code not found")
    safe_url = validate_target_url(payload.target_url)
    db.add(QRTargetHistory(
        qr_code_id=qr.id,
        previous_url=qr.target_url,
        new_url=safe_url,
        changed_by=payload.changed_by,
    ))
    qr.target_url = safe_url
    db.commit()
    return {"public_code": qr.public_code, "target_url": qr.target_url}


@router.post("/api/campaigns/qr/{public_code}/deactivate", dependencies=[Depends(require_admin)])
def deactivate_qr(public_code: str, db: Session = Depends(get_db)):
    qr = db.scalar(select(CampaignQRCode).where(CampaignQRCode.public_code == public_code))
    if not qr:
        raise HTTPException(status_code=404, detail="QR code not found")
    qr.active = False
    db.commit()
    return {"public_code": qr.public_code, "active": qr.active}


@router.post("/api/campaigns/qr/{public_code}/install", dependencies=[Depends(require_admin)])
def mark_installed(public_code: str, install_location: str | None = None, db: Session = Depends(get_db)):
    qr = db.scalar(select(CampaignQRCode).where(CampaignQRCode.public_code == public_code))
    if not qr:
        raise HTTPException(status_code=404, detail="QR code not found")
    if install_location:
        qr.install_location = install_location
    qr.installed_at = datetime.now(timezone.utc)
    db.commit()
    return {"public_code": qr.public_code, "installed_at": qr.installed_at.isoformat()}


@router.get("/q/{public_code}")
def redirect_qr(public_code: str, request: Request, db: Session = Depends(get_db)):
    ip = request.client.host if request.client else "unknown"
    check_rate_limit(f"qr:{ip}", max_requests=60)
    qr = db.scalar(select(CampaignQRCode).where(CampaignQRCode.public_code == public_code))
    ua = request.headers.get("user-agent", "")
    is_bot = bool(BOT_UA_RE.search(ua))
    if not qr or not qr.active:
        db.add(CampaignEvent(event_name="campaign_qr_inactive", public_code=public_code, is_suspected_bot=is_bot))
        db.commit()
        return RedirectResponse(
            url=SAFE_FALLBACK_URL,
            status_code=302,
            headers={"Cache-Control": "no-store, max-age=0"},
        )
    db.add(CampaignEvent(
        event_name="campaign_qr_accessed",
        public_code=qr.public_code,
        city=qr.city,
        landing_kind=qr.target_audience,
        is_suspected_bot=is_bot,
    ))
    db.commit()
    sep = "&" if "?" in qr.target_url else "?"
    dest = f"{qr.target_url}{sep}qr={qr.public_code}"
    return RedirectResponse(url=dest, status_code=302, headers={"Cache-Control": "no-store, max-age=0"})


@router.get("/api/campaigns/qr/{public_code}/export")
def export_qr_image(public_code: str, fmt: str = Query(default="svg", pattern="^(svg|png)$")):
    url = f"{PUBLIC_BASE_URL.rstrip('/')}/{public_code}"
    if fmt == "svg":
        img = qrcode.make(url, image_factory=qrcode.image.svg.SvgPathImage, border=4, box_size=10)
        buf = io.BytesIO()
        img.save(buf)
        return Response(content=buf.getvalue(), media_type="image/svg+xml")
    qr_obj = qrcode.QRCode(border=4, box_size=12, error_correction=qrcode.constants.ERROR_CORRECT_H)
    qr_obj.add_data(url)
    qr_obj.make(fit=True)
    pil_img = qr_obj.make_image(fill_color="#071c17", back_color="#ffffff")
    buf = io.BytesIO()
    pil_img.save(buf, format="PNG")
    return Response(content=buf.getvalue(), media_type="image/png")


@router.post("/api/campaigns/events", status_code=201)
def record_public_event(payload: PublicEventCreate, request: Request, db: Session = Depends(get_db)):
    ip = request.client.host if request.client else "unknown"
    check_rate_limit(f"evt:{ip}", max_requests=60)
    ua = request.headers.get("user-agent", "")
    db.add(CampaignEvent(
        event_name=payload.event_name,
        public_code=payload.public_code,
        city=payload.city,
        landing_kind=payload.landing_kind,
        is_suspected_bot=bool(BOT_UA_RE.search(ua)),
    ))
    db.commit()
    return {"recorded": True}


@router.post("/api/campaigns/leads", status_code=201)
def submit_lead(payload: LeadCreate, request: Request, db: Session = Depends(get_db)):
    ip = request.client.host if request.client else "unknown"
    check_rate_limit(f"lead:{ip}", max_requests=15)
    if not payload.consent_marketing:
        raise HTTPException(status_code=400, detail="Explicit LGPD consent is required")
    normalized = payload.contact.strip().lower()
    contact_hash = hashlib.sha256(f"{payload.lead_type}:{normalized}".encode()).hexdigest()
    existing = db.scalar(
        select(CampaignLead).where(
            CampaignLead.contact_hash == contact_hash,
            CampaignLead.lead_type == payload.lead_type,
            CampaignLead.is_demo.is_(payload.is_demo),
            CampaignLead.deleted_at.is_(None),
        )
    )
    if existing:
        return {"id": existing.id, "deduplicated": True, "contact_masked": existing.contact_masked}
    lead = CampaignLead(
        lead_type=payload.lead_type,
        name_or_business=payload.name_or_business.strip(),
        city=payload.city.strip(),
        contact_hash=contact_hash,
        contact_masked=mask_contact(payload.contact),
        current_system=payload.current_system,
        source_qr_code=payload.source_qr_code,
        consent_marketing=payload.consent_marketing,
        is_demo=payload.is_demo,
    )
    db.add(lead)
    db.add(CampaignEvent(
        event_name="campaign_lead_submitted",
        public_code=payload.source_qr_code,
        city=payload.city.strip(),
        landing_kind=payload.lead_type,
    ))
    db.commit()
    db.refresh(lead)
    return {"id": lead.id, "deduplicated": False, "contact_masked": lead.contact_masked}


@router.get("/api/campaigns/leads", dependencies=[Depends(require_admin)])
def list_leads(include_demo: bool = False, db: Session = Depends(get_db)):
    stmt = select(CampaignLead).where(CampaignLead.deleted_at.is_(None))
    if not include_demo:
        stmt = stmt.where(CampaignLead.is_demo.is_(False))
    leads = db.scalars(stmt.order_by(CampaignLead.id.desc())).all()
    return [
        {
            "id": ld.id,
            "lead_type": ld.lead_type,
            "name_or_business": ld.name_or_business,
            "city": ld.city,
            "contact_masked": ld.contact_masked,
            "current_system": ld.current_system,
            "source_qr_code": ld.source_qr_code,
            "is_demo": ld.is_demo,
            "created_at": ld.created_at.isoformat(),
        }
        for ld in leads
    ]


@router.delete("/api/campaigns/leads/{lead_id}", dependencies=[Depends(require_admin)])
def delete_lead_lgpd(lead_id: int, db: Session = Depends(get_db)):
    lead = db.get(CampaignLead, lead_id)
    if not lead or lead.deleted_at is not None:
        raise HTTPException(status_code=404, detail="Lead not found")
    lead.name_or_business = "ANONIMIZADO"
    lead.contact_masked = "***"
    lead.contact_hash = f"deleted-{lead.id}"
    lead.consent_marketing = False
    lead.deleted_at = datetime.now(timezone.utc)
    db.commit()
    return {"deleted": True, "id": lead_id}


@router.get("/api/campaigns/report", dependencies=[Depends(require_admin)])
def campaigns_report(include_demo: bool = False, db: Session = Depends(get_db)):
    qrs = db.scalars(select(CampaignQRCode)).all()
    raw_accesses = db.scalar(
        select(func.count(CampaignEvent.id)).where(CampaignEvent.event_name == "campaign_qr_accessed")
    ) or 0
    human_accesses = db.scalar(
        select(func.count(CampaignEvent.id)).where(
            CampaignEvent.event_name == "campaign_qr_accessed",
            CampaignEvent.is_suspected_bot.is_(False),
        )
    ) or 0
    landing_views = db.scalar(
        select(func.count(CampaignEvent.id)).where(CampaignEvent.event_name == "campaign_landing_viewed")
    ) or 0
    lead_stmt = select(func.count(CampaignLead.id)).where(CampaignLead.deleted_at.is_(None))
    if not include_demo:
        lead_stmt = lead_stmt.where(CampaignLead.is_demo.is_(False))
    valid_leads = db.scalar(lead_stmt) or 0
    return {
        "total_qr_codes": len(qrs),
        "raw_accesses": raw_accesses,
        "estimated_human_accesses": human_accesses,
        "landing_views": landing_views,
        "valid_leads": valid_leads,
        "codes": [
            {
                "public_code": q.public_code,
                "city": q.city,
                "install_location": q.install_location,
                "target_audience": q.target_audience,
                "target_url": q.target_url,
                "active": q.active,
            }
            for q in qrs
        ],
    }
