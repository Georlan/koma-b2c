import { latestRestaurantVisit, localDisplayName, privateReviews } from '@koma-b2c/domain/consumer-profile';
import { EMPTY_JOURNAL } from '@koma-b2c/domain/prototype-journal';

it('só projeta avaliações válidas da própria casa, sem verificação ou anexos', () => {
  const entry = { id:'one', restaurantId:'rest-02', date:'2026-12-04', dishName:'Marmita', itemId:'', note:'Crocante', rating:4, proof:'private' };
  const journal = { ...EMPTY_JOURNAL, entries:[entry, {...entry,id:'two',rating:null}, {...entry,id:'three',rating:6}] };
  expect(privateReviews(journal,'rest-01')).toEqual([]);
  expect(privateReviews(journal,'rest-02')).toEqual([{
    id:'one', date:entry.date, dishName:entry.dishName, note:entry.note, rating:4, verified:false, visibility:'private',
  }]);
  expect(localDisplayName('   Teste ')).toBe('Teste');
  expect(localDisplayName({})).toBe('');
});

test('última memória da casa é projetada apenas por ID, sem nota privada ou dados de outra casa', () => {
  const entries = [
    { id:'later-other', restaurantId:'rest-02', itemId:'', dishName:'Outra casa',date:'2026-12-24',rating:5,note:'nota outra casa' },
    { id:'old-visit', restaurantId:'rest-01', itemId:'', dishName:'Antigo',date:'2026-12-01',rating:null,note:'nota antiga' },
    { id:'new-visit', restaurantId:'rest-01', itemId:'', dishName:'Minha visita',date:'2026-12-19',rating:4,note:'não mostrar no cabeçalho' },
    { id:'manual', restaurantId:'', itemId:'', dishName:'Memória avulsa',date:'2026-12-24',rating:5,note:'sem vínculo' },
  ];
  const journal={entries,favoriteStores:[],favoriteDishes:[]};
  expect(latestRestaurantVisit(journal,'rest-01')).toEqual({id:'new-visit',dishName:'Minha visita',date:'2026-12-19'});
  expect(latestRestaurantVisit(journal,'rest-03')).toBeUndefined();
  expect(latestRestaurantVisit(journal,'')).toBeUndefined();
});
