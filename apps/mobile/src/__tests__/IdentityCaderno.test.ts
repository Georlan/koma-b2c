import { favoriteMemory, flavorAxes, memoryChapters, moveFavorite } from '@koma-b2c/domain/identity-caderno';
import { EMPTY_IDENTITY, type Identity } from '@koma-b2c/domain/identity-engine';

const entry=(id:string, date:string, itemId:string, note:string)=>({id,date,itemId,note,restaurantId:'rest-01',dishName:'Prato',rating:4});
const identity:Identity={...EMPTY_IDENTITY,entries:[entry('a','2025-11-05','item-01','A'),entry('b','2025-12-01','item-02','B'),entry('c','2025-11-20','item-01','C')],details:{a:{flavors:['Doce']},b:{flavors:['Salgado']},c:{flavors:['Doce','Salgado']}}};

test('preserves favorite membership and applies immutable move only for known IDs',()=>{
  const initial=['rest-02','rest-01','rest-03'];
  expect(moveFavorite(initial,'rest-01','rest-02')).toEqual(['rest-01','rest-02','rest-03']);
  expect(initial).toEqual(['rest-02','rest-01','rest-03']);
  expect(moveFavorite(initial,'rest-04','rest-01')).toEqual(initial);
});
test('favorite note belongs to private matching memory, not a different dish',()=>{
  expect(favoriteMemory(identity,'rest-01').note).toBe('B');
  expect(favoriteMemory(identity,'rest-01','item-01').note).toBe('C');
  expect(favoriteMemory(identity,'rest-01','item-99')).toEqual({note:'',photo:undefined});
});
test('radar requires three tagged records and exposes actual counts for seven axes',()=>{
  expect(flavorAxes(EMPTY_IDENTITY)).toMatchObject({ready:false,tagged:0});
  const { axes, ready, tagged }=flavorAxes(identity);
  expect({ready,tagged}).toEqual({ready:true,tagged:3});
  expect(axes).toHaveLength(7);expect(axes.find(axis=>axis.name==='Doce')?.count).toBe(2);
  expect(axes.find(axis=>axis.name==='Amargo')?.count).toBe(0);
});
test('chapters use only recorded local months, including a unique record',()=>{
  expect(memoryChapters([identity.entries[1]])).toMatchObject([{month:'dezembro',records:[{entry:{id:'b'}}]}]);
  expect(memoryChapters(identity.entries).map(({month,records})=>[month,records.map(r=>r.entry.id)])).toEqual([['novembro',['a','c']],['dezembro',['b']]]);
});
