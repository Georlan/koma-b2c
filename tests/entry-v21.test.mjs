import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ENTRY_V21_DEFAULTS as d, ENTRY_V21_DESTINATIONS, entryV21At, entryV21DurationMs,
  isEntryV21Preview, shouldDockEntryV21,
} from '../packages/domain/entry-v21.ts';

test('covered treatment keeps the banner hidden while the full-size bright mark crosses it', () => {
  const selected = entryV21At(1600,d,true);
  const alternative = entryV21At(1600,{...d,treatment:'gradual'},true);
  assert.ok(selected.dock>.6 && selected.dock<.9);
  assert.equal(selected.reveal,0);
  assert.equal(selected.letterMix,0);
  assert.ok(alternative.reveal>.1);
  assert.equal(entryV21At(1875,d,true).dock,1);
  assert.ok(entryV21At(1875,d,true).letterMix>.4);
  assert.equal(entryV21At(1950,d,true).layers.face.opacity,1);
  assert.equal(entryV21At(2000,d,true).handoff,1);
});

test('other entry destinations and missing Home anchor fade without flying or routing', () => {
  for (const destination of ENTRY_V21_DESTINATIONS) {
    const settings={...d,destination};
    assert.equal(shouldDockEntryV21(destination,false),false);
    assert.equal(entryV21At(1830,settings,false).dock,0);
    assert.equal(entryV21At(2000,settings,false).reveal,1);
    assert.equal(entryV21At(2000,settings,false).done,true);
    if(destination!=='home') {
      assert.equal(shouldDockEntryV21(destination,true),false);
      assert.equal(entryV21At(1830,settings,true).dock,0);
      assert.equal(entryV21At(1830,settings,true).letterMix,0);
    }
  }
});

test('the editor can tune every beat, hold, finishing fade and intensity independently', () => {
  assert.equal(entryV21DurationMs(d),2000);
  assert.equal(entryV21DurationMs({...d,holdMs:d.holdMs+80,exitMs:d.exitMs+30}),2110);
  const modified={...d,easing:'glide',sparkIntensity:0,beats:{...d.beats,smoke:{startMs:280,durationMs:535}}};
  assert.equal(entryV21At(200,modified,true).layers.smoke.opacity,0);
  assert.ok(entryV21At(200,d,true).layers.smoke.opacity>0);
  assert.equal(entryV21At(220,modified,true).layers.spark.opacity,0);
  assert.notDeepEqual(entryV21At(400,modified,true).layers.face,entryV21At(400,d,true).layers.face);
});

test('opt-in route rejects real destinations, polluted queries and gate off', () => {
  assert.equal(isEntryV21Preview('/app',{abertura:'v2.1'},true),true);
  assert.equal(isEntryV21Preview('/',{abertura:'v2.1'},true),true);
  assert.equal(isEntryV21Preview('/app',{abertura:'v2.1'},false),false);
  assert.equal(isEntryV21Preview('/qr',{abertura:'v2.1'},true),false);
  assert.equal(isEntryV21Preview('/app',{abertura:'v2.1',qr:'session-qa'},true),false);
  assert.equal(isEntryV21Preview('/app',{abertura:['v2.1','v2.1']},true),false);
});
