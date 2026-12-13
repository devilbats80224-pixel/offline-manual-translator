import assert from 'node:assert/strict';
import test from 'node:test';
import {readRepeatCache,writeRepeatCache,packRepeat,inflateRepeat} from '../src/repeat-cache.mjs';
const sections=[{label:'PDF 第 1 頁',units:[{text:'Use the original unique wording.'}]}];
const body=[{label:'PDF 第 1 頁',lines:['Use the original unique wording.'],result:['請採用原先措辭。'],caution:false,review:true,unresolved:[true]}];
const images=[{label:'PDF 第 1 頁 · 圖片辨識待校（1 段）',lines:['ABC-123'],result:['ABC-123'],caution:false,review:true}];
test('repeat results omit document bytes and body source, preserve draft and OCR state',()=>{
 const saved=packRepeat(body,images);
 const serialized=writeRepeatCache('', 'a'.repeat(64),saved);
 assert.doesNotMatch(serialized,/original unique wording/);
 const previous=readRepeatCache(serialized,'a'.repeat(64));
 const receipt=inflateRepeat(previous,sections);
 assert.deepEqual(receipt,{body,images});
 assert.equal(readRepeatCache(serialized,'b'.repeat(64)),null);
 assert.equal(inflateRepeat(previous,[{...sections[0],units:[]}]),null);
});
test('capacity is bounded and invalid envelopes never block a fresh run',()=>{
 let raw='';
 for(const key of ['a','b','c','d'])raw=writeRepeatCache(raw,key.repeat(64),packRepeat(body,images));
 assert.equal(readRepeatCache(raw,'a'.repeat(64)),null);
 assert.equal(readRepeatCache('{"unrelated":true}', 'd'.repeat(64)),null);
 assert.ok(readRepeatCache(raw,'b'.repeat(64)));
});

test('same-file reuse keeps approved local region notes without changing older result data',()=>{
 const repairs=[{page:1,box:{x:.1,y:.2,w:.3,h:.4},source:'Diagram warning',translation:'圖示警告'}];
 const value=packRepeat(body,images,repairs);
 assert.deepEqual(inflateRepeat(value,sections),{body,images,repairs});
 assert.equal(inflateRepeat({...value,repairs:[{...repairs[0],page:2}]},sections),null);
 assert.deepEqual(inflateRepeat(packRepeat(body,images),sections),{body,images});
});

test('cache compatibility tracks semantics and applicable inputs, and migrates only the audited exact Endura file',async()=>{
 const {repeatKeyCandidates,legacyRepeatRevisions}=await import('../src/repeat-cache.mjs');
 const audit='bff1e8332c9d8b8d0adb7d3edeb743a56c362498d70a094d9d7c8c846f9b6b67';
 const recipe='8'.repeat(64), args={recipe,fileDigest:audit,scope:'Endura',glossary:'verified',catalog:'[]',corrections:'[]',reviewed:'[]',sourceLayout:'pages',liteAgent:''};
 const x=await repeatKeyCandidates(args,{legacyRecipe:recipe});
 assert.equal(x.length,1+legacyRepeatRevisions.length);
 assert.equal(new Set(x).size,x.length);
 for(const k of ['scope','glossary','catalog','corrections','reviewed','sourceLayout','recipe','fileDigest'])
  assert.notEqual((await repeatKeyCandidates({...args,[k]:'other'}))[0],x[0],k);
 assert.equal((await repeatKeyCandidates({...args,fileDigest:'7'.repeat(64)},{legacyRecipe:recipe})).length,1);
 assert.equal((await repeatKeyCandidates(args,{legacyRecipe:'7'.repeat(64)})).length,1);
});

test('a complete local receipt can be found by proven same page content without duplicate entries',()=>{
 const strict='a'.repeat(64), visual='b'.repeat(64);
 const receipt=packRepeat(body,images);
 const saved=writeRepeatCache('',strict,receipt,{aliases:[visual]});
 assert.equal(JSON.parse(saved).rows.length,1);
 assert.deepEqual(readRepeatCache(saved,visual),receipt);
 assert.equal(readRepeatCache(saved,'c'.repeat(64)),null);
 assert.equal(readRepeatCache(saved,'unvalidated-alias'),null);
});

test('partial page recall reuses unchanged page positions only, within the same reviewed context',async()=>{
 const {findRepeatPages}=await import('../src/repeat-cache.mjs');
 const keys=['a','b','c','d'].map(x=>x.repeat(64)),ctx='e'.repeat(64);
 const stored={scope:ctx,keys};
 let saved=writeRepeatCache('','1'.repeat(64),{body:[1,2,3,4],images:[]},{pageProof:stored});
 const changed=[...keys];changed[2]='f'.repeat(64);
 const hit=findRepeatPages(saved,{scope:ctx,keys:changed});
 assert.deepEqual(hit.match,[0,1,3]);
 assert.equal(findRepeatPages(saved,{scope:'0'.repeat(64),keys:changed}),null);
 assert.equal(findRepeatPages(saved,{scope:ctx,keys:[...keys].reverse()}),null);
});
