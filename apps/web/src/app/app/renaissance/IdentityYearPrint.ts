import type { yearInReview } from '@koma-b2c/domain/year-in-review';

export type Cover = NonNullable<ReturnType<typeof yearInReview>['card']>;

export function coverSummary({ year, visits, places, cities, flavors }: Cover) {
  return [
    'Meu ano à mesa', year, visits + ' registros', places + (places === 1 ? ' lugar' : ' lugares'),
    cities ? cities + (cities === 1 ? ' cidade' : ' cidades') : '', ...flavors,
  ].filter(Boolean).join(' · ');
}

// Draw from the public projection only. No DOM capture, remote image or visit text.
export async function printCover(card: Cover, surface: HTMLElement) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error();
  const css = getComputedStyle(surface);
  const ink = (name: string) => css.getPropertyValue('--koma-r-' + name).trim();
  const [wine, sun, zest, paper, leaf] = ['berry','corn','orange','cream','pistachio'].map(ink);
  const serif = ink('serif');
  const sans = css.fontFamily;
  await Promise.all([
    document.fonts.load('italic 700 100px ' + serif),
    document.fonts.load('800 184px ' + serif),
    document.fonts.load('700 46px ' + sans),
  ]).catch(() => undefined); // System fallbacks still allow an offline export.
  const path = (color: string, d: string) => {
    ctx.fillStyle = color;
    ctx.fill(new Path2D(d));
  };
  const disc = (color: string, x: number, y: number, r: number) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * Math.PI);
    ctx.fill();
  };
  const label = (text: string, color: string, font: string, y: number, width = 920) => {
    ctx.textAlign = 'center';
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.fillText(text, 540, y, width);
  };
  ctx.fillStyle = wine;
  ctx.fillRect(0, 0, 1080, 1350);
  ctx.strokeStyle = sun;
  ctx.lineWidth = 4;
  ctx.strokeRect(32, 32, 1016, 1286);
  for (const x of [32,1048]) for (const y of [32,1318]) disc(sun,x,y,12);
  label('K Ô M I    /    A L M A N A Q U E', sun, '700 35px ' + sans, 118);
  label('Meu ano à mesa', paper, 'italic 700 113px ' + serif, 248);
  label(card.year, sun, '800 192px ' + serif, 435);

  // A carved fish, citrus wheels and leaves. Two little suns balance the tail and fin.
  for (const [x,y,color] of [[226,532,zest],[851,875,leaf]] as const) {
    ctx.save();
    ctx.translate(x,y);
    disc(color,0,0,100);
    disc(wine,0,0,90);
    for (let i=0; i<8; i++) {
      ctx.rotate(Math.PI / 4);
      path(color, 'M0 -9 L-27 -74 Q0 -86 27 -74 Z');
      path(wine, 'M0 -37 Q-10 -58 0 -57 Q10 -58 0 -37Z');
    }
    ctx.restore();
  }
  ctx.save();
  ctx.translate(540,713);
  ctx.rotate(-0.15);
  path(zest,'M-171 -124 Q-71 -286 174 -180 L70 -106Z M-135 121 Q-32 242 143 181 L96 113Z');
  path(sun, 'M159 0 Q305 -183 455 -174 Q446 -52 379 0 Q446 50 455 174 Q311 185 159 0Z');
  for (const scale of [-1,1]) {
    ctx.save();
    ctx.scale(1,scale);
    for (let i=0;i<5;i++) path(wine, 'M260 8 L' + (374+i*14) + ' ' + (24+i*30) + ' L284 7Z');
    ctx.restore();
  }
  path(paper, 'M-460 0 Q-165 -323 269 0 Q-165 323 -460 0Z');
  path(wine,'M-252 -123 Q-140 -5 -258 126 Q-89 0 -252 -123Z M-460 1 L-340 11 L-447 18Z');
  disc(wine,-321,-26,39);
  disc(sun,-316,-31,20);
  disc(wine,-312,-34,10);
  for (let i=0; i<7; i++) {
    ctx.save();
    ctx.translate(-179 + i*57,0);
    ctx.scale(1,1.03 - i*i*0.019);
    path(i%2 ? zest : wine, 'M0 -133 Q98 0 0 133 Q56 0 0 -133Z');
    ctx.restore();
  }
  ctx.restore();
  for (const side of [1,-1]) {
    ctx.save();
    ctx.translate(540,707);
    ctx.scale(side,side);
    path(leaf, 'M-378 231 Q-240 145 -114 249 Q-288 315 -378 231Z M-394 209 Q-470 176 -463 71 Q-386 95 -394 209Z');
    path(wine,'M-370 232 L-163 247 L-247 227Z');
    disc(zest,-34,237,19);
    disc(sun,20,237,12);
    ctx.restore();
  }
  const places = card.places + (card.places === 1 ? ' lugar' : ' lugares');
  const cities = card.cities + (card.cities === 1 ? ' cidade' : ' cidades');
  label(card.visits + ' registros', paper, 'italic 700 82px ' + serif, 1093);
  label(card.cities ? places + '   ·   ' + cities : places, paper, '700 47px ' + sans, 1169);
  if (card.flavors.length) {
    label(card.flavors.join('   ·   '), sun, '700 46px ' + sans, 1260);
  } else {
    for (let i=-5; i<=5; i++) disc(i%2 ? zest : sun,540+i*42,1240, i%2 ? 6 : 10);
  }
  const blob = await new Promise<Blob>((resolve,reject) =>
    canvas.toBlob(data => data ? resolve(data) : reject(new Error()), 'image/png'));
  return new File([blob], 'komi-almanaque-' + card.year + '.png', { type: blob.type });
}
