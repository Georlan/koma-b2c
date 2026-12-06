import { KOMI_SYMBOLS, symbolPose, type SymbolPreset } from '@koma-b2c/design-tokens/komi-symbols';

describe('símbolos em camadas do KÔMI', () => {
  it.each(Object.values(KOMI_SYMBOLS) as SymbolPreset[])('mantém a pose final estática e tempos estritos em $title', preset => {
    for (const layer of preset.layers) {
      const track = preset.tracks[layer.key];
      if (!track) continue;
      expect(track[0][0]).toBe(0);
      expect(track[track.length - 1][0]).toBe(1);
      expect(track.every((pose, index) => index === 0 || pose[0] > track[index - 1][0])).toBe(true);
      expect(symbolPose(track, 5)[6]).toBe(layer.opacity);
      for (let time = 0; time <= 1; time += .02) {
        expect(symbolPose(track, time).every(Number.isFinite)).toBe(true);
      }
    }
  });

  it('separa prato, cloche e resposta de vapor, sem partícula animada em repouso', () => {
    const tracks = KOMI_SYMBOLS['servir-pouso'].tracks;
    expect(symbolPose(tracks.hood, .44)[2]).toBeLessThan(-3);
    expect(symbolPose(tracks.rim, .44)[2]).toBe(0);
    expect(symbolPose(tracks.steam, .44)[6]).toBe(0);
    expect(symbolPose(tracks.steam, .77)[6]).toBeGreaterThan(.85);
    expect(symbolPose(tracks.steam, 1)[6]).toBe(0);
  });

  it('mantém resposta de guardar diferente de remover', () => {
    expect(symbolPose(KOMI_SYMBOLS.guardar.tracks.fill, 1)[6]).toBe(1);
    expect(symbolPose(KOMI_SYMBOLS.desmarcar.tracks.fill, 1)[6]).toBe(0);
    expect(Object.hasOwn(KOMI_SYMBOLS.desmarcar.tracks, 'ack')).toBe(false);
    expect(symbolPose(KOMI_SYMBOLS.guardar.tracks.edge, .22)[4]).toBeLessThan(.85);
    expect(symbolPose(KOMI_SYMBOLS.guardar.tracks.edge, .53)[4]).toBeGreaterThan(1.1);
    expect(symbolPose(KOMI_SYMBOLS.guardar.tracks.ack, .53)[6]).toBe(1);
    expect(symbolPose(KOMI_SYMBOLS.guardar.tracks.ack, 1)[6]).toBe(0);
  });
});
