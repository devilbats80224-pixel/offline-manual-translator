import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import catalogue from '../src/public-embedded-image-draft-catalog.json' with {type:'json'};
import a1 from '../src/current-photo-source-reading-a1.json' with {type:'json'};
import a2 from '../src/current-photo-source-reading-a1-second.json' with {type:'json'};
import a3 from '../src/current-photo-source-reading-a1-third.json' with {type:'json'};
import camera from '../src/current-camera-source-corrections.json' with {type:'json'};
import contam from '../src/current-photo-native-contamination-corrections.json' with {type:'json'};
import cover from '../src/current-reviewed-cover-graphic-source.json' with {type:'json'};
import recovered from '../src/recovered-reviewed-preview-data.mjs';
import * as fresh from '../src/fresh-reviewed-graphic-source.mjs';
const sources=[...a1.entries,...a2.entries,...a3.entries,...camera.entries.map(e=>e.sourceRecord),...contam.entries.map(e=>e.sourceRecord)];
function fixture(id,page=1){const p=packs.find(x=>x.id===id),source=catalogue.legacyWordmarkFullSourceReviews.find(x=>x.edition===p.rawSHA&&x.page===page)??sources.find(x=>x.edition===p.rawSHA&&x.page===page)??cover.entries.find(x=>x.edition===p.rawSHA&&x.page===page),owners=source.owners??source.objects;
 const sections=structuredClone(p.nativeSkeleton),raster=owners.map(r=>r.box.slice()),named=owners.map(o=>({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:o.box.slice()})),inventory={...source.inventory};
 const doc={fileDigest:p.rawSHA,sections,rasterAt:()=>raster,namedRasterOwnersAt:()=>named,graphicInventoryAt:()=>inventory};let live=true;const req={doc,page,bytes:p.rawBytes,current:()=>live,overridden:()=>false};return{req,doc,source,raster,named,inventory,stop:()=>live=false};}
test('fresh complete reviewed original owner source corrects corrupt wordmark and packaging OCR, without translated frame or placement grants',()=>{
 for(const id of ['foamtec-25','foamtec-26','foamtec-27','foamtec-29','foamtec-30','foamtec-31']){
  const x=fixture(id),r=fresh.readFreshReviewedGraphicSource(x.req);assert.ok(r?.current(),id);const s=r.section;
  const count=['foamtec-26','foamtec-27'].includes(id)?11:3;
  assert.equal(s.lines.length,count,id);assert.deepEqual(s.lines.slice(-3),['Foamtec International','Wilshire Contamination Control Division','cleaning critical surfaces']);assert.equal(s.imageReview.unplaced,count);
  assert.equal(s.imageReview.graphicSourceUnknown,0);assert.ok(s.unresolved.every(v=>!v));assert.equal(r.paintAuthority,false);assert.equal(r.saveAuthority,false);assert.equal(s.labelBoxes,undefined);
  if(count===11)assert.deepEqual(s.lines.slice(0,8),['MiraWIPE Wiper','UltraSOLV Sponge','UltraSOLV ScrubPAD','Part No.','Desc.','Size','Qty','Lot Number']);
  assert.equal(fresh.readFreshReviewedGraphicSource({...x.req,overridden:()=>true}),null);
  assert.equal(fresh.readFreshReviewedGraphicSource({...x.req,bytes:x.req.bytes+1}),null);
  x.named[0].anchor[0]++;assert.equal(r.current(),false);x.named[0].anchor[0]--;assert.equal(r.current(),false);
 }
});
test('exact current camera and no-independent photo source skip duplicate OCR without copying historic output or inventing date digits',()=>{
 for(const [id,page,count]of [['foamtec-29',8,2],['foamtec-31',2,0]]){
  const x=fixture(id,page),r=fresh.readFreshReviewedGraphicSource(x.req);assert.ok(r?.current(),id);assert.equal(r.section.imageReview.labels,count);assert.equal(r.section.imageReview.unplaced,0);assert.equal(r.section.imageReview.graphicSourceUnknown,0);
  if(count)assert.deepEqual(r.section.lines,['FEB 28 2007','FEB']);assert.deepEqual(r.section.lines,r.section.result.map((s,i)=>count?s:r.section.lines[i]));x.stop();assert.equal(r.current(),false);
 }
});
test('actual scan range selects source-only fresh route before stale saved OCR; source coverage remains live after worker EOF',async()=>{
 const {readFile}=await import('node:fs/promises'),{prefetchImagePages}=await import('../src/image-prefetch.mjs'),{imageCoverage,uploadCoverage}=await import('../src/upload-coverage.mjs');
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),from=app.indexOf('async function scanImageRange('),to=app.indexOf('function appendImageSection(',from),x=fixture('foamtec-26');
 let epoch=0,glossary='default',scans=0;const correctionSet=[],terms=new Map(),job={doc:x.doc,file:{size:x.req.bytes},docConsumables:{},reviewedPhotoOnly:new Map(),reviewedWordmarks:new Map()};x.doc.scanIllustrations=()=>{scans++;return null;};
 const env={readFreshReviewedGraphicSource:fresh.readFreshReviewedGraphicSource,hasFreshReviewedGraphicSourcePage:fresh.hasFreshReviewedGraphicSourcePage,readBundledEmbeddedImageDraftPage:()=>{assert.fail('old damaged source OCR must not be selected');},termsFor:()=>terms,bulkSourceFence:()=>{const e=epoch;return {current:()=>e===epoch,overridden:()=>false}},reviewedMemoryOverridePresent:()=>false,activePrivateEntriesFor:()=>[],fileCorrectionScope:()=> 'scope',activeGlossary:()=>glossary,catalogStamp:()=>'',current:job,fullSopOffline:false,syntheticPublic:false,corrections:correctionSet,cancelled:false,
  $:id=>({value:id==='profile'?'auto':glossary,dataset:{}}),defaultTerms:()=> 'default',hasScopedCorrections:()=>false,memoryScopeFor:()=> 'scope',scopeFor:()=> 'scope',exactPrivateSlotsFor:()=>false,coverageRevision:()=>[glossary,epoch,correctionSet],reviewedNativeOcrPage:()=>false,isPublicTechnicalImagePage:()=>false,bulkClaimAt:()=>[],graphicSourceUnknownAt:()=>0,reviewedWordmarkPageMaySkipScan:()=>false};
 const scan=new Function(...Object.keys(env),app.slice(from,to)+'return scanImageRange;')(...Object.values(env)),controller=new AbortController(),done=Promise.withResolvers();
 const prefetch=prefetchImagePages(async emit=>{try{await scan(job,1,1,emit,()=>false,{signal:controller.signal});}finally{controller.abort();done.resolve();}},{owner:job});
 try{await done.promise;const data=await prefetch.take(1);assert.ok(data?.freshSourceReading?.current());assert.equal(data.savedSection,undefined);assert.equal(scans,0);
 const proof=data.freshSourceReading,coverage=imageCoverage(x.doc,1,proof.section,env.coverageRevision());assert.equal(coverage.length,11);assert.ok(coverage.every(r=>r.ownerBound===true&&r.placement==='reading-only'));assert.equal(imageCoverage(x.doc,1,proof.section,['foreign']),null);const count=uploadCoverage(x.doc,[],[proof.section],{revision:env.coverageRevision()});assert.equal(count.imageOwnerBound,11);assert.ok(count.graphicReadingReviewedPages.includes(1));assert.equal(count.visualAccepted,false);
 epoch++;assert.equal(proof.current(),false);assert.equal(imageCoverage(x.doc,1,proof.section,env.coverageRevision()),null);
 }finally{await prefetch.close();}
});
test('fresh measured package notes fit actual available adjacent geometry and reject occupied exterior',async()=>{
 const {createCanvas}=await import('@napi-rs/canvas'),{planMeasuredReviewedSourceNotes,composeAdjacentArtworkInk}=await import('../src/ordinary-adjacent-wordmark-visual.mjs');
 const x=fixture('foamtec-26'),r=fresh.readFreshReviewedGraphicSource(x.req),notes=fresh.readFreshReviewedGraphicNotes(r.section,{doc:x.doc,page:1}),group=notes.groups[0];assert.equal(group.rows.length,8);assert.equal(fresh.readFreshReviewedGraphicNotes(structuredClone(r.section),{doc:x.doc,page:1}),null);
 const anchor=[150,100,350,250],occupied=[anchor,[0,260,600,280],[0,70,600,90]],pageBounds=[0,0,600,300],canvas=createCanvas(1,1),ctx=canvas.getContext('2d'),proof={anchor,rows:group.rows,current:notes.current};
 const measure=(text,size)=>{ctx.font=size+'px sans-serif';return ctx.measureText(text);},plan=planMeasuredReviewedSourceNotes({proof,occupied,pageBounds,measure});assert.ok(plan);assert.deepEqual(plan.rows,group.rows);assert.ok(occupied.every(q=>!(q[0]<plan.box[2]&&plan.box[0]<q[2]&&q[1]<plan.box[3]&&plan.box[1]<q[3])));
 assert.equal(planMeasuredReviewedSourceNotes({proof,occupied:[pageBounds],pageBounds,measure}),null);
 const w=400,h=240,g=createCanvas(w,h).getContext('2d');g.font='13px sans-serif';g.fillStyle='black';g.textBaseline='middle';for(const [i,row]of group.rows.entries())g.fillText(row.translation,3,h*(i+.5)/group.rows.length);
 const prior=new Uint8ClampedArray(w*h*4).fill(255),original=prior.slice(),mask=g.getImageData(0,0,w,h).data,out=prior.slice();const a=composeAdjacentArtworkInk({prior,original,mask,out,width:w,height:h,lines:group.rows.length});assert.ok(a.counts?.every(n=>n>0));const at=mask.findIndex((v,i)=>i%4===3&&v>0);assert.ok(at>=0);original[at-3]=0;assert.equal(composeAdjacentArtworkInk({prior,original,mask,out,width:w,height:h,lines:group.rows.length}).held,'target-backing');
});

test('actual complete original cover and camera closure sources are fresh eligible without legacy OCR or prior target frame',()=>{
 for(const [id,page] of [['foamtec-03',1],['foamtec-23',1],['foamtec-28',1],['foamtec-01',6],['foamtec-07',4],['foamtec-07',8],['foamtec-07',14],['foamtec-23',3],['foamtec-26',2],['foamtec-26',3],['foamtec-26',5],['foamtec-29',3],['foamtec-29',4],['foamtec-29',9],['foamtec-29',10],['foamtec-31',3],['foamtec-31',4]]){
  const x=fixture(id,page),req={...x.req,revision:['verified']},r=fresh.readFreshReviewedGraphicSource(req);assert.ok(r?.current(),id+':'+page);assert.equal(r.section.imageReview.graphicSourceUnknown,0);assert.equal(r.paintAuthority,false);assert.equal(r.saveAuthority,false);
  if(x.source.expectedLabels){assert.deepEqual(r.section.lines.map((v,i)=>[v,r.section.result[i]]),x.source.expectedLabels);assert.equal(fresh.readFreshReviewedGraphicNotes(r.section,{doc:x.doc,page}).groups.length,0,'established product and wordmark physical renderers remain separate');}
  else {const q=recovered.find(q=>q.edition===x.doc.fileDigest&&q.page===page),marks=q.cameraLiteralClosure.cameraLiteralOriginal.map(v=>v.source);assert.deepEqual(r.section.lines.slice(0,marks.length),marks);assert.equal(r.section.imageReview.labels,marks.length);assert.equal(r.section.imageReview.unplaced,0);}
  const proof=fresh.readFreshReviewedGraphicSourceCoverage(r.section,{doc:x.doc,page,revision:req.revision});assert.ok(proof?.current());assert.equal(proof.reviewedCount,x.named.length);
  assert.equal(fresh.readFreshReviewedGraphicSource({...req,bytes:req.bytes+1}),null);x.named[0].anchor[0]++;assert.equal(r.current(),false);assert.equal(fresh.readFreshReviewedGraphicSource(req),null);
 }
});

test('fresh exact original graphic rows retain duplicate independent owners and source-pinned clipped labels without guessing',()=>{
 for(const [id,page] of [['foamtec-05',1],['foamtec-05',2],['foamtec-06',2],['foamtec-08',11],['foamtec-12',1],['foamtec-10',2],['foamtec-10',5],['foamtec-25',2],['foamtec-33',6]]){
  const x=fixture(id,page),p=fresh.readFreshReviewedGraphicSource(x.req);assert.ok(p?.current(),id+':'+page);
  const rows=x.source.sourceReviewEvidence.sourceGraphicRows;assert.deepEqual(p.section.lines,rows.map(r=>r.source));assert.deepEqual(p.section.result,rows.map(r=>r.target));assert.equal(p.section.imageReview.graphicSourceUnknown,0);
  const groups=fresh.readFreshReviewedGraphicNotes(p.section,{doc:x.doc,page}).groups;
  if(id==='foamtec-08'){assert.equal(groups.length,2);assert.equal(groups[0].rows[0].source,groups[1].rows[0].source);assert.notEqual(groups[0].operatorIndex,groups[1].operatorIndex);}
  assert.equal(fresh.readFreshReviewedGraphicSource({...x.req,overridden:()=>true}),null);x.raster[0][0]++;assert.equal(p.current(),false);
 }
});

