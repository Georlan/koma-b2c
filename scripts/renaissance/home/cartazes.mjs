// Matrizes originais da prévia KÔMI. Execute da raiz com node scripts/renaissance/home/cartazes.mjs.
// Os títulos, destinos e estados de cada loja continuam vivos nas duas interfaces.
import {readFile} from 'node:fs/promises';
import sharp from 'sharp';

const css = await readFile('packages/design-tokens/renaissance.css', 'utf8');
const [ink, paper, leaf, lime, heat, fire, gold] =
  ['black', 'cream', 'palm', 'pistachio', 'orange', 'tomato', 'corn']
    .map(name => css.match(new RegExp('--koma-r-' + name + ': (#[a-f0-9]+);'))[1]);

const repeat = (n, fn) => Array.from({length: n}, (_, i) => fn(i)).join('');
const stamp = (drawing, x, y, angle = 0, scale = 1) =>
  `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">${drawing}</g>`;
const cut = (fill, d) => `<path fill="${fill}" d="${d}"/>`;
const diamond = cut(paper, 'M0 -20Q2 -3 15 -1Q3 1 1 21Q-1 3 -15 1Q-1 -3 0 -20Z');
const fringe = (color, n, radius, length) =>
  repeat(n, i => stamp(cut(color, `M-4 ${radius}L1 ${radius + length - 3*(i%4)} 4 ${radius - 1}Z`), 0, 0, i*360/n));

// Contraste WCAG do texto editável sobre a faixa esquerda, depois da compressão.
function luminance(rgb, i = 0) {
  const linear = value => value <= 10 ? value/3294.6 : ((value/255 + .055)/1.055)**2.4;
  return .2126*linear(rgb[i]) + .7152*linear(rgb[i+1]) + .0722*linear(rgb[i+2]);
}

async function verify(file, textColor) {
  const {data, info: {width, height, channels}} = await sharp(file).raw().toBuffer({resolveWithObject:true});
  const text = luminance(Buffer.from(textColor.slice(1), 'hex')) + .05;
  let minimum = 21;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width * .52; x++) {
      const page = luminance(data, channels*(y*width + x)) + .05;
      minimum = Math.min(minimum, Math.max(page/text, text/page));
    }
  }
  if (minimum < 4.5) throw new Error(`Contraste insuficiente em ${file}`);
  console.log(file, minimum.toFixed(2));
}

// Leve não uniformidade de entintagem. Semente fixa para preservar os dois impressos.
async function print(name, color, textColor, art) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="2880" height="1440" viewBox="0 0 720 360">
    <rect width="720" height="360" fill="${color}"/>${art}</svg>`;
  const {data, info} = await sharp(Buffer.from(svg)).removeAlpha().raw().toBuffer({resolveWithObject:true});
  let seed = 8301;
  for (let i = 0; i < data.length; i += 3) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const grain = (seed / 2**32 - .5) * 19;
    for (let c = i; c < i + 3; c++) data[c] = Math.min(255, Math.max(0, data[c] + grain));
  }
  const file = `apps/web/public/renaissance/home/${name}.webp`;
  await sharp(data,{raw: info}).resize(1440).webp({quality: 86, smartSubsample: true}).toFile(file);
  await verify(file, textColor);
}

// Brasa. Brioche, cebola tostada, queijo vazando sobre duas camadas de chapa.
const brioche = `
  ${cut(ink, 'M-138 -52C-127 -116 -67 -127 -8 -129C75 -132 126 -107 134 -58Q141 -30 121 -28C57 -15 -35 -12 -126 -25Q-149 -30 -138 -52Z')}
  ${cut(gold, 'M-129 -55C-107 -137 90 -147 123 -65Q128 -53 126 -42C86 -26 -45 -24 -130 -37Q-135 -42 -129 -55Z')}
  ${cut(heat, 'M-126 -41Q-75 -35 -12 -40Q129 -52 66 -108Q118 -88 124 -46Q12 -16 -126 -41Z')}
  ${repeat(18,i => stamp(cut(ink,'M-2 0L8 -10 1 1Z'),-59+10*i,-35-0.0015*(i+20)**2,-5,1+ i/18))}
  ${cut(paper,'M-121 -55Q-102 -110 -7 -113Q-81 -107 -121 -55M-98 -64L-83 -84 -76 -85Z')}
  ${[[-75,-84,-31],[-61,-60,51],[-34,-99,0],[-20,-68,-22],[4,-95,36],
     [19,-64,85],[43,-88,17],[72,-65,51],[81,-82,-46],[99,-61,-27],[-94,-52,-55]]
    .map(([x,y,a]) => stamp(cut(ink,'M-7 1Q-3 -6 8 -1Q4 4 -7 1'),x,y,a)).join('')}
