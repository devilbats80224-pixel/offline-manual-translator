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
