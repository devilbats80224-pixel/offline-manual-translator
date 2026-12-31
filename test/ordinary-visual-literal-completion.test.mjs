import test from 'node:test';import assert from 'node:assert/strict';
import {inspectOrdinaryVisualPage} from '../src/ordinary-visual-completion.mjs';
import {bindBundledEmbeddedImagePreview} from '../src/public-embedded-image-draft-reading.mjs';
import catalogue from '../src/public-embedded-image-draft-catalog.json' with {type:'json'};
import manifest from '../src/public-manual-source-manifest.json' with {type:'json'};
function inspect(bodyPairs,imagePairs=[]){
 const section=pairs=>({lines:pairs.map(p=>p[0]),result:pairs.map(p=>p[1]),unresolved:pairs.map(()=>false)});
 const body=section(bodyPairs),image=section(imagePairs),frame={page:1,sourceSHA:'a'.repeat(64),current:()=>true,rows:bodyPairs.map(([source,translation],rowId)=>({rowId,source,translation,boxes:[[0,rowId*12,10,rowId*12+10]]})),layout:imagePairs.map(([source,translation],i)=>({page:1,state:'image-caption',source,translation,sourceBox:[20,i*12,30,i*12+10]})),overflow:[]};
 return inspectOrdinaryVisualPage({page:1,frame,body,image});
}
test('unchanged readable English body and figure label cannot count as translated merely because their current rows exist',()=>{
 const r=inspect([['Clean the chamber before reinstalling the cover.','Clean the chamber before reinstalling the cover.'],['Inspect the cover.','檢查蓋板。']],[['Press the Start button.','Press the Start button.'],['Label','標籤']]);
 assert.equal(r.complete,false);assert.deepEqual(r.evidence.bodyReadingHeld,[0]);assert.deepEqual(r.evidence.imageReadingHeld,[0]);assert.deepEqual(r.evidence.bodyPlaced,[1]);assert.deepEqual(r.evidence.imagePlacementMissing,[]);
});
test('authored standalone URL, known model, named brand, numeric notation and exact source-owned standalone part number retain original text',()=>{
 const p=['www.foamtecintlwcc.com','Endura®','Scotch-Brite®','15 mm'].map(s=>[s,s]);const r=inspect(p,p);assert.equal(r.complete,true);assert.deepEqual(r.evidence.bodyReadingHeld,[]);assert.deepEqual(r.evidence.imageReadingHeld,[]);
 const unknown=inspect([['HT9999','HT9999']],[['Open the valve','Open the valve']]);assert.equal(unknown.complete,false);assert.deepEqual(unknown.evidence.bodyReadingHeld,[]);assert.deepEqual(unknown.evidence.imageReadingHeld,[0]);
 assert.deepEqual(inspect([['HT9999','HT9998']]).evidence.bodyReadingHeld,[0]);
});
test('domain reversal or an untranslated English clause holds just the affected current source row',()=>{
 const r=inspect([['Inspect the VAT valve.','檢查增值稅閥。'],['Clean the chamber before reinstalling the cover.','清潔腔室 Clean the chamber before reinstalling the cover.'],['Clean the chamber.','清理腔室。']],[['Inspect the VAT valve.','檢查增值稅閥。']]);
 assert.equal(r.complete,false);assert.deepEqual(r.evidence.bodyReadingHeld,[0,1]);assert.deepEqual(r.evidence.imageReadingHeld,[0]);assert.deepEqual(r.evidence.bodyPlaced,[2]);
 assert.ok(inspect([['Clean the chamber.','清潔腔室。']]).complete);
 assert.ok(inspect([['Clean the chamber.','清理\n腔室。']]).complete);
});
test('actual Fo11 printed supplies-role SKU remains source literal only in its table, not in an independent image',()=>{
 const pairs=[['Required Supplies:','所需耗材：'],['1 ea.','1 ea.'],['HT4536DS-10','HT4536DS-10'],['UltraSOLV® ScrubPAD','UltraSOLV® 研磨墊'],['1 ea.','1 ea.']];
 const r=inspect(pairs,[['HT4536DS-10','HT4536DS-10']]);
 assert.ok(!r.evidence.bodyReadingHeld.includes(2));assert.deepEqual(r.evidence.imageReadingHeld,[0]);
});

test('independently verified original printed product and institution image literals stay exact without clearing real figure holds',()=>{
 for(const [id,page,expected] of [['foamtec-01',1,[0]],['yale-kla-p7',7,[0,3]]]){
  const p=catalogue.pages.find(x=>x.id===id&&x.page===page),m=manifest.rows.find(x=>x.sha256===p.edition),named=p.sourceOwners.map(o=>{const [width,height]=o.key.match(/rgba:(\d+)x(\d+):/u).slice(1).map(Number);return {operatorIndex:o.operatorIndex,width,height,anchor:o.box.slice()};}),raster=p.sourceOwners.map(o=>o.box.slice()),sections=Array.from({length:m.pages},(_,i)=>({p:i+1,view:{rotation:p.rotation}}));
  const doc={fileDigest:p.edition,sections,namedRasterOwnersAt:()=>named,rasterAt:()=>raster},image=structuredClone(p.section),body={lines:[],result:[],unresolved:[]};let active=true;
  const frame={page,sourceSHA:p.edition,current:()=>true,rows:[],layout:[],overflow:[]},evidence=()=>inspectOrdinaryVisualPage({page,frame,body,image}).evidence;
  const before=evidence();assert.ok(expected.every(i=>before.imageReadingHeld.includes(i)));
  bindBundledEmbeddedImagePreview({doc,page,bytes:m.bytes,section:image,current:()=>active});
  const after=evidence();assert.deepEqual(after.imageReadingHeld,before.imageReadingHeld.filter(i=>!expected.includes(i)));assert.deepEqual(after.imageUnresolved,before.imageUnresolved);assert.equal(after.imageReviewHeld,true);assert.deepEqual(after.imagePlacementMissing,before.imagePlacementMissing);
  const forged=inspectOrdinaryVisualPage({page,frame,body,image:structuredClone(image)}).evidence;
  assert.ok(expected.every(i=>forged.imageReadingHeld.includes(i)));
  const foreign=inspectOrdinaryVisualPage({page,frame:{...frame,sourceSHA:'f'.repeat(64)},body,image}).evidence;assert.ok(expected.every(i=>foreign.imageReadingHeld.includes(i)));
  const changed=named.find(x=>id==='foamtec-01'?x.width===451&&x.height===424:x.width===60&&x.height===60);assert.ok(changed);
  changed.operatorIndex++;assert.ok(evidence().imageReadingHeld.includes(expected[0]));changed.operatorIndex--;assert.ok(evidence().imageReadingHeld.includes(expected[0]),'moved then restored exact owner does not revive the lease');
  active=false;assert.ok(expected.every(i=>evidence().imageReadingHeld.includes(i)));
 }
});
test('printed e-chuck split across three real caption fragments is one complete reading, not untranslated prose',()=>{
 const pairs=[['Fig 11: Diamond ScrubPAD removing','圖 11：Diamond ScrubPAD 鑽石研磨墊清除'],['deposition from bottom of e-','靜電吸盤底部的沉積物（e-'],['chuck','chuck）']];
 assert.deepEqual(inspect(pairs).evidence.bodyReadingHeld,[]);
 assert.ok(inspect([pairs[2]]).evidence.bodyReadingHeld.includes(0));
 assert.ok(inspect([pairs[0],['deposition from bottom of e-','腔室的沉積物（e-'],pairs[2]]).evidence.bodyReadingHeld.includes(2));
});
