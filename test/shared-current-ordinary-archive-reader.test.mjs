import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readEarlyBundledDraft,readBundledCompletedVisualFrame} from '../src/reviewed-results-pack.mjs';
import {isCapturedVisualDraftFrame} from '../src/pdf-preview-scope.mjs';
import * as archive from '../src/ordinary-current-archive-reader.mjs';
test('actual Fo07 p10 source receipt is shared by selected/background work without native hydration; current changes miss',async()=>{
 const p=packs.find(p=>p.id==='foamtec-07'),prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),doc={fileDigest:p.rawSHA,sections:p.nativeSkeleton.map(s=>({...structuredClone(s)})),hydrateNativePage(){throw Error('unexpected native hydration');}},job={doc,sections:prior.body.slice(),imageSections:prior.images.slice(),lazyDraftPrior:prior,file:{},glossary:'same',repairs:[]};let calls=0,revision=0,blocked=false,selected=true;
 const reader=archive.createCurrentOrdinaryArchiveReader({eligible:()=>!blocked,captureLease:(j,page)=>{const n=revision,source=j.doc.sections[page-1],body=j.sections[page-1],image=j.imageSections[page-1];return ()=>revision===n&&!blocked&&j.doc.sections[page-1]===source&&j.sections[page-1]===body&&j.imageSections[page-1]===image;},readReceipt:async(...args)=>{calls++;await new Promise(r=>setTimeout(r,5));return readBundledCompletedVisualFrame(...args);}});
 const a=reader.read(job,10,{current:()=>selected}),b=reader.read(job,10);selected=false;assert.equal(await a,null);const f=await b;assert.ok(f?.current());assert.equal(f.sourceSHA,p.rawSHA);assert.equal(f.width,f.archiveReceipt.geometry.viewBox[2]);assert.equal(f.height,f.archiveReceipt.geometry.viewBox[3]);assert.equal(isCapturedVisualDraftFrame(f),true);assert.equal(isCapturedVisualDraftFrame({...f}),false);assert.equal(calls,1);assert.equal(await reader.read(job,10),f);assert.equal(calls,1);assert.ok(reader.proof(f,{page:10,body:job.sections[9],image:job.imageSections[9]})?.current());
 // Both consumers publish only once to their shared current queue.
 const q={generation:{current:()=>true},frames:new Map(),complete:new Set(),attempted:new Set(),pendingImage:new Map(),pageEvidence:new Map()};let published=0;
 const commit=()=>archive.commitCurrentOrdinaryArchiveFrame({reader,queue:q,frame:f,page:10,body:job.sections[9],image:job.imageSections[9],publish:()=>published++});
 assert.equal(commit(),true);assert.equal(commit(),true);assert.equal(published,1);assert.equal(q.complete.has(10),true);
 revision++;blocked=true;assert.equal(await reader.read(job,10),null);assert.equal(calls,1);assert.equal(f.current(),false);assert.equal(commit(),false);
 blocked=false;const old=doc.sections[9];doc.sections[9]={...old,units:old.units.map((u,i)=>i?u:{...u,orig:u.orig+' changed'})};assert.equal(await reader.read(job,10),null);assert.equal(calls,1);
 doc.sections[9]=old;job.sections[9]={...job.sections[9],result:job.sections[9].result.map((x,i)=>i?x:x+' 改文')};assert.equal(await reader.read(job,10),null);assert.equal(calls,2);
});