test('indexed source resource identity verifies exact original streams without PDF.js image object and refuses foreign stream/owner',async()=>{
 const {PDFDocument,PDFName}=await import('pdf-lib'),{createHash}=await import('node:crypto'),{readExactIndexedAdjacentImageIdentity,readAdjacentRawImageIdentity}=await import('../src/reviewed-adjacent-wordmark.mjs');
 const N=PDFName.of,doc=await PDFDocument.create(),page=doc.addPage([100,100]),c=doc.context,H=x=>createHash('sha256').update(x).digest('hex'),indices=Uint8Array.of(0,1,2,3),palette=Uint8Array.from({length:768},(_,i)=>i%256),maskBytes=Uint8Array.of(255,0);
 const paletteRef=c.register(c.flateStream(palette)),maskRef=c.register(c.stream(maskBytes,{Subtype:N('Image'),Filter:N('CCITTFaxDecode'),ImageMask:true,BitsPerComponent:1,Width:2,Height:2,DecodeParms:{K:-1,Columns:2}})),imageRef=c.register(c.flateStream(indices,{Subtype:N('Image'),BitsPerComponent:8,Width:2,Height:2,ColorSpace:[N('Indexed'),N('DeviceRGB'),255,paletteRef],Mask:maskRef}));
 page.node.Resources().set(N('XObject'),c.obj({Im4:imageRef}));const bytes=await doc.save(),source=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),box=[10,10,30,30],placement={operatorIndex:7,width:2,height:2,anchor:box};
 const indexedProof={operatorIndex:7,resourceName:'Im4',originalXRef:imageRef.objectNumber,maskXRef:maskRef.objectNumber,paletteXRef:paletteRef.objectNumber,originalIndexedSHA:H(indices),maskSHA:H(maskBytes),paletteSHA:H(palette)};
 const args={source,page:1,placement,rawImage:null,raster:[box],indexedProof,current:()=>true};
 assert.equal(await readAdjacentRawImageIdentity(args),null);
 const out=await readExactIndexedAdjacentImageIdentity(args);assert.ok(out);assert.equal(out.assetSHA,indexedProof.originalIndexedSHA);
 for(const patch of [{maskSHA:'0'.repeat(64)},{paletteSHA:'0'.repeat(64)},{originalIndexedSHA:'0'.repeat(64)},{resourceName:'Other'},{operatorIndex:8},{originalXRef:maskRef.objectNumber}])assert.equal(await readExactIndexedAdjacentImageIdentity({...args,indexedProof:{...indexedProof,...patch}}),null);
 assert.equal(await readExactIndexedAdjacentImageIdentity({...args,rawImage:{width:2,height:2,ref:'99R'}}),null);assert.equal(await readExactIndexedAdjacentImageIdentity({...args,current:()=>false}),null);
});
test('fresh adjacent owner selection distinguishes actual same-size independent operators before painting',async()=>{
 const {readFile}=await import('node:fs/promises'),text=await readFile(new URL('../src/ordinary-adjacent-wordmark-visual.mjs',import.meta.url),'utf8');
 const a=text.indexOf('export function prepareOrdinaryFreshSourceNotesVisual('),b=text.indexOf('async function prepareOrdinaryAdjacentArtworkVisual(',a),groups=[{operatorIndex:153,width:20,height:10},{operatorIndex:161,width:20,height:10}],candidates=groups.map(x=>({...x}));
 const {planMeasuredReviewedSourceNotes}=await import('../src/ordinary-adjacent-wordmark-visual.mjs');
 const invoke=new Function('readFreshReviewedGraphicNotes','prepareOrdinaryAdjacentArtworkVisual','planMeasuredReviewedSourceNotes',text.slice(a,b).replace('export ','')+'return prepareOrdinaryFreshSourceNotesVisual;')(()=>({groups,current:()=>true}),(_args,policy)=>candidates.filter(x=>policy.dimensions(x.width,x.height)&&policy.ownerMatch(x)),planMeasuredReviewedSourceNotes);
 for(const g of groups)assert.deepEqual(invoke({operatorIndex:g.operatorIndex}),[g]);assert.match(text,/namedOrthogonalRasterPlacements\(list,OPS\)\.filter\(x=>policy\.dimensions\(x\.width,x\.height\)&&\(!policy\.ownerMatch\|\|policy\.ownerMatch\(x\)\)\)/u);
});

test('Fo26 source-owned packaging labels may use verified destination space larger than the photograph height',async()=>{
 const {createCanvas}=await import('@napi-rs/canvas'),{planMeasuredReviewedSourceNotes,composeAdjacentArtworkInk}=await import('../src/ordinary-adjacent-wordmark-visual.mjs');
 const x=fixture('foamtec-26'),r=fresh.readFreshReviewedGraphicSource(x.req),group=fresh.readFreshReviewedGraphicNotes(r.section,{doc:x.doc,page:1}).groups[0],anchor=[100,20,500,40],proof={anchor,rows:group.rows,current:r.current},pageBounds=[0,0,600,300],occupied=[anchor,[100,0,500,10]];
 const ctx=createCanvas(1,1).getContext('2d'),measure=(text,size)=>{ctx.font=size+'px sans-serif';return ctx.measureText(text);};
 const plan=planMeasuredReviewedSourceNotes({proof,occupied,pageBounds,measure});assert.ok(plan);assert.ok(plan.size>(anchor[3]-anchor[1])/group.rows.length,'actual vacant destination, not source picture height, governs text size');
 const [l,b,rr,t]=plan.box,w=Math.floor(rr)-Math.ceil(l),h=Math.floor(t)-Math.ceil(b),g=createCanvas(w,h).getContext('2d');g.font=plan.size+'px sans-serif';g.textBaseline='alphabetic';g.textAlign='center';g.fillStyle='black';for(const [i,row]of plan.lines.entries()){const m=g.measureText(row.text);g.fillText(row.text,w/2,h*(i+.5)/plan.lines.length+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);}
 for(const row of group.rows)assert.equal(plan.lines.filter(l=>l.source===row.source).map(l=>l.text).join('').replace(/\s/gu,''),row.translation.replace(/\s/gu,''));
 const prior=new Uint8ClampedArray(w*h*4).fill(255),original=prior.slice(),mask=g.getImageData(0,0,w,h).data,out=prior.slice(),result=composeAdjacentArtworkInk({prior,original,mask,out,width:w,height:h,lines:plan.lines.length});assert.ok(result.counts?.every(n=>n>0),JSON.stringify({result,plan}));
 const k=mask.findIndex((v,i)=>i%4===3&&v>0);original[k-3]=0;assert.equal(composeAdjacentArtworkInk({prior,original,mask,out,width:w,height:h,lines:plan.lines.length}).held,'target-backing');
});

test('actual Fo06 bottle label source uses locally authored note typography and compact adjacent one-line placement instead of maximizing a blank margin',async()=>{
 const {createCanvas}=await import('@napi-rs/canvas'),{planMeasuredReviewedSourceNotes}=await import('../src/ordinary-adjacent-wordmark-visual.mjs');
 const x=fixture('foamtec-06',2),r=fresh.readFreshReviewedGraphicSource(x.req),group=fresh.readFreshReviewedGraphicNotes(r.section,{doc:x.doc,page:2}).groups[0];assert.ok(r?.current());assert.equal(group.rows[0].source,'DE-IONIS… / WATER');
 // The captured original source owner has this full independently reviewed
 // raster placement. Local body typography is supplied by the exact
 // native text size in production; this pure planner fixture uses 12pt.
 const anchor=group.anchor,contextAnchor=[295.31,231.12,322.15,247.85],pageBounds=[0,0,612,792],occupied=[anchor,[138,366.72,452.82,564.3],[0,278,463,366],[0,0,612,75],[0,75,130,277.32]];
 const ctx=createCanvas(1,1).getContext('2d'),measure=(text,size)=>{ctx.font=size+'px sans-serif';return ctx.measureText(text);};
 const proof={anchor,contextAnchor,rows:group.rows,current:r.current};
 const plan=planMeasuredReviewedSourceNotes({proof,occupied,pageBounds,measure,authoredSize:12});
 assert.ok(plan);assert.equal(plan.size,12);assert.deepEqual(plan.lines.map(q=>q.text),['去離子水']);assert.ok(plan.box[3]-plan.box[1]<anchor[3]-anchor[1]);
 assert.ok(occupied.every(q=>!(q[0]<plan.box[2]&&plan.box[0]<q[2]&&q[1]<plan.box[3]&&plan.box[1]<q[3])));
 assert.equal(planMeasuredReviewedSourceNotes({proof,occupied:[pageBounds],pageBounds,measure,authoredSize:12}),null);
});

test('Fo30 current exact original photo roster preserves printed IPA only, never stale clipped-mark OCR or arrow text',()=>{
 const x=fixture('foamtec-30',2),revision=['current-source','current-terms'],r=fresh.readFreshReviewedGraphicSource({...x.req,revision});
 assert.ok(r?.current());assert.deepEqual(r.section.lines,['IPA']);assert.deepEqual(r.section.result,['IPA']);assert.deepEqual(r.section.unresolved,[false]);
 assert.equal(r.section.imageReview.labels,1);assert.equal(r.section.imageReview.unplaced,0);assert.equal(r.section.imageReview.graphicSourceUnknown,0);
 assert.equal(r.paintAuthority,false);assert.equal(r.saveAuthority,false);assert.equal(r.automaticStore,false);
 assert.equal(fresh.readFreshReviewedGraphicNotes(r.section,{doc:x.doc,page:2}).groups.length,0);
 const current=fresh.readFreshReviewedGraphicSourceCoverage(r.section,{doc:x.doc,page:2,revision});assert.deepEqual(current.rows,[{source:'IPA',target:'IPA',literal:true}]);assert.equal(current.paintAuthority,false);assert.equal(fresh.readFreshReviewedGraphicSourceCoverage(r.section,{doc:x.doc,page:2,revision:['other']}),null);
 assert.equal(fresh.readFreshReviewedGraphicSource({...x.req,bytes:x.req.bytes+1}),null);
 assert.equal(fresh.readFreshReviewedGraphicSource({...x.req,overridden:s=>s==='IPA'}),null);
 x.named[1].operatorIndex++;assert.equal(r.current(),false);x.named[1].operatorIndex--;assert.equal(r.current(),false);
 const other=fixture('foamtec-30',2),before=fresh.readFreshReviewedGraphicSource(other.req);assert.ok(before?.current());other.inventory.vector=false;assert.equal(before.current(),false);assert.equal(fresh.readFreshReviewedGraphicSource(other.req),null);other.inventory.vector=true;assert.equal(before.current(),false);
});
test('exact retained original photo census and vector wordmark source are readable without claiming a new physical placement',()=>{
 for(const [id,page] of [['foamtec-14',2],...[1,2,5,6,7].map(p=>['tel-oxs-appnote',p])]){
  const p=packs.find(x=>x.id===id),c=catalogue.pages.find(x=>x.edition===p.rawSHA&&x.page===page),raster=c.sourceOwners.map(x=>x.box.slice()),named=c.sourceOwners.map(x=>{const [,w,h]=x.key.match(/^rgba:(\d+)x(\d+):/);return {operatorIndex:x.operatorIndex,width:+w,height:+h,anchor:x.box.slice()}}),inventory={annotation:false,annotationUnknown:false,unboundRaster:false,rasterCount:raster.length};
  const doc={fileDigest:p.rawSHA,sections:structuredClone(p.nativeSkeleton),rasterAt:()=>raster,namedRasterOwnersAt:()=>named,graphicInventoryAt:()=>inventory},revision=['current'],req={doc,page,bytes:p.rawBytes,current:()=>true,overridden:()=>false,revision};
  assert.equal(fresh.hasFreshReviewedGraphicSourcePage(p.rawSHA,page),true,id+':'+page);
  const result=fresh.readFreshReviewedGraphicSource(req);assert.ok(result?.current(),id+':'+page);
  assert.deepEqual(result.section.lines,['Foamtec International','Wilshire Contamination Control Division']);assert.deepEqual(result.section.result,['豐美國際','Wilshire 污染管制部']);
  assert.equal(result.section.imageReview.graphicSourceUnknown,0);assert.equal(result.section.imageReview.unplaced,2);assert.equal(result.paintAuthority,false);assert.equal(result.saveAuthority,false);assert.equal(result.automaticStore,false);
  assert.equal(fresh.readFreshReviewedGraphicNotes(result.section,{doc,page}).groups.length,0);
  assert.ok(fresh.readFreshReviewedGraphicSourceCoverage(result.section,{doc,page,revision})?.current());
  assert.equal(fresh.readFreshReviewedGraphicSource({...req,overridden:()=>true}),null);
  assert.equal(fresh.readFreshReviewedGraphicSource({...req,bytes:p.rawBytes+1}),null);
  named[0].anchor[0]++;assert.equal(result.current(),false);assert.equal(fresh.readFreshReviewedGraphicSource(req),null);
 }
});
test('exact source photograph occluded warning and native-overlap photo owners no longer use independent stale OCR',()=>{
 const p=packs.find(x=>x.id==='foamtec-14');
 for(const page of [4,5]){
  const c=catalogue.pages.find(x=>x.edition===p.rawSHA&&x.page===page),raster=c.sourceOwners.map(x=>x.box.slice()),named=c.sourceOwners.map(x=>{const [,w,h]=x.key.match(/^rgba:(\d+)x(\d+):/);return {operatorIndex:x.operatorIndex,width:+w,height:+h,anchor:x.box.slice()}}),inventory={annotation:false,annotationUnknown:false,unboundRaster:false,rasterCount:raster.length},doc={fileDigest:p.rawSHA,sections:structuredClone(p.nativeSkeleton),rasterAt:()=>raster,namedRasterOwnersAt:()=>named,graphicInventoryAt:()=>inventory},req={doc,page,bytes:p.rawBytes,current:()=>true,overridden:()=>false,revision:['now']};
  assert.equal(fresh.hasFreshReviewedGraphicSourcePage(p.rawSHA,page),true);const result=fresh.readFreshReviewedGraphicSource(req);assert.ok(result?.current(),String(page));assert.equal(result.section.imageReview.graphicSourceUnknown,0);assert.equal(result.paintAuthority,false);assert.equal(result.saveAuthority,false);
  assert.deepEqual(result.section.lines,page===4?['Foamtec International','Wilshire Contamination Control Division','CAUTION / NOT A ST… (remainder occluded)']:['Foamtec International','Wilshire Contamination Control Division']);
  if(page===4){assert.equal(result.section.result[2],'注意（其餘警示文字被遮住）');assert.equal(fresh.readFreshReviewedGraphicSource({...req,overridden:s=>s.startsWith('CAUTION')}),null);named[2].anchor[0]++;}
  else doc.sections[4].units[11].boxes[0].x++;
  assert.equal(result.current(),false);assert.equal(fresh.readFreshReviewedGraphicSource(req),null);
 }
});

