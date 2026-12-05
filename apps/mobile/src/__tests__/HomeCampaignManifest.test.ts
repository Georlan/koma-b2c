import {
  BUNDLED_HOME_CAMPAIGNS, nextHomeCampaignBoundary, parseHomeCampaignManifest, replaceHomeCampaignSnapshot,
  resolveHomeCampaigns, type HomeCampaign, type HomeCampaignManifest,
} from '@koma-b2c/domain/home-campaign-manifest';

const natal: HomeCampaign = {
  ...BUNDLED_HOME_CAMPAIGNS.campaigns[0], id: 'qa-natal', kind: 'seasonal', state: 'scheduled', demo: true,
  beginsAt: '2026-12-24T06:00:00-03:00', endsAt: '2026-12-27T00:00:00-03:00',
  cities: ['Russas'], title: 'Natal no Guia', accessibleText: 'Natal no Guia', holdMs: 5500,
};
const pack = (...campaigns: HomeCampaign[]): HomeCampaignManifest => ({ schemaVersion: 1, campaigns });
const context = (time: string, city = 'Russas') => ({ at: new Date(time), city, categories: [] });
const live = context('2026-12-24T09:00:00Z');

it('valida a configuração distribuída e distingue zero, uma, várias e ocultação da faixa do Clube', () => {
  expect(parseHomeCampaignManifest(JSON.stringify(BUNDLED_HOME_CAMPAIGNS))).toEqual(JSON.parse(JSON.stringify(BUNDLED_HOME_CAMPAIGNS)));
  expect(resolveHomeCampaigns(pack(), live)).toEqual([]);
  // No browser clock during SSR: never flash an expired offer with only an end bound.
  const ended: HomeCampaign = { ...natal, kind: 'institutional', state: 'published', beginsAt: undefined };
  expect(resolveHomeCampaigns(pack(ended), { ...live, at: null })).toEqual([]);
  expect(resolveHomeCampaigns(BUNDLED_HOME_CAMPAIGNS, { ...live, at: null })).toHaveLength(2);
  expect(resolveHomeCampaigns(BUNDLED_HOME_CAMPAIGNS, { ...live, hideClub: true })).toHaveLength(1);
  expect(resolveHomeCampaigns(BUNDLED_HOME_CAMPAIGNS, { ...live, categories: ['Hamburgueria'] })).toHaveLength(3);
  expect(resolveHomeCampaigns(BUNDLED_HOME_CAMPAIGNS, { ...live, categories: ['Hamburgueria'], hideClub: true })).toHaveLength(2);
});
it('agenda Natal institucional sem categoria, usa o limite fim exclusivo e respeita a cidade', () => {
  expect(resolveHomeCampaigns(pack(natal), context('2026-12-24T08:59:59Z'))).toEqual([]);
  expect(resolveHomeCampaigns(pack(natal), live)[0]?.badge).toBe('Demonstração');
  expect(resolveHomeCampaigns(pack(natal), { ...live, city: 'Limoeiro do Norte' })).toEqual([]);
  expect(resolveHomeCampaigns(pack(natal), context('2026-12-27T03:00:00Z'))).toEqual([]);
  expect(nextHomeCampaignBoundary(pack(natal), Date.parse('2026-12-24T08:00Z'))).toBe(live.at.getTime());
  expect(nextHomeCampaignBoundary(pack(natal), live.at.getTime())).toBe(Date.parse('2026-12-27T03:00Z'));
});
it('trata janela diária no fuso escolhido independentemente do período absoluto', () => {
  const late: HomeCampaign = { ...natal, timeZone: 'America/Manaus', dailyWindow: { start: 22 * 60, end: 2 * 60 } };
  expect(resolveHomeCampaigns(pack(late), context('2026-12-25T01:59:59Z'))).toEqual([]);
  expect(resolveHomeCampaigns(pack(late), context('2026-12-25T02:00:00Z'))).toHaveLength(1);
  expect(resolveHomeCampaigns(pack(late), context('2026-12-25T05:59:59Z'))).toHaveLength(1);
  expect(resolveHomeCampaigns(pack(late), context('2026-12-25T06:00:00Z'))).toEqual([]);
});
it('substitui a imagem, título e preset sem mudar o template; pausa e arquivamento retiram a peça', () => {
  const updated: HomeCampaign = { ...natal, contentVersion: 2, title: 'Café de Natal', motionPreset: 'clube',
    layers: { product: { local: 'coffee' } } };
  expect(resolveHomeCampaigns(replaceHomeCampaignSnapshot(pack(natal), pack(updated)), live)).toMatchObject([
    { id: natal.id, contentVersion: 2, title: 'Café de Natal', tone: 'territorio', motionPreset: 'clube', product: { local: 'coffee' }, holdMs: 5500 },
  ]);
  for (const state of ['draft','paused','archived'] as const) {
    expect(resolveHomeCampaigns(pack({ ...updated, state }), live)).toEqual([]);
  }
});
it('rejeita atualização duplicada, datas inválidas, URL de CTA e texto não declarativo sem apagar último manifesto válido', () => {
  const origin = pack(natal);
  for (const invalid of [pack(natal, natal), { schemaVersion: 2, campaigns: [] },
    pack({ ...natal, title: '<script>nope</script>' }), pack({ ...natal, beginsAt: '2026-02-31T12:00:00Z' }),
    pack({ ...natal, beginsAt: '2026-12-24T06:00:00' }), pack({ ...natal, timeZone: 'Fuso/Inexistente' }),
    pack({ ...natal, cta: { ...natal.cta, to: 'https://example.invalid' } } as unknown as HomeCampaign),
    pack({ ...natal, staticAlternative: { local: '__proto__' } } as unknown as HomeCampaign),
  ]) {
    expect(parseHomeCampaignManifest(invalid)).toBeNull();
    expect(replaceHomeCampaignSnapshot(origin, invalid)).toBe(origin);
  }
  expect(resolveHomeCampaigns(replaceHomeCampaignSnapshot(origin, 'sem rede'), context('2026-12-27T03:00:00Z'))).toEqual([]);
});
it('exige origem HTTPS explicitamente permitida, caminho estático, formato e limites de mídia', () => {
  const origin = 'https://campaign.example.test';
  const product = { url: origin + '/campaign-media/natal-pub01.webp', mime: 'image/webp', width: 680, height: 680, bytes: 32_000 } as const;
  const remote = { ...natal, layers: { product } };
  expect(parseHomeCampaignManifest(pack(remote))).toBeNull();
  expect(parseHomeCampaignManifest(pack(remote), [origin])).not.toBeNull();
  for (const invalid of [ { ...product, width: 2000 }, { ...product, bytes: 500_001 }, { ...product, mime: 'image/png' },
    { ...product, url: product.url + '?token=falso' }, { ...product, url: product.url.replace('https:', 'http:') },
  ] as const) {
    expect(parseHomeCampaignManifest(pack({ ...natal, layers: { product: invalid } }), [origin])).toBeNull();
  }
});

