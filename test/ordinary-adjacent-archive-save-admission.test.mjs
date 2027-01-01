import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readEarlyBundledDraft,readBundledCompletedVisualFrame,readVerifiedInstalledVisualArchive,hasCurrentVerifiedAdjacentArchiveImageReadings} from '../src/reviewed-results-pack.mjs';
test('actual installed Fo18 source marker is separately verified adjacent graphic plus preserved exact original photos, not unresolved native Save demand',async()=>{
 const p=packs.find(p=>p.rawSHA==='5964baa3d9536310530967c455013af7833e6d3edd608b4b9112623cdd044931');
 const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),image=prior.images[1];
 assert.equal(hasCurrentVerifiedAdjacentArchiveImageReadings(prior,2,image),true);
 const f=await readBundledCompletedVisualFrame(prior,2,{current:()=>true,body:prior.body[1],image});assert.ok(readVerifiedInstalledVisualArchive(f,{page:2,body:prior.body[1],image})?.current());
 const marker=image.publicImageSourceReadings[0];
 for(const bad of [{...image,result:['錯誤']},{...image,publicImageSourceReadings:[{...marker,owner:'0'.repeat(64)}]},{...image,publicImageSourceReadings:[{...marker,box:[1,2,3,4]}]},{...image,publicImageSourceReadings:[marker,marker]},{...image,unresolved:[true]}])assert.equal(hasCurrentVerifiedAdjacentArchiveImageReadings(prior,2,bad),false);
 assert.equal(hasCurrentVerifiedAdjacentArchiveImageReadings({...prior},2,image),false);assert.equal(hasCurrentVerifiedAdjacentArchiveImageReadings(prior,1,image),false);
});

test('actual Fo18 current verified archive direct user Save precedes native hydration, preserves strict SOP',async()=>{
 const {readFileSync}=await import('node:fs'),{eligibleCurrentInstalledVisualArchive}=await import('../src/sop-current-visual-archive-route.mjs');
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8'),fn=app.slice(app.indexOf('async function downloadEarlyCompletedVisualDraft('),app.indexOf('async function materializeEarlyDraft(')).replace("await import('./reviewed-results-pack.mjs')","({readBundledCompletedVisualFrame:reader})").replace("await import('./visual-draft-pdf.mjs')","({composeCurrentVisualDraftPdf:composer})");
 const p=packs.find(p=>p.rawSHA==='5964baa3d9536310530967c455013af7833e6d3edd608b4b9112623cdd044931'),prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});
 const original={name:'source.pdf',size:p.rawBytes,arrayBuffer:async()=>new Uint8Array([1]).buffer};
 let composed=0,downloads=[],visited=[];const j={file:original,sections:prior.body,imageSections:prior.images,earlyDraft:{prior,current:()=>true}};
 const reader=async(...args)=>{visited.push(args[1]);return readBundledCompletedVisualFrame(...args);};
 const composer=async({frames,current,sourceSHA})=>{assert.ok(current());assert.equal(sourceSHA,p.rawSHA);assert.deepEqual(frames.map(f=>f.page),[1,2,3,4,5]);assert.ok(frames[1].rows.some(r=>r.source==='100% IPA'&&r.translation==='100% 異丙醇（IPA）'));composed++;return{bytes:[1],visualDraft:true,saveVerified:false};};
 const run=new Function('j','reader','composer','save','translatedName','setButtons','status','hasCurrentVerifiedAdjacentArchiveImageReadings','readVerifiedInstalledVisualArchive',`let current=j,fullSopOffline=false,syntheticPublic=false,__LITE__=false,loading=false,running=false,activeBatch=false,earlyVisualExportBusy=false,nativeSelectionEpoch=0,cancelled=false;const jobs=[j];${fn};return downloadEarlyCompletedVisualDraft(j);`);
 assert.equal(await run(j,reader,composer,(b,n)=>downloads.push(n),(_,n)=>n,()=>{},()=>{},hasCurrentVerifiedAdjacentArchiveImageReadings,readVerifiedInstalledVisualArchive),true);
 assert.equal(composed,1);assert.deepEqual(visited,[1,2,3,4,5]);assert.deepEqual(downloads,['_繁中_原位視覺草稿.pdf']);
 const live={...j,doc:{sections:prior.body.map((_,i)=>({p:i+1})),fileDigest:p.rawSHA},bundledDraftPrior:prior,bundledDraftRevision:prior.revision,reviewedPackCheck:'draft'};
 assert.equal(eligibleCurrentInstalledVisualArchive({job:live,prior,page:2}),false,'strict/native/SOP admission unchanged');
 assert.equal(eligibleCurrentInstalledVisualArchive({job:live,prior,page:2,ordinaryVerifiedAdjacent:true}),true);
 assert.equal(eligibleCurrentInstalledVisualArchive({job:{...live,imageSections:live.imageSections.map((o,i)=>i===1?{...o,result:['錯譯']}:o)},prior,page:2,ordinaryVerifiedAdjacent:true}),false);
});