`;
const burger = `
  ${cut(ink,'M-135 68Q-144 107 -110 117C-46 141 86 128 119 109Q137 96 135 56Z')}
  ${cut(gold,'M-126 78Q-129 106 -95 110Q18 130 111 103Q126 99 125 76Q-2 114 -126 78')}
  ${cut(heat,'M-87 100Q0 120 124 80L116 98Q25 126 -73 112Z')}
  ${repeat(17, i=> stamp(cut(ink,'M-3 4L10 -10 2 3Z'),-71+11*i,115-(i-6)**2*.12))}
  ${cut(ink,'M-131 49L-135 40 -126 32 -131 25 -121 15 -140 6 -136 -5 -142 -17 -125 -36 115 -48 131 -31 130 -13 143 -2 136 18 126 23 144 33 139 41 146 57 135 73 92 88 45 96 -24 96 -109 89 -137 77 -144 63Z')}
  ${repeat(2, j=>repeat(18, i => stamp(cut(i%3===0?fire:heat,
    'M-5 -2L3 -5 4 -2 9 -1 2 3 0 1 -2 2ZM4 7L7 5 9 9Z'),-129+i*14.8,18+j*53-(i-9)**2*.16,39*(i%3)-46)))}
  ${cut(heat,'M-125 38Q-61 55 -8 42Q44 34 128 28L140 36C96 46 74 55 44 50Q-48 68 -137 45Z')}
  ${cut(gold,'M-137 33Q-77 51 9 37L131 27 92 51 66 47C44 45 69 71 53 73C39 75 48 53 28 57L-16 77 -45 51 -88 55Z')}
  ${cut(paper,'M-107 43L-43 48 -16 69 26 53 -17 74 -46 52Z')}
  ${cut(fire,'M-125 -29Q-139 -9 -98 1C-50 5 -50 -29 0 -18C47 8 74 -29 89 -19Q138 12 126 -27L106 -42 -112 -42Z')}
  ${cut(heat,'M-127 -22Q-109 8 -50 -18C-78 -13 -105 -17 -127 -22M12 -18Q37 -6 70 -22L47 -23Z')}
  ${cut(gold,'M-144 -9L-130 -17Q-77 9 -21 -10C28 -17 39 4 121 -21L138 -15Q129 -2 115 -1L84 29 62 2Q34 7 7 0C-21 -5 -44 20 -56 15C-70 11 -64 30 -78 27C-90 24 -78 11 -94 9Q-125 10 -144 -9')}
  ${cut(paper,'M-125 -11L-97 2 -67 3Q-112 11 -125 -11M91 16L115 -6 84 22 69 2 81 13Z')}
  ${brioche}
`;
const flames = `
  ${cut(fire,'M394 257Q354 206 404 156Q387 212 430 195Q398 167 443 89Q454 145 494 120Q451 77 539 1Q513 69 570 93C566 56 636 70 645 -1Q695 44 658 99Q701 108 733 39L744 239Z')}
  ${cut(heat,'M395 234L412 199 434 211 442 153 482 165 502 83 565 140 643 52 617 152 704 108 688 159 750 125 745 248Z')}
`;
const tablecloth = repeat(6,j=>repeat(12,i=>
  stamp(cut((j+i)%2?ink:paper,'M0 0L34 0 31 23 -4 23Z'),33*i-j*3,22*j)));
await print('brasa',heat,ink,`
  ${stamp(fringe(paper,48,155,36),569,171)}
  ${stamp(cut(gold,'M-163 3C-164 -202 148 -238 169 -13C191 203 -132 246 -163 3'),567,167)}
  ${flames}
  ${stamp(tablecloth,411,313,-8)}
  ${stamp(burger,557,174,-11)}
  ${stamp(diamond,400,115,-8,1.25)}
  ${stamp(diamond,437,78,-8,.65)}
  ${stamp(diamond,689,79,3)}
  ${cut(ink,'M401 164L379 152 384 143ZM410 142L390 122 387 128ZM408 280L379 282 385 293ZM412 297L398 309 392 305Z')}
`);

// Raiz. Prato esmaltado, arroz e feijão verde, grelha e horta vistos do alto.
const branch = `
  ${cut(lime,'M1 1Q-42 -63 -6 -115Q27 -68 1 1M0 -10Q-54 -15 -62 -66Q-12 -58 0 -10M5 -18Q5 -69 59 -82Q55 -33 5 -18')}
  ${cut(leaf,'M1 -11L-7 -93 -4 -43 -17 -64 1 -27ZM-41 -48L-3 -8 -5 -15ZM5 -20L40 -65 22 -38 39 -48 21 -34Z')}
`;
const beans = `
  ${cut(leaf,'M16 -97Q44 -129 85 -95L87 -88Q120 -72 111 -24Q106 1 79 3L43 -13 25 -31Z')}
  ${[[46,-101,-23],[72,-91,42],[93,-63,72],[57,-75,10],[39,-51,-41],
    [76,-45,-60],[63,-26,15],[95,-23,52],[29,-76,98]]
    .map(([x,y,a])=>stamp(`
    ${cut(ink,'M-16 0C-16 -22 19 -14 15 3Q12 14 1 9Q-15 14 -16 0')}
    ${cut(lime,'M-12 0C-12 -14 11 -13 11 1Q8 8 3 4Q-10 8 -12 0')}
    ${cut(paper,'M-10 0Q-5 -9 4 -6Q-3 -5 -10 0')}`,x,y,a)).join('')}
