import { nextPersonalBadge, passportPages } from '@koma-b2c/domain/identity-passport';
import { EMPTY_IDENTITY, grantAwards } from '@koma-b2c/domain/identity-engine';
test('pilot page is not proof of a visit, a private recorded city is stamped without commercial claims',()=>{
  expect(passportPages(EMPTY_IDENTITY)).toEqual([{city:'Limoeiro do Norte',pilot:true,stamped:false}]);
  const value={...EMPTY_IDENTITY,entries:[{id:'qa',restaurantId:'',restaurantName:'Lugar QA',itemId:'',dishName:'',date:'2025-11-01',rating:null,note:''}],details:{qa:{city:'Cidade QA'}}};
  expect(passportPages(value)).toEqual([{city:'Limoeiro do Norte',pilot:true,stamped:false},{city:'Cidade QA',pilot:false,stamped:true}]);
});
test('next badge is actual unearned criterion and partial real progress is prioritized',()=>{
  expect(nextPersonalBadge(EMPTY_IDENTITY)?.id).toBe('page');
  const value=grantAwards({...EMPTY_IDENTITY,favoriteStores:['rest-01']},'2025-11-01');
  expect(nextPersonalBadge(value)?.id).toBe('fruit');
});