test('actual Fo18 privately mounted selected archive can Save independently during sibling preparation; no native or stale substitution',async()=>{
 const {readFileSync}=await import('node:fs'),{readBundledNativeSkeleton}=await import('../src/reviewed-results-pack.mjs'),{eligibleCurrentInstalledVisualArchive}=await import('../src/sop-current-visual-archive-route.mjs'),{createCurrentOrdinaryArchiveReader,commitCurrentOrdinaryArchiveFrame}=await import('../src/ordinary-current-archive-reader.mjs');
 const p=packs.find(p=>p.rawSHA==='5964baa3d9536310530967c455013af7833e6d3edd608b4b9112623cdd044931'),args={sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe},prior=readEarlyBundledDraft(args),{sections}=await readBundledNativeSkeleton(prior.lazySource,args),doc={fileDigest:p.rawSHA,sections,renderComparison(){assert.fail('no native render');}};
 const j={doc,file:{size:p.rawBytes},sections:prior.body,imageSections:prior.images,bundledDraftPrior:prior,bundledDraftRevision:prior.revision,reviewedPackCheck:'draft'},reader=createCurrentOrdinaryArchiveReader({eligible:()=>true,captureLease:()=>()=>true}),f=await reader.read(j,2);assert.ok(f?.current());
 const q={doc,generation:{current:()=>true},frames:new Map(),complete:new Set(),attempted:new Set(),strictPreviewPages:new Map(),mountedVisualDraftFrames:new Map(),pageEvidence:new Map()};assert.ok(commitCurrentOrdinaryArchiveFrame({reader,queue:q,frame:f,page:2,body:j.sections[1],image:j.imageSections[1]}));q.mountedVisualDraftFrames.set(2,f);
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8'),lo=app.indexOf('function currentIndependentMountedVisualDraft('),hi=app.indexOf('async function saveIndependentMountedVisualDraft(',lo),stage={dataset:{ready:'true',imagesReady:'true',page:'2'}},selection={value:'2'},store=new WeakMap([[j,q]]);
 const run=Function('__LITE__','fullSopOffline','syntheticPublic','ordinaryVisualCompletionStates','$','hasCurrentVerifiedAdjacentArchiveImageReadings','eligibleCurrentInstalledVisualArchive','currentOrdinaryArchiveReader','currentOrdinaryMountedVisualDraftFrames',app.slice(lo,hi)+'return currentIndependentMountedVisualDraft;')(false,false,false,store,id=>id==='pdf-compare-stage'?stage:selection,hasCurrentVerifiedAdjacentArchiveImageReadings,eligibleCurrentInstalledVisualArchive,reader,()=>[]);
 assert.deepEqual(run(j,()=>true),[f]);assert.deepEqual(run(j,()=>false),[]);q.strictPreviewPages.set(2,true);assert.deepEqual(run(j,()=>true),[]);q.strictPreviewPages.delete(2);q.mountedVisualDraftFrames.set(2,{...f});assert.deepEqual(run(j,()=>true),[]);q.mountedVisualDraftFrames.set(2,f);selection.value='3';assert.deepEqual(run(j,()=>true),[]);
});
