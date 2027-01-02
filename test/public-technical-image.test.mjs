import {compileSourceExtraction,layoutFixtureSource} from './source-extraction-closure.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {publicTechnicalImageClaim,publicTechnicalImageClaims,exactPublicTechnicalImageClaim,publicTechnicalControlPaintBlocked,compactControlAnnotationBoxes,reviewedImageOwnerClaims,hasPublicTechnicalImagePage,hasAnyPublicImageReadingPage} from '../src/public-technical-image-claim.mjs';
import {recoverPublicTechnicalImageLabel,publicTechnicalImageTarget,revalidatePublicTechnicalImageSection,reconcilePublicTechnicalImageAfterFresh} from '../src/public-technical-image.mjs';
import {readReceipt,makeWorkspace,readWorkspace} from '../src/workspace.mjs';
import {fo13HostReading} from '../src/public-fo13-native-binding.mjs';
import {bindReviewedKlaBoldRow} from '../src/pdf-style.mjs';
test('exact public image source scope: copied claim/forged token cannot authorize a reading or placement',()=>{
 const c=publicTechnicalImageClaim;
 assert.equal(hasPublicTechnicalImagePage(c.edition,15,0),true);
 for(const [edition,page,rotation] of [['0'.repeat(64),15,0],[c.edition,14,0],[c.edition,15,90]])assert.equal(hasPublicTechnicalImagePage(edition,page,rotation),false);
 const claim=reviewedImageOwnerClaims(c.edition)[0];claim.anchor[0]=-1;assert.notEqual(claim.anchor[0],c.anchor[0]);
 const fake=Object.freeze({...c}),entry={text:'List',kind:'label',readingOnly:true,publicTechnicalImageSource:true};
 const section={label:'PDF 第 15 頁 · 圖片辨識待校（1 段）',lines:['List'],result:['List'],review:true,caution:false};
 assert.equal(recoverPublicTechnicalImageLabel(fake,[entry]),null);
 assert.equal(publicTechnicalImageTarget(fake,entry),null);
 assert.equal(revalidatePublicTechnicalImageSection(fake,section),null);
 assert.equal(reconcilePublicTechnicalImageAfterFresh(fake,{entry,matchedOriginal:true},section),null);
});
test('workspace accepts reading-only physical source markers but refuses corresponding paint or duplicate/out-of-range markers',()=>{
 const c=publicTechnicalImageClaim,marker={i:0,owner:c.rgbaSHA,box:[318,139.2,332.4,144.4]};
 const row={label:'PDF 第 15 頁 · 圖片辨識待校（1 段）',lines:['List'],result:['清單（List）'],review:true,caution:false,publicImageSourceReadings:[marker]};
 assert.deepEqual(readReceipt([row])[0].publicImageSourceReadings,[marker]);
 for(const bad of [{...row,publicImageSourceReadings:[marker,marker]},{...row,publicImageSourceReadings:[{...marker,i:1}]},{...row,publicImageSourceReadings:[{...marker,owner:'fake'}]},{...row,labelBoxes:[{i:0,box:marker.box,figure:c.anchor}]}])assert.throws(()=>readReceipt([bad]));
});
test('the actual native layout forwards the existing SHA-256 hex edition to its exact owner reader',async()=>{
 const {readFile}=await import('node:fs/promises');
 const raw=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const actual=raw.slice(raw.indexOf('  async function preparePublicTechnicalImageSource('),raw.indexOf('\n\n  // One actual visible-mode original parser',raw.indexOf('  async function preparePublicTechnicalImageSource(')));
 assert.match(actual,/const edition=await digest/);
 const prior=actual.replace("const edition=await digest; // openLayout resolves the exact lowercase SHA-256 hex string.\n    if(typeof edition!=='string'||!/^[a-f0-9]{64}$/.test(edition))return null;","const edition=Array.from(new Uint8Array(await digest??[]),v=>v.toString(16).padStart(2,'0')).join('');");
 assert.notEqual(actual,prior);
 const c=publicTechnicalImageClaim,sections=Array.from({length:15},()=>({view:{rotation:0}})),buf=new Uint8Array([1,2,3]).buffer,token=Object.freeze({}),calls=[];
 const prepare=async(code,value)=>{
  const compile=await compileSourceExtraction({sourceURL:layoutFixtureSource,source:raw,body:code,
   mockImports:['readPublicTechnicalImageOwnerInFreshWorker','readVerifiedPublicImageOwner'],
   prelude:'const {digest,sections,documentBuffer}=ctx;let publicTechnicalImageProof;',
   suffix:'return preparePublicTechnicalImageSource;'});
  return compile({digest:Promise.resolve(value),sections,documentBuffer:buf,
   readPublicTechnicalImageOwnerInFreshWorker:async(bytes,edition,page,rotation)=>{calls.push({bytes:[...bytes],edition,page,rotation});return token;},readVerifiedPublicImageOwner:proof=>proof===token});
 };
 assert.equal(await (await prepare(prior,c.edition))(15),null,'RED: Uint8Array of the existing SHA hex loses the edition');
 assert.deepEqual(calls,[]);
 const good=await prepare(actual,c.edition);assert.equal(await good(15),token);
 assert.deepEqual(calls,[{bytes:[1,2,3],edition:c.edition,page:15,rotation:0}]);
 assert.equal(await good(15),token);assert.equal(calls.length,1,'same verified document uses the one proof');
 for(const invalid of [null,undefined,{},new Uint8Array(32),c.edition.toUpperCase(),c.edition.slice(1),'0'.repeat(64)])assert.equal(await (await prepare(actual,invalid))(15),null);
 assert.equal(await (await prepare(actual,c.edition))(14),null);
 assert.equal(await (await prepare(actual,c.edition))(15,{signal:AbortSignal.abort()}),null);
 sections[14].view.rotation=90;assert.equal(await (await prepare(actual,c.edition))(15),null);
 assert.equal(calls.length,1,'no foreign/malformed/canceled source invokes the owner worker');
});

