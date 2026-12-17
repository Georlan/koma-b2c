// Run from the root with Node to regenerate the quarter stamp and Expo raster.
// Original paths by the KÔMI project. Print inks come from the QA tokens.
import { readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const palette = await readFile('packages/design-tokens/renaissance.css', 'utf8');
function ink(name) {
  const match = palette.match(new RegExp('--koma-r-' + name + ': (#[a-f0-9]+);'));
  if (!match) throw new Error(name);
  return match[1];
}
const [black,cream,palm,leaf,orange,red,sun] = ['black','cream','palm','pistachio','orange','tomato','corn'].map(ink);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 208" fill="${cream}" stroke="${black}" stroke-linejoin="round" stroke-linecap="round">
<title>Caju do Vale</title>
<g stroke-width="5">
<path d="M17 41L58 49 42 8 88 31 102 4 120 38 178 16 158 61 196 59 171 96 195 132 160 138 178 181 132 169 112 204 83 178 39 196 43 151 5 147 23 111 4 79 37 76Z" stroke="${cream}" stroke-width="7"/>
<path d="M21 44L62 51 46 12 89 35 102 7 119 41 174 19 155 65 192 61 168 96 191 130 156 137 175 178 131 166 111 201 83 174 41 193 46 149 9 145 27 111 9 81 42 77Z" fill="${sun}"/>
<path d="M29 111C15 69 55 43 92 43Q175 39 173 103C179 144 133 174 90 167Q30 161 29 111Z" fill="${palm}"/>
<path d="M47 125Q66 113 83 115T145 93M48 138Q97 143 153 117M66 149Q125 158 154 135" stroke="${leaf}" fill="none" stroke-width="2"/>
<path d="M90 63C62 70 33 51 32 21Q80 12 90 63Z" fill="${leaf}"/>
<path d="M92 65Q101 12 161 31Q149 81 92 65Z" fill="${leaf}"/>
<path d="M43 33Q82 36 93 73T110 59L148 39M59 37 57 48M76 47 66 49M122 53 139 55M132 47 136 39" fill="none" stroke-width="3"/>
<path d="M98 64Q101 34 88 25" fill="none" stroke-width="8"/>
<path d="M77 155Q51 150 48 120Q46 104 63 93Q73 86 74 70Q74 46 102 51C124 54 119 73 136 85C174 114 158 138 139 145C128 150 115 149 105 147Q92 156 77 155Z" fill="${orange}"/>
<path d="M57 123Q74 141 96 120T116 75Q120 83 139 94C169 119 140 151 108 139Q68 160 57 123" fill="${red}" stroke="none"/>
<path d="M100 146Q95 159 104 165Q110 170 116 162C125 149 141 163 132 177C113 201 73 181 83 151Q87 143 100 146Z" fill="${cream}"/>
<path d="M89 163Q94 181 117 179" fill="none" stroke-width="3"/>
<path d="M61 116Q64 107 74 100Q84 91 86 77M89 66 93 63" fill="none" stroke="${cream}" stroke-width="6"/>
<path d="M56 83L42 68M44 88 39 87M150 81 159 75M145 72 148 66" fill="none" stroke="${cream}" stroke-width="3"/>
</g></svg>`;
await writeFile('apps/web/public/renaissance/badges/caju.svg', svg + '\n');
await sharp(Buffer.from(svg), { density: 250 }).resize({ width: 520 }).png().toFile('apps/mobile/assets/renaissance/caju.png');
