import {
  CAMPAIGN_CHOREOGRAPHY, CAMPAIGN_CHOREOGRAPHY_IDS,
  campaignPose, campaignStaticPose, isCampaignChoreographyId, resolveCampaignChoreography,
  type MotionPose,
} from '@koma-b2c/domain/prototype-home-campaign-motion';

const rest: MotionPose = [0, 0, 1, 0, 1];

describe('Opt-in campaign choreography', () => {
  test('accepts only known choreography strings and does not reselect a legacy preset', () => {
    for (const id of CAMPAIGN_CHOREOGRAPHY_IDS) {
      expect(isCampaignChoreographyId(id)).toBe(true);
      expect(resolveCampaignChoreography(id)).toBe(CAMPAIGN_CHOREOGRAPHY[id]);
    }
    for (const external of [null, undefined, {}, ['camadas-brasa'], 'brasa', 'territorio', 'clube', '__proto__', 'toString']) {
      expect(isCampaignChoreographyId(external)).toBe(false);
      expect(resolveCampaignChoreography(external)).toBeUndefined();
    }
  });

  test.each(CAMPAIGN_CHOREOGRAPHY_IDS)('%s has independent, finite beats and a stable end', id => {
    const { duration, tracks } = CAMPAIGN_CHOREOGRAPHY[id];
    expect(duration).toBeLessThan(1800);
    expect(Object.keys(tracks).sort()).toEqual([
      'accent', 'arc', 'backdrop', 'benefit', 'cta', 'food', 'foreground', 'lettering',
      'matte', 'progress', 'rule', 'subtitle', 'title',
    ]);
    for (const track of Object.values(tracks)) {
      expect(track.beats[0][0]).toBe(0);
      expect(track.beats.every(([ms, pose], i) =>
        ms <= duration && (i === 0 || ms > track.beats[i - 1][0]) && pose.every(Number.isFinite),
      )).toBe(true);
      expect(campaignPose(track, duration + 300)).toEqual(campaignStaticPose(track));
      expect(campaignStaticPose(track)).toEqual(rest);
    }
    expect(tracks.food.beats.at(-1)![0]).toBeLessThan(duration - 300);
    expect(campaignPose(tracks.progress, duration / 2)[2]).toBeCloseTo(.5);
    expect(campaignPose(tracks.title, 0)[4]).toBeGreaterThanOrEqual(.85);
    expect(campaignPose(tracks.cta, 0)[4]).toBeGreaterThanOrEqual(.8);
  });

  test('the recipes vary geometry, framing and order instead of replaying a common fade', () => {
    const brasa = CAMPAIGN_CHOREOGRAPHY['camadas-brasa'].tracks;
    const terra = CAMPAIGN_CHOREOGRAPHY['camadas-terra'].tracks;
    const clube = CAMPAIGN_CHOREOGRAPHY['camadas-clube'].tracks;
    const natal = CAMPAIGN_CHOREOGRAPHY['camadas-natal'].tracks;
    expect(campaignPose(brasa.food, 300)[0]).toBeLessThan(2);
    expect(campaignPose(terra.food, 0)[0]).toBeLessThan(0);
    expect(campaignPose(clube.arc, 0)[3]).toBe(-20);
    expect(clube.accent.beats[1][0]).toBeGreaterThan(terra.accent.beats[1][0]);
    expect(terra.rule.scaleAxis).toBe('x');
    expect(terra.accent.scaleAxis).toBe('y');
    expect(natal.rule.scaleAxis).toBe('x');
    expect(natal.matte.beats.at(-1)![0]).toBeLessThan(natal.food.beats.at(-1)![0]);
    expect(natal.food.beats.at(-1)![0]).toBeLessThan(natal.title.beats.at(-1)![0]);
    expect(natal.title.beats.at(-1)![0]).toBeLessThan(natal.cta.beats.at(-1)![0]);
  });
});
