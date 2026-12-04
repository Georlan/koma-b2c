import { signatureFrame } from './prototype-local-opening-signature';

/** Assets from Komandinha-Assets-Corrigidos; no editing or reinterpretation. */
export const PIXEL_SIGNATURE_FRAMES = [
  'idle-00', 'idle-02', 'look1-00', 'look1-01', 'look1-02',
  'wave-00', 'wave-01', 'wave-02', 'wave-03',
] as const;
export const PIXEL_SIGNATURE_SEEN = 'koma-local-opening-pixel-signature-r11';

function curve(ms:number, a:number, b:number) {
  'worklet';
  const t=Math.min(1,Math.max(0,(ms-a)/(b-a)));
  return t*t*(3-2*t);
}

/** Keep the R10 single-surface handoff and use the original mascot's rhythms. */
export function pixelSignatureFrame(ms:number,w:number,h:number,ax=53,ay=25,aw=74,study=4) {
  'worklet';
  const f=signatureFrame(ms,w,h,ax,ay,aw);
  const span=Math.min(w,488), u=Math.min(span/360,h/640,1.17);
  const retreat=curve(ms,335,1100);
  const lean=curve(ms,1010,1190)-curve(ms,1220,1420);
  const tuck=curve(ms,1890,2230);
  const open=curve(ms,1400,1710);
  const dock=curve(ms,2060,2410);
  const startLockY=h*.552+40*u;
  const blink=ms>=185&&ms<307;
  const wave = ms>=1060&&ms<1530 ? Math.min(8,5+Math.floor((ms-1060)/111)) : 0;
  const index = blink ? 1 : wave || (ms>=370&&ms<940 ? (ms<550?2:ms<730?3:4) : 0);
  return {
    ...f,
    s:(span/(study>=2?67:88))*(1-retreat)+u*(study>=3?1.59:1.31)*retreat-.06*u*tuck,
    x:w*.5+span*.067*(1-retreat)-13*u*lean-9*u*tuck,
    y:(h*.517)*(1-retreat)+(h*.421+4*u*lean)*retreat+193*u*tuck,
    frame:index,
    lockX:study>=4 ? w/2+(ax-w/2)*dock : f.lockX,
    lockY:study>=4 ? startLockY+(ay-startLockY)*dock : f.lockY,
    lockW:study>=4 ? 196*u+(aw-196*u)*dock : f.lockW,
    localAlpha:study>=4 ? f.localAlpha*(1-curve(ms,2030,2290)) : f.localAlpha,
    cover:study>=4 ? 1-curve(ms,2420,2770) : f.cover,
    paperX:study>=3 ? w/2-117*u+34*u*(1-open) : f.paperX,
    paperY:study>=3 ? h*.552-49*u*(1-open) : f.paperY,
    mascotClip:ms>=1890 ? Math.max(h*.552,h*.421+88*u) : h,
    // Completely behind the receipt before the foreground disappears. Never fade over letters.
    mascot:ms < 2240 ? 1 : 0,
  };
}
