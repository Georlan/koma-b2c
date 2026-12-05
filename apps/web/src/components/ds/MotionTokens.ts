import { KOMA_TOKENS } from '@koma-b2c/design-tokens';

export const MotionTokens = {
  ...KOMA_TOKENS.motion,
  classes: {
    sheetIn: 'koma-sheet-in',
    cartPulse: 'koma-cart-pulse',
    confirmPop: 'koma-confirm-pop',
  },
} as const;