test('actual retained original Fo35 whole corporate wordmark consumes only exact same-owner historical fragment and keeps current independent photos',()=>{
 const x=fixture('foamtec-35'),req={...x.req,revision:['wordmark-current']},p=fresh.readFreshReviewedGraphicSource(req);
 assert.ok(p?.current());assert.deepEqual(p.section.lines,['Foamtec International','Wilshire Contamination Control Division','cleaning critical surfaces']);
 assert.deepEqual(p.section.result,['豐美國際','Wilshire 污染管制部','清潔關鍵表面']);assert.equal(p.section.imageReview.images,3);
 assert.equal(p.section.imageReview.unplaced,3);assert.equal(p.section.imageReview.graphicSourceUnknown,0);
 assert.equal(fresh.readFreshReviewedGraphicNotes(p.section,{doc:x.doc,page:1}).groups.length,0,'no second product caption for the same corporate artwork');
 const coverage=fresh.readFreshReviewedGraphicSourceCoverage(p.section,{doc:x.doc,page:1,revision:req.revision});assert.ok(coverage?.current());assert.equal(coverage.rows.length,3);
 assert.equal(fresh.readFreshReviewedGraphicSource({...req,overridden:s=>s==='International'}),null,'old fragment user override is not ignored');
 assert.equal(fresh.readFreshReviewedGraphicSource({...req,overridden:s=>s==='Foamtec International'}),null);
 assert.equal(fresh.readFreshReviewedGraphicNotes(p.section,{doc:{...x.doc},page:1}),null);
 let override=false;const mutable=fresh.readFreshReviewedGraphicSource({...req,overridden:s=>override&&s==='International'});assert.ok(mutable?.current());override=true;assert.equal(mutable.current(),false);override=false;assert.equal(mutable.current(),false);
 x.named.find(o=>o.operatorIndex===588).anchor[0]++;assert.equal(p.current(),false);assert.equal(fresh.readFreshReviewedGraphicSource(req),null);
 x.named.find(o=>o.operatorIndex===588).anchor[0]--;assert.equal(p.current(),false);
});

test('independently validated current UI source rows are admitted from exact whole original owner rosters, never prior target paint',async()=>{
 const {readRecoveredReviewedPreviewPage}=await import('../src/recovered-reviewed-preview.mjs'),{hasAnyPublicImageReadingPage}=await import('../src/public-technical-image-claim.mjs'),{imageCoverage}=await import('../src/upload-coverage.mjs');
 const candidates=a3.entries.filter(e=>/^(?:uic-kla-p7|yale-kla-p7|asml-cornell-(?:job-programming|stepper-training))$/u.test(e.id)&&e.sourceReviewEvidence?.currentUILocalizationSHA);
 let pages=0,rows=0;
 for(const s of candidates){
  const x=fixture(s.id,s.page),pack=packs.find(p=>p.rawSHA===s.edition),prior=readRecoveredReviewedPreviewPage(pack,s.page);assert.ok(prior?.record,s.id+':'+s.page);
  const req={...x.req,revision:['current-ui']},proof=fresh.readFreshReviewedGraphicSource(req);
  const institution=s.id==='uic-kla-p7'&&[1,2,3].includes(s.page),currentScanPath=s.id==='yale-kla-p7'&&s.page===6,partialYale=s.id==='yale-kla-p7'&&s.page===2;
  if(s.inventory.rasterCount!==s.objects.length||hasAnyPublicImageReadingPage(s.edition,s.page,0)&&!institution&&!currentScanPath&&!partialYale){assert.equal(proof,null,'incomplete owner roster and independently active current UI claims are still held');continue;}
  assert.ok(proof?.current(),s.id+':'+s.page);
  assert.deepEqual(proof.section.lines,[...s.sourceReviewEvidence.sourceGraphicRows.map(r=>r.source),...(institution?['UIC Nanotechnology UNIVERSITY OF ILLINOIS AT CHICAGO Core Facility COLLEGE OF ENGINEERING']:[])]);assert.deepEqual(proof.section.result,[...s.sourceReviewEvidence.sourceGraphicRows.map(r=>r.target),...(institution?['伊利諾大學芝加哥分校（UIC） 工程學院奈米科技核心設施']:[])]);
  assert.equal(proof.section.imageReview.unplaced,proof.section.lines.length,'no physical paint grant from old target metadata');
  assert.equal(proof.paintAuthority,false);assert.equal(proof.saveAuthority,false);assert.equal(proof.section.labelBoxes,undefined);
  const note=fresh.readFreshReviewedGraphicNotes(proof.section,{doc:x.doc,page:s.page});assert.equal(note.groups.length,institution?1:0,'only proven institution original artwork has separate note source');if(institution){assert.equal(note.groups[0].assetSHA,'bcc1c63b7c4497dc292b912afcfc8ce9a11ff3f413e671d82d96510459865bfa');assert.equal(fresh.readFreshReviewedGraphicSource({...req,overridden:s=>s.startsWith('UIC Nanotechnology')}),null);}
  assert.equal(fresh.readFreshReviewedGraphicSourceCoverage(proof.section,{doc:x.doc,page:s.page,revision:req.revision}).rows.length,proof.section.lines.length);
  assert.ok(imageCoverage(x.doc,s.page,proof.section,req.revision).every(r=>r.state==='reading-screen-clear'&&r.ownerBound===true&&r.placement==='reading-only'));
  assert.equal(fresh.readFreshReviewedGraphicSource({...req,overridden:source=>source===proof.section.lines[0]}),null);
  x.named[0].anchor[0]++;assert.equal(proof.current(),false);assert.equal(fresh.readFreshReviewedGraphicSource(req),null);x.named[0].anchor[0]--;assert.equal(proof.current(),false);
  pages++;rows+=proof.section.lines.length;
 }
 assert.equal(pages,25);assert.equal(rows,827);
});
test('current exact reviewed original alignment diagrams, native caption overlay and equipment photos need no duplicate OCR or unknown graphic gate',async()=>{
 const {currentPhotoSourceDisposition}=await import('../src/retrospective-photo-reading.mjs');
 for(const [id,page] of [['asml-cornell-stepper-training',5],['asml-cornell-stepper-training',6],['asml-cornell-stepper-training',8],['rit-asml',4],['foamtec-25',5]]){
  const x=fixture(id,page),req={...x.req,revision:['exact-current']},p=fresh.readFreshReviewedGraphicSource(req);assert.ok(p?.current(),id+':'+page);
  assert.equal(p.section.imageReview.graphicSourceUnknown,0);assert.equal(p.section.imageReview.labels,0);assert.equal(p.section.imageReview.unplaced,0);assert.equal(p.paintAuthority,false);assert.equal(p.saveAuthority,false);assert.equal(p.automaticStore,false);
  const coverage=fresh.readFreshReviewedGraphicSourceCoverage(p.section,{doc:x.doc,page,revision:req.revision});assert.equal(coverage.reviewedCount,x.named.length);assert.deepEqual(coverage.rows,[]);
  if(id==='asml-cornell-stepper-training'&&page===5){const original=currentPhotoSourceDisposition(x.doc,page,req.bytes,x.inventory);assert.deepEqual(original.preservedOriginalLiterals,['+X','-X','+Y','-Y','103mm']);assert.equal(original.printedLiteralRows,undefined,'original axes remain visually printed, not learned OCR');}
  if(id==='rit-asml'){const u=x.doc.sections[page-1].units.find(u=>u.orig==='Unload');u.orig='different caption';assert.equal(p.current(),false);assert.equal(fresh.readFreshReviewedGraphicSource(req),null);continue;}
  assert.equal(fresh.readFreshReviewedGraphicSource({...req,bytes:req.bytes+1}),null);x.named[0].operatorIndex++;assert.equal(p.current(),false);assert.equal(fresh.readFreshReviewedGraphicSource(req),null);
 }
});
test('independently reviewed original photo/graphic roster with current passive navigation only clears source review, never unknown/painted annotations',async()=>{
 const {OPS}=await import('pdfjs-dist/legacy/build/pdf.mjs'),{sourceGraphicInventory}=await import('../src/source-graphic-inventory.mjs');
 for(const [id,page] of [['foamtec-19',1],['foamtec-19',5],['tel-lithius-pm',5]]){
  const x=fixture(id,page),n=x.source.inventory.annotationCount,view=x.doc.sections[page-1].view.viewBox,annotations=Array.from({length:n},(_,i)=>({annotationType:2,subtype:'Link',annotationFlags:0,hasAppearance:false,hasOwnCanvas:false,rotation:0,isEditable:false,borderStyle:{width:0},id:'fixture-link-'+i,rect:[10+i*2,10,11+i*2,11],url:'https://example.invalid/reference'}));
  // Synthetic passive-link shapes exercise the exact real private source
  // inventory admission; these are NOT a claim of the source PDF link URI.
  const list={fnArray:[OPS.fill,...x.raster.map(()=>OPS.paintImageXObject)],argsArray:[[],...x.raster.map(()=>[])]},receipts=x.raster.map((_,i)=>({operatorIndex:i+1,malformed:false,expected:1,bound:1}));
  const inv=a=>sourceGraphicInventory(list,OPS,x.raster,receipts,a.length,{annotations:a,items:[],viewBox:view,rotation:0});
  let inventory=inv(annotations);assert.deepEqual(inventory,x.source.inventory);x.doc.graphicInventoryAt=()=>inventory;
  const p=fresh.readFreshReviewedGraphicSource(x.req);assert.ok(p?.current(),id+':'+page);assert.equal(p.section.imageReview.graphicSourceUnknown,0);assert.equal(p.paintAuthority,false);assert.equal(p.saveAuthority,false);
  annotations[0].hasAppearance=true;assert.equal(p.current(),false);assert.equal(fresh.readFreshReviewedGraphicSource(x.req),null);
  const bad=structuredClone(annotations);bad[0].hasAppearance=false;bad[0].subtype='Text';inventory=inv(bad);assert.equal(fresh.readFreshReviewedGraphicSource(x.req),null);
  const plain=structuredClone(annotations);plain[0].hasAppearance=false;inventory={...inv(plain)};assert.equal(fresh.readFreshReviewedGraphicSource(x.req),null,'copied counts are not live annotation proof');
  const unknown=structuredClone(plain);unknown[0].url='javascript:alert(1)';inventory=inv(unknown);assert.equal(fresh.readFreshReviewedGraphicSource(x.req),null,'unknown action is not passive navigation');
 }
});
test('reviewed original F4 URI source-only roster requires complete exact current object/geometry/destination, not an OCR overlaidText assertion',async()=>{
 const {matchReviewedOriginalPassiveLinks}=await import('../src/source-graphic-inventory.mjs'),{boundedSourceSHA256}=await import('../src/bounded-source-sha.mjs');
 const url='https://example.invalid/reference',view=[0,0,200,200],annotations=[{id:'23R',rect:[20,40,60,80],annotationType:2,annotationFlags:4,subtype:'Link',hasAppearance:false,hasOwnCanvas:false,rotation:0,isEditable:false,borderStyle:{width:0},url,unsafeUrl:url}];
 const pin=[['23R',annotations[0].rect.slice(),boundedSourceSHA256(url)]];
 const p=matchReviewedOriginalPassiveLinks(annotations,view,pin);assert.ok(p?.current());assert.equal(p.paintAuthority,false);assert.equal(p.saveAuthority,false);
 for(const mutate of [a=>a.hasAppearance=true,a=>a.annotationFlags=0,a=>a.id='24R',a=>a.rect[0]++,a=>a.unsafeUrl+='wrong',a=>a.contentsObj={str:'comment'},a=>a.actions={},a=>a.action='named',a=>a.url='javascript:alert(1)',a=>a.borderStyle.width=1]){const fake=structuredClone(annotations);mutate(fake[0]);assert.equal(matchReviewedOriginalPassiveLinks(fake,view,pin),null);}
 assert.equal(matchReviewedOriginalPassiveLinks([...annotations,...annotations],view,pin),null);annotations[0].rect[0]++;assert.equal(p.current(),false);annotations[0].rect[0]--;assert.equal(p.current(),false);
});

