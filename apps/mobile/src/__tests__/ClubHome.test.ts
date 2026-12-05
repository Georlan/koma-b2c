import { KOMA_CLUBE_PLANS, SYNTHETIC_RESTAURANTS } from '@koma-b2c/domain';
import { buildPrototypeClubHome, readClubDemo } from '@koma-b2c/domain/prototype-club-home';

test('never activates or shows discounted meals without explicit demonstration mode', () => {
  const view = buildPrototypeClubHome('Limoeiro do Norte', SYNTHETIC_RESTAURANTS, readClubDemo('membro', false));
  expect(view).toEqual({ state: 'not-homologated', benefits: [], demonstration: false });
  expect(KOMA_CLUBE_PLANS).toMatchObject({ monthlyCents: 1990, annualCents: 18990 });
});

test('member demo shows only available partner dishes in the chosen city, never savings', () => {
  const view = buildPrototypeClubHome('Limoeiro do Norte', SYNTHETIC_RESTAURANTS, 'member');
  expect(view.demonstration).toBe(true);
  expect(view.benefits).toHaveLength(2);
  expect(view.benefits[0]).toMatchObject({
    city: 'Limoeiro do Norte', eligibility: 'active-member',
    price: { normalCents: 3000, memberCents: 2400, discountPercent: 20 },
  });
  expect(view).not.toHaveProperty('savings');
  expect(buildPrototypeClubHome('Russas', SYNTHETIC_RESTAURANTS, 'member')).toMatchObject({ state: 'empty', benefits: [] });
  expect(buildPrototypeClubHome('Tabuleiro do Norte', SYNTHETIC_RESTAURANTS, 'member')).toMatchObject({ state: 'uncovered', benefits: [] });
  expect(buildPrototypeClubHome('Todas', SYNTHETIC_RESTAURANTS, 'member').benefits).toEqual([]);
});
