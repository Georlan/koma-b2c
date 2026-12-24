import { BADGES, badgeProgress, getTaste, type Identity } from './identity-engine';

/** Only the pilot explicitly identified by docs/KOMI_PRODUTO_GLOBAL.md; not a coverage promise. */
export const PASSPORT_PILOT_CITIES = ['Limoeiro do Norte'] as const;
const normalized = (city:string) => city.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR').trim().replace(/\s+/g,' ');
export function passportPages(identity: Identity) {
  const visited = getTaste(identity).cities;
  const pages = PASSPORT_PILOT_CITIES.map(city=>({city,pilot:true,stamped:visited.some(v=>normalized(v)===normalized(city))}));
  return [...pages,...visited.filter(city=>!pages.some(p=>normalized(p.city)===normalized(city))).map(city=>({city,pilot:false,stamped:true}))];
}

/** Suggested next criterion, never competition/ranking, no orders or spending. */
export function nextPersonalBadge(identity: Identity) {
  const progress=badgeProgress(identity);
  return BADGES.filter(badge=>!identity.awards.some(award=>award.id===badge.id))
    .sort((a,b)=>progress[b.id]/b.target-progress[a.id]/a.target)[0] ?? null;
}
