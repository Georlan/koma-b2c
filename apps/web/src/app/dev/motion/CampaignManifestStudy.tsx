'use client';

import { useEffect, useRef, useState } from 'react';
import { CAMPAIGN_ARTWORK, CAMPAIGN_MEDIA_LIMITS, EMPTY_HOME_CAMPAIGNS, parseHomeCampaignManifest, resolveHomeCampaigns, type HomeCampaignManifest } from '@koma-b2c/domain/home-campaign-manifest';
import { HomeEditorialBanner } from '@/components/ds/HomeEditorialBanner';

const CHRISTMAS: HomeCampaignManifest = {
  schemaVersion: 1,
  campaigns: [{
    id: 'qa-natal-no-guia', internalName: 'Natal · demonstração interna', contentVersion: 1, kind: 'seasonal',
    state: 'scheduled', beginsAt: '2026-12-24T06:00:00-03:00', endsAt: '2026-12-27T00:00:00-03:00', timeZone: 'America/Fortaleza',
    cities: ['Limoeiro do Norte'], priority: 10, position: 0, title: 'Natal à mesa', description: 'Descubra sabores da cidade.',
    accessibleText: 'Natal à mesa', demo: true, template: 'territorio', motionPreset: 'territorio', artworkSlot: 'cuscuz',
    holdMs: 5500, layers: { product: { local: 'cuscuz' } }, staticAlternative: { local: 'cuscuz' },
    cta: { label: 'Ver restaurantes', to: 'guide' },
  }],
};
const SEASONAL_LAYERS: HomeCampaignManifest = {
  schemaVersion: 1,
  campaigns: [{
    ...CHRISTMAS.campaigns[0],
    id: 'qa-natal-em-camadas',
    internalName: 'Natal em camadas · demonstração interna',
    title: 'Em volta da mesa',
    description: 'Sabores para descobrir na cidade.',
    accessibleText: 'Em volta da mesa. Estudo de Natal no Guia da cidade.',
    choreography: 'camadas-natal',
  }],
};
const SEASONAL_COFFEE: HomeCampaignManifest = {
  schemaVersion: 1,
  campaigns: [{
    ...SEASONAL_LAYERS.campaigns[0],
    contentVersion: 2, title: 'Café de Natal', accessibleText: 'Café de Natal. Estudo do Guia da cidade.',
    layers: { product: { local: 'coffee' } }, staticAlternative: { local: 'coffee' },
  }],
};
const FULL_ART: HomeCampaignManifest = {
  schemaVersion: 1,
  campaigns: [{
    ...CHRISTMAS.campaigns[0], id: 'qa-feira-inteira', internalName: 'Feira de sabores · demonstração',
    presentation: 'full-art', title: 'Feira de sabores', accessibleText: 'Feira de sabores. Arte demonstrativa do Guia da cidade.',
    layers: { product: { local: 'fullDemo' } }, staticAlternative: { local: 'fullDemo' },
  }],
};
const APPLIED_AT = '2026-12-25T12:00:00-03:00';
const snapshots = [
  ['antes', 'Antes do início', '2026-12-24T05:59:59-03:00'],
  ['ativa', 'Durante a vigência', APPLIED_AT],
  ['vencida', 'Após o encerramento', '2026-12-27T00:00:00-03:00'],
] as const;

async function inspectedArt(file: File) {
  const { bytes: limit, minSide, maxSide } = CAMPAIGN_MEDIA_LIMITS;
  if (!file.size || file.size > limit) return false;
  const head = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const png = [137, 80, 78, 71, 13, 10, 26, 10].every((value, index) => head[index] === value);
  const jpeg = [255, 216, 255].every((value, index) => head[index] === value);
  const webp = String.fromCharCode(...head.slice(0, 4)) === 'RIFF' && String.fromCharCode(...head.slice(8)) === 'WEBP';
  if (!((file.type === 'image/png' && png) || (file.type === 'image/jpeg' && jpeg) || (file.type === 'image/webp' && webp))) return false;
  const bitmap = await createImageBitmap(file);
  try {
    return bitmap.width >= minSide && bitmap.height >= minSide && bitmap.width <= maxSide && bitmap.height <= maxSide;
  } finally { bitmap.close(); }
}

