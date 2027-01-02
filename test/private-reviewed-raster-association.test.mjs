import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {combineReviewedRasterNotes,resolveReviewedRasterPage} from '../src/private-reviewed-raster-association.mjs';
import {readCorrections,serializeCorrections,findScopedCorrection} from '../src/translation-memory.mjs';
import {getPdfPreviewOutput} from '../src/pdf-preview-scope.mjs';

const edition='a'.repeat(64), scope='fab:document-'+edition, hash=x=>createHash('sha256').update(x).digest('hex');
const source='Instructions', translation='操作說明', approvalSha='b'.repeat(64), cropSha='c'.repeat(64);
const base={scope,source,translation,association:{version:1,state:'owner-approved',role:'rotated-raster',
 edition,page:1,rotation:90,unitSha:hash(source),approvalSha,cropSha,box:[42,80,55,130],figure:[38,70,62,150]}};
const native={scope,source:'This is a synthetic heading',translation:'這是模擬標題',association:{version:1,state:'owner-approved',
 edition,page:1,rotation:0,role:'heading',unitSha:'e'.repeat(64),approvalSha,boxes:[[42,30,100,7]],neighbors:[null,'d'.repeat(64)]}};
test('same explicit correction file carries native and rotated source-bound slots, never generic glossary matches',()=>{
 const entries=readCorrections(serializeCorrections([base,native]));
 assert.deepEqual(entries,[base,native]);
 assert.equal(findScopedCorrection(entries,scope,source),null);
 const wire=JSON.parse(serializeCorrections(entries));
 assert.equal(wire.items.length,0);assert.equal(wire.reviewedSlots.length,2);
 assert.throws(()=>readCorrections(JSON.stringify({...wire,reviewedSlots:[base,base]})),/重複/u);
});
test('only current edition and exact local source words reach the byte-verified renderer',async ()=>{
 const seen=[];
 const doc={fileDigest:edition,sections:[{view:{rotation:90}},{view:{rotation:90}}],
  prepareReviewedRotatedRasterSlot:async v=>{seen.push(v);return {...v}}};
 for(const v of [
  {...base,source:'Another label'},
  {...base,scope:'fab:document-'+('d'.repeat(64))},
  {...base,association:{...base.association,rotation:270}},
  {...base,association:{...base.association,page:2}},
  {...base,association:{...base.association,glyphInk:[0,0,1000]}},
  native,
 ])assert.equal(await resolveReviewedRasterPage([v],doc,1),null);
 assert.equal(seen.length,0);
 const note=await resolveReviewedRasterPage([base],doc,1);
 assert.equal(seen.length,1);assert.equal(seen[0].cropSha,cropSha);
 assert.deepEqual(note.result,[translation]);assert.equal(note.review,true);
});
test('fallback preview shares the exact source-specific rendering input, separate from prior generic OCR',async()=>{
 const prior={lines:['Other'],result:['其他'],labelBoxes:[{i:0,box:[100,92,130,102],figure:[90,90,140,104]}]};
 const reviewed={lines:[source],result:[translation],labelBoxes:[{i:0,box:base.association.box,figure:base.association.figure}]};
 const combined=combineReviewedRasterNotes(prior,reviewed);
 const job={doc:{sections:[{p:1}],export:async notes=>notes},sections:[],imageSections:[prior]};
 const {captureReviewedFigureInput,retainReviewedFigure}=await import('../src/current-render-generation.mjs');
 retainReviewedFigure(job,1,combined,captureReviewedFigureInput(job,1,prior,()=>'fixture'));
 const output=await getPdfPreviewOutput(job,1);
 assert.deepEqual(output[0].result,[translation,'其他']);assert.deepEqual(output[0].labelBoxes.map(x=>x.i),[0,1]);
 assert.strictEqual(job.imageSections[0],prior);
});
test('explicit exact renderer witnesses bind a portable file without a blanket raster hash',async()=>{
 const {validCurrentRasterWitness}=await import('../src/private-reviewed-raster-association.mjs');
 const chrome={pdfjs:'6.5.438',canvas:'browser-canvas',cropSha:'d'.repeat(64)};
 const node={pdfjs:'6.5.438',canvas:'node-canvas',cropSha:'e'.repeat(64)};
 const {cropSha:_,...association}=base.association;
 const approved={...base,association:{...association,cropWitnesses:[chrome,node]}};
 assert.deepEqual(readCorrections(serializeCorrections([approved])),[approved]);
 const actual={pdfjs:chrome.pdfjs,canvas:chrome.canvas,cropHash:chrome.cropSha};
 assert.ok(validCurrentRasterWitness(actual,undefined,[chrome,node]));
 assert.equal(validCurrentRasterWitness({...actual,cropHash:node.cropSha},undefined,[chrome,node]),false);
 assert.equal(validCurrentRasterWitness({...actual,pdfjs:'6.5.437'},undefined,[chrome,node]),false);
 assert.throws(()=>serializeCorrections([{...approved,association:{...approved.association,cropSha}}]));
});
test('embedded wordmark approval survives wire but cannot become a generic correction or bypass geometry validation',async()=>{
 const {cropSha:_,...association}=base.association;
 const embeddedOwner={digest:'f'.repeat(64),width:300,height:150,matrix:[0,100,-20,0,100,30]};
 const approved={...base,association:{...association,wordmarkLines:['操作','說明'],glyphInk:[7,85,146],embeddedOwner}};
 assert.deepEqual(readCorrections(serializeCorrections([approved])),[approved]);
 assert.equal(findScopedCorrection([approved],scope,source),null);
 const seen=[];const doc={fileDigest:edition,sections:[{view:{rotation:90}}],prepareReviewedRotatedRasterSlot:async q=>{seen.push(q);return q;}};
 assert.deepEqual((await resolveReviewedRasterPage([approved],doc,1)).result,[translation]);
 assert.deepEqual(seen[0].embeddedOwner,embeddedOwner);
 for(const bad of [
  {cropSha},
  {embeddedOwner:{...embeddedOwner,matrix:[0,100,20,0,100,30]}},
  {embeddedOwner:{...embeddedOwner,digest:'missing'}},
  {wordmarkLines:['操作','錯文']},
 ])assert.equal(await resolveReviewedRasterPage([{...approved,association:{...approved.association,...bad}}],doc,1),null);
 assert.equal(seen.length,1);
});
test('combined candidate retains same-text same-page native slot and distinct raster positions',()=>{
 const picture={...base,source:native.source,translation:native.translation,association:{...base.association,unitSha:hash(native.source)}};
 const second={...picture,association:{...picture.association,box:[42,85,55,135]}};
 const entries=[native,picture,second];
 assert.deepEqual(readCorrections(serializeCorrections(entries)),entries);
 const doc=JSON.parse(serializeCorrections(entries));
 assert.throws(()=>readCorrections(JSON.stringify({...doc,reviewedSlots:[...doc.reviewedSlots,picture]})),/重複/u);
 assert.equal(findScopedCorrection(entries,scope,native.source),null);
});

