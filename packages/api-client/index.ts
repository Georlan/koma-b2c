export interface LeadPayload {
  lead_type: 'consumer' | 'merchant_b2c' | 'pdv' | 'club';
  name_or_business: string;
  city: string;
  contact: string;
  current_system?: string;
  source_qr_code?: string;
  consent_marketing: boolean;
}

export async function submitCampaignLead(baseUrl: string, payload: LeadPayload) {
  const res = await fetch(`${baseUrl}/api/campaigns/leads`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Falha ao enviar cadastro');
  }
  return res.json();
}
