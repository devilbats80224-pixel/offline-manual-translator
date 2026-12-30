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
