import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import frames from '../src/public-draft-first-preview.mjs';
import {readRetainedGraphicSearchRows} from '../src/retained-graphic-search.mjs';
import {readEarlyBundledDraft,readBundledCompletedVisualFrame} from '../src/reviewed-results-pack.mjs';
import {composeCurrentVisualDraftPdf} from '../src/visual-draft-pdf.mjs';
import {getDocument,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
const norm=x=>String(x??'').replace(/\s+/gu,'').normalize('NFC');
test('actual wrapped and single-line retained caption bands become searchable only in exact visual draft carrier',async()=>{
 for(const [id,n,boxes] of [['foamtec-04',3,[1,1,1]],['foamtec-13',23,[1,2,2]]]){
  const p=packs.find(p=>p.id===id),prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),frame=frames.find(r=>r.edition===p.rawSHA&&r.page===1&&r.complete);
  let live=true;const f=await readBundledCompletedVisualFrame(prior,1,{current:()=>live});assert.ok(f?.current());
  assert.equal(f.bodyRows.length,n);assert.equal(f.graphicRows.length,3);assert.equal(f.rows.length,n+3);if(id==='foamtec-04')assert.deepEqual(f.graphicRows.map(r=>r.boxes.length),boxes);else assert.ok(f.graphicRows.every(r=>r.boxes.length>0&&r.boxes.every(b=>b[0]<b[2]&&b[1]<b[3])));
  assert.deepEqual(f.graphicRows.map(r=>r.translation),prior.images[0].result);assert.ok(f.graphicRows.every(r=>typeof r.rowId==='string'));
  assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);assert.equal(f.automaticStore,false);
  const valid={pack:p,frame,image:prior.images[0],bodyRows:frame.rows,sourceDerivedProofSHA:frame.retainedSearchableProofSHA??p.sourceWordmarkCaptionReview.captionEvidenceSHA};
  assert.equal(readRetainedGraphicSearchRows(valid).length,3);
  for(const changed of [{frame:{...frame,afterSHA:'0'.repeat(64)}},{frame:{...frame,imageSHA:'0'.repeat(64)}},{sourceDerivedProofSHA:'0'.repeat(64)},{image:{...valid.image,result:['錯誤',...valid.image.result.slice(1)]}},{frame:{...frame,localCapture:true}},{bodyRows:[...frame.rows,{boxes:[f.graphicRows[0].boxes[0]]}]}])assert.deepEqual(readRetainedGraphicSearchRows({...valid,...changed}),[]);
  const [x,y,r,t]=f.geometry.viewBox,exportFrame={page:1,width:r-x,height:t-y,rotation:f.geometry.rotation,canvasWidth:f.width,canvasHeight:f.height,png:f.after,pngSHA:f.afterSHA,rows:f.rows,current:f.current};
  const output=await composeCurrentVisualDraftPdf({frames:[exportFrame],sourceSHA:p.rawSHA,current:()=>live});assert.ok(output);assert.equal(output.selectableRows,n+3);assert.equal(output.saveVerified,false);
  const task=getDocument({data:new Uint8Array(output.bytes),verbosity:VerbosityLevel.ERRORS});
  try{
   const doc=await task.promise,text=norm((await(await doc.getPage(1)).getTextContent()).items.map(i=>i.str??'').join(' '));
   for(const row of f.graphicRows){assert.ok(text.includes(norm(row.translation)));assert.ok(!text.includes(norm(row.source)));}
  }finally{await task.destroy();}
  live=false;assert.equal(f.current(),false);
 }
});

test('OXS seven newly authenticated archive pages include each actual separate graphic caption and preserve all body rows',async()=>{
 const p=packs.find(p=>p.id==='tel-oxs-appnote'),prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});
 assert.deepEqual(prior.completedFramePages,[1,2,3,4,5,6,7]);let body=0,graphic=0;
 for(let page=1;page<=7;page++){
  const f=await readBundledCompletedVisualFrame(prior,page,{current:()=>true});assert.ok(f?.current());assert.equal(f.graphicRows.length,[2,2,5,4,2,2,2][page-1]);
  assert.deepEqual(f.graphicRows.map(r=>r.translation),prior.images[page-1].result);assert.equal(f.rows.length,f.bodyRows.length+f.graphicRows.length);assert.equal(f.saveAuthority,false);assert.equal(f.paintAuthority,false);
  body+=f.bodyRows.length;graphic+=f.graphicRows.length;
 }
 assert.equal(body,73);assert.equal(graphic,19);
});

test('exact OXS retained warning now indexes energy-isolated lockout without changing prior body rows',async()=>{
 const p=packs.find(p=>p.id==='tel-oxs-appnote'),value=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),f=await readBundledCompletedVisualFrame(value,3,{current:()=>true});assert.ok(f?.current());
 const row=f.graphicRows.find(r=>r.source==='EQUIPMENT LOCKED OUT'),next=f.graphicRows.find(r=>r.source==='See Other Side');assert.equal(row.translation,'原標籤：設備已能源隔離上鎖');assert.deepEqual(row.boxes,[[581,365,661,378],[581,379,650,392]]);assert.equal(next.translation,'請看另一側');assert.deepEqual(next.boxes,[[581,393,651,408]]);assert.equal(f.bodyRows.length,9);assert.equal(f.rows.length,14);assert.equal(f.saveAuthority,false);assert.equal(f.paintAuthority,false);
 assert.ok(!f.rows.some(r=>r.translation==='原標籤：設備已上鎖'));
});
