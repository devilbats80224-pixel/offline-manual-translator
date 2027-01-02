import test from 'node:test';import assert from 'node:assert/strict';
import catalogue from '../src/public-embedded-image-draft-catalog.json' with {type:'json'};
import manifest from '../src/public-manual-source-manifest.json' with {type:'json'};
import {readBundledEmbeddedImageDraftPage} from '../src/public-embedded-image-draft-reading.mjs';
test('actual same-edition direct-image OCR reading may be reused without recognition or paint authority, preserving explicit unknown source',()=>{
 const p=catalogue.pages.find(p=>p.id==='foamtec-01'&&p.page===1),m=manifest.rows.find(m=>m.sha256===p.edition),sections=Array.from({length:m.pages},(_,i)=>({p:i+1,view:{rotation:p.rotation}})),doc={fileDigest:p.edition,sections,rasterAt:()=>p.sourceOwners.map(x=>x.box)};
 let current=true;const req={doc,page:p.page,bytes:m.bytes,current:()=>current},draft=readBundledEmbeddedImageDraftPage(req);
 assert.ok(draft?.current());assert.equal(draft.paintAuthority,false);assert.equal(draft.automaticStore,false);assert.equal(draft.sourceOnly,true);assert.ok(draft.section.imageReview.graphicSourceUnknown);assert.equal(draft.section.labelBoxes,undefined);
 assert.equal(readBundledEmbeddedImageDraftPage({...req,bytes:m.bytes+1}),null);assert.equal(readBundledEmbeddedImageDraftPage({...req,doc:{...doc,fileDigest:'0'.repeat(64)}}),null);assert.equal(readBundledEmbeddedImageDraftPage({...req,doc:{...doc,rasterAt:()=>[[0,0,1,1]]}}),null);
 current=false;assert.equal(draft.current(),false);assert.equal(readBundledEmbeddedImageDraftPage(req),null);
});

import {bindBundledEmbeddedImagePreview} from '../src/public-embedded-image-draft-reading.mjs';
import {readGraphicDraftPreview} from '../src/graphic-draft-preview.mjs';
test('retained real Fo13 diagram labels enter only the existing current preview lease; logo, foreign raster and saved trust unchanged',()=>{
 const p=catalogue.pages.find(r=>r.id==='foamtec-13'&&r.page===2),m=manifest.rows.find(r=>r.sha256===p.edition),assets=new Map(catalogue.assets.map(r=>[r.key,r])),raster=p.sourceOwners.map(o=>o.box),named=p.sourceOwners.filter(o=>assets.has(o.key)).map(o=>({operatorIndex:o.operatorIndex,width:assets.get(o.key).width,height:assets.get(o.key).height,anchor:o.box}));
 const doc={fileDigest:p.edition,sections:Array.from({length:m.pages},(_,i)=>({p:i+1,view:{rotation:0}})),rasterAt:()=>raster,namedRasterOwnersAt:()=>named};let current=true;const section=structuredClone(p.section),req={doc,page:2,bytes:m.bytes,section,current:()=>current};
 assert.equal(bindBundledEmbeddedImagePreview(req),true);const lease=readGraphicDraftPreview(section);assert.deepEqual(lease.rows.map(r=>section.lines[r.i]),['PLASMA','IGNITION','HEAD','TOP','UNIT','BOTTOM']);assert.ok(lease.rows.every(r=>r.words.length===1&&r.paperWordFit===true));assert.equal(section.labelBoxes,undefined);assert.ok(section.review);assert.ok(lease.current());current=false;assert.equal(readGraphicDraftPreview(section),null);current=true;assert.equal(readGraphicDraftPreview(section),null);
 assert.equal(bindBundledEmbeddedImagePreview({...req,section:structuredClone(p.section),doc:{...doc,namedRasterOwnersAt:()=>named.map(o=>({...o,operatorIndex:o.operatorIndex+1}))}}),false);
 assert.equal(bindBundledEmbeddedImagePreview({...req,section:structuredClone(p.section),bytes:m.bytes+1}),false);
 const edited=structuredClone(p.section);edited.result=edited.result.map(s=>s+'誤');assert.equal(bindBundledEmbeddedImagePreview({...req,section:edited}),false);
});
test('actual repeated Yale labels bind each exact occurrence and unknown graphic elsewhere does not erase confirmed candidates',()=>{
 const p=catalogue.pages.find(r=>r.id==='yale-kla-p7'&&r.page===4),m=manifest.rows.find(r=>r.sha256===p.edition),assets=new Map(catalogue.assets.map(r=>[r.key,r])),raster=p.sourceOwners.map(o=>o.box),named=p.sourceOwners.filter(o=>assets.has(o.key)).map(o=>({operatorIndex:o.operatorIndex,width:assets.get(o.key).width,height:assets.get(o.key).height,anchor:o.box}));
 const doc={fileDigest:p.edition,sections:Array.from({length:m.pages},(_,i)=>({p:i+1,view:{rotation:p.rotation}})),rasterAt:()=>raster,namedRasterOwnersAt:()=>named};const section=structuredClone(p.section),req={doc,page:p.page,bytes:m.bytes,section,current:()=>true};
 assert.ok(bindBundledEmbeddedImagePreview(req));const on=readGraphicDraftPreview(section).rows.filter(r=>section.lines[r.i]==='ON');assert.deepEqual(on.map(r=>r.i),[1,6,11]);assert.equal(new Set(on.map(r=>JSON.stringify(r.box))).size,3);assert.equal(new Set(on.map(r=>JSON.stringify(r.figure))).size,2);assert.equal(section.labelBoxes,undefined);
 const changed=structuredClone(p.section);changed.result[6]='另一個無關翻譯';assert.ok(bindBundledEmbeddedImagePreview({...req,section:changed}));assert.deepEqual(readGraphicDraftPreview(changed).rows.filter(r=>changed.lines[r.i]==='ON').map(r=>r.i),[1,11]);
});

