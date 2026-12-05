// Edit the poses, not a flattened video. Scale/offset tracks are compositor-only.
export type Pose = readonly [time: number, x: number, y: number, sx: number, sy: number, angle: number, opacity?: number];
const rest = [0, 0, 0, 1, 1, 0, 1] as const;
const end = [1, 0, 0, 1, 1, 0, 1] as const;
export const KOMI_FOLD = 'M4 9h17l7 7v11H4z M20 9v8h8 M8 22h10';
export const KOMI_STEAM = 'M10 6c-3-2 3-3 0-5 M16 5c-2-1 2-2 0-4';
export const KOMI_MOTIONS = {
  fold: { label: 'Clube · Dobra', duration: 470, body: [rest,[.22,0,2,1.12,.86,-5],[.52,0,-5,.98,1.04,7],[.77,0,1,1.04,.96,-2],end], detail: [[0,0,1,1,1,0,.35],[.4,0,1,1,1,0,.35],[.68,0,-3,1.04,1.08,0,1],end] },
  clubInvite: { label: 'Clube · Comanda em repouso', duration: 2600,
    body: [rest,[.09,0,0,1,1,0],[.23,0,1,1.03,.96,-4],[.41,0,-3,.99,1.025,5],[.61,0,-1,1,1,-2],[.77,0,0,1,1,0],end],
    detail: [rest,[.30,0,0,1,1,0,1],[.50,0,-1.25,1.025,1.09,1,.82],[.68,0,-.5,1,1.02,0,.90],[.82,0,0,1,1,0,1],end] },
  stamp: { label: 'Clube · Carimbo', duration: 530, body: [rest,[.25,0,-4,.96,1.02,-8],[.58,0,2,1.13,.86,3],end], detail: [[0,0,0,1,1,0,.35],[.65,0,-5,1,1,0,.8],end] },
  save: { label: 'Quero Provar · Salvar', duration: 230, body: [rest,[.22,0,1,.83,.84,-8],[.58,0,-1,1.13,1.09,4],end] },
  remove: { label: 'Quero Provar · Remover', duration: 175, body: [rest,[.42,1,1,.84,.89,7,.62],end] },
  menu: { label: 'Cardápio · Entrada lateral', duration: 200, body: [[0,14,0,1,1,0,.95],end] },
  menuAvatar: { label: 'Cardápio · Continuidade do avatar (estudo)', duration: 240, body: [[0,-12,6,.78,.78,0,.88],end] },
  notice: { label: 'Avisos · Novo evento', duration: 340, body: [rest,[.22,0,0,1,1,-8],[.49,0,0,1,1,6],[.73,0,0,1,1,-3],end] },
  tap: { label: 'Controles · Toque', duration: 120, body: [rest,[.4,0,1,.96,.96,0],end] },
} as const satisfies Record<string, { label: string; duration: number; body: readonly Pose[]; detail?: readonly Pose[] }>;
export type KomiCue = keyof typeof KOMI_MOTIONS;
