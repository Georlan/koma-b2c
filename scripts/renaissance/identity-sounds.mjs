// From the repository root, run node --experimental-strip-types scripts/renaissance/identity-sounds.mjs OUTPUT_DIRECTORY
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CUE_RATE, renderCue } from '../../apps/web/src/app/app/renaissance/IdentitySound.ts';

const directory = process.argv[2];
if (!directory) throw Error('Use um diretório de saída para a bancada sonora.');
mkdirSync(directory, { recursive: true });
for (const cue of ['award', 'cart', 'save']) {
  for (const [stem, samples] of Object.entries(renderCue(cue))) {
    const data = Buffer.alloc(44 + samples.length * 2);
    data.write('RIFF');
    data.writeUInt32LE(data.length - 8, 4);
    data.write('WAVEfmt ', 8);
    data.writeUInt32LE(16, 16);
    data.writeUInt16LE(1, 20);
    data.writeUInt16LE(1, 22);
    data.writeUInt32LE(CUE_RATE, 24);
    data.writeUInt32LE(2 * CUE_RATE, 28);
    data.writeUInt16LE(2, 32);
    data.writeUInt16LE(16, 34);
    data.write('data', 36);
    data.writeUInt32LE(data.length - 44, 40);
    samples.forEach((s, i) => {
      if (!Number.isFinite(s) || Math.abs(s) >= 1) throw new Error('Saturação em ' + cue + '-' + stem);
      data.writeInt16LE(Math.round(32767 * s), 44 + i * 2);
    });
    writeFileSync(join(directory, cue + '-' + stem + '.wav'), data);
  }
}
