import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import covers from '../src/current-reviewed-cover-graphic-source.json' with {type:'json'};
import photos from '../src/current-photo-source-reading-a1-third.json' with {type:'json'};
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readFileSync} from 'node:fs';
const catalog=JSON.parse(readFileSync(new URL('../src/public-embedded-image-draft-catalog.json',import.meta.url),'utf8'));
const recovered=JSON.parse(readFileSync(new URL('../src/recovered-reviewed-preview-data.mjs',import.meta.url),'utf8').split('export default ')[1].trim().replace(/;$/u,''));
const omitted={...catalog,pages:[],assets:[],legacyWordmarkFullSourceReviews:[]};
const hook=registerHooks({load(url,context,next){if(url.endsWith('/public-embedded-image-draft-catalog.json'))return {format:'json',source:JSON.stringify(omitted),shortCircuit:true};if(url.endsWith('/recovered-reviewed-preview-data.mjs'))return {format:'module',source:'export default Object.freeze([]);',shortCircuit:true};return next(url,context);}});
const {readFreshReviewedGraphicSource}=await import('../src/fresh-reviewed-graphic-source.mjs');const {currentPhotoSourceDisposition}=await import('../src/retrospective-photo-reading.mjs');hook.deregister();const {currentRetrospectivePhotoExpectedReading,currentReviewedPhotoStatusExpectedReading}=await import('./clean-derived-current-source-proof.mjs');
function fresh(e){const p=packs.find(r=>r.rawSHA===e.edition),objects=e.owners??e.objects,sections=structuredClone(p.nativeSkeleton),raster=objects.map(o=>o.box.slice()),named=objects.map(o=>({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:o.box.slice()})),inventory={...e.inventory};let valid=true;
 const doc={fileDigest:e.edition,sections,rasterAt:()=>raster,namedRasterOwnersAt:()=>named,graphicInventoryAt:()=>inventory};
 return {req:{doc,page:e.page,bytes:e.sourceBytes,current:()=>valid,overridden:()=>false},named,raster,inventory,stop:()=>valid=false};}
test('all four independently observed exact cover original roles resolve in clean-derived package without the historical image catalogue',()=>{
 for(const e of covers.entries){
  const historical=catalog.pages.find(x=>x.edition===e.edition&&x.page===e.page);
  assert.ok(historical);assert.equal(historical.sourceOwners.length+(historical.additionalWordmarkSource?1:0),e.owners.length);
  for(const o of e.owners){const key='rgba:'+o.width+'x'+o.height+':'+o.rgbaSHA,match=x=>x?.operatorIndex===o.operatorIndex&&x.key===key&&JSON.stringify(x.box)===JSON.stringify(o.box);assert.ok(historical.sourceOwners.some(match)||match(historical.additionalWordmarkSource));}
  const f=fresh(e),q=readFreshReviewedGraphicSource(f.req);assert.ok(q?.current(),e.id);assert.deepEqual(q.section.lines.map((s,i)=>[s,q.section.result[i]]),e.expectedLabels);assert.equal(q.paintAuthority,false);assert.equal(q.saveAuthority,false);assert.equal(readFreshReviewedGraphicSource({...f.req,bytes:e.sourceBytes+1}),null);assert.equal(readFreshReviewedGraphicSource({...f.req,overridden:()=>true}),null);f.named[0].operatorIndex++;assert.equal(q.current(),false);assert.equal(readFreshReviewedGraphicSource(f.req),null);}
});
test('Fo31 page4 exact camera closure uses only verified original photo/no independent reading when old source archive omitted',()=>{
 const e=photos.entries.find(x=>x.id==='foamtec-31'&&x.page===4),r=recovered.find(x=>x.edition===e.edition&&x.page===e.page);assert.equal(r.cameraLiteralClosure.cameraLiteralOriginal.length,0);assert.equal(r.cameraLiteralClosure.photos[0].sourceCropRGBASHA,r.cameraLiteralClosure.photos[0].afterCropRGBASHA);
 const f=fresh(e),q=readFreshReviewedGraphicSource(f.req);assert.ok(q?.current());assert.equal(q.section.imageReview.labels,0);assert.equal(q.section.imageReview.images,1);assert.equal(q.paintAuthority,false);assert.equal(q.saveAuthority,false);f.named[0].operatorIndex++;assert.equal(q.current(),false);assert.equal(readFreshReviewedGraphicSource(f.req),null);
});

