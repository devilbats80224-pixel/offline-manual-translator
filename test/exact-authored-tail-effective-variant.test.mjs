import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {verifiedCanonicalPublicSourceOrigin} from '../src/verified-public-query.mjs';
import {readEarlyBundledDraft,readBundledNativeSkeleton,readBundledDraftResult,retainedInstalledBodyDraft} from '../src/reviewed-results-pack.mjs';
import {readExactAuthoredTailVariant,verifyCurrentAuthoredTailVariant} from '../src/exact-authored-tail-variant.mjs';
const pairs=[['foamtec-23',5,5,'& 16)','見圖 14、15、16'],['foamtec-34',4,14,'DI water','圖 8：用去離子水']];
test('exact affected source-only pages read the authored tail and old pack/unchanged pages remain untouched',async()=>{
 for(const[id,page,ord,sourceTail,targetPart]of pairs){
 const p=packs.find(x=>x.id===id),original=JSON.stringify(p),args={sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe},variant=readExactAuthoredTailVariant(p);
 assert.ok(variant, id+' source variant metadata');const early=readEarlyBundledDraft(args),skeleton=await readBundledNativeSkeleton(early.lazySource,args);
 assert.ok(early.body[page-1].lines[ord].endsWith(sourceTail),'complete authored source');assert.ok(early.body[page-1].result[ord].includes(targetPart));
 assert.equal(early.body[page-1].lines.length,id==='foamtec-34'?p.body[page-1].lines.length-1:p.body[page-1].lines.length);
 assert.deepEqual(skeleton.sections[page-1],variant.section);assert.equal(skeleton.sections[page-1].units[ord].boxes.length,3);
 assert.equal(early.completedFramePages?.includes(page)??false,true);assert.equal(early.paintAuthority,false);
 assert.equal(retainedInstalledBodyDraft(early,p.rawSHA,page,ord,variant.body.lines[ord])?.target,variant.body.result[ord]);
 const origin=verifiedCanonicalPublicSourceOrigin(p.rawSHA,p.rawBytes,p.pages),actual=readBundledDraftResult({origin,sections:skeleton.sections,recipe:p.recipe});
 assert.ok(actual);assert.deepEqual(actual.body[page-1].lines,variant.body.lines);assert.equal(actual.body[page-1].result[ord],variant.body.result[ord]);
 for(let k=0;k<p.pages;k++)if(k!==page-1)assert.deepEqual(skeleton.sections[k],p.nativeSkeleton[k]);
 assert.equal(JSON.stringify(p),original);assert.equal(readBundledDraftResult({origin,sections:p.nativeSkeleton,recipe:p.recipe}),null,'reject obsolete physical source shape');
 for(const mutate of[q=>q.nativeSkeleton[page-1].units[ord].boxes[0].x++,q=>q.body[page-1].result[ord]+=' wrong',q=>q.rawBytes++,q=>q.nativeSkeletonSHA='0'.repeat(64),q=>q.paintAuthority=true]){
 const q=structuredClone(p);mutate(q);assert.equal(readExactAuthoredTailVariant(q),null);
 }
 assert.equal(verifyCurrentAuthoredTailVariant({edition:p.rawSHA,page,raw:{items:[]},section:skeleton.sections[page-1]}),false,'metadata cannot mint raw proof');
 }
});

test('two exact authored-tail local retained frames mount only with current immutable source variant, never obsolete source or caller clone',async()=>{
 const {readRetainedSearchablePage}=await import('../src/retained-searchable-archive.mjs'),{readBundledCompletedVisualFrame,readCurrentSourceDerivedArchiveRestorePage,readVerifiedInstalledVisualArchive,validateCompletedVisualFrameRecord}=await import('../src/reviewed-results-pack.mjs'),{default:frames}=await import('../src/public-draft-first-preview.mjs');
 let rows=0,photos=0;
 for(const[id,page,ord] of pairs){const p=packs.find(x=>x.id===id),q=readRetainedSearchablePage(p,page),args={sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe},prior=readEarlyBundledDraft(args),skeleton=await readBundledNativeSkeleton(prior.lazySource,args),section=skeleton.sections[page-1],body=prior.body[page-1],image=prior.images[page-1],record=frames.find(f=>f.edition===p.rawSHA&&f.page===page&&f.retainedSearchableProofSHA===q.proofSHA);
 assert.ok(q?.effectiveSourceVariant);assert.ok(record);assert.equal(q.record.effectiveTailArchive.priorAccepted,false);assert.equal(q.record.effectiveTailArchive.priorComplete,false);assert.equal(q.record.effectiveTailArchive.productMountedAfterCorrection,false);assert.equal(q.record.effectiveTailArchive.proof.oldCaptureSHA,q.record.effectiveTailArchive.oldCaptureSHA);
 let live=true;const f=await readBundledCompletedVisualFrame(prior,page,{body,image,geometry:section.view,current:()=>live});assert.ok(f?.current(),id);assert.equal(f.afterSHA,q.record.afterSHA);assert.notEqual(f.afterSHA,q.record.effectiveTailArchive.oldAfterSHA);assert.equal(f.beforeSHA,q.record.beforeSHA);assert.equal(f.bodyRows.length,section.units.length);assert.equal(image.imageReview.graphicSourceUnknown,0);assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);assert.ok(f.bodyRows.every(r=>r.source===section.units[r.rowId].orig));if(id==='foamtec-23')assert.ok(f.bodyRows[ord].translation.includes('14、15、16'));else{assert.equal(f.bodyRows.length,18);assert.ok(f.bodyRows[13].translation.includes('異丙醇（IPA）'));assert.equal(f.bodyRows[14].translation,'圖 8：用去離子水清除 UltraSOLV® 無塵清潔海綿上的沉積物。');}
 const proof=readVerifiedInstalledVisualArchive(f,{page,body,image});assert.ok(proof?.current());const call={prior,documentSHA:p.rawSHA,section,bodyOverrides:body.lines.map(()=>false),imageOverrides:image.lines.map(()=>false),blocked:()=>false,current:()=>live};const restored=readCurrentSourceDerivedArchiveRestorePage(call);assert.ok(restored?.current());assert.equal(readCurrentSourceDerivedArchiveRestorePage({...call,section:p.nativeSkeleton[page-1]}),null,'obsolete source graph rejected');assert.equal(readCurrentSourceDerivedArchiveRestorePage({...call,prior:structuredClone(prior)}),null,'caller prior clone rejected');assert.equal(readCurrentSourceDerivedArchiveRestorePage({...call,documentSHA:'0'.repeat(64)}),null);const wrongSection=structuredClone(section);wrongSection.units[ord].boxes[0].x++;assert.equal(readCurrentSourceDerivedArchiveRestorePage({...call,section:wrongSection}),null,'current stale geometry rejected');
 const oldFrame={...record};delete oldFrame.retainedSearchableProofSHA;assert.equal(validateCompletedVisualFrameRecord(oldFrame,p),null,'old historic frame cannot use variant route');assert.equal(validateCompletedVisualFrameRecord({...record,retainedSearchableProofSHA:'0'.repeat(64)},p),null);
 body.result[ord]+='錯';assert.equal(f.current(),false);assert.equal(restored.current(),false);assert.equal(await readBundledCompletedVisualFrame(prior,page,{body,image,geometry:section.view,current:()=>true}),null);live=false;assert.equal(proof.current(),false);rows+=f.bodyRows.length;photos+=q.record.photos.length;
 }
 assert.deepEqual([rows,photos],[31,8]);
});
