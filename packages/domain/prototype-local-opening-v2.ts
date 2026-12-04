export const OPENING_V2_MS = 2800;
export const OPENING_V2_QUICK_MS = 420;
export const OPENING_V2_SEEN = 'koma-local-opening-mobile-v2-seen';

export const MOBILE_MASCOT = {
  body: 'M-29 -60 Q-37 -60 -43 -54 L-52 -45 Q-57 -39 -57 -31 L-57 30 Q-57 49 -65 60 Q-68 65 -61 65 L-46 60 Q-42 58 -41 62 L-39 70 Q-38 74 -33 71 L-20 62 Q-17 60 -15 64 L-13 70 Q-12 74 -7 70 L4 60 Q7 57 10 61 L14 65 Q17 68 21 63 L31 51 Q33 48 36 51 L40 55 Q44 58 47 52 Q55 40 55 23 L55 -29 Q55 -34 51 -38 L28 -58 Q25 -60 20 -60 Z',
  fold: 'M23 -60 Q26 -60 29 -57 L52 -36 Q55 -33 55 -29 L32 -29 Q23 -29 23 -37 Z',
  foldSeam: 'M23 -58 V-37 Q23 -29 32 -29 H53',
  leftArm: 'M-49 17 Q-57 22 -68 24',
  leftHand: 'M-75 29 Q-79 25 -76 20 Q-74 15 -68 15 Q-61 15 -61 21 Q-61 27 -66 30 Q-72 32 -75 29 Z',
  rightArm: 'M51 19 Q61 23 68 13',
  rightHand: 'M63 12 Q61 6 65 2 Q70 -2 75 2 Q80 6 77 12 Q75 18 69 18 Q65 18 63 12 Z',
  mouth: 'M-9 9 Q1 20 11 9',
  lines: 'M-36 32 H-3 M-40 44 H-17',
} as const;

function clamp(n: number) {
  'worklet';
  return Math.min(1, Math.max(0,n));
}
function beat(ms: number, from: number, to: number) {
  'worklet';
  const t=clamp((ms-from)/(to-from));
  return t*t*(3-2*t);
}
function bezier(t: number, a: number, b: number, c: number, d: number) {
  'worklet';
  const q=1-t;
  return q*q*q*a + 3*q*q*t*b + 3*q*t*t*c + t*t*t*d;
}

export function openingV2Clock(elapsed: number, quick: boolean) {
  'worklet';
  return quick ? 2230 + clamp(elapsed / OPENING_V2_QUICK_MS) * 570 : elapsed;
}

export function getOpeningV2(ms: number, width: number, height: number, anchorX = 56, anchorY = 42, anchorWidth = 74, revision = 5) {
  'worklet';
  const unit=Math.min(width/360,height/680,1.18);
  const center=width/2;
  const stageY=height*.478;
  const version=revision;
  const pull=beat(ms,460,1230);
  const look=beat(ms,35,210);
  const exit=beat(ms,version >= 4 ? 1925 : 1840,version >= 4 ? 2290 : 2410);
  const dock=beat(ms,1905,version >= 4 ? 2520 : 2660);
  const uncover=beat(ms,version >= 4 ? 2070 : 1910,2760);
  const settle=beat(ms,1150,1330) - beat(ms,1340,1490);
  const curl=(version >= 3 ? 25 : 49)*unit*4*uncover*(1-uncover);
  const wave=(beat(ms,1000,1140)-beat(ms,1280,1530))*(-32) + (beat(ms,1140,1220)-beat(ms,1230,1320))*(-11);
  const blink=1-.92*(beat(ms,210,281)-beat(ms,290,389));
  const closeX=width*(version>=2 ? .435 : .55);
  return {
    x: bezier(pull,closeX,center-62*unit,center+32*unit,center+3*unit)+look*(1-pull)*9*unit-exit*(version >= 5 ? width*.76+16*unit : width*.64),
    y: bezier(pull,stageY+29*unit,stageY-52*unit,stageY-88*unit,stageY-54*unit)-exit*77*unit,
    s: (3.15+(1.05-3.15)*pull)*(1-exit*.28)*unit,
    tilt: -8+look*3+pull*2+settle*2+exit*12,
    blink: blink*(1-.15*settle),
    wave,
    bodySquash: 1+.037*settle-.022*(beat(ms,394,495)-beat(ms,497,640)),
    markX: bezier(dock, center,center,anchorX+15*unit,anchorX),
    markY: bezier(dock,stageY+101*unit,stageY+62*unit,anchorY+45*unit,anchorY),
    markW: (Math.min(176*unit,width*.53))*(1-dock)+anchorWidth*dock,
    markOpacity: beat(ms,1360,1570),
    markReveal: beat(ms,1325,1615),
    fold: beat(ms,1160,1600),
    foldOpacity: beat(ms,1160,1285)*(1-beat(ms,1900,2310)),
    coverY: height+3-(height+18)*uncover,
    coverCurl: curl,
  };
}

export function coverV2(width:number, height:number, coverY:number, coverCurl:number, revision = 5) {
  'worklet';
  if (coverY <= -1) return 'M0 0';
  if (coverY >= height+2) return 'M0 0H'+width+'V'+(height+3)+'H0Z';
  if (revision >= 4) {
    const y=height-coverY;
    return 'M0 '+y+'H'+(width*.46)+'L'+(width*.70)+' '+(y+coverCurl*.74)+'Q'+(width*.74)+' '+(y+coverCurl)+' '+(width*.8)+' '+(y+coverCurl)+'H'+width+'V'+(height+3)+'H0Z';
  }
  const y=coverY;
  return 'M0 0H'+width+'V'+(y-coverCurl)+'L'+(width*.83)+' '+(y-coverCurl*.82)+'Q'+(width*.77)+' '+(y-coverCurl*.72)+' '+(width*.71)+' '+(y-coverCurl*.39)+'L'+(width*.58)+' '+y+'H0Z';
}