test('exact Fo26, Fo35 and Unity original no-independent-camera-reading source owners survive the clean public archive omission',()=>{
 for(const [id,page,count] of [['foamtec-26',2,2],['foamtec-35',2,5],['tel-unity-drm',2,5]]){
  const e=photos.entries.find(x=>x.id===id&&x.page===page),r=recovered.find(x=>x.edition===e.edition&&x.page===e.page),c=r.cameraLiteralClosure;
  assert.equal(c.cameraLiteralOriginal.length,0);assert.equal(c.photos.length,count);assert.ok(c.photos.every(x=>x.sourceCropRGBASHA===x.afterCropRGBASHA));
  assert.equal(c.sourcePhotoReview.length,e.objects.length);assert.ok(c.sourcePhotoReview.every((x,i)=>x.xref===e.objects[i].xref&&x.assetSHA===e.objects[i].rgbaSHA&&x.rawAssetSHA===e.objects[i].rawAssetSHA));
  const f=fresh(e),q=readFreshReviewedGraphicSource(f.req);
  assert.ok(q?.current(),id);assert.equal(q.section.imageReview.images,count);assert.equal(q.section.imageReview.labels,0);assert.equal(q.section.imageReview.unplaced,0);assert.equal(q.section.imageReview.graphicSourceUnknown,0);assert.equal(q.paintAuthority,false);assert.equal(q.saveAuthority,false);assert.equal(q.automaticStore,false);
  const exact=currentPhotoSourceDisposition(f.req.doc,page,e.sourceBytes,f.inventory);assert.ok(exact?.current());const expected=currentRetrospectivePhotoExpectedReading(r.image,exact);assert.deepEqual(expected.result,q.section.result,'old diagnostic note is not translated photo text');
  const foreign={...r.image,lines:['Chamber'],result:['腔室'],imageReview:{...r.image.imageReview,labels:1}};assert.equal(currentRetrospectivePhotoExpectedReading(foreign,exact),foreign);
  f.named[0].anchor[0]++;assert.equal(q.current(),false);assert.equal(readFreshReviewedGraphicSource(f.req),null);assert.equal(currentRetrospectivePhotoExpectedReading(r.image,exact),r.image);
 }
});