test('actual scanImageRange buffered known image reading survives normal producer OCR close, but not selected source or term drift',async()=>{
 const {readFile}=await import('node:fs/promises'),{prefetchImagePages}=await import('../src/image-prefetch.mjs'),app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const from=app.indexOf('async function scanImageRange('),to=app.indexOf('function appendImageSection(',from);assert.ok(from>=0&&to>from);
 const p=catalogue.pages.find(p=>p.id==='foamtec-25'&&p.page===3&&p.unmatched===0),m=manifest.rows.find(m=>m.sha256===p.edition);
 const doc={fileDigest:p.edition,sections:Array.from({length:m.pages},(_,i)=>({p:i+1,view:{rotation:p.rotation}})),rasterAt:()=>p.sourceOwners.map(x=>x.box),scanIllustrations(){assert.fail('known source must not run OCR');}};
 const job={doc,file:{size:m.bytes},docConsumables:{},reviewedPhotoOnly:new Map(),reviewedWordmarks:new Map()};let glossary='default',cancelled=false,termEpoch=0,actualToken;
 const correctionSet=[],controller=new AbortController(),producerClosed=Promise.withResolvers();let producerError;
 const env={readBundledEmbeddedImageDraftPage,activeGlossary:()=>glossary,catalogStamp:()=>'',current:job,fullSopOffline:false,syntheticPublic:false,corrections:correctionSet,
  $:id=>({value:id==='profile'?'auto':glossary,dataset:{}}),defaultTerms:()=> 'default',hasScopedCorrections:()=>false,memoryScopeFor:()=> 'scope',scopeFor:()=> 'scope',exactPrivateSlotsFor:()=>false,
  coverageRevision:()=>[glossary,termEpoch,correctionSet],reviewedNativeOcrPage:()=>false,isPublicTechnicalImagePage:()=>false,bulkClaimAt:()=>[],graphicSourceUnknownAt:()=>0,reviewedWordmarkPageMaySkipScan:()=>false,
  getCancelled:()=>cancelled,serializeCorrections:JSON.stringify};
 Object.defineProperty(env,'cancelled',{get:()=>cancelled,enumerable:true});
 const scan=new Function(...Object.keys(env),app.slice(from,to)+'return scanImageRange;')(...Object.values(env));
 const prefetch=prefetchImagePages(async emit=>{try{await scan(job,p.page,p.page,(page,data)=>{actualToken=data.bundledSourceReading;emit(page,data);},()=>false,{signal:controller.signal});}catch(e){producerError=e;}finally{controller.abort();producerClosed.resolve();}},{owner:job});
 try{
 await producerClosed.promise;if(producerError)throw producerError;const data=await prefetch.take(p.page);assert.ok(data?.savedSection);assert.equal(data.bundledSourceReading,actualToken);
 assert.equal(controller.signal.aborted,true,'normal producer released its OCR worker');
 assert.equal(data.bundledSourceReading.current(),true,'independently authenticated retained source reading is not a worker receipt');
 assert.equal(data.bundledSourceReading.paintAuthority,false);
 termEpoch++;
 assert.equal(data.bundledSourceReading.current(),false,'real selected lexical revision must invalidate');
 }finally{await prefetch.close();}
});

