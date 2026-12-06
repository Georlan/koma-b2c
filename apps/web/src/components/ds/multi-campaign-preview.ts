import {
  BUNDLED_HOME_CAMPAIGNS, type CampaignArtwork, type HomeCampaign, type HomeCampaignManifest,
} from '@koma-b2c/domain/home-campaign-manifest';

const [guide, burger] = BUNDLED_HOME_CAMPAIGNS.campaigns;

function preview(
  position: number, id: string, title: string, campaign: HomeCampaign,
  art: CampaignArtwork, extra: Partial<Pick<HomeCampaign, 'description' | 'presentation' | 'choreography'>> = {},
): HomeCampaign {
  return {
    ...campaign, ...extra, id: `qa-varias-${id}`, position,
    internalName: `${title} · demonstração`, title, accessibleText: title, demo: true, categories: undefined,
    layers: { product: { local: art } }, staticAlternative: { local: art },
  };
}

// Local showcase, intentionally detached from live schedules and commercial claims.
export const MULTI_CAMPAIGN_PREVIEW: HomeCampaignManifest = {
  schemaVersion: 1,
  campaigns: [
    preview(0, 'guia', 'Restaurantes em destaque', guide, 'cuscuz'),
    preview(1, 'burger', 'Hambúrguer da semana', burger, 'burger'),
    preview(2, 'almoco', 'Hora do almoço', { ...guide, cta: { label: 'Ver opções de almoço', to: 'guide', occasion: 'almoco' } }, 'regional'),
    preview(3, 'cafe', 'Hora do café', { ...guide, artworkSlot: 'cafe', template: 'clube', motionPreset: 'clube', cta: { label: 'Ver cafés', to: 'guide', occasion: 'cafe' } }, 'coffee'),
    preview(4, 'feira', 'Feira de sabores', guide, 'fullDemo', { presentation: 'full-art' }),
    preview(5, 'natal', 'Natal à mesa', { ...guide, kind: 'seasonal' }, 'cuscuz', { choreography: 'camadas-natal' }),
  ],
};