test('fresh existing opaque graphic notes bind independently decoded exact source identity without demanding a JPEG stream',async()=>{
 const {createCanvas}=await import('@napi-rs/canvas'),{PDFDocument}=await import('pdf-lib'),{createHash}=await import('node:crypto'),{readAdjacentRawImageIdentity}=await import('../src/reviewed-adjacent-wordmark.mjs'),{verifyFreshSourceNoteDecodedOwner}=await import('../src/ordinary-adjacent-wordmark-visual.mjs'),H=b=>createHash('sha256').update(b).digest('hex');
 const c=createCanvas(3,2),g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,3,2);g.fillStyle='#141414';g.fillRect(1,0,1,1);const data=g.getImageData(0,0,3,2).data,rgb=new Uint8Array(18);for(let i=0;i<6;i++)rgb.set(data.subarray(4*i,4*i+3),3*i);
 const pdf=await PDFDocument.create(),page=pdf.addPage([20,20]),image=await pdf.embedPng(c.toBuffer('image/png'));page.drawImage(image,{x:2,y:3,width:3,height:2});const bytes=await pdf.save(),source=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),ref=image.ref.objectNumber+'R',anchor=[2,3,5,5],placement={width:3,height:2,anchor,operatorIndex:7},rawImage={ref,width:3,height:2,data},raster=[anchor],group={operatorIndex:7,width:3,height:2,anchor,ref,assetSHA:H(data),rgbaSHA:H(data),originalRGBSHA:H(rgb),decodedOpaque:true};let live=true;const current=()=>live;
 // Genuine PNG/Flate native source, old generic adjacent verifier demanded
 // DCT or a separately pinned compressed Flate stream. Exact decoded
 // identity is already independently available for this source role.
 assert.equal(await readAdjacentRawImageIdentity({source,page:1,placement,rawImage,raster,current}),null);
 const args={group,placement,rawImage,raster,current,createCanvas};assert.ok(await verifyFreshSourceNoteDecodedOwner(args));
 assert.equal(await verifyFreshSourceNoteDecodedOwner({...args,placement:{...placement,operatorIndex:8}}),null);
 assert.equal(await verifyFreshSourceNoteDecodedOwner({...args,raster:[anchor,anchor]}),null);
 assert.equal(await verifyFreshSourceNoteDecodedOwner({...args,rawImage:{...rawImage,ref:'999R'}}),null);
 const changed=data.slice();changed[0]^=1;assert.equal(await verifyFreshSourceNoteDecodedOwner({...args,rawImage:{...rawImage,data:changed}}),null);
 live=false;assert.equal(await verifyFreshSourceNoteDecodedOwner(args),null);c.width=c.height=0;
 const uic=fixture('uic-kla-p7',6),r=fresh.readFreshReviewedGraphicSource(uic.req),notes=fresh.readFreshReviewedGraphicNotes(r.section,{doc:uic.doc,page:6});assert.ok(notes.current());assert.equal(notes.groups.length,4);assert.deepEqual(notes.groups.flatMap(g=>g.rows.map(r=>r.source)),['UIC Nanotechnology UNIVERSITY OF ILLINOIS AT CHICAGO Core Facility COLLEGE OF ENGINEERING','CALC','STATS','File']);assert.ok(notes.groups.every(g=>g.decodedOpaque===true&&g.rgbaSHA===g.assetSHA&&g.originalRGBSHA.length===64));uic.stop();assert.equal(notes.current(),false);
});

test('actual UIC independent controls stay in their own quoted native action band rather than the next numbered instruction',async()=>{
 const {readAdjacentSourceControlActionBand,planMeasuredReviewedSourceNotes}=await import('../src/ordinary-adjacent-wordmark-visual.mjs'),{createCanvas}=await import('@napi-rs/canvas'),x=fixture('uic-kla-p7',6),r=fresh.readFreshReviewedGraphicSource(x.req),notes=fresh.readFreshReviewedGraphicNotes(r.section,{doc:x.doc,page:6});
 const controls=notes.groups.filter(g=>['CALC','STATS','File'].includes(g.rows[0].source));assert.equal(controls.length,3);
 for(const [i,g]of controls.entries()){const a=readAdjacentSourceControlActionBand({doc:x.doc,page:6,group:g,current:notes.current});assert.ok(a?.current());assert.equal(a.ordinal,[0,2,3][i]);assert.ok(a.band[1]<=g.anchor[1]&&g.anchor[3]<=a.band[3]);}
 const wordmark=notes.groups.find(g=>g.rows[0].source.startsWith('UIC Nanotechnology'));assert.equal(readAdjacentSourceControlActionBand({doc:x.doc,page:6,group:wordmark,current:notes.current}),null);
 const group=controls[1],action=readAdjacentSourceControlActionBand({doc:x.doc,page:6,group,current:notes.current});
 // Actual 1ccc published STATS target fell below its own source control
 // into the next File→Save action. Source geometry, not a pixel threshold.
 const old=[310.2,601.26,337.92,614.46];assert.ok(old[1]<action.band[1]);assert.equal(action.band[1],611.5);assert.equal(action.nextOrdinal,3);
 const c=createCanvas(1,1),g=c.getContext('2d'),measure=(text,size)=>{g.font='bold '+size+'px sans-serif';return g.measureText(text);};
 const occupied=[group.anchor,[90.024,645.58,446.92544,656.62],[90.024,600.46,299.38472,611.5]],plan=planMeasuredReviewedSourceNotes({proof:{anchor:group.anchor,rows:group.rows,actionBand:action.band,current:action.current},occupied,pageBounds:[0,0,612,792],measure,authoredSize:11.04});
 assert.ok(plan);assert.ok(plan.box[1]>=action.band[1]&&plan.box[3]<=action.band[3]);assert.ok(plan.box[2]<=group.anchor[0]||plan.box[0]>=group.anchor[2]);assert.ok(plan.box[1]<group.anchor[3]&&plan.box[3]>group.anchor[1]);
 assert.equal(planMeasuredReviewedSourceNotes({proof:{anchor:group.anchor,rows:group.rows,actionBand:action.band,current:action.current},occupied:[action.band],pageBounds:[0,0,612,792],measure,authoredSize:11.04}),null);
 const u=x.doc.sections[5].units[2],oldOrig=u.orig;u.orig=u.orig.replace('Stats','Another control');assert.equal(action.current(),false);assert.equal(readAdjacentSourceControlActionBand({doc:x.doc,page:6,group,current:notes.current}),null);u.orig=oldOrig;assert.equal(action.current(),false);c.width=c.height=0;
});

test('current exact Arizona eight source-cell proof subsumes the two older bilingual whole-owner readings only when each current cell is bound',()=>{
 const x=fixture('kla-arizona-p15',8);
 const p=fresh.readFreshReviewedGraphicSource(x.req);
 assert.ok(p?.current());assert.equal(p.section.imageReview.graphicSourceUnknown,0);assert.equal(p.section.lines.length,12);
 assert.equal(p.section.result[p.section.lines.indexOf('START')],'開始');assert.equal(p.section.result[p.section.lines.indexOf('Help')],'說明');
 assert.equal(fresh.readFreshReviewedUISourceCells(p.section,{doc:x.doc,page:8}).owners[0].cells.length,12);
 assert.equal(p.paintAuthority,false);assert.equal(p.saveAuthority,false);
 assert.equal(fresh.readFreshReviewedGraphicSource({...x.req,overridden:s=>s==='START'}),null);
 x.named[0].operatorIndex++;assert.equal(p.current(),false);assert.equal(fresh.readFreshReviewedGraphicSource(x.req),null);
});

test('exact Fo13 original indexed wordmark and retained equipment brand admit reviewed reading, not photo paint',async()=>{
 const {OPS}=await import('pdfjs-dist/legacy/build/pdf.mjs'),{sourceGraphicInventory}=await import('../src/source-graphic-inventory.mjs');
 const x=fixture('foamtec-13',1),view=x.doc.sections[0].view.viewBox,annotations=[{annotationType:2,subtype:'Link',annotationFlags:0,hasAppearance:false,hasOwnCanvas:false,rotation:0,isEditable:false,borderStyle:{width:0},id:'fixture-link',rect:[10,10,11,11],url:'https://example.invalid/reference'}];
 const list={fnArray:[OPS.fill,...x.raster.map(()=>OPS.paintImageXObject)],argsArray:[[],...x.raster.map(()=>[])]},receipts=x.raster.map((_,i)=>({operatorIndex:i+1,malformed:false,expected:1,bound:1}));
 const inv=sourceGraphicInventory(list,OPS,x.raster,receipts,annotations.length,{annotations,items:[],viewBox:view,rotation:0});assert.deepEqual(inv,x.source.inventory);x.doc.graphicInventoryAt=()=>inv;
 const p=fresh.readFreshReviewedGraphicSource(x.req);assert.ok(p?.current());assert.equal(p.section.imageReview.graphicSourceUnknown,0);assert.equal(p.section.lines.length,3);
 assert.deepEqual(p.section.lines,['Foamtec International','Wilshire Contamination Control Division','cleaning critical surfaces']);
 assert.equal(fresh.readFreshReviewedGraphicNotes(p.section,{doc:x.doc,page:1}).groups.length,0);assert.equal(p.paintAuthority,false);assert.equal(p.saveAuthority,false);
 assert.equal(fresh.readFreshReviewedGraphicSource({...x.req,overridden:s=>s==='cleaning critical surfaces'}),null);
 x.named[1].anchor[0]++;assert.equal(p.current(),false);assert.equal(fresh.readFreshReviewedGraphicSource(x.req),null);
});

test('old bulk UI claims cannot be consumed by a foreign/changed target, duplicate source cell or unrelated owner region',async()=>{
 const x=fixture('kla-arizona-p15',8),{publicBulkImageClaims}=await import('../src/public-technical-image-claim.mjs'),{readRecoveredReviewedPreviewPage}=await import('../src/recovered-reviewed-preview.mjs');
 const c=publicBulkImageClaims(x.doc.fileDigest,8,0),p=readRecoveredReviewedPreviewPage(packs.find(p=>p.id==='kla-arizona-p15'),8).record,owners=x.source.objects;
 assert.equal(fresh.coveredOlderBulkUICells(c,owners,p.graphics),true);
 for(const mutate of [a=>a[0].target='停止',a=>a[0].operatorIndex++,a=>a[0].regionPixels=[0,0,30,30],a=>a[0].group='foreign',a=>a.push({...a[0]})]){
  const a=structuredClone(c);mutate(a);assert.equal(fresh.coveredOlderBulkUICells(a,owners,p.graphics),false);
 }
 const r=structuredClone(p.graphics);r.push(r.find(a=>a.source==='START'));assert.equal(fresh.coveredOlderBulkUICells(c,owners,r),false);
});

test('actual scan range admits exact complete reconciled UI roster before older bulk OCR without invoking the worker',async()=>{
 const {readFile}=await import('node:fs/promises'),{publicBulkImageClaims}=await import('../src/public-technical-image-claim.mjs');
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),from=app.indexOf('async function scanImageRange('),to=app.indexOf('function appendImageSection(',from),x=fixture('kla-arizona-p15',8),terms=new Map(),job={doc:x.doc,file:{size:x.req.bytes},docConsumables:{},reviewedPhotoOnly:new Map(),reviewedWordmarks:new Map()};
 x.doc.scanIllustrations=()=>{assert.fail('exact complete current source must not be rescanned');};
 const env={readFreshReviewedGraphicSource:fresh.readFreshReviewedGraphicSource,hasFreshReviewedGraphicSourcePage:fresh.hasFreshReviewedGraphicSourcePage,hasFreshReviewedUISourcePage:fresh.hasFreshReviewedUISourcePage,hasFreshReviewedAdjacentBulkSourcePage:fresh.hasFreshReviewedAdjacentBulkSourcePage,readBundledEmbeddedImageDraftPage:()=>assert.fail('old OCR cannot preempt current source'),termsFor:()=>terms,bulkSourceFence:()=>({current:()=>true,overridden:()=>false}),reviewedMemoryOverridePresent:()=>false,activePrivateEntriesFor:()=>[],fileCorrectionScope:()=> 'scope',activeGlossary:()=> 'default',catalogStamp:()=>'',current:job,fullSopOffline:false,syntheticPublic:false,corrections:[],cancelled:false,
  $:id=>({value:id==='profile'?'auto':'default',dataset:{}}),defaultTerms:()=> 'default',hasScopedCorrections:()=>false,memoryScopeFor:()=> 'scope',scopeFor:()=> 'scope',exactPrivateSlotsFor:()=>false,coverageRevision:()=>['current'],reviewedNativeOcrPage:()=>false,isPublicTechnicalImagePage:()=>false,bulkClaimAt:(_,i)=>publicBulkImageClaims(x.doc.fileDigest,i,0),graphicSourceUnknownAt:()=>0,reviewedWordmarkPageMaySkipScan:()=>false};
 const source=app.slice(from,to),previous=source.replace('bulkClaimAt(job,i).length&&!hasFreshReviewedUISourcePage(job.doc.fileDigest,i)&&!hasFreshReviewedAdjacentBulkSourcePage(job.doc.fileDigest,i)','bulkClaimAt(job,i).length');assert.notEqual(source,previous);
 const bind=s=>new Function(...Object.keys(env),s+'return scanImageRange;')(...Object.values(env));
 await assert.rejects(bind(previous)(job,8,8,()=>assert.fail('old route cannot publish current proof'),()=>false,{signal:new AbortController().signal}),/exact complete current source must not be rescanned/);
 const scan=bind(source);let got;await scan(job,8,8,(page,data)=>{assert.equal(page,8);got=data},()=>false,{signal:new AbortController().signal});
 assert.ok(got?.freshSourceReading?.current());assert.equal(got.freshSourceReading.section.lines.length,12);assert.equal(got.savedSection,undefined);
});

