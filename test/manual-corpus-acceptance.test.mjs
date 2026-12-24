import test from 'node:test';
import assert from 'node:assert/strict';
import {verifyManualCorpus} from '../scripts/verify-manual-corpus.mjs';

const sha=c=>c.repeat(64),build='a'.repeat(40);
const doc={id:'fixture',sourceSha:sha('b'),pages:1};
const cases=[doc];
const value='(2) TX100 360 號鑽石研磨墊';
const slot={approvedReading:value,id:'supplies-r1',source:'(2) TX100 360 Grit Diamond ScrubPAD',region:'table',type:'translate',protected:['(2)','TX100','360']};
const original={translator:'implementation',inventoryReviewer:'source-auditor',documents:[{...doc,inventory:[{page:1,regions:{body:'none',table:'checked',image:'none'},slots:[slot]}]}]};
const sample={build,documents:[{id:doc.id,sourceSha:doc.sourceSha,rows:[{page:1,id:slot.id,reviewer:'pixel-reviewer',reading:{text:value,verified:true},approvedDisplay:value,visible:[
 {surface:'translator',text:value,artifact:sha('c'),inPlace:true,clipped:false},
 {surface:'sop',text:value,artifact:sha('d'),inPlace:true,clipped:false},
 {surface:'export',text:value,artifact:sha('e'),inPlace:true,clipped:false,reopened:true},
]}]}]};
const check=(mut,o=original)=>{const proof=structuredClone(sample); mut(proof);return verifyManualCorpus({cases,inventory:o,proof,expectedBuild:build,verifySourceRaster:()=>null,verifyReadback:()=>null});};
test('independent text, both previews and a reopened export are required',()=>{
 assert.deepEqual(check(()=>{}),{ok:true,documents:1,pages:1,rows:1,failures:[]});
 for(const [mutation,reason] of [
  [p=>p.documents[0].rows[0].visible.pop(),'surface-missing'],
  [p=>p.documents[0].rows[0].visible[1].text=slot.source,'visible-text-mismatch'],
  [p=>p.documents[0].rows[0].visible[0].clipped=true,'visible-geometry'],
  [p=>p.documents[0].rows[0].visible[2].reopened=false,'export-not-reopened'],
  [p=>p.documents[0].rows[0].reading.text=value.replace('360','280'),'protected-token'],
  [p=>{const r=p.documents[0].rows[0];r.reading.text=slot.source;r.visible.forEach(x=>x.text=slot.source);},'reading-mismatch'],
  [p=>p.documents[0].rows[0].reading.text='(2) TX100 360 號大學','reading-mismatch'],
  [p=>p.documents[0].rows[0].reviewer='implementation','self-review'],
  [p=>p.build='c'.repeat(40),'wrong-build'],
  [p=>p.documents[0].rows=[],'row-missing'],
 ]){
  const delta=check(mutation);
  assert.equal(delta.ok,false);
  assert.ok(delta.failures.some(f=>f.code===reason),JSON.stringify(delta));
 }
});
test('missing inventory, unread image regions and broad prose exemptions fail closed',()=>{
 let inv=structuredClone(original);
 inv.documents=[];assert.ok(check(()=>{},inv).failures.some(f=>f.code==='document-missing'));
 inv=structuredClone(original);
 inv.documents[0].inventory[0].regions.image='unread';assert.ok(check(()=>{},inv).failures.some(f=>f.code==='region-unchecked'));
 inv=structuredClone(original);
 Object.assign(inv.documents[0].inventory[0].slots[0],{type:'preserve',reason:'part-number'});assert.ok(check(()=>{},inv).failures.some(f=>f.code==='invalid-exemption'));
});

