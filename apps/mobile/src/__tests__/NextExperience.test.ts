import { SYNTHETIC_RESTAURANTS } from '@koma-b2c/domain';
import { nextExperience } from '@koma-b2c/domain/next-experience';
import { EMPTY_IDENTITY, saveVisit } from '@koma-b2c/domain/identity-engine';

const city = 'Limoeiro do Norte';
test('recomenda só a intenção explícita recente de um parceiro que aceita pedidos',()=>{
 const open = SYNTHETIC_RESTAURANTS.filter(s=>s.isPartner && s.isOpen && s.city===city && s.menu.length);
 const first=open[0],second=open[1];
 expect(nextExperience(SYNTHETIC_RESTAURANTS,city,[first.id,second.id],EMPTY_IDENTITY,false)?.store.id).toBe(second.id);
 const catalog=[{...first,marketplace:{...first.marketplace,onlineOrdersPaused:true}},second];
 expect(nextExperience(catalog,city,[first.id],EMPTY_IDENTITY,false)).toBeNull();
 expect(nextExperience(catalog,'Tabuleiro do Norte',[second.id],EMPTY_IDENTITY,false)).toBeNull();
});
test('memória exige marcação de repetição e autorização de personalização quando aplicável',()=>{
 const store=SYNTHETIC_RESTAURANTS.find(s=>s.isPartner&&s.isOpen&&s.city===city&&s.menu.length)!;
 const data=saveVisit(EMPTY_IDENTITY,{restaurantId:store.id,itemId:'',dishName:'Prato fictício',date:'2026-12-24',rating:3,note:''},{repeat:true},'qa','2026-12-24')!;
 expect(nextExperience([store],city,[],data,false)).toBeNull();
 expect(nextExperience([store],city,[],data,true)).toEqual({store,source:'Quero repetir'});
 expect(nextExperience([store],city,[],{...data,details:{}},true)).toBeNull();
 const newer=saveVisit(data,{restaurantId:store.id,itemId:'',dishName:'Outro prato fictício',date:'2026-12-25',rating:3,note:''},{repeat:false},'qa-2','2026-12-25')!;
 expect(nextExperience([store],city,[],newer,true)).toBeNull();
});