test('Arizona p4 exact original transparent annotation raster and two passive links survive archive omission', {skip:!process.env.ARIZONA_ORIGINAL}, async()=>{
 const {getDocument,OPS,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs'),{createHash}=await import('node:crypto'),{rasterBounds}=await import('../src/pdf-image-bounds.mjs'),{sourceGraphicInventory,readOrdinaryGraphicLinkSource}=await import('../src/source-graphic-inventory.mjs'),{extractNativePdfPageText}=await import('../src/native-page-text.mjs');
 const e=photos.entries.find(x=>x.id==='kla-arizona-p15'&&x.page===4),p=packs.find(r=>r.rawSHA===e.edition),r=recovered.find(x=>x.edition===e.edition&&x.page===4);
 const source=readFileSync(process.env.ARIZONA_ORIGINAL),edition=createHash('sha256').update(source).digest('hex');
 assert.equal(edition,e.edition);assert.equal(source.length,e.sourceBytes);assert.equal(r.photoOnly,true);assert.equal(r.graphics.length,0);assert.equal(r.image.imageReview.labels,0);assert.equal(e.objects[1].disposition,'fully-transparent-source-annotation-asset-no-visible-paint');
 const task=getDocument({data:new Uint8Array(source),verbosity:VerbosityLevel.ERRORS,disableFontFace:true,fontExtraProperties:true});
 try{
  const pdf=await task.promise,pg=await pdf.getPage(4),raw=await pg.getTextContent(),list=await pg.getOperatorList(),annotations=await pg.getAnnotations({intent:'any'}),view=pg.getViewport({scale:1}),{section}=await extractNativePdfPageText({pg,raw,view,p:4,OPS,operatorList:list}),receipts=[],named=[],rasters=rasterBounds(list,OPS,{onRasterPaint:x=>receipts.push(x),onUprightNamed:x=>named.push(x)}),inventory=sourceGraphicInventory(list,OPS,rasters,receipts,annotations.length,{items:raw.items,viewBox:view.viewBox,rotation:view.rotation,annotations,edition,page:4});
  assert.deepEqual(inventory,e.inventory);assert.equal(readOrdinaryGraphicLinkSource(inventory,edition,4)?.linkCount,2);
  const doc={fileDigest:edition,sections:Array.from({length:p.pages},(_,i)=>i===3?section:null),graphicInventoryAt:()=>inventory,rasterAt:()=>rasters,namedRasterOwnersAt:()=>named},req={doc,page:4,bytes:source.length,current:()=>true,overridden:()=>false};
  const q=readFreshReviewedGraphicSource(req),proof=currentPhotoSourceDisposition(doc,4,source.length,inventory);
  assert.ok(proof?.current());assert.equal(proof.sourceTransparentAnnotationOwner,true);assert.ok(q?.current());assert.equal(q.section.imageReview.labels,0);assert.equal(q.section.imageReview.images,2);assert.equal(q.section.imageReview.graphicSourceUnknown,0);assert.equal(q.paintAuthority,false);assert.equal(q.saveAuthority,false);
  assert.deepEqual(currentRetrospectivePhotoExpectedReading(p.images[3],proof).result,q.section.result);
  assert.equal(currentPhotoSourceDisposition({...doc,graphicInventoryAt:()=>({...inventory})},4,source.length,{...inventory}),null);
  annotations[0].rect[0]++;assert.equal(proof.current(),false);assert.equal(q.current(),false);assert.equal(currentPhotoSourceDisposition(doc,4,source.length,inventory),null);
 }finally{await task.destroy();}
});

test('R17 exact current photo status for Fo10, Fo23, Fo26 and Fo34: no independent readable photo text, not old unverified note',()=>{
 for(const [id,page,count] of [['foamtec-10',6,2],['foamtec-23',3,4],['foamtec-26',3,2],['foamtec-34',3,2]]){
  const e=photos.entries.find(x=>x.id===id&&x.page===page),p=packs.find(x=>x.rawSHA===e.edition),image=p.images[page-1],f=fresh(e),photo=currentPhotoSourceDisposition(f.req.doc,page,e.sourceBytes,f.inventory),scope={doc:f.req.doc,page,bytes:e.sourceBytes,photo};
  assert.ok(photo?.current());assert.equal(photo.reviewedCount,count);assert.equal(photo.printedLiteralRows,undefined);
  const actual=readFreshReviewedGraphicSource(f.req);assert.ok(actual?.current());assert.deepEqual(actual.section.result,['已核對原照片可辨內容，保留原圖。']);
  assert.deepEqual(currentReviewedPhotoStatusExpectedReading(image,scope).result,actual.section.result);
  const changed={...image,result:['未知照片內容']};assert.equal(currentReviewedPhotoStatusExpectedReading(changed,scope),changed);
  const wrong={...image,imageReview:{...image.imageReview,images:count+1}};assert.equal(currentReviewedPhotoStatusExpectedReading(wrong,scope),wrong);
  const label={...image,lines:['Chamber'],result:['腔室'],imageReview:{...image.imageReview,labels:1}};assert.equal(currentReviewedPhotoStatusExpectedReading(label,scope),label);
  f.named[0].anchor[0]++;assert.equal(photo.current(),false);assert.equal(currentReviewedPhotoStatusExpectedReading(image,scope),image);
 }
});