test('reviewed source roster and merged visual captions retain every distinct owner past prior limits',async()=>{
 const entries=Array.from({length:35},(_,i)=>({...base,source:'Instructions '+i,association:{...base.association,unitSha:hash('Instructions '+i),box:[42,80+i*72,55,130+i*72],figure:[38,70+i*72,62,150+i*72]}}));
 const other=Array.from({length:510},()=>native);
 const seen=[];const doc={fileDigest:edition,sections:[{view:{rotation:90}}],prepareReviewedRotatedRasterSlot:async q=>{seen.push(q);return q;}};
 const reviewed=await resolveReviewedRasterPage([...other,...entries],doc,1);
 assert.equal(seen.length,35);assert.equal(reviewed.labelBoxes.length,35);
 const prior={lines:['Other'],result:['其他'],labelBoxes:[{i:0,box:[100,92,130,102],figure:[90,90,140,104]}]};
 assert.equal(combineReviewedRasterNotes(prior,reviewed).labelBoxes.length,36);
 assert.equal(await resolveReviewedRasterPage(entries,{...doc,fileDigest:'f'.repeat(64)},1),null);
});
test('reviewed raster source words have no arbitrary character limit; actual source occurrence still required by the caller',async()=>{
 const {validReviewedRasterWords}=await import('../src/private-reviewed-raster-association.mjs');
 const source='Clean the roller and inspect the entire surface for any remaining particles before continuing.';
 const target='清潔滾輪並檢查整個表面是否有殘留微粒，再繼續操作。'.repeat(4);
 assert.ok(source.length>85&&target.length>70);assert.equal(validReviewedRasterWords(source,target),true);
 assert.equal(validReviewedRasterWords(source+'\nforeign',target),false);
 assert.equal(validReviewedRasterWords(source,target+'\nforeign'),false);
});