test('working snapshot codec preserves an exact source-only image reading marker and unchanged original bytes',async()=>{
 const c=publicTechnicalImageClaim,marker={i:0,owner:c.rgbaSHA,box:[318,139.2,332.4,144.4]};
 const file=new File(['synthetic original bytes'],'synthetic-original.pdf',{type:'application/pdf'});
 const image={label:'PDF 第 15 頁 · 圖片辨識待校（2 段）',lines:['List','Other'],result:['清單（List）','其他'],review:true,caution:false,
   publicImageSourceReadings:[marker],labelBoxes:[{i:1,box:[10,10,20,20],figure:[0,0,30,30]}],imageReview:{images:1,labels:2,uncertain:0,untranslated:0,unplaced:1}};
 const packed=await makeWorkspace([{file,sections:[],glossary:'',imageSections:[image],imageGlossary:'',repairs:[]}],'','auto');
 const reopened=await readWorkspace(packed),job=reopened.jobs[0];
 assert.equal(await job.file.text(),await file.text());assert.equal(job.file.name,file.name);assert.deepEqual(job.imageSections[0],image);
 assert.equal(job.imageSections[0].labelBoxes.some(x=>x.i===marker.i),false);
});

test('exact new physical UI source claims are immutable, distinct and bound to their native sublabel regions',()=>{
 assert.equal(publicTechnicalImageClaims.length,4);
 for(const c of publicTechnicalImageClaims.slice(1)){
  assert.equal(exactPublicTechnicalImageClaim(c.edition,c.page,c.rotation),c);assert.ok(Object.isFrozen(c)&&Object.isFrozen(c.anchor)&&Object.isFrozen(c.sourceReadingBox)&&Object.isFrozen(c.regionPixels));
  const [l,t,r,b]=c.regionPixels;assert.ok(l>=0&&t>=0&&r<=c.width&&b<=c.height&&r>l&&b>t);
  assert.match(c.regionRGBAsha,/^[a-f0-9]{64}$/u);
  assert.equal(exactPublicTechnicalImageClaim(c.edition,c.page,90),null);
  assert.equal(recoverPublicTechnicalImageLabel({},[{text:c.source,figure:c.anchor,box:c.sourceReadingBox}],c),null);
 }
 const [a,b]=publicTechnicalImageClaims.filter(c=>c.source==='Help'||c.source==='LEVEL');
 assert.equal(a.edition,b.edition);assert.equal(reviewedImageOwnerClaims(a.edition).filter(x=>!x.sourceGeometrySHA).length,2);
 assert.notEqual(a.page,b.page);assert.notEqual(a.rgbaSHA,b.rgbaSHA);
});

