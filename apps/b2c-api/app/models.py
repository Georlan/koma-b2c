"""SQLAlchemy models for KÔMA Campaigns (QR Manager + Leads) and synthetic prototype."""
from datetime import datetime, timezone
from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column
from .db import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class Campaign(Base):
    __tablename__ = "campaigns"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    code: Mapped[str] = mapped_column(String(32), unique=True, index=True)
    name: Mapped[str] = mapped_column(String(120))
    target_audience: Mapped[str] = mapped_column(String(40))  # consumer | merchant_b2c | pdv | club
    headline: Mapped[str] = mapped_column(String(180))
    is_demo: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class CampaignQRCode(Base):
    __tablename__ = "campaign_qr_codes"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    public_code: Mapped[str] = mapped_column(String(32), unique=True, index=True)
    name: Mapped[str] = mapped_column(String(120))
    campaign_id: Mapped[int] = mapped_column(ForeignKey("campaigns.id"))
    target_audience: Mapped[str] = mapped_column(String(40))
    city: Mapped[str] = mapped_column(String(80))
    install_location: Mapped[str] = mapped_column(String(140))
    host_establishment_id: Mapped[str | None] = mapped_column(String(64), nullable=True)
    material_format: Mapped[str] = mapped_column(String(40))  # adesivo_p | adesivo_m | cartaz_a5 | cartaz_a4 | display_balcao | display_mesa
    creative_variant: Mapped[str] = mapped_column(String(60))
    target_url: Mapped[str] = mapped_column(String(500))
    active: Mapped[bool] = mapped_column(Boolean, default=True)
    installed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class QRTargetHistory(Base):
    __tablename__ = "qr_target_history"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    qr_code_id: Mapped[int] = mapped_column(ForeignKey("campaign_qr_codes.id"), index=True)
    previous_url: Mapped[str] = mapped_column(String(500))
    new_url: Mapped[str] = mapped_column(String(500))
    changed_by: Mapped[str] = mapped_column(String(80))
    changed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class CampaignEvent(Base):
    __tablename__ = "campaign_events"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    event_name: Mapped[str] = mapped_column(String(64), index=True)
    public_code: Mapped[str | None] = mapped_column(String(32), nullable=True, index=True)
    city: Mapped[str | None] = mapped_column(String(80), nullable=True)
    landing_kind: Mapped[str | None] = mapped_column(String(40), nullable=True)
    is_suspected_bot: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class CampaignLead(Base):
    __tablename__ = "campaign_leads"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    lead_type: Mapped[str] = mapped_column(String(32), index=True)  # consumer | merchant_b2c | pdv | club
    name_or_business: Mapped[str] = mapped_column(String(160))
    city: Mapped[str] = mapped_column(String(80))
    contact_hash: Mapped[str] = mapped_column(String(64), index=True)
    contact_masked: Mapped[str] = mapped_column(String(80))
    current_system: Mapped[str | None] = mapped_column(String(64), nullable=True)
    source_qr_code: Mapped[str | None] = mapped_column(String(32), nullable=True)
    consent_marketing: Mapped[bool] = mapped_column(Boolean, default=False)
    is_demo: Mapped[bool] = mapped_column(Boolean, default=False)
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class PrototypeOrder(Base):
    """Append-only simulation result and commercial snapshot, isolated from real orders."""

    __tablename__ = "prototype_orders"

    idempotency_key_hash: Mapped[str] = mapped_column(String(64), primary_key=True)
    request_fingerprint: Mapped[str] = mapped_column(String(64))
    response: Mapped[dict] = mapped_column(JSON)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class PrototypeOrderEvent(Base):
    """An append-only sequence for the simulator. Never update the commercial snapshot."""

    __tablename__ = "prototype_order_events"
    order_hash: Mapped[str] = mapped_column(ForeignKey("prototype_orders.idempotency_key_hash"), primary_key=True)
    sequence: Mapped[int] = mapped_column(Integer, primary_key=True)
    state: Mapped[str] = mapped_column(String(16))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