test('actual scan range admits exact partial reconciled PECVD UI roster without replaying old bulk OCR or fabricating unknown meaning',async()=>{
 const {readFile}=await import('node:fs/promises'),{publicBulkImageClaims}=await import('../src/public-technical-image-claim.mjs');
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),from=app.indexOf('async function scanImageRange('),to=app.indexOf('function appendImageSection(',from),x=fixture('amat-p5000-arizona-pecvd',3),terms=new Map(),job={doc:x.doc,file:{size:x.req.bytes},docConsumables:{},reviewedPhotoOnly:new Map(),reviewedWordmarks:new Map()};
 x.doc.scanIllustrations=()=>{assert.fail('exact complete current source must not be rescanned');};
 const env={readFreshReviewedGraphicSource:fresh.readFreshReviewedGraphicSource,hasFreshReviewedGraphicSourcePage:fresh.hasFreshReviewedGraphicSourcePage,hasFreshReviewedUISourcePage:fresh.hasFreshReviewedUISourcePage,hasFreshReviewedAdjacentBulkSourcePage:fresh.hasFreshReviewedAdjacentBulkSourcePage,readBundledEmbeddedImageDraftPage:()=>assert.fail('old OCR cannot preempt current source'),termsFor:()=>terms,bulkSourceFence:()=>({current:()=>true,overridden:()=>false}),reviewedMemoryOverridePresent:()=>false,activePrivateEntriesFor:()=>[],fileCorrectionScope:()=> 'scope',activeGlossary:()=> 'default',catalogStamp:()=>'',current:job,fullSopOffline:false,syntheticPublic:false,corrections:[],cancelled:false,
  $:id=>({value:id==='profile'?'auto':'default',dataset:{}}),defaultTerms:()=> 'default',hasScopedCorrections:()=>false,memoryScopeFor:()=> 'scope',scopeFor:()=> 'scope',exactPrivateSlotsFor:()=>false,coverageRevision:()=>['current'],reviewedNativeOcrPage:()=>false,isPublicTechnicalImagePage:()=>false,bulkClaimAt:(_,i)=>publicBulkImageClaims(x.doc.fileDigest,i,0),graphicSourceUnknownAt:()=>0,reviewedWordmarkPageMaySkipScan:()=>false};
 const source=app.slice(from,to),previous=source.replace('bulkClaimAt(job,i).length&&!hasFreshReviewedUISourcePage(job.doc.fileDigest,i)&&!hasFreshReviewedAdjacentBulkSourcePage(job.doc.fileDigest,i)','bulkClaimAt(job,i).length');assert.notEqual(source,previous);
 const bind=s=>new Function(...Object.keys(env),s+'return scanImageRange;')(...Object.values(env));
 await assert.rejects(bind(previous)(job,3,3,()=>assert.fail('old route cannot publish current proof'),()=>false,{signal:new AbortController().signal}),/exact complete current source must not be rescanned/);
 const scan=bind(source);let got;await scan(job,3,3,(page,data)=>{assert.equal(page,3);got=data},()=>false,{signal:new AbortController().signal});
 assert.ok(got?.freshSourceReading?.current());assert.equal(got.freshSourceReading.section.lines.length,28);assert.equal(got.freshSourceReading.section.imageReview.graphicSourceUnknown,1);assert.equal(got.freshSourceReading.section.unresolved.filter(Boolean).length,1);assert.equal(got.savedSection,undefined);
});

test('TEL Lithius p10 explicit independently reviewed zero graphic text roster closes current source review, not missing evidence or a copied annotation count',async()=>{
 const {OPS}=await import('pdfjs-dist/legacy/build/pdf.mjs'),{sourceGraphicInventory}=await import('../src/source-graphic-inventory.mjs'),x=fixture('tel-lithius-pm',10),e=x.source,view=x.doc.sections[9].view.viewBox;
 assert.deepEqual(e.sourceReviewEvidence.sourceGraphicRows,[]);assert.ok(e.objects.every(o=>o.disposition==='source-photo-preserve-original'));
 const annotation={annotationType:2,subtype:'Link',annotationFlags:0,hasAppearance:false,hasOwnCanvas:false,rotation:0,isEditable:false,borderStyle:{width:0},id:'fixture-link-0',rect:[10,10,11,11],url:'https://example.invalid/reference'};
 const list={fnArray:[OPS.fill,...x.raster.map(()=>OPS.paintImageXObject)],argsArray:[[],...x.raster.map(()=>[])]},receipts=x.raster.map((_,i)=>({operatorIndex:i+1,malformed:false,expected:1,bound:1})),inv=a=>sourceGraphicInventory(list,OPS,x.raster,receipts,a.length,{annotations:a,items:[],viewBox:view,rotation:0});
 let inventory=inv([annotation]);assert.deepEqual(inventory,e.inventory);x.doc.graphicInventoryAt=()=>inventory;
 const req={...x.req,revision:['zero-source-review']},p=fresh.readFreshReviewedGraphicSource(req);assert.ok(p?.current());assert.equal(p.section.imageReview.labels,0);assert.equal(p.section.imageReview.graphicSourceUnknown,0);assert.equal(p.section.imageReview.images,4);assert.equal(p.paintAuthority,false);assert.equal(p.saveAuthority,false);
 assert.deepEqual(fresh.readFreshReviewedGraphicNotes(p.section,{doc:x.doc,page:10}).groups,[]);assert.deepEqual(fresh.readFreshReviewedGraphicSourceCoverage(p.section,{doc:x.doc,page:10,revision:req.revision}).rows,[]);
 assert.equal(fresh.readFreshReviewedGraphicSource({...req,bytes:req.bytes+1}),null);
 const q=recovered.find(r=>r.edition===e.edition&&r.page===10);assert.ok(fresh.reviewedExplicitEmptyGraphicRoster(e,[q]));
 for(const mutate of [r=>delete r.sourceReviewEvidence.sourceGraphicRows,r=>r.sourceReviewEvidence.sourceGraphicRows.push({source:'Unknown',target:'未知'}),r=>r.objects[0].disposition='unknown',r=>r.objects.pop(),r=>r.sourceReviewEvidence.currentOwnedGraphicReviewSHA='0'.repeat(64)]){const bad=structuredClone(e);mutate(bad);assert.equal(fresh.reviewedExplicitEmptyGraphicRoster(bad,[q]),false);}
 assert.equal(fresh.reviewedExplicitEmptyGraphicRoster(e,[]),false);assert.equal(fresh.reviewedExplicitEmptyGraphicRoster(e,[q,q]),false);
 annotation.hasAppearance=true;assert.equal(p.current(),false);assert.equal(fresh.readFreshReviewedGraphicSource(req),null);
 annotation.hasAppearance=false;inventory={...inv([annotation])};assert.equal(fresh.readFreshReviewedGraphicSource(req),null);
 inventory=inv([annotation]);x.named[0].anchor[0]++;assert.equal(fresh.readFreshReviewedGraphicSource(req),null);
});

test('ordinary lazy retained UIC1–3 hydration reissues exact current UI source lease before paint; copied readings alone are not proof',async()=>{
 const {readFile}=await import('node:fs/promises'),{readEarlyBundledDraft}=await import('../src/reviewed-results-pack.mjs'),{createOrdinaryExactPublicFigureReadiness}=await import('../src/ordinary-exact-public-figure-readiness.mjs');
 const pack=packs.find(p=>p.id==='uic-kla-p7'),prior=readEarlyBundledDraft({sha:pack.rawSHA,bytes:pack.rawBytes,recipe:pack.recipe});
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),start=app.indexOf(' const images=await Promise.all(prior.images.map(async(x,i)=>{',app.indexOf('async function restoreBundledDraftReading(')),end=app.indexOf('  const result=[...section.result]',start);
 assert.ok(start>=0&&end>start);
 // Execute the real retained restoration admission, ending before its
 // generic changed-row translation loop. Never open the original PDF.
 const restoration=app.slice(start,end).replace(' const images=await Promise.all(prior.images.map(async(x,i)=>{','return async(x,i)=>{')+'return section;};';
 for(const page of [1,2,3]){
  const x=fixture('uic-kla-p7',page),retained=prior.images[page-1],revision=['stable'],i=page-1;
  let fallback=0,active=true,overridden=false;
  const plans=prior.images.map(()=>({unhydrated:true}));plans[i]={};
  const env={plans,j:{doc:x.doc,file:{size:x.req.bytes},imageSections:prior.images,reviewedWordmarks:new Map(),docConsumables:{}},prior,doc:x.doc,revision,valid:()=>active,fullSopOffline:false,syntheticPublic:false,explicitNativeAll:false,workspace:null,exactPrivateSlotsFor:()=>false,$:id=>({value:id==='profile'?'auto':'default'}),defaultTerms:()=> 'default',
   blocked:()=>overridden,reviewedMemoryOverridePresent:()=>false,activePrivateEntriesFor:()=>[],scope:'scope',exactScope:'exact',hasFreshReviewedUISourcePage:fresh.hasFreshReviewedUISourcePage,hasFreshReviewedAdjacentBulkSourcePage:fresh.hasFreshReviewedAdjacentBulkSourcePage,
   rebindRetainedReviewedUISource:fresh.rebindRetainedReviewedUISource,exactFigureReadiness:createOrdinaryExactPublicFigureReadiness({edition:pack.rawSHA,prior,current:()=>active}),exactFigureSourceBound:new Set(),overrides:{images:prior.images.map(r=>r.lines.map(()=>null))},exactFigureUpdated:new Set(),vendorWordmarkCaption:null,dedupeReviewedWordmarkPaint:r=>r,termMap:new Map(),retainedInstalledImageReading:()=>null,revalidatePublicImageSaved:async(_j,_page,r)=>{fallback++;return r;}};
  const route=new Function(...Object.keys(env),restoration)(...Object.values(env));
  assert.equal(fresh.readFreshReviewedUISourceCells(retained,{doc:x.doc,page}),null,'saved readings alone have no current owner lease');
  const actual=await route(retained,i);assert.ok(fresh.readFreshReviewedUISourceCells(actual,{doc:x.doc,page})?.current(),page+' retained route must issue real source lease');assert.equal(fallback,0);
  assert.deepEqual(actual.lines,retained.lines);assert.deepEqual(actual.result,retained.result);assert.equal(actual.imageReview.unplaced,retained.lines.length);
  assert.equal(fresh.readFreshReviewedGraphicNotes(actual,{doc:x.doc,page}).groups[0].ref,'9R');assert.equal(fresh.readFreshReviewedUISourceCells(actual,{doc:x.doc,page})?.paintAuthority,false);
  assert.equal(fresh.readFreshReviewedUISourceCells(structuredClone(actual),{doc:x.doc,page}),null);
  assert.equal(env.exactFigureSourceBound.has(page),page!==2);
  if(page!==2){
   const readiness=env.exactFigureReadiness,context={doc:x.doc,revision};
   assert.equal(readiness.canRememberSourceReview(page,structuredClone(actual),context),false);
   assert.equal(readiness.canRememberSourceReview(page,actual,{...context,revision:['wrong']}),false);
   assert.equal(readiness.rememberSourceReview(page,actual,context),true);assert.equal(readiness.needs(page),false);
   assert.equal(readiness.retained(page,actual),actual);assert.equal(readiness.needs(page===1?3:1),true);
  }

  overridden=true;const privateRow=await route(retained,i);assert.equal(fresh.readFreshReviewedUISourceCells(privateRow,{doc:x.doc,page}),null);assert.equal(fallback,1);overridden=false;
  const changed=structuredClone(retained);changed.result[0]+='私有修正';assert.equal(fresh.readFreshReviewedUISourceCells(await route(changed,i),{doc:x.doc,page}),null);
  plans[i].unhydrated=true;assert.equal(fresh.readFreshReviewedUISourceCells(await route(retained,i),{doc:x.doc,page}),null);delete plans[i].unhydrated;
  const archiveSection={...retained},archive={current:()=>true,image:archiveSection};plans[i].archive=archive;assert.equal(await route(retained,i),archiveSection);delete plans[i].archive;
  env.overrides.images[i][0]=true;assert.equal(fresh.readFreshReviewedUISourceCells(await route(retained,i),{doc:x.doc,page}),null);env.overrides.images[i][0]=null;
  assert.equal(fresh.rebindRetainedReviewedUISource({doc:x.doc,page:page===3?2:3,bytes:x.req.bytes,retained,revision,current:()=>true,overridden:()=>false}),null);

  if(page===3)assert.equal(fresh.rebindRetainedReviewedUISource({doc:x.doc,page,bytes:x.req.bytes,retained,revision,current:()=>true,overridden:s=>s==='Stylus Radius (µm):'}),null,'old authored source override must remain authoritative even when source spelling differs');
  x.named[0].anchor[0]++;assert.equal(fresh.readFreshReviewedUISourceCells(actual,{doc:x.doc,page}),null);assert.equal(fresh.readFreshReviewedUISourceCells(await route(retained,i),{doc:x.doc,page}),null);
  if(page!==2){const currentRows=prior.images.slice();currentRows[i]=actual;env.exactFigureReadiness.blocked(currentRows);assert.equal(env.exactFigureReadiness.needs(page),true);}
  x.named[0].anchor[0]--;
  active=false;assert.equal(fresh.readFreshReviewedUISourceCells(await route(retained,i),{doc:x.doc,page}),null);
 }
});