it('preserva v1 legado e aceita arte inteira somente como mídia local demonstrativa', () => {
  const complete: HomeCampaign = { ...natal, presentation: 'full-art', layers: { product: { local: 'fullDemo' } } };
  expect(resolveHomeCampaigns(pack(natal), live)[0]?.presentation).toBe('template');
  expect(resolveHomeCampaigns(parseHomeCampaignManifest(pack(complete))!, live)[0]?.presentation).toBe('full-art');
  expect(parseHomeCampaignManifest(pack({ ...complete, demo: false }))).toBeNull();
  expect(parseHomeCampaignManifest(pack({ ...complete, cta: { ...complete.cta, to: 'https://example.invalid' } } as unknown as HomeCampaign))).toBeNull();
  expect(parseHomeCampaignManifest(pack({ ...complete, layers: { product: {
    url: 'https://images.example.test/campaign-media/feira-demo.webp', mime: 'image/webp', width: 864, height: 288, bytes: 16000,
  } } }), ['https://images.example.test'])).toBeNull();
});

it('mantém as campanhas padrão e permite apenas coreografias locais conhecidas em templates', () => {
  expect(BUNDLED_HOME_CAMPAIGNS.campaigns.every(row => row.choreography === undefined)).toBe(true);
  const study: HomeCampaign = { ...natal, choreography: 'camadas-natal' };
  const validated = parseHomeCampaignManifest(pack(study));
  if (!validated) throw new Error('Preset local foi rejeitado');
  expect(resolveHomeCampaigns(validated, live)[0]?.choreography).toBe('camadas-natal');
  expect(resolveHomeCampaigns(validated, { ...live, city: 'Limoeiro do Norte' })).toHaveLength(0);
  expect(resolveHomeCampaigns(validated, context('2026-12-27T03:00:00Z'))).toHaveLength(0);
  expect(parseHomeCampaignManifest(pack({ ...study, presentation: 'full-art' }))).toBeNull();
  expect(parseHomeCampaignManifest({ schemaVersion: 1, campaigns: [{ ...study, choreography: 'https://exemplo.test/script' }] })).toBeNull();
});
