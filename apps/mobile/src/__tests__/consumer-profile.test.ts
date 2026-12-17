import { localDisplayName, privateReviews } from '@koma-b2c/domain/consumer-profile';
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