test('exact UIC p1/p2 original owner leases cooperate with current physical completion, but never replace it',async()=>{
 const {readFile}=await import('node:fs/promises'),app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const a=app.indexOf('function currentFreshReviewedUIVisualFrame('),b=app.indexOf('function currentOrdinaryCapturedMountInput(',a);assert.ok(a>=0&&b>a);
 for(const page of [1,2]){
  const x=fixture('uic-kla-p7',page),revision=['stable'],source=fresh.readFreshReviewedGraphicSource({...x.req,revision});
  assert.ok(source.current());const image=source.section,sourceProof=fresh.readFreshReviewedGraphicSourceCoverage(image,{doc:x.doc,page,revision}),uiProof=fresh.readFreshReviewedUISourceCells(image,{doc:x.doc,page});
  assert.equal(sourceProof.complete,true);assert.ok(uiProof.current());assert.equal(uiProof.saveAuthority,false);
  const frame={page,sourceSHA:x.doc.fileDigest,sourceOnly:true,saveVerified:false,partial:false,pngSHA:'a'.repeat(64),originalPNGSHA:'b'.repeat(64),current:()=>true};
  const evidence={page,rendered:true,partial:false,pngSHA:frame.pngSHA,originalPNGSHA:frame.originalPNGSHA,imageReviewHeld:false,holds:[]},proof={complete:true,evidence,current:()=>true};
  const body={},j={doc:x.doc,sections:x.doc.sections.map(()=>body),imageSections:x.doc.sections.map(()=>image),publicTechnicalImagePending:new Set([3,4])};
  const q={doc:x.doc,generation:{current:()=>true},complete:new Set([1,2]),frames:new Map([[page,frame]]),pageEvidence:new Map([[page,evidence]]),currentFreshUIFrameProofs:new Map([[page,{frame,proof,sourceProof,uiProof,rawBody:body,image,section:x.doc.sections[page-1]}]])};
  const read=new Function('ordinaryVisualCompletionStates','isCapturedVisualDraftFrame','fullSopOffline','syntheticPublic','__LITE__','hasSourceReviewedRaster',app.slice(a,b)+'return currentFreshReviewedUIVisualFrame;')(new WeakMap([[j,q]]),f=>f===frame,false,false,false,()=>false);
  assert.equal(read(j,q,page),frame);
  // Current source proof is not paint proof, including a source-only copied lease.
  q.currentFreshUIFrameProofs.get(page).proof={...proof,complete:false};assert.equal(read(j,q,page),null);
  q.currentFreshUIFrameProofs.get(page).proof=proof;q.complete.delete(page);assert.equal(read(j,q,page),null);q.complete.add(page);
  x.stop();assert.equal(read(j,q,page),null);
 }
});

test('UIC p4 sixth reflected source is exact protected navigation map, and actual vacuum source labels upgrade only unchanged retained source',async()=>{
 const {readEarlyBundledDraft}=await import('../src/reviewed-results-pack.mjs'),x=fixture('uic-kla-p7',4),pack=packs.find(p=>p.id==='uic-kla-p7'),page=4,revision=['current'];
 assert.equal(fresh.readFreshReviewedGraphicSource({...x.req,revision}),null,'five upright owners do not establish six source objects');
 const anchor=[370.119,245.74,434.8,310.86],matrix=[-64.681,0,0,65.12,434.8,245.74],owner={operatorIndex:1249,name:'img_p3_6',width:215,height:216,anchor,matrix},reflected=[owner];x.raster.push(anchor.slice());x.doc.protectedReflectedRasterOwnersAt=()=>reflected;
 const r=fresh.readFreshReviewedGraphicSource({...x.req,revision});assert.ok(r?.current());assert.equal(r.paintAuthority,false);assert.equal(r.saveAuthority,false);assert.deepEqual(r.section.lines.slice(0,4),['FOCUS','ON','STAGE VAC','OFF']);assert.deepEqual(r.section.result.slice(0,4),['對焦','開啟','載台真空','關閉']);assert.equal(r.section.imageReview.images,6);assert.equal(r.section.imageReview.graphicSourceUnknown,0);assert.equal(r.section.imageReview.unplaced,5);
 const ui=fresh.readFreshReviewedUISourceCells(r.section,{doc:x.doc,page}),notes=fresh.readFreshReviewedGraphicNotes(r.section,{doc:x.doc,page});assert.deepEqual(ui.owners.map(o=>o.operatorIndex),[1235]);assert.deepEqual(notes.groups.map(o=>o.operatorIndex),[55,1228]);assert.equal(notes.groups[1].ref,'45R');assert.equal(notes.groups[1].decodedOpaque,true);assert.ok(!notes.groups.some(o=>o.operatorIndex===1249));assert.equal(fresh.readFreshReviewedGraphicSourceCoverage(r.section,{doc:x.doc,page,revision}).complete,true);
 const old=readEarlyBundledDraft({sha:pack.rawSHA,bytes:pack.rawBytes,recipe:pack.recipe}).images[page-1];assert.equal(old.imageReview.graphicSourceUnknown,1);
 const args={doc:x.doc,page,bytes:pack.rawBytes,retained:old,revision,current:()=>true,overridden:()=>false},upgraded=fresh.rebindRetainedReviewedUISource(args);assert.ok(upgraded);assert.deepEqual(upgraded.lines,r.section.lines);
 assert.equal(fresh.rebindRetainedReviewedUISource({...args,retained:{...old,result:['錯誤',old.result[1]]}}),null);
 assert.equal(fresh.rebindRetainedReviewedUISource({...args,overridden:s=>s==='OFF'}),null);
 for(const bad of [{...owner,operatorIndex:1248},{...owner,matrix:[64.681,0,0,65.12,370.119,245.74]},{...owner,width:214},{...owner,anchor:[370,245,434,310]}]){
  x.doc.protectedReflectedRasterOwnersAt=()=>[bad];assert.equal(fresh.readFreshReviewedGraphicSource({...x.req,revision}),null);
 }
 assert.equal(r.current(),false,'old source lease cannot become current after reflected owner replacement');
 x.doc.protectedReflectedRasterOwnersAt=()=>reflected;assert.equal(r.current(),false);
});

test('horizontal reflected source metadata is distinct from upright/orthogonal localization; optional actual UIC original verifies source operator and exact RGB',async()=>{
 const {rasterBounds,namedUprightRasterPlacements}=await import('../src/pdf-image-bounds.mjs'),{OPS,getDocument}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const list={fnArray:[OPS.transform,OPS.paintImageXObject],argsArray:[[-64.681,0,0,65.12,434.8,245.74],['img',215,216]]},reflected=[],orthogonal=[];
 assert.equal(namedUprightRasterPlacements(list,OPS).length,0);assert.equal(rasterBounds(list,OPS,{onReflectedNamed:x=>reflected.push(x),onOrthogonalNamed:x=>orthogonal.push(x)}).length,1);assert.equal(reflected.length,1);assert.equal(orthogonal.length,0);assert.deepEqual(reflected[0].matrix,[-64.681,0,0,65.12,434.8,245.74]);
 if(!process.env.UIC_REFLECTED_ACTUAL_SOURCE)return;
 const {readFile}=await import('node:fs/promises'),{createHash}=await import('node:crypto'),H=x=>createHash('sha256').update(x).digest('hex'),src=await readFile(process.env.UIC_REFLECTED_ACTUAL_SOURCE),p=packs.find(p=>p.id==='uic-kla-p7');assert.equal(H(src),p.rawSHA);
 const task=getDocument({data:new Uint8Array(src),...fresh.reviewedUISourceDecoderOptions(p.rawSHA),verbosity:0,isEvalSupported:false});
 try{const d=await task.promise,page=await d.getPage(4),ops=await page.getOperatorList(),actual=[],raster=rasterBounds(ops,OPS,{onReflectedNamed:x=>actual.push(x)});assert.equal(raster.length,6);assert.equal(namedUprightRasterPlacements(ops,OPS).length,5);assert.equal(actual.length,1);const a=actual[0];assert.equal(a.operatorIndex,1249);assert.deepEqual(a.matrix,reflected[0].matrix);const obj=page.objs.has(a.name)?page.objs.get(a.name):await new Promise(r=>page.objs.get(a.name,r));assert.equal(String(obj.ref),'48R');assert.equal(H(obj.data),'d6f35d0db2f935e3b3384c3ce8cc04997c1e47f3f87239c2b94fa8e09fdbe715');const rgba=new Uint8Array(a.width*a.height*4);for(let i=0;i<a.width*a.height;i++){rgba.set(obj.data.subarray(i*3,i*3+3),i*4);rgba[i*4+3]=255;}assert.equal(H(rgba),'728967209f5e216453b96895d4a4226eb6a064dd15fef5d785cd67ab0d0f5eea');page.cleanup();}finally{await task.destroy();}
});

