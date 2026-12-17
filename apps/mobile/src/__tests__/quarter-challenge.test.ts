import {
  EMPTY_IDENTITY, deleteVisit, grantAwards, quarterChallenge, readIdentity, saveVisit, type Identity,
} from '@koma-b2c/domain/identity-engine';

const day = '2026-09-30';
function visit(source: Identity, id: string, place: string, flavors: string[], date = day) {
  return saveVisit(source, { restaurantId:'', restaurantName:place, itemId:'', dishName:'', date,
    rating:null, note:'' }, { flavors }, id, date)!;
}
it('conta lugares e sabores distintos apenas nas visitas com sabores do trimestre', () => {
  const a = visit(EMPTY_IDENTITY,'01','Praça',['Ácido','Doce']);
  const b = visit(a,'02','Praca',['Doce','Umami']);
  const c = visit(b,'03','Feira',[]);
  expect(quarterChallenge(c,day)).toMatchObject({ places:1, flavors:3, completed:false });
  expect(quarterChallenge(c,'2026-10-01')).toMatchObject({ places:0, flavors:0, edition:'2026-T4' });
});
it('preserva cada edição uma única vez após editar, apagar e trocar de trimestre', () => {
  const a = visit(EMPTY_IDENTITY,'a','Casa',['Doce','Ácido']);
  const b = visit(a,'b','Praça',['Salgado']);
  expect(grantAwards(b,day)).toBe(b);
  expect(b.seasons).toEqual([{edition:'2026-T3',date:day,version:1}]);
  const c = readIdentity({...deleteVisit(b,'b'),seasons:[...b.seasons!,...b.seasons!, {edition:'2026-T4',date:day,version:1}]});
  expect(c.seasons).toEqual(b.seasons);
  const d = visit(visit(c,'c','Centro',['Ácido','Umami'],'2026-10-01'),'d','Casa',['Picante'],'2026-10-02');
  expect(d.seasons?.map(a=>a.edition)).toEqual(['2026-T3','2026-T4']);
  expect(readIdentity(d).seasons).toEqual(d.seasons);
});
