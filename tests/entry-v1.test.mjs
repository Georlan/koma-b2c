import test from 'node:test';
import assert from 'node:assert/strict';
import { ENTRY_V1_DEFAULTS as d, entryV1FrameAt, entryV1Timeline, isEntryV1Preview } from '../packages/domain/entry-v1.ts';

test('six original poses are sampled once, then hold and fade', () => {
  const timeline = entryV1Timeline(d);
  assert.deepEqual(timeline, { frameMs:236,holdMs:650,exitMs:220,totalMs:2050 });
  for (let index=0;index<6;index+=1) {
    assert.equal(entryV1FrameAt(index*236,d).index,index);
    assert.equal(entryV1FrameAt(index*236,d).opacity,1);
  }
  assert.equal(entryV1FrameAt(1940,d).opacity,0.5);
  assert.deepEqual(entryV1FrameAt(2050,d),{index:5,opacity:0,done:true});
  assert.equal(entryV1FrameAt(9999,d).done,true);
});

test('speed scales the timeline without bypassing the static or disabled states', () => {
  assert.equal(entryV1Timeline({...d,speed:2}).totalMs,1025);
  const reduced={...d,reducedMotion:true};
  assert.deepEqual(entryV1FrameAt(0,reduced),{index:5,opacity:1,done:false});
  assert.equal(entryV1FrameAt(250,reduced).done,true);
  assert.equal(entryV1FrameAt(0,{...reduced,enabled:false}).done,true);
});

test('QA is explicit on the entry path and never wins over another destination', () => {
  assert.equal(isEntryV1Preview('/',{abertura:'v1'},true),true);
  assert.equal(isEntryV1Preview('/app',{abertura:'v1'},true),true);
  assert.equal(isEntryV1Preview('/app',{abertura:'v1'},false),false);
  assert.equal(isEntryV1Preview('/r/restaurant',{abertura:'v1'},true),false);
  for(const params of [{},{abertura:['v1','v1']},{abertura:'v1',qr:'teste'},{abertura:'v1','#':'section'}]) {
    assert.equal(isEntryV1Preview('/app',params,true),false);
  }
});
