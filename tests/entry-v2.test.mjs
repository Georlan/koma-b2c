import test from 'node:test';
import assert from 'node:assert/strict';
import { ENTRY_V2_LAYERS, ENTRY_V2_DURATION_MS, entryV2At, isEntryV2Preview } from '../packages/domain/entry-v2.ts';

test('the studio samples continuous, independent poses rather than selecting GIF frames', () => {
  const scene = Array.from({length: 120}, (_, frame) => entryV2At(frame * 1000 / 60));
  for (const layer of ENTRY_V2_LAYERS) {
    assert.ok(new Set(scene.map(frame => JSON.stringify(frame.layers[layer]))).size >= 19, layer);
  }
  assert.notDeepEqual(entryV2At(641).layers.left, entryV2At(644).layers.left);
  assert.notDeepEqual(entryV2At(641).layers.left, entryV2At(641).layers.right);
});

test('master settles intact before the dock; backdrop and handoff end before unmount', () => {
  const settled = entryV2At(1200);
  for (const layer of ENTRY_V2_LAYERS.filter(p => p !== 'spark')) {
    for (const [key, expected] of Object.entries({opacity:1,x:0,y:0,rotate:0,scale:1})) {
      assert.ok(Math.abs(settled.layers[layer][key] - expected)<1e-7, layer+' '+key);
    }
  }
  assert.equal(settled.dock,0);
  assert.equal(settled.reveal,0);
  let previous = settled;
  for(let time=1210;time<=ENTRY_V2_DURATION_MS;time+=10) {
    const next = entryV2At(time);
    assert.ok(next.dock>=previous.dock && next.reveal>=previous.reveal && next.handoff>=previous.handoff);
    previous=next;
  }
  assert.equal(previous.dock,1);
  assert.equal(previous.reveal,1);
  assert.equal(previous.handoff,1);
  assert.equal(previous.done,true);
});

test('the experimental entry never intercepts another destination', () => {
  assert.ok(isEntryV2Preview('/app',{abertura:'v2'},true));
  assert.ok(isEntryV2Preview('/',{abertura:'v2'},true));
  assert.equal(isEntryV2Preview('/',{abertura:'v2'},false),false);
  assert.equal(isEntryV2Preview('/qr',{abertura:'v2'},true),false);
  assert.equal(isEntryV2Preview('/',{abertura:'v2',qr:'synthetic'},true),false);
  assert.equal(isEntryV2Preview('/',{abertura:['v2','v2']},true),false);
});