`;
const rice = `
  ${cut(ink,'M-108 -18Q-113 -47 -95 -61Q-93 -89 -71 -89Q-65 -105 -44 -106Q-17 -123 -1 -111Q22 -114 25 -97Q44 -82 35 -66Q54 -49 33 -27L19 -5 -74 10Z')}
  ${cut(paper,'M-103 -23Q-102 -57 -88 -57Q-84 -82 -63 -82Q-60 -99 -40 -99Q-11 -114 -2 -103Q21 -109 20 -91Q37 -82 28 -61Q49 -43 26 -25L-25 1 -97 -14Z')}
  ${repeat(5,j=>repeat(6+j,i=>stamp(cut((i+j)%3?ink:gold,'M-6 0Q-2 -5 6 -1Q2 4 -6 0'),
    -36-j*12+i*12,-91+j*14+(i%3)*4,31*i-57*j)))}
`;
const tomato = `
  ${cut(ink,'M-41 -4Q-37 -38 -4 -42Q32 -43 42 -8Q50 33 9 43Q-38 49 -41 -4')}
  ${cut(fire,'M-34 -4Q-32 -34 0 -35Q31 -34 36 -7Q39 29 7 36Q-30 39 -34 -4')}
  ${repeat(3,i=>stamp(`
    ${cut(heat,'M-19 -17Q0 -38 21 -16Q4 -27 5 -8L0 -3Q-3 -24 -19 -17')}
    ${cut(gold,'M-11 -16Q-6 -17 -6 -7Q-13 -12 -11 -16M11 -13Q4 -10 7 -4Q13 -9 11 -13')}`,0,0,120*i))}
`;
const salad = `
  ${cut(ink,'M-97 47Q-125 19 -111 -11Q-90 -25 -78 -9C-93 -38 -52 -44 -49 -24Q-26 -37 -19 -14L-30 42 -70 86Z')}
  ${cut(lime,'M-92 40Q-119 19 -104 -5Q-92 -13 -70 2C-85 -31 -53 -35 -52 -5Q-33 -38 -20 -6L-47 51Z')}
  ${cut(leaf,'M-69 37L-99 2 -71 24 -66 -14 -61 25 -52 11Z')}
  ${stamp(tomato,-73,53,-15,.9)}
  ${stamp(tomato,-41,85,21,.75)}
`;
const grill = `
  ${cut(ink,'M-52 106Q-86 65 -48 -6C-11 -85 42 -61 54 -58Q94 -52 102 -11Q110 41 71 47Q16 59 8 85Q-18 141 -52 106')}
  ${cut(heat,'M-46 99Q-74 66 -40 -2C-11 -67 29 -51 54 -50Q85 -47 94 -10Q102 35 67 39Q15 50 1 80Q-18 130 -46 99')}
  ${cut(gold,'M-48 89Q-67 49 -35 -7Q4 -69 70 -35C106 -4 50 5 15 21Q-24 48 -48 89')}
  ${cut(fire,'M-34 97Q-32 71 -2 52L-8 72Q-24 100 -34 97M28 34Q82 17 90 -11Q96 34 49 37Z')}
  ${cut(ink,'M35 -47Q68 -40 86 -9Q57 -28 35 -47M1 -40Q35 -38 74 17Q39 -3 1 -40M-23 -22Q11 -19 45 28Q8 4 -23 -22M-37 -1Q-5 3 15 40Q-13 24 -37 -1M-46 24Q-20 32 -5 61Q-28 50 -46 24M-49 55Q-28 60 -22 85Q-43 73 -49 55')}
  ${cut(paper,'M-45 17Q-29 -32 3 -36L-16 -23 -27 -9ZM-49 25L-52 49 -55 40Z')}
`;
const plate = `
  <circle r="150" fill="${paper}" stroke="${ink}" stroke-width="7"/>
  <circle r="136" fill="${gold}" stroke="${leaf}" stroke-width="4"/>
  <circle r="122" fill="${paper}" stroke="${ink}" stroke-width="5"/>
  ${repeat(42,i=>stamp(cut(fire,'M-4 129L6 125 4 129 -6 134Z'),0,0,i*360/42))}
  ${beans}${rice}${salad}${stamp(grill,9,5,13)}
`;
await print('raiz',leaf,paper,`
  <g transform="translate(35 9) scale(.95)">
  ${stamp(cut(heat,'M-170 9C-179 -220 169 -245 177 -11C185 222 -151 243 -170 9'),560,182)}
  ${stamp(fringe(gold,58,167,31),560,182)}
  ${stamp(branch,482,95,-68,1.05)}
  ${stamp(branch,470,280,-110)}
  ${stamp(branch,480,281,-156,.96)}
  ${stamp(branch,645,98,41,1.33)}
  ${stamp(branch,621,274,143,1.23)}
  ${stamp(diamond,393,157,8,.86)}
  ${stamp(diamond,379,185,8,.42)}
  ${stamp(diamond,489,328,8,.68)}
  </g>
  ${stamp(plate,560,179,-12)}
`);