test('two independently read LEVEL controls rebind their real source occurrence rather than low-confidence OCR',()=>{
 const p=catalogue.pages.find(r=>r.id==='yale-kla-p7'&&r.page===7),m=manifest.rows.find(r=>r.sha256===p.edition),assets=new Map(catalogue.assets.map(r=>[r.key,r])),raster=p.sourceOwners.map(o=>o.box),named=p.sourceOwners.filter(o=>assets.has(o.key)).map(o=>({operatorIndex:o.operatorIndex,width:assets.get(o.key).width,height:assets.get(o.key).height,anchor:o.box}));
 const doc={fileDigest:p.edition,sections:Array.from({length:m.pages},(_,i)=>({p:i+1,view:{rotation:p.rotation}})),rasterAt:()=>raster,namedRasterOwnersAt:()=>named};let live=true;const section=structuredClone(p.section),req={doc,page:p.page,bytes:m.bytes,section,current:()=>live};
 assert.ok(bindBundledEmbeddedImagePreview(req));const rows=readGraphicDraftPreview(section).rows.filter(r=>section.lines[r.i]==='LEVEL');assert.deepEqual(rows.map(r=>r.i),[1,2]);assert.equal(new Set(rows.map(r=>JSON.stringify(r.figure))).size,2);assert.ok(rows.every(r=>r.box[1]>=r.figure[1]&&r.box[3]<=r.figure[3]));assert.equal(section.labelBoxes,undefined);assert.equal(section.imageReview.graphicSourceUnknown,1);live=false;assert.equal(readGraphicDraftPreview(section),null);
 const changed=structuredClone(p.section);changed.result[1]='評估';live=true;bindBundledEmbeddedImagePreview({...req,section:changed});assert.ok(!readGraphicDraftPreview(changed)?.rows.some(r=>r.i===1));
});

import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readCurrentInlineControlSourceOwner,isCurrentInlineControlSourceOwner} from '../src/public-embedded-image-draft-reading.mjs';
test('five independently reviewed exact source inline controls require each original occurrence, full graphic roster, current source and private witness',()=>{
 const p=catalogue.pages.find(r=>r.id==='yale-kla-p7'&&r.page===7),m=manifest.rows.find(r=>r.sha256===p.edition),raster=p.sourceOwners.map(o=>o.box.slice()),named=p.sourceOwners.map(o=>{const [,w,h]=o.key.match(/^rgba:(\d+)x(\d+):/u);return {operatorIndex:o.operatorIndex,width:+w,height:+h,anchor:o.box.slice()};}),inventory={vector:true,annotation:false,annotationCount:0,annotationUnknown:false,rasterCount:10,tiny:1,unboundRaster:false};
 const sections=Array.from({length:m.pages},(_,i)=>({p:i+1,view:{rotation:0}}));sections[6].units=packs.find(q=>q.id===p.id).body[6].lines.map(orig=>({orig,text:orig}));const doc={fileDigest:p.edition,sections,rasterAt:()=>raster,namedRasterOwnersAt:()=>named,graphicInventoryAt:()=>inventory};let current=true;const req={doc,section:sections[6],page:7,bytes:m.bytes,current:()=>current};
 const all=[773,784,796,808,844].map(operatorIndex=>readCurrentInlineControlSourceOwner({...req,operatorIndex}));assert.ok(all.every(isCurrentInlineControlSourceOwner));assert.deepEqual(all.map(r=>r.source),['LEVEL','LEVEL','STATS','CALC','MAN LOAD']);assert.deepEqual(all.map(r=>r.bodyOrdinal),[13,16,20,22,32]);assert.equal(new Set(all.map(r=>JSON.stringify(r.anchor))).size,5);assert.ok(!isCurrentInlineControlSourceOwner({...all[0]}));assert.equal(readCurrentInlineControlSourceOwner({...req,operatorIndex:820}),null);assert.equal(readCurrentInlineControlSourceOwner({...req,operatorIndex:773,bytes:m.bytes+1}),null);
 named[4].anchor[0]++;assert.ok(!isCurrentInlineControlSourceOwner(all[2]));named[4].anchor[0]--;assert.ok(!isCurrentInlineControlSourceOwner(all[2]));const newProof=readCurrentInlineControlSourceOwner({...req,operatorIndex:773});assert.ok(newProof);sections[6].units[12].orig='Press other';assert.ok(!isCurrentInlineControlSourceOwner(newProof));current=false;assert.equal(readCurrentInlineControlSourceOwner({...req,operatorIndex:796}),null);
});

