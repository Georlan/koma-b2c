import { EMPTY_IDENTITY, saveVisit, type Identity } from '@koma-b2c/domain/identity-engine';
import { yearInReview } from '@koma-b2c/domain/year-in-review';

function add(source:Identity, id:string, date:string, place='Café de teste'){
  return saveVisit(source, { restaurantId:'', restaurantName:place, itemId:'', dishName:'Prato privado', date,
    rating:3, note:'Só para mim' }, {city:'Cidade privada',flavors:['Salgado'],repeat:true}, id, '2026-12-28')!;
}
test('o ano civil inclui dezembro, respeita datas locais e pede duas visitas antes do cartão',()=>{
  expect(yearInReview(EMPTY_IDENTITY).card).toBeNull();
  const journal=add(add(EMPTY_IDENTITY,'1','2025-12-31'),'2','2026-01-01');
  expect(yearInReview(journal,'2025')).toMatchObject({year:'2025',card:null,years:['2026','2025']});
  expect(yearInReview(journal,'2025').months[11]).toEqual(1);
  expect(yearInReview(journal,'1999').months[0]).toEqual(1);
});
test('o cartão só usa contagens e sabores elegíveis do próprio ano',()=>{
  const journal=add(add(EMPTY_IDENTITY,'1','2026-12-11'),'2','2026-01-01');
  const result=yearInReview(journal);
  expect(result.card).toEqual({year:'2026',visits:2,places:1,cities:1,flavors:[]});
  expect(result.entries[0].id).toBe('2');
  const third=yearInReview(add(journal,'3','2026-03-01','Feira privada'));
  expect(third.card).toEqual({year:'2026',visits:3,places:2,cities:1,flavors:['Salgado']});
  expect(third.repeats).toBe(3);
});
