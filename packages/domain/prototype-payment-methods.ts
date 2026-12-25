/** QA fixtures only. These identifiers can never represent or authorize a real card. */
export const DEMO_PAYMENT_CARDS = [
  { id: 'visa-demo', label: 'Visa de teste •••• 4242', brand: 'Visa', last4: '4242' },
  { id: 'mastercard-demo', label: 'Mastercard de teste •••• 4444', brand: 'Mastercard', last4: '4444' },
] as const;
export type DemoPaymentCardId = typeof DEMO_PAYMENT_CARDS[number]['id'];

export function readDemoPaymentCards(raw: unknown): DemoPaymentCardId[] {
  if (!Array.isArray(raw)) return [];
  return DEMO_PAYMENT_CARDS.filter(card => raw.includes(card.id)).map(card => card.id);
}

/** Public, fictitious QA patterns. Never pass these to a gateway or persist form values. */
export const DEMO_CARD_NUMBERS: Readonly<Record<DemoPaymentCardId,string>> = {
  'visa-demo':'4242424242424242',
  'mastercard-demo':'5555555555554444',
};
export const DEMO_CARD_CODE = '123';
export function demoCardPrefix(raw:string, available:readonly DemoPaymentCardId[]) {
  return available.some(id=>DEMO_CARD_NUMBERS[id].startsWith(raw));
}
export function demoCardMatch(raw:string, available:readonly DemoPaymentCardId[]) {
  return available.find(id=>DEMO_CARD_NUMBERS[id]===raw);
}
export function formatDemoCardInput(raw:string) { return raw.match(/.{1,4}/g)?.join(' ') ?? ''; }
export function maskedDemoCard(raw:string) {
  return Array.from({length:16},(_,i)=>i<raw.length&&(i<4||i>=12)?raw[i]:'•')
    .join('').match(/.{4}/g)!.join(' ');
}
