"""Automated validation tests for KÔMA B2C canonical commercial and attribution contracts."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTRACTS = ROOT / "contracts"


def test_commercial_contract() -> None:
    data = json.loads((CONTRACTS / "b2c-commercial-contract.json").read_text(encoding="utf-8"))
    schema = json.loads((CONTRACTS / "b2c-commercial-contract.schema.json").read_text(encoding="utf-8"))

    for key in schema["required"]:
        assert key in data, f"Missing required key: {key}"

    assert data["currency"] == "BRL"
    assert data["consumer_service_fee_rate"] == 0.0
    assert data["status"] == "approved_design_pending_production_homologation"

    # Anti-cannibalization & zero own-channel commission checks
    plans = data["partner_plans"]
    local = plans["local_entrada"]
    assert local["requires_pdv"] is False
    assert local["monthly_fee_brl"] == 0.0
    assert local["marketplace_commission_rate"] == 0.09
    assert local["own_channel_commission_rate"] == 0.0
    assert "full_pos_cashier" in local["forbidden_pdv_capabilities"]
    assert "tables_and_comandas" in local["forbidden_pdv_capabilities"]
    assert "fiscal_nfce" in local["forbidden_pdv_capabilities"]

    for pdv_key in ("pdv_pocket_local", "pdv_pro_local", "pdv_premium_local", "pdv_founders_local"):
        plan = plans[pdv_key]
        assert plan["requires_pdv"] is True
        assert plan["b2c_additional_monthly_fee_brl"] == 0.0
        assert plan["marketplace_commission_rate"] == 0.04
        assert plan["own_channel_commission_rate"] == 0.0

    # Club & disabled launch policies
    club = data["consumer_club"]
    assert club["monthly_price_brl"] == 19.9
    assert club["annual_price_brl"] == 189.9
    assert club["koma_cash_subsidy_allowed"] is False

    disabled = data["future_policies_disabled_at_launch"]
    assert disabled["prepaid_vouchers"]["enabled_at_launch"] is False
    assert disabled["local_crescimento"]["enabled_at_launch"] is False
    assert disabled["koma_ads"]["enabled_at_launch"] is False


def test_attribution_contract() -> None:
    data = json.loads((CONTRACTS / "order-attribution-contract.json").read_text(encoding="utf-8"))
    assert data["authority"] == "server_side_only"
    assert data["trust_client_url_params"] is False
    assert data["permanent_user_lock_to_marketplace"] is False

    origins = data["origins"]
    for own in ("OWN_CHANNEL_LINK", "OWN_CHANNEL_TABLE_QR", "OWN_CHANNEL_REORDER"):
        assert origins[own]["commissionable"] is False
        assert origins[own]["rate_override"] == 0.0

    for mkt in ("MARKETPLACE_DISCOVERY", "MARKETPLACE_REORDER", "MARKETPLACE_CAMPAIGN"):
        assert origins[mkt]["commissionable"] is True

    assert origins["UNDETERMINED"]["commissionable"] is False
    assert origins["UNDETERMINED"]["requires_review"] is True
    assert len(data["immutable_order_snapshot_fields"]) == 13


def test_campaign_attribution_contract() -> None:
    data = json.loads((CONTRACTS / "campaign-attribution-contract.json").read_text(encoding="utf-8"))
    assert data["triggers_marketplace_commission"] is False
    assert data["rules"]["collect_precise_consumer_geolocation"] is False
    assert data["rules"]["allow_qr_id_reuse_for_new_location"] is False
    assert data["rules"]["allow_ai_generated_qr_codes"] is False
    assert "komafood.com.br" in data["rules"]["allowed_redirect_hosts"]
    assert "campaign_qr_accessed" in data["events"]
    assert "campaign_lead_submitted" in data["events"]


if __name__ == "__main__":
    test_commercial_contract()
    test_attribution_contract()
    test_campaign_attribution_contract()
    print("ALL_CONTRACT_TESTS_PASSED")