test('actual scan range admits exact complete separately reviewed adjacent graphic roster before older bulk OCR without invoking the worker',async()=>{
 const {readFile}=await import('node:fs/promises'),{publicBulkImageClaims}=await import('../src/public-technical-image-claim.mjs');
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),from=app.indexOf('async function scanImageRange('),to=app.indexOf('function appendImageSection(',from),x=fixture('foamtec-25',2),terms=new Map(),job={doc:x.doc,file:{size:x.req.bytes},docConsumables:{},reviewedPhotoOnly:new Map(),reviewedWordmarks:new Map()};
 x.doc.scanIllustrations=()=>{assert.fail('exact complete current source must not be rescanned');};
 const env={readFreshReviewedGraphicSource:fresh.readFreshReviewedGraphicSource,hasFreshReviewedGraphicSourcePage:fresh.hasFreshReviewedGraphicSourcePage,hasFreshReviewedUISourcePage:fresh.hasFreshReviewedUISourcePage,hasFreshReviewedAdjacentBulkSourcePage:fresh.hasFreshReviewedAdjacentBulkSourcePage,readBundledEmbeddedImageDraftPage:()=>assert.fail('old OCR cannot preempt current source'),termsFor:()=>terms,bulkSourceFence:()=>({current:()=>true,overridden:()=>false}),reviewedMemoryOverridePresent:()=>false,activePrivateEntriesFor:()=>[],fileCorrectionScope:()=> 'scope',activeGlossary:()=> 'default',catalogStamp:()=>'',current:job,fullSopOffline:false,syntheticPublic:false,corrections:[],cancelled:false,
  $:id=>({value:id==='profile'?'auto':'default',dataset:{}}),defaultTerms:()=> 'default',hasScopedCorrections:()=>false,memoryScopeFor:()=> 'scope',scopeFor:()=> 'scope',exactPrivateSlotsFor:()=>false,coverageRevision:()=>['current'],reviewedNativeOcrPage:()=>false,isPublicTechnicalImagePage:()=>false,bulkClaimAt:(_,i)=>publicBulkImageClaims(x.doc.fileDigest,i,0),graphicSourceUnknownAt:()=>0,reviewedWordmarkPageMaySkipScan:()=>false};
 const source=app.slice(from,to),previous=source.replace('bulkClaimAt(job,i).length&&!hasFreshReviewedUISourcePage(job.doc.fileDigest,i)&&!hasFreshReviewedAdjacentBulkSourcePage(job.doc.fileDigest,i)','bulkClaimAt(job,i).length');assert.notEqual(source,previous);
 const bind=s=>new Function(...Object.keys(env),s+'return scanImageRange;')(...Object.values(env));
 await assert.rejects(bind(previous)(job,2,2,()=>assert.fail('old route cannot publish current proof'),()=>false,{signal:new AbortController().signal}),/exact complete current source must not be rescanned/);
 const scan=bind(source);let got;await scan(job,2,2,(page,data)=>{assert.equal(page,2);got=data},()=>false,{signal:new AbortController().signal});
 assert.ok(got?.freshSourceReading?.current());assert.equal(got.freshSourceReading.section.lines.length,3);assert.equal(got.freshSourceReading.section.imageReview.unplaced,3);assert.equal(got.freshSourceReading.paintAuthority,false);assert.equal(got.savedSection,undefined);
});
test('Fo25 adjacent source coverage is exact and photo-only page five carries no paint authority',async()=>{
 const {publicBulkImageClaims}=await import('../src/public-technical-image-claim.mjs');
 const x=fixture('foamtec-25',2),e=sources.find(e=>e.edition===x.doc.fileDigest&&e.page===2),claims=publicBulkImageClaims(e.edition,e.page,0);
 assert.equal(fresh.coveredReviewedAdjacentBulkSource(e,claims),true);
 for(const c of [{...claims[0],target:'incorrect'},{...claims[0],operatorIndex:1},{...claims[0],regionRGBAsha:'0'.repeat(64)}])assert.equal(fresh.coveredReviewedAdjacentBulkSource(e,[c]),false);
 assert.equal(fresh.coveredReviewedAdjacentBulkSource(e,[...claims,...claims]),false);
 assert.equal(fresh.coveredReviewedAdjacentBulkSource({...e,sourceMatches:false},claims),false);
 const p=fixture('foamtec-25',5),r=fresh.readFreshReviewedGraphicSource(p.req);
 assert.ok(r?.current());assert.equal(r.section.imageReview.labels,0);assert.equal(r.section.imageReview.images,3);assert.equal(r.paintAuthority,false);assert.equal(r.saveAuthority,false);
 assert.deepEqual(r.section.lines,['本頁無可確認的獨立待譯圖字。']);assert.deepEqual(r.section.result,['原始設備照片、紅框和箭頭完整保留。']);
 p.named[0].anchor[0]++;assert.equal(r.current(),false);
 for(const page of [3,4])assert.equal(fresh.hasFreshReviewedGraphicSourcePage(e.edition,page),true); // source candidate does not itself issue physical proof
});
test('exact Arizona PECVD p2 original toolbar adds eight source-owned adjacent camera rows without closing the unreviewed picture or replacing its 19 prior readings',async()=>{
 const {readAZP2ToolbarSourceRoster,readAZP2LowerSourceRoster}=await import('../src/az-pecvd-p2-toolbar-source-roster.mjs'),pin=readAZP2ToolbarSourceRoster(),lower=readAZP2LowerSourceRoster(),x=fixture('amat-p5000-arizona-pecvd',2),revision=['current'];
 assert.ok(pin);assert.deepEqual(pin.rows.map(r=>r.source),['System','Wafer','Chamber A','Chamber B','Recipe','Control','Program','Service']);
 const r=fresh.readFreshReviewedGraphicSource({...x.req,revision});assert.ok(r?.current());const s=r.section;
 assert.deepEqual(s.lines.slice(0,19),x.source.sourceReviewEvidence.sourceGraphicRows.map(q=>q.source));assert.deepEqual(s.result.slice(0,19),x.source.sourceReviewEvidence.sourceGraphicRows.map(q=>q.target));
 assert.deepEqual(s.lines.slice(19),[...pin.rows,...lower.rows].map(q=>q.source));assert.deepEqual(s.result.slice(19),[...pin.rows,...lower.rows].map(q=>q.target));
 const ui=fresh.readFreshReviewedUISourceCells(s,{doc:x.doc,page:2}),notes=fresh.readFreshReviewedGraphicNotes(s,{doc:x.doc,page:2}),coverage=fresh.readFreshReviewedGraphicSourceCoverage(s,{doc:x.doc,page:2,revision});
 assert.ok(ui?.current()&&notes?.current()&&coverage?.current());assert.equal(ui.cameraControlAdjacent,true);assert.equal(ui.paintAuthority,false);assert.deepEqual(ui.owners.map(o=>[o.operatorIndex,o.cells.length]),[[11,3],[154,24]]);assert.equal(ui.owners[1].cells.filter(c=>c.source==='Servo').length,3);assert.equal(ui.owners[1].cells.filter(c=>c.source==='Chart cntl').length,3);assert.equal(ui.owners[1].cells.filter(c=>c.source==='Valid Step / Copy').length,3);assert.equal(notes.groups.flatMap(g=>g.rows).length,19);assert.equal(coverage.complete,false);assert.equal(s.imageReview.graphicSourceUnknown,1);
 assert.equal(fresh.readFreshReviewedUISourceCells(structuredClone(s),{doc:x.doc,page:2}),null);assert.equal(fresh.readFreshReviewedGraphicSource({...x.req,revision,overridden:v=>v==='Chamber B'}),null);
 assert.equal(readAZP2ToolbarSourceRoster({...pin,rows:pin.rows.map((r,i)=>i===3?{...r,target:'腔室 A'}:r)}),null);assert.equal(readAZP2ToolbarSourceRoster({...pin,owner:{...pin.owner,operatorIndex:11}}),null);assert.equal(readAZP2LowerSourceRoster({...lower,complete:true}),null);assert.equal(readAZP2LowerSourceRoster({...lower,rows:lower.rows.map((r,i)=>i===4?{...r,source:'ISPM',target:'未知意義'}:r)}),null);
 const actual=process.env.AZ_P2_TOOLBAR_ACTUAL_ASSET,first=process.env.AZ_P2_FIRST_ACTUAL_ASSET;
 if(actual){const {readFile}=await import('node:fs/promises'),{createHash}=await import('node:crypto'),{createCanvas,loadImage}=await import('@napi-rs/canvas'),H=b=>createHash('sha256').update(b).digest('hex'),bytes=await readFile(actual);assert.equal(H(bytes),pin.owner.rawAssetSHA);const image=await loadImage(bytes),c=createCanvas(image.width,image.height),g=c.getContext('2d');g.drawImage(image,0,0);assert.equal(H(g.getImageData(0,0,c.width,c.height).data),pin.owner.rgbaSHA);for(const row of [...pin.rows,...lower.rows.filter(r=>r.ownerXref===10)]){const [l,t,r,b]=row.sourceAssetBox;assert.equal(H(g.getImageData(l,t,r-l,b-t).data),row.sourceAssetCropSHA);}c.width=c.height=0;if(first){const owner=lower.owners.find(o=>o.xref===9),bytes=await readFile(first);assert.equal(H(bytes),owner.rawAssetSHA);const image=await loadImage(bytes),c=createCanvas(image.width,image.height),g=c.getContext('2d');g.drawImage(image,0,0);assert.equal(H(g.getImageData(0,0,c.width,c.height).data),owner.rgbaSHA);for(const row of lower.rows.filter(r=>r.ownerXref===9)){const [l,t,r,b]=row.sourceAssetBox;assert.equal(H(g.getImageData(l,t,r-l,b-t).data),row.sourceAssetCropSHA);}c.width=c.height=0;}}
 x.named[1].anchor[0]++;assert.equal(r.current(),false);assert.equal(ui.current(),false);assert.equal(fresh.readFreshReviewedGraphicSource({...x.req,revision}),null);
});

test('existing Fo25 last-page source proof retains its exact no-independent-image reading',()=>{const p=fixture('foamtec-25',8),r=fresh.readFreshReviewedGraphicSource(p.req);assert.ok(r?.current());assert.equal(r.section.imageReview.images,2);assert.equal(r.section.imageReview.labels,0);assert.deepEqual(r.section.result,['本頁僅有原生文字與設備照片，無須另行翻譯的圖中文字。']);assert.equal(r.paintAuthority,false);assert.equal(r.saveAuthority,false);});

test('actual scan range admits exact current original wordmark in SOP without opening historical alias before older bulk OCR without invoking the worker',async()=>{
 const {readFile}=await import('node:fs/promises'),{publicBulkImageClaims}=await import('../src/public-technical-image-claim.mjs');
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),from=app.indexOf('async function scanImageRange('),to=app.indexOf('function appendImageSection(',from),x=fixture('foamtec-31',1),terms=new Map(),job={doc:x.doc,file:{size:x.req.bytes},docConsumables:{},reviewedPhotoOnly:new Map(),reviewedWordmarks:new Map()};
 x.doc.scanIllustrations=()=>{assert.fail('exact complete current source must not be rescanned');};
 const env={readFreshReviewedGraphicSource:fresh.readFreshReviewedGraphicSource,hasFreshReviewedGraphicSourcePage:fresh.hasFreshReviewedGraphicSourcePage,hasFreshReviewedUISourcePage:fresh.hasFreshReviewedUISourcePage,hasFreshReviewedAdjacentBulkSourcePage:fresh.hasFreshReviewedAdjacentBulkSourcePage,readBundledEmbeddedImageDraftPage:()=>assert.fail('old OCR cannot preempt current source'),termsFor:()=>terms,bulkSourceFence:()=>({current:()=>true,overridden:()=>false}),reviewedMemoryOverridePresent:()=>false,activePrivateEntriesFor:()=>[],fileCorrectionScope:()=> 'scope',activeGlossary:()=> 'default',catalogStamp:()=>'',current:job,fullSopOffline:true,syntheticPublic:false,corrections:[],cancelled:false,
  $:id=>({value:id==='profile'?'auto':'default',dataset:{}}),defaultTerms:()=> 'default',hasScopedCorrections:()=>false,memoryScopeFor:()=> 'scope',scopeFor:()=> 'scope',exactPrivateSlotsFor:()=>false,coverageRevision:()=>['current'],reviewedNativeOcrPage:()=>false,isPublicTechnicalImagePage:()=>false,bulkClaimAt:(_,i)=>publicBulkImageClaims(x.doc.fileDigest,i,0),graphicSourceUnknownAt:()=>0,reviewedWordmarkPageMaySkipScan:()=>false};
 const source=app.slice(from,to),previous=source.replace("knownReadingRevision.every((v,i)=>Object.is(v,revision[i]))&&!syntheticPublic","knownReadingRevision.every((v,i)=>Object.is(v,revision[i]))&&!fullSopOffline&&!syntheticPublic");assert.notEqual(source,previous);
 const bind=s=>new Function(...Object.keys(env),s+'return scanImageRange;')(...Object.values(env));
 await assert.rejects(bind(previous)(job,1,1,()=>assert.fail('old route cannot publish current proof'),()=>false,{signal:new AbortController().signal}),/exact complete current source must not be rescanned/);
 const scan=bind(source);let got;await scan(job,1,1,(page,data)=>{assert.equal(page,1);got=data},()=>false,{signal:new AbortController().signal});
 assert.ok(got?.freshSourceReading?.current());assert.equal(got.freshSourceReading.section.lines.length,3);assert.equal(got.freshSourceReading.section.imageReview.unplaced,3);assert.equal(got.freshSourceReading.paintAuthority,false);assert.equal(got.savedSection,undefined);
});
test('exact compact Fo31 original wordmark and Fo32 printed time labels preserve complete current source',()=>{
 for(const [id,count,clocks] of [['foamtec-31',5,[]],['foamtec-32',3,['9:16','10:19']]]){const x=fixture(id,1),r=fresh.readFreshReviewedGraphicSource({...x.req,revision:['current']});assert.ok(r?.current(),id);assert.equal(r.section.imageReview.images,count);assert.equal(r.section.imageReview.labels,clocks.length+3);assert.equal(r.section.imageReview.unplaced,3);assert.deepEqual(r.section.lines.slice(0,clocks.length),clocks);assert.deepEqual(r.section.result.slice(0,clocks.length),clocks);const cov=fresh.readFreshReviewedGraphicSourceCoverage(r.section,{doc:x.doc,page:1,revision:['current']});assert.ok(cov.current());assert.deepEqual(cov.rows.filter(r=>r.literal).map(r=>r.source),clocks);assert.equal(fresh.readFreshReviewedGraphicSource({...x.req,overridden:()=>true}),null);x.named[0].anchor[0]++;assert.equal(r.current(),false);}
});

test('Fo31 exact original reviewed camera photos preserve unreadable background; Arizona equipment brand and original links remain source-only',async()=>{
 const {OPS}=await import('pdfjs-dist/legacy/build/pdf.mjs'),{sourceGraphicInventory}=await import('../src/source-graphic-inventory.mjs'),{currentPhotoSourceDisposition}=await import('../src/retrospective-photo-reading.mjs');
 const x=fixture('foamtec-31',3),f=fresh.readFreshReviewedGraphicSource(x.req);assert.ok(f?.current());assert.equal(f.section.imageReview.labels,0);assert.equal(f.section.imageReview.graphicSourceUnknown,0);assert.equal(f.paintAuthority,false);x.named[1].operatorIndex++;assert.equal(f.current(),false);assert.equal(fresh.readFreshReviewedGraphicSource(x.req),null);
 const a=fixture('kla-arizona-p15',1),view=a.doc.sections[0].view.viewBox,n=a.source.inventory.annotationCount,annotations=Array.from({length:n},(_,i)=>({annotationType:2,subtype:'Link',annotationFlags:0,hasAppearance:false,hasOwnCanvas:false,rotation:0,isEditable:false,borderStyle:{width:0},id:'fixture-link-'+i,rect:[10+i*2,10,11+i*2,11],url:'https://example.invalid/reference'})),list={fnArray:[OPS.fill,OPS.paintImageXObject],argsArray:[[],[]]},receipts=[{operatorIndex:1,malformed:false,expected:1,bound:1}],inv=()=>sourceGraphicInventory(list,OPS,a.raster,receipts,annotations.length,{annotations,items:[],viewBox:view,rotation:0});
 let inventory=inv();a.doc.graphicInventoryAt=()=>inventory;assert.deepEqual(inventory,a.inventory);
 const photo=currentPhotoSourceDisposition(a.doc,1,a.req.bytes,inventory);assert.ok(photo?.current());assert.deepEqual(photo.preservedOriginalLiterals,['uvex']);assert.equal(photo.printedLiteralRows,undefined);
 const r=fresh.readFreshReviewedGraphicSource(a.req);assert.ok(r?.current());assert.deepEqual(r.section.result,['原設備照片中的機型、品牌及無法可靠讀取的遠處標籤原樣保留。']);assert.equal(r.paintAuthority,false);assert.equal(r.saveAuthority,false);assert.equal(r.section.imageReview.labels,0);
 annotations[0].hasAppearance=true;assert.equal(r.current(),false);assert.equal(fresh.readFreshReviewedGraphicSource(a.req),null);
});

