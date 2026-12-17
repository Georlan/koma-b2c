export interface LeadPayload {
  lead_type: 'consumer' | 'merchant_b2c' | 'pdv' | 'club';
  name_or_business: string;
  city: string;
  contact: string;
  current_system?: string;
  source_qr_code?: string;
  consent_marketing: boolean;
  is_demo?: boolean;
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

export async function registerCityInterest(baseUrl: string, city: string, name: string, contact: string, consent: boolean, demonstration: boolean) {
  const values = [city.trim(), name.trim(), contact.trim()];
  if (!consent || !values.every((value, i) => value.length >= [2, 2, 5][i]! && value.length <= [80, 160, 120][i]!)) {
    throw new Error('Invalid city interest');
  }
  const result: unknown = await submitCampaignLead(baseUrl, {
    lead_type: 'consumer', city: values[0]!, name_or_business: values[1]!, contact: values[2]!,
    consent_marketing: true, is_demo: demonstration,
  });
  if (!result || typeof result !== 'object' || !('id' in result) || !('deduplicated' in result) || typeof result.deduplicated !== 'boolean') {
    throw new Error('Unconfirmed city interest');
  }
  return result.deduplicated;
}

export interface PrototypeOrderPayload {
  restaurant_id: string;
  lines: {
    item_id: string;
    quantity: number;
    size_id?: string;
    addon_ids?: string[];
    expected_unit_price_cents?: number;
  }[];
  expected_total_cents: number;
  fulfillment_modality?: 'delivery' | 'retirada' | 'presencial';
}

interface PrototypeOrderLine {
  item_id: string;
  quantity: number;
  size_id: string | null;
  addon_ids: string[];
  unit_price_cents: number;
  line_total_cents: number;
}

export interface PrototypeOrderResult {
  order_id: string;
  restaurant_id: string;
  total_cents: number;
  fulfillment_modality: NonNullable<PrototypeOrderPayload['fulfillment_modality']>;
  lines: PrototypeOrderLine[];
  simulated: true;
  payment_executed: false;
  payment_status: 'SIMULATED_CONFIRMED';
  fulfillment_status: 'AWAITING_RESTAURANT_ACCEPTANCE';
}

export class PrototypeOrderError extends Error {
  constructor(
    public readonly code: string,
    public readonly status: number,
    public readonly authoritativeTotalCents?: number,
    public readonly lines?: PrototypeOrderLine[],
  ) {
    super(code);
    this.name = 'PrototypeOrderError';
  }
}

export async function simulatePrototypeOrder(
  baseUrl: string,
  payload: PrototypeOrderPayload,
  idempotencyKey: string,
): Promise<PrototypeOrderResult> {
  const response = await fetch(`${baseUrl.replace(/\/$/, '')}/api/prototype/orders/simulate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Idempotency-Key': idempotencyKey },
    body: JSON.stringify(payload),
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    throw new PrototypeOrderError(
      body?.detail?.error ?? 'CHECKOUT_UNAVAILABLE',
      response.status,
      body?.detail?.authoritative_total_cents,
      body?.detail?.lines,
    );
  }

  if (
    body?.simulated !== true ||
    body.payment_executed !== false ||
    body.payment_status !== 'SIMULATED_CONFIRMED' ||
    body.fulfillment_status !== 'AWAITING_RESTAURANT_ACCEPTANCE' ||
    body.restaurant_id !== payload.restaurant_id ||
    typeof body.order_id !== 'string' || !body.order_id ||
    !Number.isSafeInteger(body.total_cents) || body.total_cents < 0
  ) {
    throw new PrototypeOrderError('CHECKOUT_UNAVAILABLE', response.status);
  }

  return body;
}

export const SIMULATION_STATES = ['pending','accepted','ready','out','complete','cancelled'] as const;
export type SimulationState = typeof SIMULATION_STATES[number];
export type SimulationAction = 'advance'|'cancel'|'refresh';

export async function simulateProgress(baseUrl:string, orderId:string, key:string, expected:SimulationState, action:SimulationAction):Promise<SimulationState> {
  const res = await fetch(baseUrl.replace(/\/$/,'')+'/api/prototype/orders/'+encodeURIComponent(orderId)+'/simulation', {
    method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':key},
    body:JSON.stringify({expected,action}),
  });
  const body = await res.json().catch(()=>null);
  if(!res.ok || body?.simulated!==true || body?.payment_executed!==false || body?.order_id!==orderId || !SIMULATION_STATES.includes(body?.state)){
    throw new PrototypeOrderError(body?.detail?.error ?? 'SIMULATION_UNAVAILABLE',res.status);
  }
  return body.state;
}