test('unsafe exact UI controls preserve the original label and Yale arrow without blocking unrelated regions',()=>{
 for(const c of publicTechnicalImageClaims.slice(1)){
  const z=c.sourceReadingBox;assert.equal(publicTechnicalControlPaintBlocked(c.edition,c.page,c.rotation,z),true);
  assert.equal(publicTechnicalControlPaintBlocked(c.edition,c.page,c.rotation,[z[2]+.5,z[1],z[2]+3,z[3]]),true);
  assert.equal(publicTechnicalControlPaintBlocked(c.edition,c.page,c.rotation,[z[2]+10,z[1],z[2]+20,z[3]]),false);
  assert.equal(publicTechnicalControlPaintBlocked('0'.repeat(64),c.page,c.rotation,z),false);
  assert.equal(publicTechnicalControlPaintBlocked(c.edition,99,c.rotation,z),false);
 }
 const focus=publicTechnicalImageClaims.find(c=>c.source==='FOCUS'),[l,b,r]=focus.anchor;
 assert.equal(publicTechnicalControlPaintBlocked(focus.edition,focus.page,0,[l+4,b+1,r-4,b+3]),true);
 assert.equal(publicTechnicalControlPaintBlocked(publicTechnicalImageClaim.edition,15,0,publicTechnicalImageClaim.sourceReadingBox),false);
});

test('compact LEVEL is the single exact source-bounded paint candidate, with exact original owner geometry and no arrow or menu permission',()=>{
 const a=publicTechnicalImageClaims.filter(c=>c.compactPaint);assert.equal(a.length,1);const c=a[0],cp=c.compactPaint;
 assert.equal(c.source,'LEVEL');assert.equal(cp.text,'調平');assert.deepEqual(cp.pixels,[160,55,187,69]);
 assert.ok(Object.isFrozen(cp)&&Object.isFrozen(cp.pixels));
 const [l,t,r,b]=cp.pixels,[x0,y0,x1,y1]=c.anchor;
 assert.ok(l>=0&&t>=0&&r<=c.width&&b<=c.height&&r>l&&b>t&&x1>x0&&y1>y0);
 assert.match(cp.pixelSHA,/^[a-f0-9]{64}$/u);assert.match(cp.edgeSHA,/^[a-f0-9]{64}$/u);
 for(const label of ['FOCUS','Help'])assert.equal(publicTechnicalImageClaims.find(c=>c.source===label).compactPaint,undefined);
});

