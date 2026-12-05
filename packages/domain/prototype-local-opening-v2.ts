/** Motion timeline shared by Web and Expo. The mascot is never redrawn or rotated. */
export const OPENING_V2_MS = 2660;
export const OPENING_V2_QUICK_MS = 420;
export const OPENING_V2_SEEN = 'koma-local-opening-pixel-r6-seen';
export const MOBILE_PIXELS = [
  'look1-00','look1-01','look1-02','idle-02','idle-00','wave-00','wave-01','wave-02','wave-03',
] as const;

function clamp(n: number) {
  'worklet';
  return Math.min(1, Math.max(0,n));
}
function beat(ms: number, from: number, to: number) {
  'worklet';
  const t = clamp((ms-from)/(to-from));
  return t*t*(3-2*t);
}
function bezier(t: number, a: number, b: number, c: number, d: number) {
  'worklet';
  const q = 1-t;
  return q*q*q*a + 3*q*q*t*b + 3*q*t*t*c + t*t*t*d;
}

export function openingV2Clock(elapsed: number, quick: boolean) {
  'worklet';
  return quick ? 2210 + clamp(elapsed / OPENING_V2_QUICK_MS) * 450 : elapsed;
}

export function getOpeningV2(ms: number, width: number, height: number, anchorX = 56, anchorY = 42, anchorWidth = 74) {
  'worklet';
  const sceneWidth = Math.min(width,482);
  const inset = (width-sceneWidth)/2;
  const u = Math.min(sceneWidth/360, height/650, 1.20);
  const stageY = height*.51;
  const left = inset+sceneWidth*.235;
  const right = inset+sceneWidth*.650;
  const pull = beat(ms,320,1155);
  const depart = beat(ms,1900,2250);
  const dock = beat(ms,1940,2480);
  const uncover = beat(ms,2080,2630);
  const settle = Math.sin(Math.PI*beat(ms,1050,1280))*3*u;
  const peek = beat(ms,0,255)*8*u;
  const frame = ms < 170 ? 0 : ms < 245 ? 1 : ms < 320 ? 3 : ms < 453 ? 2 : ms < 1075 ? 0
    : ms < 1175 ? 5 : ms < 1275 ? 6 : ms < 1385 ? 7 : ms < 1490 ? 8 : 4;
  return {
    x: bezier(pull, inset+sceneWidth*.60, inset+sceneWidth*.58,left-12*u,left)+peek*(1-pull)-depart*(left+75*u),
    y: bezier(pull, stageY+35*u, stageY-36*u, stageY-52*u, stageY+4*u)+settle-depart*45*u,
    s: (3.72 + (1.01-3.72)*pull)*(1-depart*.14)*u,
    frame,
    markX: bezier(dock,right,right,anchorX+33*u,anchorX),
    markY: bezier(dock,stageY-2*u,stageY-53*u,anchorY+56*u,anchorY),
    markW: 142*u*(1-dock)+anchorWidth*dock,
    markOpacity: beat(ms,1400,1640),
    markReveal: beat(ms,1400,1660),
    fold: beat(ms,1250,1550),
    foldOpacity: beat(ms,1235,1375)*(1-beat(ms,1880,2140)),
    ticketX: right-87*u,
    ticketY: stageY-45*u,
    coverY: height+3-(height+18)*uncover,
    coverCurl: 15*u*4*uncover*(1-uncover),
  };
}

export function coverV2(width:number, height:number, coverY:number, coverCurl:number) {
  'worklet';
  if (coverY <= -1) return 'M0 0';
  if (coverY >= height+2) return 'M0 0H'+width+'V'+(height+3)+'H0Z';
  const y=height-coverY;
  return 'M0 '+y+'H'+(width*.53)+'L'+(width*.76)+' '+(y+coverCurl)+'H'+width+'V'+(height+3)+'H0Z';
}