test('retired Fo12 cover frame retains all nine exact source-owned current graphic readings on lazy native restore, not old pixels',async()=>{
 const {readEarlyBundledDraft}=await import('../src/reviewed-results-pack.mjs');
 const pack=packs.find(p=>p.id==='foamtec-12'),prior=readEarlyBundledDraft({sha:pack.rawSHA,bytes:pack.rawBytes,recipe:pack.recipe}),x=fixture('foamtec-12',1),retained=prior.images[0],revision=['current'];
 const args={doc:x.doc,page:1,bytes:pack.rawBytes,retained,revision,current:x.req.current,overridden:()=>false};
 assert.equal(retained.lines.length,9);assert.equal(fresh.readFreshReviewedGraphicNotes(retained,{doc:x.doc,page:1}),null);
 const {readFile}=await import('node:fs/promises'),app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const start=app.indexOf(' const images=await Promise.all(prior.images.map(async(x,i)=>{',app.indexOf('async function restoreBundledDraftReading(')),end=app.indexOf('  const result=[...section.result]',start);
 assert.ok(start>=0&&end>start);
 const restoration=app.slice(start,end).replace(' const images=await Promise.all(prior.images.map(async(x,i)=>{','return async(x,i)=>{')+'return section;};';
 let fallback=0;const env={plans:[{}],j:{doc:x.doc,file:{size:pack.rawBytes},imageSections:prior.images,reviewedWordmarks:new Map()},prior,doc:x.doc,revision,valid:x.req.current,fullSopOffline:false,syntheticPublic:false,explicitNativeAll:false,workspace:null,exactPrivateSlotsFor:()=>false,$:id=>({value:id==='profile'?'auto':'default'}),defaultTerms:()=> 'default',blocked:()=>false,reviewedMemoryOverridePresent:()=>false,activePrivateEntriesFor:()=>[],scope:'scope',exactScope:'exact',rebindRetainedReviewedUISource:fresh.rebindRetainedReviewedUISource,exactFigureReadiness:null,exactFigureSourceBound:new Set(),overrides:{images:[retained.lines.map(()=>null)]},exactFigureUpdated:new Set(),vendorWordmarkCaption:null,dedupeReviewedWordmarkPaint:r=>r,termMap:new Map(),retainedInstalledImageReading:()=>null,revalidatePublicImageSaved:async(_j,_page,r)=>{fallback++;return r;}};
 const route=new Function(...Object.keys(env),restoration)(...Object.values(env)),restored=await route(retained,0);
 assert.equal(fallback,0);assert.equal(fresh.readFreshReviewedGraphicNotes(restored,{doc:x.doc,page:1}).groups.length,2);

 const rebound=fresh.rebindRetainedReviewedUISource(args);
 assert.ok(rebound,'exact current source graphic rows must recover original owner lease');
 const proof=fresh.readFreshReviewedGraphicNotes(rebound,{doc:x.doc,page:1});
 assert.ok(proof?.current());assert.deepEqual(proof.groups.map(g=>[g.ref,g.rows.length]),[['73R',6],['71R',3]]);
 assert.equal(proof.groups.reduce((n,g)=>n+g.rows.length,0),9);assert.ok(proof.groups.find(g=>g.ref==='71R').indexedProof);
 assert.equal(proof.paintAuthority,false);assert.equal(proof.saveAuthority,false);assert.equal(rebound.labelBoxes,undefined);
 assert.equal(fresh.readFreshReviewedGraphicSourceCoverage(rebound,{doc:x.doc,page:1,revision}).rows.length,9);
 assert.equal(fresh.readFreshReviewedGraphicNotes(structuredClone(rebound),{doc:x.doc,page:1}),null);
 assert.equal(fresh.rebindRetainedReviewedUISource({...args,retained:pack.images[0]}),null,'obsolete raw OCR does not replace current nine rows');
 assert.equal(fresh.rebindRetainedReviewedUISource({...args,overridden:s=>s===retained.lines[0]}),null);
 const changed=structuredClone(retained);changed.result[0]+='改';assert.equal(fresh.rebindRetainedReviewedUISource({...args,retained:changed}),null);
 x.named[4].anchor[0]++;assert.equal(proof.current(),false);
});

test('Fo33 complete original photo roster bypasses broad OCR but still enters the actual native bulk source worker',async()=>{
 const {readFile}=await import('node:fs/promises'),{publicBulkImageClaims}=await import('../src/public-technical-image-claim.mjs'),{recoverBulkPublicImageReadings}=await import('../src/public-technical-image-bulk.mjs');
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),from=app.indexOf('async function scanImageRange('),to=app.indexOf('function appendImageSection(',from),x=fixture('foamtec-33',6),terms=new Map(),job={doc:x.doc,file:{size:x.req.bytes},docConsumables:{},reviewedPhotoOnly:new Map(),reviewedWordmarks:new Map()};
 const e=x.source,claims=publicBulkImageClaims(e.edition,e.page,0);assert.equal(claims.length,1);assert.equal(claims[0].sourceReadRotation,180);assert.equal(claims[0].nativeControlAdjacentReading,true);
 assert.equal(fresh.coveredReviewedNativeBulkSource(e,claims),true);
 for(const bad of [{...claims[0],nativeControlAdjacentReading:false},{...claims[0],sourceReadRotation:0},{...claims[0],regionRGBAsha:'f'.repeat(64)},{...claims[0],target:'incorrect'}])assert.equal(fresh.coveredReviewedNativeBulkSource(e,[bad]),false);
 assert.equal(fresh.coveredReviewedNativeBulkSource({...e,objects:e.objects.slice(1)},claims),false);
 x.doc.scanIllustrations=()=>{assert.fail('exact complete current source must not be rescanned');};
 const env={readFreshReviewedGraphicSource:fresh.readFreshReviewedGraphicSource,hasFreshReviewedGraphicSourcePage:fresh.hasFreshReviewedGraphicSourcePage,hasFreshReviewedUISourcePage:fresh.hasFreshReviewedUISourcePage,hasFreshReviewedAdjacentBulkSourcePage:fresh.hasFreshReviewedAdjacentBulkSourcePage,readBundledEmbeddedImageDraftPage:()=>assert.fail('old OCR cannot preempt current source'),termsFor:()=>terms,bulkSourceFence:()=>({current:()=>true,overridden:()=>false}),reviewedMemoryOverridePresent:()=>false,activePrivateEntriesFor:()=>[],fileCorrectionScope:()=> 'scope',activeGlossary:()=> 'default',catalogStamp:()=>'',current:job,fullSopOffline:false,syntheticPublic:false,corrections:[],cancelled:false,
  $:id=>({value:id==='profile'?'auto':'default',dataset:{}}),defaultTerms:()=> 'default',hasScopedCorrections:()=>false,memoryScopeFor:()=> 'scope',scopeFor:()=> 'scope',exactPrivateSlotsFor:()=>false,coverageRevision:()=>['current'],reviewedNativeOcrPage:()=>false,isPublicTechnicalImagePage:()=>false,bulkClaimAt:(_,i)=>publicBulkImageClaims(e.edition,i,0),graphicSourceUnknownAt:()=>0,reviewedWordmarkPageMaySkipScan:()=>false};
 const scan=new Function(...Object.keys(env),app.slice(from,to)+'return scanImageRange;')(...Object.values(env));let data;
 await scan(job,6,6,(p,d)=>{assert.equal(p,6);data=d},()=>false,{signal:new AbortController().signal});
 assert.ok(data?.freshBulkSourceRoster?.current());assert.equal(data.freshSourceReading,undefined);assert.equal(data.imageCount,3);assert.deepEqual(data.labels,[]);
 const missingToken=recoverBulkPublicImageReadings(null,data.labels,e.edition,6,0);assert.equal(missingToken.held,1);assert.equal(missingToken.entries.length,0);assert.equal(missingToken.diagnostics[0].state,'held-native');
 assert.match(app,/preparePublicTechnicalImageSource\?\.\(index/);assert.match(app,/recoverBulkPublicImageReadings\(bulkLive\(\)\?bulkToken:null,data\.labels/);
 x.named[0].operatorIndex++;assert.equal(data.freshBulkSourceRoster.current(),false);
});

test('current exact original UI authority supersedes older target wording only on the same genuine original source cells',async()=>{
 const {publicBulkImageClaims}=await import('../src/public-technical-image-claim.mjs'),{readCompactReviewedUIOriginalSource}=await import('../src/compact-reviewed-ui-original-source.mjs'),{imageCoverage}=await import('../src/upload-coverage.mjs');
 const x=fixture('yale-kla-p7',6),e=x.source,record=readCompactReviewedUIOriginalSource(e),claims=publicBulkImageClaims(e.edition,e.page,e.rotation);assert.ok(record);assert.equal(claims.length,2);
 const old=claims.find(c=>c.source==='Determine the scan path'),row=record.graphics.find(r=>r.source===old.source);assert.equal(old.target,'決定掃描路徑');assert.equal(row.target,'確定掃描路徑');
 assert.equal(fresh.coveredOlderBulkUICells(claims,e.objects,record.graphics),false,'unbranded old-target mismatch cannot grant source authority');
 assert.equal(fresh.coveredOlderBulkUICells(claims,e.objects,record.graphics,{sourceAuthority:e}),true);
 assert.equal(fresh.coveredOlderBulkUICells(claims.slice(1),e.objects,record.graphics,{sourceAuthority:e}),false,'entire original alpha source group must remain present');
 const p=fresh.readFreshReviewedGraphicSource({...x.req,revision:['current']});assert.ok(p?.current());assert.equal(p.section.result[p.section.lines.indexOf(old.source)],row.target);assert.ok(imageCoverage(x.doc,6,p.section,['current']).every(r=>r.ownerBound===true));assert.equal(p.paintAuthority,false);assert.equal(p.saveAuthority,false);
 assert.equal(fresh.readFreshReviewedGraphicSource({...x.req,overridden:s=>s===old.source}),null);
 for(const mutate of [a=>a[0].operatorIndex++,a=>a[0].source='Different operation',a=>a[0].page=5,a=>a[0].regionPixels=[0,0,2,2],a=>a[0].target='偽造未核准舊目標',a=>a.push({...a[0]})]){const a=structuredClone(claims);mutate(a);assert.equal(fresh.coveredOlderBulkUICells(a,e.objects,record.graphics,{sourceAuthority:e}),false);}
 const wrong=structuredClone(record.graphics);wrong.find(r=>r.source===old.source).target=old.target;assert.equal(fresh.coveredOlderBulkUICells(claims,e.objects,wrong,{sourceAuthority:e}),false);
 x.named[0].anchor[0]++;assert.equal(p.current(),false);
 const y=fixture('yale-kla-p7',2),s=y.source,r=readCompactReviewedUIOriginalSource(s),c=publicBulkImageClaims(s.edition,s.page,s.rotation);assert.ok(r);const cancel=c.find(x=>x.source==='Cancel');assert.ok(cancel);const rest=c.filter(x=>x!==cancel);assert.equal(fresh.coveredOlderBulkUICells(rest,s.objects,r.graphics,{sourceAuthority:s}),true,'actual micro-unit source aliases retain exact same value and current source scope');assert.equal(fresh.coveredOlderBulkUICells(c,s.objects,r.graphics,{sourceAuthority:s}),false,'unproved protected owner remains held, no whole-source grant');const partial=fresh.readFreshReviewedGraphicSource({...y.req,revision:['partial']});assert.ok(partial?.current());assert.equal(partial.pendingOriginalUIReading,true);assert.equal(partial.section.imageReview.graphicSourceUnknown,1);assert.equal(partial.section.lines.length,6);assert.deepEqual(partial.section.result,r.graphics.map(x=>x.target));assert.equal(fresh.readFreshReviewedGraphicSourceCoverage(partial.section,{doc:y.doc,page:2,revision:['partial']}).complete,false);assert.ok(imageCoverage(y.doc,2,partial.section,['partial']).every(r=>r.ownerBound===true));assert.equal(fresh.resolvePendingReviewedOriginalUIReading(partial.section,{doc:y.doc,page:2,revision:['partial'],token:{}}),null,'forged native token never approves unknown source');y.named[0].anchor[0]++;assert.equal(partial.current(),false);
});

test('actual current original UI consumer publishes six verified siblings before attempting the unresolved original role',async()=>{
 const {readFile}=await import('node:fs/promises'),{screenReading}=await import('../src/upload-coverage.mjs');const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=app.indexOf('        if(data.freshSourceReading){'),b=app.indexOf('        if(data.savedSection){',a);assert.ok(a>=0&&b>a);
 const y=fixture('yale-kla-p7',2),revision=['partial'],f=fresh.readFreshReviewedGraphicSource({...y.req,revision}),j={doc:y.doc,sections:[],imageSections:[]};assert.ok(f.pendingOriginalUIReading);
 let release,events=[],stored=0,worker=0;j.doc.preparePublicTechnicalImageSource=async(page,options)=>{assert.equal(page,2);assert.equal(stored,1);assert.equal(events.length,6);assert.equal(options.shouldStop(),false);worker++;return new Promise(r=>release=r);};
 const bindings={data:{freshSourceReading:f},j,index:2,reviewedRevisit:false,focus:false,early:{durableCurrent:()=>true},cancelled:false,stopped:()=>stored===1,readFreshReviewedGraphicSourceCoverage:fresh.readFreshReviewedGraphicSourceCoverage,coverageRevision:()=>revision,screenReading,noteImmediateSemanticComparison:(_j,r)=>events.push(r),store:(p,s)=>{stored++;j.imageSections[p-1]=s;},staged:{has:()=>false,replaceCurrent:()=>assert.fail('unverified native one-off must not replace')},ocr:new AbortController(),resolvePendingReviewedOriginalUIReading:fresh.resolvePendingReviewedOriginalUIReading};
 const run=new Function('b',`const {${Object.keys(bindings).join(',')}}=b;return (async()=>{${app.slice(a,b)}})();`)(bindings);assert.equal(stored,1);assert.equal(worker,1);assert.ok(events.every(r=>r.ownerBound&&r.unresolved===false));assert.equal(j.imageSections[1].imageReview.graphicSourceUnknown,1);release({});await run;assert.equal(events.length,6);assert.equal(j.imageSections[1],f.section);assert.equal(stored,1);
});
