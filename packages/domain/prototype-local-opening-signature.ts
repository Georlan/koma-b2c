// Opening R10: an art-directed character, not a replacement for the original pixel sprites.
export const SIGNATURE_MS = 2800;
export const SIGNATURE_QUICK_MS = 420;
export const SIGNATURE_SEEN = 'koma-local-opening-signature-r10-seen';

export const SIGNATURE_ART = {
  body:'M-22 -61 C-36 -61 -49 -55 -55 -45 C-60 -37 -61 -28 -61 -18 L-60 33 C-60 44 -64 54 -70 62 Q-73 67 -65 66 L-50 62 Q-45 60 -44 67 L-43 72 Q-42 76 -37 73 L-24 65 Q-21 63 -19 67 L-16 73 Q-14 77 -10 73 L1 63 Q4 59 8 64 L12 70 Q15 73 19 69 L29 57 Q33 53 36 57 L40 61 Q44 65 48 59 Q56 46 57 31 L58 -20 Q59 -30 52 -35 L24 -59 Q21 -61 15 -61 Z',
  fold:'M18 -61 Q22 -61 26 -57 L53 -34 Q57 -31 58 -28 L30 -28 Q19 -28 19 -39 Z',
  seam:'M19 -60 L19 -40 Q19 -28 30 -28 H56',
  leftArm:'M-55 21 Q-65 26 -74 22',
  leftHand:'M-75 28 C-81 28 -84 23 -81 18 C-79 14 -73 13 -69 17 C-64 22 -68 27 -75 28 Z',
  rightArm:'M51 18 Q63 21 70 11 Q75 4 77 0',
  rightHand:'M75 -6 Q79 -12 85 -7 Q89 -3 85 3 Q82 8 77 6 Q71 2 75 -6 Z',
  wink:'M-26 -7 Q-19 -17 -11 -7',
  mouth:'M-10 4 Q0 17 11 4',
  lines:'M-41 29 Q-27 28 -12 29 M-45 42 Q-32 41 -23 42',
  ticket:'M0 0H198L234 31V91L227 94L220 91L213 94L206 91L199 94L192 91L185 94L178 91L171 94L164 91L157 94L150 91L143 94L136 91L129 94L122 91L115 94L108 91L101 94L94 91L87 94L80 91L73 94L66 91L59 94L52 91L45 94L38 91L31 94L24 91L17 94L10 91L3 94L0 92Z',
  ticketFold:'M198 0L234 31H208Q198 31 198 21Z',
  ticketLine:'M12 83H222',
} as const;

function clamp(n:number) { 'worklet'; return Math.min(1,Math.max(0,n)); }
function beat(t:number,a:number,b:number) { 'worklet'; const x=clamp((t-a)/(b-a)); return x*x*(3-2*x); }
function arc(t:number,a:number,b:number,c:number,d:number) { 'worklet'; const q=1-t;return q*q*q*a+3*q*q*t*b+3*q*t*t*c+t*t*t*d; }
export function signatureClock(ms:number,quick:boolean) {
  'worklet';
  return quick ? 2340+clamp(ms/SIGNATURE_QUICK_MS)*460 : ms;
}
export function signatureMouth(smile:number) {
  'worklet';
  return 'M-10 4 Q0 '+(13+8*smile)+' 11 4';
}
export function signatureFrame(ms:number,w:number,h:number,ax=53,ay=25,aw=74,revision=10) {
  'worklet';
  const span=Math.min(w,488), cx=w/2, u=Math.min(span/360,h/640,1.17);
  const retro=beat(ms,375,1190);
  const down=beat(ms,revision>=10?1930:1870,revision>=10?2215:2240);
  const turn=beat(ms,1200,1445);
  const release=beat(ms,1445,1710);
  const open=beat(ms,1380,1665);
  const rest=beat(ms,1000,1190)-beat(ms,1190,1390);
  const gaze=beat(ms,1100,1415)-beat(ms,1475,1680);
  const anticipation=beat(ms,288,410)-beat(ms,430,590);
  const dock=beat(ms,2090,2780);
  const covered=1-beat(ms,2320,2770);
  const baseY=h*(revision>=10?.41:revision>=8?.425:.40);
  const stockY=h*(revision>=10?.552:revision>=9?.553:.59);
  const heroX=cx-(revision>=8?3:12)*u;
  return {
    x:arc(retro,cx+span*.054,cx+span*.13,cx-32*u,heroX)-down*14*u,
    y:arc(retro,h*.545,h*.53,baseY-31*u,baseY)+8*u*anticipation+4*u*rest+down*(revision>=10?190:45)*u,
    s:(span/(revision>=7?68:89))*(1-retro)+(revision>=10?1.41:revision>=8?1.19:1.06)*u*retro-.14*u*down,
    tilt:-7+5*retro+2*rest-7*anticipation-4*down,
    blink:1-.88*(beat(ms,170,240)-beat(ms,252,337)),
    eyeX:gaze*3.1,
    smile:.6+.4*(beat(ms,250,410)-beat(ms,1380,1610)),
    arm:-23*(beat(ms,885,1030)-beat(ms,1080,1235))-68*(turn-release),
    lift:33*(beat(ms,1020,1140)-beat(ms,1210,1410)),
    mascot:revision>=10 ? 1-beat(ms,2220,2260) : 1-beat(ms,1980,2300),
    mascotClip:revision>=10 && ms>=1930 ? Math.max(stockY,baseY+100*u) : h,
    paperX:arc(open,cx+36*u,cx+11*u,cx-111*u,cx-117*u),
    paperY:arc(open,baseY-19*u,baseY+52*u,stockY-12*u,stockY),
    paperScale:u*(.08+.92*open),
    paper:beat(ms,1380,1510)*(1-beat(ms,revision>=10?2165:2030,2290)),
    lockX:arc(dock,cx,cx,cx*.58,ax),
    lockY:arc(dock,stockY+40*u,stockY-8*u,ay+32*u,ay),
    lockW:(revision>=10?196:revision>=9?181:161)*u*(1-dock)+aw*dock,
    lockAlpha:beat(ms,1490,1690),
    lockMask:beat(ms,1505,1740),
    localAlpha:beat(ms,1600,1770)*(1-beat(ms,2120,2460)),
    cover:covered,
    skip:ms < 2200 ? 1 : 0,
  };
}