export function CampaignManifestStudy({ theme, reduced, width }: { theme: 'light' | 'dark'; reduced: boolean; width: number }) {
  const [source, setSource] = useState(JSON.stringify(CHRISTMAS, null, 2));
  const [manifest, setManifest] = useState<HomeCampaignManifest>(EMPTY_HOME_CAMPAIGNS);
  const [city, setCity] = useState('Limoeiro do Norte');
  const [clock, setClock] = useState(APPLIED_AT as string);
  const [status, setStatus] = useState('');
  const [revision, setRevision] = useState(0);
  const [art, setArt] = useState<{ campaignId: string; url: string }>();
  const pending = useRef(0);
  const targetCampaignId = resolveHomeCampaigns(manifest, { city, categories: [], at: new Date(clock) })[0]?.id;
  useEffect(() => {
    return () => { if (art) URL.revokeObjectURL(art.url); };
  }, [art]);
  useEffect(() => () => { pending.current += 1; }, []);
  const at = new Date(clock);
  const size = resolveHomeCampaigns(manifest, { city, categories: [], at }).length;
  const useExample = (record: HomeCampaignManifest) => {
    pending.current += 1;
    setArt(undefined);
    setSource(JSON.stringify(record, null, 2));
    setManifest(record);
    setRevision(value => value + 1);
    setStatus('Configuração de demonstração aplicada somente à prévia.');
  };

  return <section aria-labelledby="manifest-study">
    <h2 id="manifest-study">Editor local · Campanhas configuráveis</h2>
    <p>Somente bancada. Este JSON não muda campanhas da Home pública, clientes ou cobranças.</p>
    <p>Compare Natal no modelo padrão e em camadas, no mesmo período e na mesma cidade. A troca de arte não altera os limites do agendamento.</p>
    <p>Artes locais aceitas: {Object.keys(CAMPAIGN_ARTWORK).join(', ')}. Edite texto, arte, preset, fuso ou período e aplique.</p>
    <label htmlFor="campaign-manifest">Manifesto JSON v1</label>
    <textarea id="campaign-manifest" value={source} onChange={event => setSource(event.currentTarget.value)}
      rows={10} spellCheck={false} style={{ display: 'block', width: '100%', fontFamily: 'monospace' }} />
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBlock: 8 }}>
      <button type="button" onClick={() => {
        const validated = parseHomeCampaignManifest(source);
        if (validated === null) { setStatus('Configuração inválida. A última prévia válida permanece.'); return; }
        useExample(validated);
      }}>Validar e aplicar JSON</button>
      <button type="button" onClick={() => useExample(CHRISTMAS)}>Carregar Natal</button>
      <button type="button" onClick={() => useExample(SEASONAL_LAYERS)}>Ver Natal em camadas</button>
      <button type="button" onClick={() => useExample(SEASONAL_COFFEE)}>Natal em camadas: café</button>
      <button type="button" onClick={() => useExample(FULL_ART)}>Carregar arte inteira</button>
      <button type="button" onClick={() => useExample({ ...CHRISTMAS, campaigns: CHRISTMAS.campaigns.map(campaign => ({
        ...campaign, contentVersion: 2, title: 'Café de Natal', accessibleText: 'Café de Natal',
        motionPreset: 'clube', layers: { product: { local: 'coffee' } },
      })) })}>Substituir arte e preset de Natal</button>
      <button type="button" onClick={() => useExample({ ...manifest, campaigns: manifest.campaigns.map(campaign => ({
        ...campaign, state: 'paused', contentVersion: campaign.contentVersion + 1,
      })) })}>Pausar campanhas aplicadas</button>
      <button type="button" onClick={() => useExample(EMPTY_HOME_CAMPAIGNS)}>Simular catálogo sem campanhas</button>
    </div>
    <label>Importar nova arte de teste (PNG, JPEG ou WebP) <input type="file" accept="image/png,image/jpeg,image/webp"
      disabled={!targetCampaignId} onChange={event => {
        const file = event.currentTarget.files?.[0];
        event.currentTarget.value = '';
        const target = targetCampaignId;
        if (!file || !target) return;
        const attempt = ++pending.current;
        inspectedArt(file).catch(() => false).then(ok => {
          if (pending.current !== attempt) return;
          if (!ok) { setStatus('Arte rejeitada: formato, conteúdo ou dimensões inválidos.'); return; }
          setArt({ campaignId: target, url: URL.createObjectURL(file) });
          setStatus('Arte nova registrada apenas na prévia. Nenhum arquivo foi enviado.');
        });
      }} /></label>
    <label> Cidade simulada <select value={city} onChange={event => setCity(event.currentTarget.value)}>
      <option>Limoeiro do Norte</option><option>Russas</option><option>Tabuleiro do Norte</option>
    </select></label>
    <label> Relógio simulado <select value={clock} onChange={event => setClock(event.currentTarget.value)}>
      {snapshots.map(([id, label, value]) => <option key={id} value={value}>{label}</option>)}
    </select></label>
    <p role="status">{status} Campanhas elegíveis: {size}.</p>
    <div className="komi-consumer komi-market-home" data-koma-theme={theme} data-testid="campaign-manifest-preview" style={{ maxWidth: '100%', width }}>
      <HomeEditorialBanner key={revision} city={city} categories={[]} manifest={manifest}
        study={{ layout: 'full', reduced, autoplay: true, at, previewArt: art }}
        onExplore={() => setStatus('Destino validado: Guia.')} onClub={() => setStatus('Destino validado: Clube.')} />
    </div>
  </section>;
}
