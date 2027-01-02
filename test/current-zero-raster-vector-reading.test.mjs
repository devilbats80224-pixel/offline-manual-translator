import test from 'node:test';
import assert from 'node:assert/strict';
import {OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import records from '../src/current-zero-raster-vector-reading.json' with {type:'json'};
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import fixture from './current-zero-raster-vector-source-fixture.json' with {type:'json'};
import {boundedSourceSHA256 as hash} from '../src/bounded-source-sha.mjs';
import {sourceGraphicInventory,readZeroRasterVectorFingerprint} from '../src/source-graphic-inventory.mjs';
import {readReviewedZeroRasterVectorDisposition,clearReviewedZeroRasterVectorImageReview,matchesReviewedReticleDiagramSource} from '../src/current-zero-raster-vector-reading.mjs';
test('Reviewed unannotated and navigation-only decoration source records bind current native rows; no complex graphics, old OCR text or approval',()=>{
 assert.equal(new Set(records.entries.map(r=>r.edition+':'+r.page)).size,records.entries.length);
 for(const row of records.entries){const p=packs.find(p=>p.id===row.id);assert.equal(p.rawSHA,row.edition);assert.equal(p.rawBytes,row.sourceBytes);assert.equal(hash(JSON.stringify(p.body[row.page-1].lines)),row.nativeSourceRowsSHA);assert.equal(p.images[row.page-1].imageReview.labels,0);assert.equal(row.sourceOnly,true);for(const k of ['paintAuthority','saveAuthority','semanticApproved','automaticStore'])assert.equal(row[k],false);}
 for(const [id,page] of [['asml-cornell-stepper-training',13],['amat-wxp-wxz-correct',7]])assert.equal(records.entries.some(q=>q.id===id&&q.page===page),false);
});
test('actual RIT reticle diagram source role is exact and requires a private live source inventory, not generic zero-raster clearance',async()=>{const p=packs.find(x=>x.id==='rit-asml'),e=records.entries.find(q=>q.id===p.id&&q.page===2);assert.equal(e.disposition,'native-reticle-diagram-archive-only');assert.equal(e.diagramReview.sourceCropSHA,e.diagramReview.afterCropSHA);assert.equal(e.diagramReview.translatableNativeLabelCount,3);const expected={pathSHA:e.pathSHA,pathCount:e.pathCount,rawSourceSHA:'a'.repeat(64)};assert.equal(matchesReviewedReticleDiagramSource(e,expected),true);assert.equal(matchesReviewedReticleDiagramSource(e,{...expected,pathSHA:'0'.repeat(64)}),false);assert.equal(matchesReviewedReticleDiagramSource(e,{...expected,rawSourceSHA:null}),false);assert.equal(matchesReviewedReticleDiagramSource({...e,vectorRoles:{...e.vectorRoles,allReadableDiagramLabelsNative:false}},expected),false);assert.equal(readReviewedZeroRasterVectorDisposition({fileDigest:p.rawSHA,sections:p.nativeSkeleton,graphicInventoryAt:()=>null},2,{bytes:p.rawBytes}),null);const {readRetainedSearchablePage}=await import('../src/retained-searchable-archive.mjs');const q=readRetainedSearchablePage(p,2);assert.ok(q);assert.equal(q.record.graphics.reticleDiagramProofSHA,hash(JSON.stringify(e.diagramReview)));assert.equal(q.record.saveAuthority,false);const {readEarlyBundledDraft,readBundledCompletedVisualFrame}=await import('../src/reviewed-results-pack.mjs'),{createCanvas,loadImage}=await import('@napi-rs/canvas'),{createHash}=await import('node:crypto');const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),f=await readBundledCompletedVisualFrame(prior,2,{body:prior.body[1],image:prior.images[1],geometry:p.nativeSkeleton[1].view,current:()=>true});assert.ok(f?.current());const [l,t,r,b]=e.diagramReview.rect;for(const png of [f.before,f.after]){const im=await loadImage(Buffer.from(png)),canvas=createCanvas(f.width,f.height),ctx=canvas.getContext('2d');ctx.drawImage(im,0,0);assert.equal(createHash('sha256').update(ctx.getImageData(l,t,r-l,b-t).data).digest('hex'),e.diagramReview.sourceCropSHA);}});
test('exact MIT actual source-only path clears historical empty source scope, never altered or observed OCR',()=>{
 const p=packs.find(p=>p.id==='mit-lam-rainbow'),row=records.entries.find(q=>q.id===p.id&&q.page===2),section=structuredClone(p.nativeSkeleton[1]),old=structuredClone(p.images[1]);
 const create=(paths=fixture.paths,items=fixture.items,raster=[],ann=0)=>sourceGraphicInventory({fnArray:paths.map(()=>OPS.constructPath),argsArray:paths.map(q=>[q.paint,q.coords.map(x=>Float32Array.from(x)),Float32Array.from(q.bounds)])},OPS,raster,[],ann,{items,viewBox:fixture.viewBox,rotation:fixture.rotation});
 const inventory=create(),stamp=readZeroRasterVectorFingerprint(inventory);assert.equal(stamp.pathSHA,row.pathSHA);assert.equal(stamp.rawSourceSHA,row.rawSourceSHA);
 // Use the exact actual source inventory fixture and current known native rows,
 // not a fabricated source fingerprint or recognized text count.
 let currentInventory=inventory;const doc={fileDigest:p.rawSHA,sections:[{},section],graphicInventoryAt:n=>n===2?currentInventory:null};
 const proof=readReviewedZeroRasterVectorDisposition(doc,2,{bytes:p.rawBytes});assert.ok(proof?.current());assert.equal(proof.reviewedCount,0);
 const cleared=clearReviewedZeroRasterVectorImageReview(old,proof);assert.deepEqual(cleared.lines,['本頁無可確認的圖中文字。']);assert.equal(cleared.imageReview.uncertain,0);assert.equal(cleared.imageReview.graphicSourceUnknown,0);
 for(const mutate of [s=>s.imageReview.labels=1,s=>s.unresolved[0]=true,s=>s.publicImageOcrObservations=[{text:'x'}],s=>s.lines[1]='unknown actual text',s=>s.result[0]='actual reading must remain',s=>s.label='PDF 第 1 頁 · 圖片辨識待校（0 段）',s=>s.labelBoxes=[{i:0,box:[0,0,1,1]}]]){const wrong=structuredClone(old);mutate(wrong);assert.equal(clearReviewedZeroRasterVectorImageReview(wrong,proof),null);}
 assert.equal(clearReviewedZeroRasterVectorImageReview(old,{...proof}),null);assert.equal(readReviewedZeroRasterVectorDisposition(doc,2,{bytes:p.rawBytes+1}),null);
 const changed=structuredClone(fixture.paths);changed[0].bounds[0]++;currentInventory=create(changed);assert.equal(readReviewedZeroRasterVectorDisposition(doc,2,{bytes:p.rawBytes}),null);assert.equal(proof.current(),false);
 currentInventory=create(fixture.paths,fixture.items,[],1);assert.equal(readReviewedZeroRasterVectorDisposition(doc,2,{bytes:p.rawBytes}),null);
 currentInventory={...inventory};assert.equal(readReviewedZeroRasterVectorDisposition(doc,2,{bytes:p.rawBytes}),null);
 currentInventory=inventory;section.units[0].orig+='改';assert.equal(readReviewedZeroRasterVectorDisposition(doc,2,{bytes:p.rawBytes}),null);
});
test('ordinary actual restore route consumes the exact current zero-raster source review before any other image work',async()=>{
 const {readFileSync}=await import('node:fs'),{clearNativeDecorationOnlyImageReview,noConfirmedImageText}=await import('../src/image-review.mjs');
 const p=packs.find(p=>p.id==='mit-lam-rainbow'),section=structuredClone(p.nativeSkeleton[1]),old=structuredClone(p.images[1]);
 const inventory=sourceGraphicInventory({fnArray:fixture.paths.map(()=>OPS.constructPath),argsArray:fixture.paths.map(q=>[q.paint,q.coords.map(x=>Float32Array.from(x)),Float32Array.from(q.bounds)])},OPS,[],[],0,{items:fixture.items,viewBox:fixture.viewBox,rotation:fixture.rotation});
 const doc={fileDigest:p.rawSHA,sections:[{},section],graphicInventoryAt:n=>n===2?inventory:null},job={doc,file:{size:p.rawBytes}};
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8'),from=app.indexOf('async function revalidatePublicImageSaved('),to=app.indexOf('async function scanImageRange(',from);
 const bindings={clearNativeDecorationOnlyImageReview,noConfirmedImageText,readReviewedZeroRasterVectorDisposition,clearReviewedZeroRasterVectorImageReview,readRetrospectiveReviewedPhotoDisposition:()=>null,bulkClaimAt:()=>[],isPublicTechnicalImagePage:()=>false,graphicSourceUnknownAt:()=>0};
 const actual=new Function(...Object.keys(bindings),app.slice(from,to)+'return revalidatePublicImageSaved;')(...Object.values(bindings));
 const after=await actual(job,2,old,new Map());assert.equal(after.imageReview.graphicSourceUnknown,0);assert.equal(after.imageReview.uncertain,0);assert.deepEqual(after.lines,[noConfirmedImageText]);assert.notEqual(after,old);
 const changed=structuredClone(old);changed.imageReview.labels=1;assert.equal(await actual(job,2,changed,new Map()),changed);
});

const retained=process.env.FO16_RESOURCE_FIXTURE;
test('four actual reviewed link-only vector pages retain exact 15 navigation source owners, never strict passive authority',{skip:!retained},async()=>{
 const {readFile}=await import('node:fs/promises'),{dirname,join}=await import('node:path'),{createHash}=await import('node:crypto'),{getDocument,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs'),{extractNativePdfPageText}=await import('../src/native-page-text.mjs'),{capturePassivePreviewLinkScopes,captureOrdinaryUnpaintedLinkSource}=await import('../src/passive-preview-link-scope.mjs');
 const entries=records.entries.filter(e=>e.annotationLinks);let links=0;
 for(const e of entries){const bytes=new Uint8Array(await readFile(join(dirname(retained),e.id+'.pdf')));assert.equal(createHash('sha256').update(bytes).digest('hex'),e.edition);
  const task=getDocument({data:bytes,disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
  try{const pdf=await task.promise,pg=await pdf.getPage(e.page),annotations=await pg.getAnnotations({intent:'any'}),raw=await pg.getTextContent(),list=await pg.getOperatorList(),view=pg.getViewport({scale:1}),{section}=await extractNativePdfPageText({pg,raw,view,p:e.page,OPS});
   assert.equal(capturePassivePreviewLinkScopes(annotations,view.viewBox),null,'strict passive policy stays unchanged');
   const proof=captureOrdinaryUnpaintedLinkSource(annotations,view.viewBox,raw.items);assert.equal(proof.linkSHA,e.annotationLinks.linkSHA);assert.equal(proof.linkCount,e.annotationLinks.linkCount);links+=proof.linkCount;
   for(const a of annotations)if(a.dest){const i=await pdf.getPageIndex(a.dest[0]);assert.ok(i>=0&&i<pdf.numPages);}
   const inv=sourceGraphicInventory(list,OPS,[],[],annotations.length,{items:raw.items,viewBox:view.viewBox,rotation:view.rotation,annotations});assert.equal(inv.annotation,true);assert.equal(inv.annotationCount,annotations.length);
   let inventory=inv;const sections=Array.from({length:pdf.numPages},()=>({}));sections[e.page-1]=section;const doc={fileDigest:e.edition,sections,graphicInventoryAt:()=>inventory};
   const review=readReviewedZeroRasterVectorDisposition(doc,e.page,{bytes:e.sourceBytes});assert.ok(review?.current(),e.id+':'+e.page);assert.equal(review.paintAuthority,false);assert.equal(review.saveAuthority,false);
   const old=structuredClone(packs.find(p=>p.id===e.id).images[e.page-1]),cleared=clearReviewedZeroRasterVectorImageReview(old,review);assert.equal(cleared.imageReview.graphicSourceUnknown,0);
   const original=annotations[0].rect[0];annotations[0].rect[0]+=.01;assert.equal(proof.current(),false);assert.equal(review.current(),false);annotations[0].rect[0]=original;assert.equal(review.current(),false);
   const fake=structuredClone(annotations);fake[0].hasAppearance=true;assert.equal(captureOrdinaryUnpaintedLinkSource(fake,view.viewBox,raw.items),null);
   fake[0].hasAppearance=false;fake[0].url='javascript:alert(1)';fake[0].unsafeUrl=fake[0].url;delete fake[0].dest;assert.equal(captureOrdinaryUnpaintedLinkSource(fake,view.viewBox,raw.items),null);
   inventory={...inv};assert.equal(readReviewedZeroRasterVectorDisposition(doc,e.page,{bytes:e.sourceBytes}),null);
  }finally{await task.destroy();}
 }
 assert.equal(links,15);
});
test('actual TEOS page 8 full 130 native table/arrow vector source, zero raster, clears only the old empty graphic source hold',{skip:!retained},async()=>{
 const {readFile}=await import('node:fs/promises'),{dirname,join}=await import('node:path'),{createHash}=await import('node:crypto'),{getDocument,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs'),{extractNativePdfPageText}=await import('../src/native-page-text.mjs');
 const p=packs.find(x=>x.id==='amat-p5000-rit-teos'),bytes=new Uint8Array(await readFile(join(dirname(retained),p.id+'.pdf')));assert.equal(createHash('sha256').update(bytes).digest('hex'),p.rawSHA);
 const task=getDocument({data:bytes,disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
 try{const pdf=await task.promise,pg=await pdf.getPage(8),annotations=await pg.getAnnotations({intent:'any'}),raw=await pg.getTextContent(),list=await pg.getOperatorList(),view=pg.getViewport({scale:1}),{section}=await extractNativePdfPageText({pg,raw,view,p:8,OPS});
  assert.equal(annotations.length,0);const inv=sourceGraphicInventory(list,OPS,[],[],0,{items:raw.items,viewBox:view.viewBox,rotation:view.rotation,annotations});
  const stamp=readZeroRasterVectorFingerprint(inv);assert.equal(stamp.pathCount,130);assert.equal(stamp.pathSHA,'2eb3189610a55293cc4c90609339c275c0d7530eccc39a7529ed08c718329cd7');assert.equal(stamp.rawSourceSHA,'46b9ff070017ec654a69e9a5daccbc0ae3532264a155fb1735d80050a6315467');
  const sections=Array.from({length:p.pages},()=>({}));sections[7]=section;let current=inv;const doc={fileDigest:p.rawSHA,sections,graphicInventoryAt:()=>current},old=p.images[7],proof=readReviewedZeroRasterVectorDisposition(doc,8,{bytes:p.rawBytes});
  assert.ok(proof?.current());assert.equal(clearReviewedZeroRasterVectorImageReview(old,proof).imageReview.graphicSourceUnknown,0);assert.equal(old.imageReview.graphicSourceUnknown,1);assert.equal(proof.paintAuthority,false);assert.equal(proof.saveAuthority,false);
  assert.equal(hash(JSON.stringify(section.units.map(u=>u.orig))),'8a9e16a1b9e7ea00076afde7f940c179b50688252e26a27b1e9a77a7b108ee83');
  assert.equal(section.units[19].orig,'7 APPROPRIATE USES OF THE TOOL');assert.match(section.units[20].orig,/^7\.1 /);
  const clone=JSON.parse(JSON.stringify(section)),fakeSections=sections.slice();fakeSections[7]=clone;assert.equal(readReviewedZeroRasterVectorDisposition({...doc,sections:fakeSections},8,{bytes:p.rawBytes}),null,'unbound identical current text is not recovered owner proof');
  assert.equal(readReviewedZeroRasterVectorDisposition({...doc,fileDigest:'f'.repeat(64)},8,{bytes:p.rawBytes}),null);
  const changed=structuredClone(old);changed.imageReview.labels=1;assert.equal(clearReviewedZeroRasterVectorImageReview(changed,proof),null);
  const box=section.units[19].boxes[0],x=box.x;box.x+=1;assert.equal(proof.current(),false,'actual changed recovered geometry cannot retain source review');box.x=x;assert.equal(proof.current(),false,'rejected proof never revives');
  current={...inv};assert.equal(readReviewedZeroRasterVectorDisposition(doc,8,{bytes:p.rawBytes}),null);
 }finally{await task.destroy();}
});

test('actual TEOS page 5 has only native clipping, outline frame and an authored nontext arrow',{skip:!process.env.RIT_NUMBERED_SOURCE},async()=>{
 const {readFile}=await import('node:fs/promises'),{createHash}=await import('node:crypto'),{getDocument,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs'),{extractNativePdfPageText}=await import('../src/native-page-text.mjs');
 const p=packs.find(q=>q.id==='amat-p5000-rit-teos'),bytes=new Uint8Array(await readFile(process.env.RIT_NUMBERED_SOURCE));assert.equal(createHash('sha256').update(bytes).digest('hex'),p.rawSHA);
 const task=getDocument({data:bytes,verbosity:VerbosityLevel.ERRORS});
 try{const pdf=await task.promise,pg=await pdf.getPage(5),annotations=await pg.getAnnotations({intent:'any'}),raw=await pg.getTextContent(),list=await pg.getOperatorList(),view=pg.getViewport({scale:1}),{section}=await extractNativePdfPageText({pg,raw,view,p:5,OPS});
  const inv=sourceGraphicInventory(list,OPS,[],[],annotations.length,{items:raw.items,viewBox:view.viewBox,rotation:view.rotation,annotations});
  const stamp=readZeroRasterVectorFingerprint(inv);assert.equal(stamp.pathCount,3);assert.equal(stamp.pathSHA,'0fa7591cdd388ce9eb7b03ae35461a5f2e606f3ff0bec61b9fb68ae29dd2e93b');
  const sections=Array.from({length:p.pages},()=>({}));sections[4]=section;const doc={fileDigest:p.rawSHA,sections,graphicInventoryAt:()=>inv};
  const proof=readReviewedZeroRasterVectorDisposition(doc,5,{bytes:p.rawBytes});assert.ok(proof?.current());assert.equal(proof.paintAuthority,false);assert.equal(proof.saveAuthority,false);
  assert.equal(clearReviewedZeroRasterVectorImageReview(p.images[4],proof).imageReview.graphicSourceUnknown,0);
  const altered=structuredClone(p.images[4]);altered.imageReview.labels=1;assert.equal(clearReviewedZeroRasterVectorImageReview(altered,proof),null);
  const stale={...section,units:section.units.map(u=>({...u}))};stale.units[0].orig+=' stale';stale.units[0].text=stale.units[0].orig;sections[4]=stale;assert.equal(proof.current(),false);assert.equal(readReviewedZeroRasterVectorDisposition(doc,5,{bytes:p.rawBytes}),null);
 }finally{await task.destroy();}
});

test('current original numbered RIT and TEOS vector pages rebind existing zero-raster proof without replaying an old frame',{skip:!process.env.RETAINED_SEVENTH_FIXTURES},async()=>{
 const {readFile}=await import('node:fs/promises'),{createHash}=await import('node:crypto'),{getDocument,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs'),{extractNativePdfPageText}=await import('../src/native-page-text.mjs');
 const {captureCurrentAuthoredOutlineSource}=await import('../src/exact-authored-tail-variant.mjs');
 for(const [id,pages] of [['rit-asml',[3,6,7,8,9,10]],['amat-p5000-rit-teos',[1,6]]]){
  const p=packs.find(q=>q.id===id),bytes=new Uint8Array(await readFile(process.env.RETAINED_SEVENTH_FIXTURES+'/'+id+'.pdf'));assert.equal(createHash('sha256').update(bytes).digest('hex'),p.rawSHA);
  const task=getDocument({data:bytes,disableFontFace:false,useSystemFonts:true,fontExtraProperties:true,verbosity:VerbosityLevel.ERRORS});
  try{
   const pdf=await task.promise,sections=Array.from({length:p.pages},()=>({})),inventories=new Map(),doc={fileDigest:p.rawSHA,sections,graphicInventoryAt:n=>inventories.get(n)};
   for(const page of pages){
    const e=records.entries.find(r=>r.id===id&&r.page===page),pg=await pdf.getPage(page),raw=await pg.getTextContent(),view=pg.getViewport({scale:1}),annotations=await pg.getAnnotations({intent:'any'}),list=await pg.getOperatorList(),{section}=await extractNativePdfPageText({pg,raw,view,p:page,OPS});
    const inventory=sourceGraphicInventory(list,OPS,[],[],annotations.length,{items:raw.items,viewBox:view.viewBox,rotation:view.rotation,annotations});
    sections[page-1]=section;inventories.set(page,inventory);
    const outline=captureCurrentAuthoredOutlineSource({edition:p.rawSHA,page,section});assert.ok(outline?.current(),id+':'+page+' original outline ownership');assert.equal(outline.oldSourceSHA,e.nativeSourceRowsSHA);assert.equal(outline.currentSourceSHA,e.recoveredOutlineSourceSHA);
    const proof=readReviewedZeroRasterVectorDisposition(doc,page,{bytes:p.rawBytes});assert.ok(proof?.current(),id+':'+page+' current vector source');assert.equal(proof.paintAuthority,false);assert.equal(proof.saveAuthority,false);
    const corrected=clearReviewedZeroRasterVectorImageReview(p.images[page-1],proof);assert.equal(corrected?.imageReview.graphicSourceUnknown,0);
    const foreign={...p.images[page-1],imageReview:{...p.images[page-1].imageReview,labels:1}};assert.equal(clearReviewedZeroRasterVectorImageReview(foreign,proof),null);
    const u=section.units[0],o=u.orig,t=u.text;u.orig=u.text=o+' altered';assert.equal(proof.current(),false);u.orig=o;u.text=t;assert.equal(proof.current(),false,'rejected source proof cannot revive');
   }
  }finally{await task.destroy();}
 }
});
test('fresh ordinary source-only zero-raster disposition runs before historical unknown reuse and retains live private source',async()=>{
 const {hasFreshReviewedGraphicSourcePage,readFreshReviewedGraphicSource,readFreshReviewedGraphicSourceCoverage}=await import('../src/fresh-reviewed-graphic-source.mjs');
 const p=packs.find(p=>p.id==='mit-lam-rainbow'),section=structuredClone(p.nativeSkeleton[1]),revision=['current-source'];
 const inventory=sourceGraphicInventory({fnArray:fixture.paths.map(()=>OPS.constructPath),argsArray:fixture.paths.map(q=>[q.paint,q.coords.map(x=>Float32Array.from(x)),Float32Array.from(q.bounds)])},OPS,[],[],0,{items:fixture.items,viewBox:fixture.viewBox,rotation:fixture.rotation});
 const doc={fileDigest:p.rawSHA,sections:[{},section],graphicInventoryAt:n=>n===2?inventory:null};
 const req={doc,page:2,bytes:p.rawBytes,current:()=>true,overridden:()=>false,revision};
 assert.equal(hasFreshReviewedGraphicSourcePage(p.rawSHA,2),true);
 assert.equal(hasFreshReviewedGraphicSourcePage(packs.find(q=>q.id==='rit-asml').rawSHA,2),true);
 const result=readFreshReviewedGraphicSource(req);assert.ok(result?.current());
 assert.equal(result.section.imageReview.graphicSourceUnknown,0);assert.equal(result.saveAuthority,false);assert.equal(result.paintAuthority,false);
 assert.deepEqual(readFreshReviewedGraphicSourceCoverage(result.section,{doc,page:2,revision}).rows,[]);
 assert.equal(readFreshReviewedGraphicSource({...req,bytes:p.rawBytes+1}),null);
 assert.equal(readFreshReviewedGraphicSource({...req,doc:{...doc,graphicInventoryAt:()=>({...inventory})}}),null);
 section.units[0].orig+=' altered';assert.equal(result.current(),false);assert.equal(readFreshReviewedGraphicSource(req),null);
});

test('actual Fo17 verified decoration-only source uses the existing approved note, not a broader diagram or unknown note',{skip:!process.env.RETAINED_SEVENTH_FIXTURES},async()=>{
 const {readFile}=await import('node:fs/promises'),{createHash}=await import('node:crypto'),{getDocument,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs'),{extractNativePdfPageText}=await import('../src/native-page-text.mjs'),{readFreshReviewedGraphicSource}=await import('../src/fresh-reviewed-graphic-source.mjs');
 const p=packs.find(q=>q.id==='foamtec-17'),page=4,bytes=new Uint8Array(await readFile(process.env.RETAINED_SEVENTH_FIXTURES+'/foamtec-17.pdf'));assert.equal(createHash('sha256').update(bytes).digest('hex'),p.rawSHA);
 const task=getDocument({data:bytes,disableFontFace:false,useSystemFonts:true,fontExtraProperties:true,verbosity:VerbosityLevel.ERRORS});
 try{const pdf=await task.promise,pg=await pdf.getPage(page),raw=await pg.getTextContent(),list=await pg.getOperatorList(),view=pg.getViewport({scale:1}),annotations=await pg.getAnnotations({intent:'any'}),{section}=await extractNativePdfPageText({pg,raw,view,p:page,OPS});
 const inv=sourceGraphicInventory(list,OPS,[],[],annotations.length,{items:raw.items,viewBox:view.viewBox,rotation:view.rotation,annotations});
 const sections=Array.from({length:p.pages},()=>({}));sections[page-1]=section;
 let currentInventory=inv;
 const doc={fileDigest:p.rawSHA,sections,graphicInventoryAt:i=>i===page?currentInventory:null};
 const zero=readReviewedZeroRasterVectorDisposition(doc,page,{bytes:p.rawBytes});assert.ok(zero?.current());assert.equal(zero.currentReticleDiagramSourceOnly,undefined);
 const fresh=()=>readFreshReviewedGraphicSource({doc,page,bytes:p.rawBytes,current:()=>true,overridden:()=>false});
 const verified=fresh(),retained=clearReviewedZeroRasterVectorImageReview(p.images[page-1],zero);assert.ok(verified?.current());assert.ok(retained);assert.deepEqual(verified.section.result,retained.result);assert.equal(hash(verified.section.result[0]),'901bddf213decb0ca7b90b374f4bae4112b3523dfe5e5589a1949d35cb579ea6');
 assert.equal(verified.paintAuthority,false);assert.equal(verified.saveAuthority,false);assert.equal(verified.automaticStore,false);
 currentInventory={...inv};assert.equal(verified.current(),false);assert.equal(fresh(),null);
 currentInventory=inv;section.units[0].orig+=' stale';assert.equal(fresh(),null);
 }finally{await task.destroy();}
});
