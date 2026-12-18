import { normalizeExplore } from './prototype-explore';

export const FOOD_CUISINES = [
  { id: 'Hamburgueria', label: 'Hambúrguer', art: 'burger', aliases: ['hamburguer', 'burger', 'lanchonete'] },
  { id: 'Marmitaria', label: 'Marmitaria', art: 'marmita', aliases: ['marmita', 'quentinha'] },
  { id: 'Pizzaria', label: 'Pizza', art: 'pizza', aliases: ['pizza', 'pizzas'] },
  { id: 'Açaí', label: 'Açaí', art: 'acai', aliases: ['acaiteria'] },
  { id: 'Sushi', label: 'Sushi', art: 'sushi', aliases: ['japonesa', 'japones', 'culinaria japonesa'] },
  { id: 'Cafeteria', label: 'Cafés', art: 'coffee', aliases: ['cafe', 'cafes'] },
  { id: 'Doceria', label: 'Doces', art: 'dessert', aliases: ['doce', 'doces', 'sobremesas'] },
  { id: 'Padaria', label: 'Padaria', art: 'bread', aliases: ['panificadora'] },
  { id: 'Regional', label: 'Regional', art: 'regional', aliases: ['cozinha regional'] },
] as const;

export function foodCuisine(category: string) {
  const key = normalizeExplore(category);
  return FOOD_CUISINES.find(group =>
    normalizeExplore(group.id) === key || group.aliases.some(alias => normalizeExplore(alias) === key));
}