test('artifact verification is a separate lane from claim strings',()=>{
 const result=verifyManualCorpus({cases,inventory:original,proof:sample,expectedBuild:build,verifyArtifact:(digest,which)=>which!=='sop'});
 assert.equal(result.ok,false);
 assert.ok(result.failures.some(x=>x.surface==='sop'&&x.code==='artifact-unverified'));
});
test('case spoofing and decimal or SKU suffix changes cannot pass',()=>{
 let r=check(p=>p.documents[0].rows[0].reviewer='IMPLEMENTATION');
 assert.ok(r.failures.some(x=>x.code==='self-review'));
 const inv=structuredClone(original), text=value.replace('TX100','TX100-1').replace('360','360.5');
 inv.documents[0].inventory[0].slots[0].approvedReading=text;
 r=check(p=>{const row=p.documents[0].rows[0];row.reading.text=text;row.visible.forEach(x=>x.text=text);},inv);
 assert.ok(r.failures.some(x=>x.code==='protected-token'));
});
test('protected source facts cannot be omitted from the inventory',()=>{
 const inv=structuredClone(original);
 inv.documents[0].inventory[0].slots[0].protected=[];
 assert.ok(check(()=>{},inv).failures.some(x=>x.code==='untracked-source-token'));
});
test('unreviewed parts of a mixed-language row fail even if some Han text exists',()=>{
 const inv=structuredClone(original),bad=value+' Grit Diamond ScrubPAD';
 inv.documents[0].inventory[0].slots[0].approvedReading=bad;
 assert.ok(check(p=>{const row=p.documents[0].rows[0];row.reading.text=bad;row.visible.forEach(x=>x.text=bad);},inv).failures.some(x=>x.code==='untranslated'));
});
test('CLI verifies independent approval, the exact receipt bytes, and local artifact content',async()=>{
 const {mkdtempSync,writeFileSync,rmSync}=await import('node:fs');
 const {tmpdir}=await import('node:os');
 const {join}=await import('node:path');
 const {createHash}=await import('node:crypto');
 const {spawnSync}=await import('node:child_process');
 const d=mkdtempSync(join(tmpdir(),'manual-acceptance-test-'));
 const digest=b=>createHash('sha256').update(b).digest('hex');
 try{
  const {PDFDocument,rgb}=await import('pdf-lib');
  const {openManualPdf,manualCropSha,pageGeometry,renderReopenedPage}=await import('../scripts/manual-corpus-pixels.mjs');
  const copy=structuredClone(sample),inv=structuredClone(original);
  const fixture=async (y,width=70,secondPageMark=null)=>{
   const f=await PDFDocument.create();
   f.addPage([612,792]).drawRectangle({x:40,y,width,height:12,color:rgb(0,0,0)});
   const second=f.addPage([612,792]);
   if(secondPageMark==='text')second.drawText('Untouched synthetic figure caption',{x:50,y:500,size:19});
   if(secondPageMark==='vector')second.drawRectangle({x:50,y:500,width:120,height:4,color:rgb(0,0,0)});
   return Buffer.from(await f.save());
  };
  const src=await fixture(650,55),ext=await fixture(652),wrong=await fixture(250),srcDigest=digest(src);
  writeFileSync(join(d,srcDigest+'.pdf'),src);
  const row=copy.documents[0].rows[0],doc=inv.documents[0];
  doc.sourceSha=copy.documents[0].sourceSha=srcDigest;
  const pin=[{...cases[0],sourceSha:srcDigest,pages:2}];
  const page=doc.inventory[0],sourceSlot=page.slots[0];
  const originalJob=openManualPdf(src),exportJob=openManualPdf(ext),wrongJob=openManualPdf(wrong);
  const source=await (await originalJob.promise).getPage(1);
  const compare=await (await wrongJob.promise).getPage(1);
  page.geometry=pageGeometry(source);sourceSlot.rect=[20,645,120,680];
  const sourceRaster=await renderReopenedPage(source,source);
  const goodRaster=await renderReopenedPage(await (await exportJob.promise).getPage(1),source);
  const badRaster=await renderReopenedPage(compare,source);
  const asset=goodRaster.toBuffer('image/png'),badAsset=badRaster.toBuffer('image/png');
  const blankPage=await (await originalJob.promise).getPage(2);
  const blank=await renderReopenedPage(blankPage,blankPage);
  const blankBytes=blank.toBuffer('image/png');
  doc.inventory.push({page:2,geometry:pageGeometry(blankPage),slots:[],regions:{body:'none',table:'none',image:'none'},blankProof:digest(blankBytes)});
  writeFileSync(join(d,digest(blankBytes)+'.png'),blankBytes);
  sourceSlot.sourceCropSha=manualCropSha(sourceRaster,source,sourceSlot.rect);
  sourceSlot.visibleCropSha=Object.fromEntries(row.visible.map(x=>[x.surface,manualCropSha(goodRaster,source,sourceSlot.rect)]));
  assert.notEqual(sourceSlot.sourceCropSha,sourceSlot.visibleCropSha.export);
  await Promise.all([originalJob.destroy(),exportJob.destroy(),wrongJob.destroy()]);
  for(const x of row.visible){
   const pdf=x.surface==='export',bytes=pdf?ext:asset;
   x.artifact=digest(bytes);
   writeFileSync(join(d,x.artifact+(pdf?'.pdf':'.png')),bytes);
  }
  const keep=(name,x)=>{const b=Buffer.from(JSON.stringify(x)),path=join(d,name);writeFileSync(path,b);return [digest(b),path];};
  const [catalogSHA,c]=keep('catalog.json',{cases:pin});
  const [inventorySHA,i]=keep('inventory.json',inv);
  let [proofSHA,p]=keep('proof.json',copy);
  let [approvalSHA,a]=keep('approval.json',{catalogSHA,inventorySHA,proofSHA,build,translator:'implementation',inventoryReviewer:'source-auditor',outputReviewers:['pixel-reviewer']});
  const cli=()=>spawnSync(process.execPath,['scripts/verify-manual-corpus.mjs',c,i,p,a,approvalSHA,d],{encoding:'utf8'});
  for(const [which,bytes,extension] of [['translator',badAsset,'.png'],['export',wrong,'.pdf']]){
   const surface=row.visible.find(x=>x.surface===which);
   const before=surface.artifact;surface.artifact=digest(bytes);
   writeFileSync(join(d,surface.artifact+extension),bytes);
   [proofSHA,p]=keep('proof.json',copy);
   [approvalSHA,a]=keep('approval.json',{catalogSHA,inventorySHA,proofSHA,build,translator:'implementation',inventoryReviewer:'source-auditor',outputReviewers:['pixel-reviewer']});
   const bad=cli();assert.equal(bad.status,1,bad.stdout+bad.stderr);
   assert.ok(JSON.parse(bad.stdout).failures.some(x=>x.code==='artifact-placement-mismatch'&&x.surface===which));
   surface.artifact=before;
  }
  [proofSHA,p]=keep('proof.json',copy);
  [approvalSHA,a]=keep('approval.json',{catalogSHA,inventorySHA,proofSHA,build,translator:'implementation',inventoryReviewer:'source-auditor',outputReviewers:['pixel-reviewer']});
  const held=cli();
  assert.equal(held.status,1);
  const heldIssues=JSON.parse(held.stdout).failures;
  assert.ok(heldIssues.some(x=>x.code==='source-raster-unverified'));
  assert.ok(!heldIssues.some(x=>x.code==='artifact-placement-mismatch'||x.code==='unverified-blank-page'));
  // Genuine geometry passes, but the rectangle-only fixture does not prove
  // text/visual replacement and now fails closed without a raster witness.
  // A genuine blank PNG cannot establish that a different source page is empty.
  for(const mark of ['text','vector']){
   const present=await fixture(650,55,mark),presentSha=digest(present);
   writeFileSync(join(d,presentSha+'.pdf'),present);
   pin[0].sourceSha=doc.sourceSha=copy.documents[0].sourceSha=presentSha;
   const [presentCatalogSHA]=keep('catalog.json',{cases:pin});
   const [presentInventorySHA]=keep('inventory.json',inv);
   [proofSHA,p]=keep('proof.json',copy);
   [approvalSHA,a]=keep('approval.json',{catalogSHA:presentCatalogSHA,inventorySHA:presentInventorySHA,proofSHA,build,translator:'implementation',inventoryReviewer:'source-auditor',outputReviewers:['pixel-reviewer']});
   const falseBlank=cli();
   assert.equal(falseBlank.status,1,falseBlank.stdout+falseBlank.stderr);
   assert.ok(JSON.parse(falseBlank.stdout).failures.some(x=>x.code==='unverified-blank-page'&&x.page===2));
  }
  pin[0].sourceSha=doc.sourceSha=copy.documents[0].sourceSha=srcDigest;
  keep('catalog.json',{cases:pin});
  // Even if an approval mistakenly points the export to exactly the original
  // crop, no translated row can pass with its original pixels untouched.
  const exportRow=row.visible.find(x=>x.surface==='export');
  const savedSource=sourceSlot.visibleCropSha.export;
  const savedExport=exportRow.artifact;
  exportRow.artifact=srcDigest;
  sourceSlot.visibleCropSha.export=sourceSlot.sourceCropSha;
  const [unchangedInvSha]=keep('inventory.json',inv);
  [proofSHA,p]=keep('proof.json',copy);
  [approvalSHA,a]=keep('approval.json',{catalogSHA,inventorySHA:unchangedInvSha,proofSHA,build,translator:'implementation',inventoryReviewer:'source-auditor',outputReviewers:['pixel-reviewer']});
  assert.ok(JSON.parse(cli().stdout).failures.some(x=>x.code==='artifact-placement-mismatch'&&x.surface==='export'));
  exportRow.artifact=savedExport;
  sourceSlot.visibleCropSha.export=savedSource;
  keep('inventory.json',inv);
  [proofSHA,p]=keep('proof.json',copy);
  [approvalSHA,a]=keep('approval.json',{catalogSHA,inventorySHA,proofSHA,build,translator:'implementation',inventoryReviewer:'source-auditor',outputReviewers:['pixel-reviewer']});
  writeFileSync(join(d,digest(ext)+'.pdf'),'%PDF-stale');
  const stale=cli();assert.equal(stale.status,1);
  assert.match(stale.stdout,/artifact-unverified/u);
  copy.documents[0].rows[0].reading.text='(2) TX100 360 大學';
  writeFileSync(p,JSON.stringify(copy));
  const forged=cli();assert.equal(forged.status,2);
  assert.match(forged.stderr,/invalid-or-unreadable-private-receipt/u);
  assert.doesNotMatch(forged.stderr,/大學/u);
 }finally{rmSync(d,{recursive:true,force:true});}
});

test('only file headers are not a genuine preview or reopened export',async()=>{
 const {isDecodableManualArtifact}=await import('../scripts/verify-manual-corpus.mjs');
 assert.equal(await isDecodableManualArtifact(Buffer.from('89504e470d0a1a0a','hex'),'translator',1),false);
 assert.equal(await isDecodableManualArtifact(Buffer.from('%PDF-1.7\n'),'export',1),false);
 const {PDFDocument}=await import('pdf-lib');
 const doc=await PDFDocument.create();doc.addPage([612,792]);
 assert.equal(await isDecodableManualArtifact(Buffer.from(await doc.save()),'export',2),false);
});
