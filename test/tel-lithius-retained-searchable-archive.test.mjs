import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import frames from '../src/public-draft-first-preview.mjs';
import {readRetainedSearchablePage} from '../src/retained-searchable-archive.mjs';
import {readEarlyBundledDraft,readBundledCompletedVisualFrame,validateCompletedVisualFrameRecord} from '../src/reviewed-results-pack.mjs';
const h=x=>createHash('sha256').update(x).digest('hex'),p=packs.find(x=>x.id==='tel-lithius-pm'),cases=[[2,11,1,7],[3,12,1,3],[6,14,0,5],[7,16,0,4],[8,15,0,5],[9,16,0,10],[11,13,0,3],[13,14,0,5]];
test('eight actual locally repaired source-bound TEL Lithius pages reuse retained body and graphic search without new paint, Save or learning authority',async()=>{
 const old=JSON.stringify([p.body,p.images]),base=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});
 let bodyCount=0,graphicCount=0,sourceCount=0;
 for(const [page,count,graphics,photos] of cases){
  const q=readRetainedSearchablePage(p,page),record=frames.find(f=>f.edition===p.rawSHA&&f.page===page&&f.complete);
  assert.ok(q&&record,'missing actual source-derived frame '+page);assert.ok(validateCompletedVisualFrameRecord(record,p));
  const f=await readBundledCompletedVisualFrame(base,page,{current:()=>true});assert.ok(f?.current());
  assert.equal(h(f.before),q.record.beforeSHA);assert.equal(h(f.after),q.record.afterSHA);
  assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);assert.equal(f.automaticStore,false);
  assert.equal(f.bodyRows.length,count);assert.equal(f.graphicRows.length,graphics);assert.equal(q.record.photos.length,photos);
  assert.ok(q.record.photos.every(x=>x.changedPixels===0&&x.sourceCropRGBASHA===x.afterCropRGBASHA));
  assert.equal(q.record.protectedDelta,0);assert.equal(q.record.exteriorDelta,0);
  assert.deepEqual(q.rows.flatMap(r=>r.memberOrdinals).sort((a,b)=>a-b),p.body[page-1].lines.map((_,i)=>i));
  assert.equal(q.images.imageReview.graphicSourceUnknown,0);assert.ok(q.images.unresolved.every(x=>!x));
  if(page===2)assert.equal(f.graphicRows[0].translation,'豐美國際｜MiraWIPE® 高纖無塵布');
  if(page===3){assert.equal(f.graphicRows[0].translation,'丙酮（原瓶身標示）');assert.equal(f.bodyRows.find(r=>r.rowId===9).translation,'圖 7：以丙酮沾濕 MiraWIPE 高纖無塵布。');}
  if(page===7){assert.match(f.bodyRows.find(r=>r.rowId===9).translation,/不會在表面留下過多水滴/);assert.match(f.bodyRows.find(r=>r.rowId===12).translation,/大量顯影液殘留物/);}
  if(page===11){assert.match(f.bodyRows.find(r=>r.rowId===9).translation,/檢查並擦拭可見微粒/);assert.match(f.bodyRows.find(r=>r.rowId===12).translation,/清潔可見微粒的區域/);}
  if(page===13){assert.equal(f.bodyRows.find(r=>r.rowId===10).translation,p.body[12].result[10]);assert.equal(q.record.groups.find(r=>r.ordinals[0]===10).boxes.length,2);}
  if(page===8)assert.match(f.bodyRows.find(r=>r.rowId===11).translation,/重複步驟 1–9/);
  if(page===9)assert.match(f.bodyRows.find(r=>r.rowId===10).translation,/烘烤爐/);
  const bad=structuredClone(record);bad.rows[0].boxes[0][0]++;assert.equal(validateCompletedVisualFrameRecord(bad,p),null);
  bodyCount+=count;graphicCount+=graphics;sourceCount+=q.record.sourceMemberCount;
 }
 assert.deepEqual([bodyCount,graphicCount,sourceCount],[111,2,114]);assert.equal(JSON.stringify([p.body,p.images]),old);
 const cover=readRetainedSearchablePage(p,1);assert.ok(cover?.record.localGraphicReview?.schema==='actual-source-bound-adjacent-wordmark-insert-v1');assert.equal(cover.images.imageReview.labels,3);assert.equal(cover.body.result[9],'機台：');assert.equal(readRetainedSearchablePage({...p,rawBytes:p.rawBytes+1},2),null);
});
