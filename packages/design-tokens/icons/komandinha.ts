// Continuous silhouette derived from the KÔMA paper-receipt mascot.
// Coordinate system: 112 x 108. Static paths are shared by Web and Expo.
export const KOMANDINHA = {
  ink: '#193D33', paper: '#FFF3D9', fold: '#92CEAB', cheeks: '#EDB094',
  body: 'M32 79c0 6-4 11-6 15-2 4 0 5 4 4l12-4 5 5c2 2 5 2 7-1l5-6 6 3c2 1 4 1 6-2l4-6c8-4 15-10 16-22l1-32-22-20H45c-9 0-14 5-14 13l-1 38c-1 5 0 10 2 15Z',
  foldPath: 'M70 13v15c0 4 3 6 7 6h15Z',
  leftHand: 'M31 61c-7-5-14-5-18 0-3 5 2 11 8 12 4 1 8 0 11-2',
  rightHand: 'M90 60c6-7 12-9 15-5 4 5-1 12-6 14-3 1-6 1-9 0',
  eyes: 'M45 47c2-3 6-3 8 0m18 0v4',
  smile: 'M55 53c3 5 8 5 11 0',
  lines: 'M43 69h24M44 77h15',
} as const;
