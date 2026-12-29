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