import {projectKnownAdjacentProductReading,hasCurrentBundledInlineControlReading} from '../src/public-embedded-image-draft-reading.mjs';
import {ordinaryVisualBodyCoverage} from '../src/ordinary-visual-completion.mjs';
test('full independently read inline source scene closes only source uncertainty; each control requires actual matched current native target placement',()=>{
 const p=catalogue.pages.find(r=>r.id==='yale-kla-p7'&&r.page===7),m=manifest.rows.find(r=>r.sha256===p.edition),raster=p.sourceOwners.map(o=>o.box.slice()),named=p.sourceOwners.map(o=>{const [,w,h]=o.key.match(/^rgba:(\d+)x(\d+):/u);return {operatorIndex:o.operatorIndex,width:+w,height:+h,anchor:o.box.slice()};}),inventory={vector:true,annotation:false,annotationCount:0,annotationUnknown:false,rasterCount:10,tiny:1,unboundRaster:false};
 const body=structuredClone(packs.find(q=>q.id===p.id).body[6]),sections=Array.from({length:m.pages},(_,i)=>({p:i+1,view:{rotation:0}}));sections[6].units=body.lines.map(orig=>({orig,text:orig}));const doc={fileDigest:p.edition,sections,rasterAt:()=>raster,namedRasterOwnersAt:()=>named,graphicInventoryAt:()=>inventory};let current=true;const section=structuredClone(p.section),req={doc,page:7,bytes:m.bytes,section,current:()=>current};
 const projected=projectKnownAdjacentProductReading(req);assert.notEqual(projected,section);assert.deepEqual(projected.lines,['Yale','LEVEL','LEVEL','Profiler 9.0','STATS','CALC','MAN LOAD']);assert.deepEqual(projected.result,['Yale','水平校正','水平校正','Profiler 9.0','統計','計算','手動裝載']);assert.equal(projected.imageReview.graphicSourceUnknown,0);assert.equal(projected.imageReview.unplaced,5);assert.equal(projected.labelBoxes,undefined);
 const frame={page:7,sourceSHA:p.edition,current:()=>true,layout:[],rows:[]};const reads=(i,coverage=ordinaryVisualBodyCoverage(frame.rows,body))=>hasCurrentBundledInlineControlReading(projected,{edition:p.edition,page:7,index:i,source:projected.lines[i],target:projected.result[i],body,coverage,frame});
 assert.ok([1,2,4,5,6].every(i=>!reads(i)));const targets=new Map([[13,'水平校正按鈕。'],[16,'水平校正鍵，以儲存傾斜位置。'],[20,'統計功能，查看配方對話框所勾選的任何參數。'],[22,'計算鍵，以在游標移動後更新統計（STATS）。'],[32,'3. 按下手動裝載（MAN LOAD）（']]);for(const [rowId,translation] of targets){body.result[rowId]=translation;body.unresolved[rowId]=false;frame.rows.push({rowId,source:body.lines[rowId],translation,memberOrdinals:[rowId],boxes:[[1,1,2,2]]});}
 // A caller-supplied body/search row cannot replace a native source lease.
 assert.ok([1,2,4,5,6].every(i=>!reads(i)));frame.rows.splice(1,1);assert.ok(!reads(1));assert.ok(!reads(2));assert.ok(!reads(4));assert.ok(!hasCurrentBundledInlineControlReading({...projected},{edition:p.edition,page:7,index:1,source:'LEVEL',target:'水平校正',body,coverage:ordinaryVisualBodyCoverage(frame.rows,body),frame}));current=false;assert.ok(!reads(1));
});