test('compact control uses fresh all-intent annotation boxes and denies hidden or malformed coverage',async()=>{
 const hidden={rect:[228.9,659,239,665]},calls=[];
 const page={getAnnotations:async options=>{calls.push(options);return options?.intent==='any'?[hidden]:[];}};
 // The old display-default route misses this exact overlapping print-only
 // annotation. The new fresh all-intent lookup returns it as a hard blocker.
 assert.deepEqual(await page.getAnnotations(),[]);
 const boxes=await compactControlAnnotationBoxes(page);assert.deepEqual(boxes,[hidden.rect]);assert.deepEqual(calls,[undefined,{intent:'any'}]);
 const c=publicTechnicalImageClaims.find(x=>x.compactPaint),[l,t,r,b]=c.compactPaint.pixels,[x0,y0,x1,y1]=c.anchor;
 const rect=[x0+l/c.width*(x1-x0),y1-b/c.height*(y1-y0),x0+r/c.width*(x1-x0),y1-t/c.height*(y1-y0)];
 assert.ok(boxes.some(q=>Math.min(rect[2],q[2])>Math.max(rect[0],q[0])&&Math.min(rect[3],q[3])>Math.max(rect[1],q[1])));
 for(const bad of [null,[{}],[{rect:[1,2,3]}],[{rect:[0,0,NaN,1]}],[{rect:[2,0,1,1]}]]){
  assert.equal(await compactControlAnnotationBoxes({getAnnotations:async()=>bad}),null);
 }
 let invoked=0;
 const forged={};Object.defineProperty(forged,'rect',{get(){invoked++;return [0,0,3,3];}});
 assert.equal(await compactControlAnnotationBoxes({getAnnotations:async()=>[forged]}),null);assert.equal(invoked,0);
 assert.equal(await compactControlAnnotationBoxes({getAnnotations:async()=>{throw Error('unavailable');}}),null);
});
test('actual PDF.js default display misses print-only annotation that compact all-intent proof must protect',async()=>{
 const {PDFDocument,PDFName,PDFString}=await import('pdf-lib');
 const {getDocument}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const pdf=await PDFDocument.create(),p=pdf.addPage([612,792]);
 const ref=pdf.context.register(pdf.context.obj({Type:PDFName.of('Annot'),Subtype:PDFName.of('Text'),Rect:[229,659,239,665],F:36,Contents:PDFString.of('synthetic print-only control overlay')}));
 p.node.set(PDFName.of('Annots'),pdf.context.obj([ref]));
 const task=getDocument({data:new Uint8Array(await pdf.save()),isEvalSupported:false,useSystemFonts:false,disableFontFace:true});
 try{
  const doc=await task.promise,page=await doc.getPage(1);
  try{
   // RED witness for the previous display-intent implementation.
   assert.equal((await page.getAnnotations()).length,0);
   assert.equal((await page.getAnnotations({intent:'print'})).length,1);
   const current=await compactControlAnnotationBoxes(page);
   assert.equal(current.length,1);
   const r=[228.72795232865496,658.4807811757282,241.6892945878655,665.1681593951457];
   assert.ok(current.some(q=>Math.min(r[2],q[2])>Math.max(r[0],q[0])&&Math.min(r[3],q[3])>Math.max(r[1],q[1])));
  }finally{page.cleanup();}
 }finally{await task.destroy();}
});
test('compact export uses the existing lowercase hex edition, never reinterpreting it as bytes',async()=>{
 const raw=await (await import('node:fs/promises')).readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const start=raw.indexOf('    const editionHex=await digest;'),end=raw.indexOf('\n    const direct=',start);
 assert.ok(start>=0&&end>start);
 const actual=raw.slice(start,end)+'\nreturn exactEdition;';
 // This ordinary compact image has no reviewed BOM or TEL marker.
 // Exercise the actual updated export preamble, with the unrelated exact
 // source-role collaborators present and no fabricated admission.
 const run=await compileSourceExtraction({sourceURL:layoutFixtureSource,source:raw,body:actual,async:true,
  prelude:"const backgroundOrdinaryVisual=false,{digest}=ctx,uiLayoutPhase=phase=>{assertPhase(phase);},assertPhase=ctx.assertPhase,sections=[],previewPage=null,documentBuffer={byteLength:0},artworkControl={signal:null},artwork={stopped:()=>false},klaBoldRevisions=new WeakMap(),fo13Revisions=new WeakMap();"});
 const c=publicTechnicalImageClaims.find(x=>x.compactPaint);const phases=[],invoke=value=>run({digest:Promise.resolve(value),assertPhase:phase=>{assert.equal(phase,'ui-layout-atomic-intent-held');phases.push(phase);}});
 // Same old conversion defect as the ordinary image owner gate: a hex
 // identity is not the original SHA buffer and may never be converted again.
 assert.notEqual(Array.from(new Uint8Array(c.edition),v=>v.toString(16).padStart(2,'0')).join(''),c.edition);
 assert.equal(await invoke(c.edition),c.edition);
 assert.equal(exactPublicTechnicalImageClaim(await invoke(c.edition),c.page,c.rotation),c);
 for(const wrong of [null,undefined,{},new Uint8Array(32),c.edition.toUpperCase(),c.edition.slice(1)])
  assert.equal(await invoke(wrong),null);
 assert.equal(phases.length,8,'the closed atomic intent observer sees every valid and malformed edition case');
});
