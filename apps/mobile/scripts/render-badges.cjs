// Run `node apps/mobile/scripts/render-badges.cjs` after a change to the editable SVG masters.
const { resolve } = require('node:path');
const sharp = require('sharp');
async function render() {
  for (const id of ['page', 'words', 'spice', 'corn', 'sail', 'fruit']) {
    const source = resolve(__dirname, '../../web/public/renaissance/badges', id + '.svg');
    await sharp(source, { density: 144 }).resize(320, 320).png().toFile(resolve(__dirname, '../assets/renaissance', id + '.png'));
  }
}
render().catch(error => { console.error(error); process.exitCode = 1; });
