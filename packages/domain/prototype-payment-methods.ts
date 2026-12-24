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
