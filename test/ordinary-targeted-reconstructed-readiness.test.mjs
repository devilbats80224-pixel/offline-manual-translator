import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readEarlyBundledDraft,readBundledCompletedVisualFrame,retainedInstalledBodyDraft} from '../src/reviewed-results-pack.mjs';
import * as source from '../src/ordinary-reviewed-group-source-plan.mjs';
import {retainedPreviewPagePlan} from '../src/ordinary-retained-preview-plan.mjs';
test('exact Fo18 p5 targeted resume accepts verified p1 but must not preflight it when its archive is unavailable or grant native Save',async()=>{
 const p=packs.find(x=>x.id==='foamtec-18'),prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});
 assert.ok(prior);assert.deepEqual(prior.completedFramePages,Array.from({length:p.pages},(_,i)=>i+1));assert.equal(prior.paintAuthority,false);assert.equal(prior.automaticStore,false);
 const currentPage4=await readBundledCompletedVisualFrame(prior,4,{current:()=>true});assert.ok(currentPage4?.current(),'new independently accepted p4 archive is actually readable');assert.equal(currentPage4.paintAuthority,false);assert.equal(currentPage4.saveAuthority,false);
 const doc={fileDigest:p.rawSHA,sections:p.nativeSkeleton,lazyNativeGeometry:true};
 const frame=await readBundledCompletedVisualFrame(prior,1,{current:()=>true});assert.ok(frame?.current());assert.equal(frame.paintAuthority,false);assert.equal(frame.saveAuthority,false);assert.equal(frame.automaticStore,false);
 assert.deepEqual(source.pendingOrdinaryReconstructedPrimaryPages({doc,prior,archiveCurrent:page=>prior.completedFramePages.includes(page)}),[],'verified current p1 needs no redundant preflight');
 // Current independently accepted Fo18 row6 is the exact canonical source
 // reading, even when its archive cannot supply visual placement. Private
 // source/target receipt must track the admitted current projection.
 const row=prior.body[0],ordinal=6,orig=doc.sections[0].units[ordinal].orig,target=row.result[ordinal];
 const proof=retainedInstalledBodyDraft(prior,p.rawSHA,1,ordinal,orig);
 assert.equal(proof?.target,target);assert.equal(proof?.unresolved,false);
 assert.equal(proof?.paintAuthority,false);assert.equal(proof?.saveAuthority,false);
 assert.equal(retainedInstalledBodyDraft({...prior},p.rawSHA,1,ordinal,orig),null);
 assert.equal(retainedInstalledBodyDraft(prior,'0'.repeat(64),1,ordinal,orig),null);
 assert.equal(retainedInstalledBodyDraft(prior,p.rawSHA,1,ordinal,orig+' changed'),null);
 assert.deepEqual(source.pendingOrdinaryReconstructedPrimaryPages({doc,prior,archiveCurrent:page=>page!==1&&prior.completedFramePages.includes(page)}),[],'current exact primary no longer needs redundant source preflight');
 assert.equal(source.ordinaryReconstructedPrimaryPagesCurrent({doc,prior,body:prior.body,pages:new Set([1])}),true);
 const changed=structuredClone(prior.body);changed[0].result[ordinal]='錯誤譯文';
 assert.equal(source.ordinaryReconstructedPrimaryPagesCurrent({doc,prior,body:changed,pages:new Set([1])}),false);
 row.result[ordinal]='錯誤譯文';assert.equal(retainedInstalledBodyDraft(prior,p.rawSHA,1,ordinal,orig),null);row.result[ordinal]=target;
 // Preserve the separately genuine pending selection contract: unrelated
 // missing p1 is not preflighted for a p5 request, and not counted complete.
 const pending=new Set([1]);
 const resume=pages=>retainedPreviewPagePlan({sha:p.rawSHA,bytes:p.rawBytes,documentPages:p.pages,pages,verifyOrigin:()=>true});
 const select=source.selectedOrdinaryReconstructedPending??(j=>j.ordinaryReconstructedReadingPending);
 const j={ordinaryReconstructedReadingPending:pending,retainedPreviewPlan:resume([5])};
 assert.deepEqual([...select(j)],[],'no offscope preflight');
 assert.deepEqual([...pending],[1],'whole document Save stays blocked');
 assert.deepEqual([...select({...j,retainedPreviewPlan:resume([1,5])})],[1]);
 assert.deepEqual([...select({ordinaryReconstructedReadingPending:pending})],[1]);
});
test('when one selected required primary stays held, another selected page is independently prepared, Save pending unchanged',()=>{
 const pending=new Set([1]),j={ordinaryReconstructedReadingPending:pending,retainedPreviewPlan:{pages:[1,5]}};
 assert.equal(source.firstOrdinarySelectedSourcePage(j,1),5);
 assert.equal(source.ordinarySelectedPrimaryHeld(j,1),true);
 assert.equal(source.ordinarySelectedPrimaryHeld(j,5),false);
 assert.equal(source.firstOrdinarySelectedSourcePage({...j,retainedPreviewPlan:{pages:[1]}},1),null);
 assert.equal(source.ordinarySelectedPrimaryHeld({ordinaryReconstructedReadingPending:pending},1),false);
 assert.deepEqual([...pending],[1]);
});

test('actual original Fo18 current primary target exact user terminology is ordinary readiness, not strict native proof',{skip:!process.env.FO16_RESOURCE_FIXTURE},async()=>{
 const {readFile}=await import('node:fs/promises'),{dirname,join}=await import('node:path'),{createHash}=await import('node:crypto'),{getDocument,OPS,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const {extractNativePdfPageText}=await import('../src/native-page-text.mjs'),{preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading,sealPublicReconstructedBodyDocument}=await import('../src/public-reconstructed-body-reading.mjs'),{preparePublicTechnicalPhrasePage,publicTechnicalPhraseReading,commitPublicPrimaryBodyReadings}=await import('../src/public-technical-phrases.mjs'),{bindNativeItemOwnershipDocument}=await import('../src/native-item-ownership.mjs'),{parseGlossary}=await import('../src/core.mjs'),{defaultTerms}=await import('../src/glossary.mjs'),{projectRequiredTerminology}=await import('../src/required-chamber-terminology.mjs');
 const pack=packs.find(x=>x.id==='foamtec-18'),bytes=new Uint8Array(await readFile(join(dirname(process.env.FO16_RESOURCE_FIXTURE),'foamtec-18.pdf')));assert.equal(createHash('sha256').update(bytes).digest('hex'),pack.rawSHA);
 const task=getDocument({data:bytes.slice(),disableFontFace:true,verbosity:VerbosityLevel.ERRORS});
 try{const pdf=await task.promise,sections=Array.from({length:pdf.numPages},()=>null);let token;
  for(let p=1;p<=pdf.numPages;p++){const pg=await pdf.getPage(p),raw=await pg.getTextContent(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS});sections[p-1]=section;if(p===1)token=await preparePublicReconstructedBodyReading({source:bytes,edition:pack.rawSHA,pageCount:pdf.numPages,raw,section,sections,OPS});}
  assert.ok(token&&sealPublicReconstructedBodyDocument(token,sections));
  const doc={fileDigest:pack.rawSHA,sections,lazyNativeGeometry:true,renderComparison(){throw Error('source only');},nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,pack.rawSHA),publicReconstructedBodyReadingAt:p=>p===1?readPublicReconstructedBodyReading(token):null};
  const prior=readEarlyBundledDraft({sha:pack.rawSHA,bytes:pack.rawBytes,recipe:pack.recipe}),body=structuredClone(prior.body),terms=parseGlossary(defaultTerms('auto')),s=sections[0],u=s.units[6],pages=new Set([1]);
  const tech=await preparePublicTechnicalPhrasePage(doc,s,{terms,overridden:()=>false,legacyBlocked:()=>false,legacyEstablished:()=>false}),r=publicTechnicalPhraseReading(tech,u);assert.ok(r?.primaryOnly&&r.paintAuthority===false&&commitPublicPrimaryBodyReadings(tech,[{u,reading:r}]));
  body[0].result[6]=projectRequiredTerminology(u.orig,r.text,terms,{retainHeldReading:true});assert.equal(body[0].result[6],r.text,'current exact canonical target already uses required terminology');assert.match(body[0].result[6],/TXZ® 腔室/u);
  body[0].unresolved[6]=false;const {captureCurrentLocalMultilineReadings}=await import('../src/pdf-local-multiline-preview.mjs'),{readPublicPrimaryBodyReading}=await import('../src/public-technical-phrases.mjs');const localArgs={section:s,body:body[0],readPrimary:readPublicPrimaryBodyReading,current:()=>true};assert.ok(captureCurrentLocalMultilineReadings(localArgs).some(v=>v.ordinal===6));const local=captureCurrentLocalMultilineReadings({...localArgs,ordinaryTerms:terms}).find(v=>v.ordinal===6);assert.ok(local?.current());assert.equal(local.target,body[0].result[6]);assert.equal(u.tr,null);
  assert.equal(source.ordinaryReconstructedPrimaryPagesCurrent({doc,prior,body,pages}),true,'exact canonical primary is current, reading only with no native paint authority');
  assert.ok(source.ordinaryReconstructedPrimaryPagesCurrent({doc,prior,body,pages,ordinaryTerms:terms}),'exact user-approved projection of actual private source reading');
  body[0].result[6]=body[0].result[6].replace('腔室','其他');assert.equal(source.ordinaryReconstructedPrimaryPagesCurrent({doc,prior,body,pages,ordinaryTerms:terms}),false);
 }finally{await task.destroy();}
});

test('retired Fo03p8 physical bitmap does not invalidate the unique currently approved same-source reading or require a historical wording',async()=>{
 const {default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),{readEarlyBundledDraft}=await import('../src/reviewed-results-pack.mjs'),source=await import('../src/ordinary-reviewed-group-source-plan.mjs'),{readAcceptedPageAssociation,exactCurrentApprovedNativeBodyAuthority}=await import('../src/reviewed-accepted-page-associations.mjs');
 const pack=packs.find(p=>p.id==='foamtec-03'),prior=readEarlyBundledDraft({sha:pack.rawSHA,bytes:pack.rawBytes,recipe:pack.recipe}),page=8,i=14;
 const sections=pack.nativeSkeleton.map((s,k)=>({p:k+1,units:s.units.map(u=>({orig:u.orig,text:u.orig}))})),doc={fileDigest:pack.rawSHA,lazyNativeGeometry:true,sections},body=structuredClone(prior.body),actual=body[page-1].result[i],orig=sections[page-1].units[i].orig,approved=readAcceptedPageAssociation({edition:pack.rawSHA,page,kind:'body',source:orig});
 assert.equal(prior.completedFramePages.includes(page),false);assert.equal(approved.translation,actual);assert.ok(exactCurrentApprovedNativeBodyAuthority(approved,{edition:pack.rawSHA,page,source:orig}));
 assert.equal(source.pendingOrdinaryReconstructedPrimaryPages({doc,prior}).includes(page),false);assert.equal(source.ordinaryReconstructedPrimaryPagesCurrent({doc,prior,body,pages:new Set([page])}),true);
 body[page-1].result[i]='錯誤譯文';assert.equal(source.ordinaryReconstructedPrimaryPagesCurrent({doc,prior,body,pages:new Set([page])}),false);body[page-1].result[i]=actual;body[page-1].unresolved[i]=true;assert.equal(source.ordinaryReconstructedPrimaryPagesCurrent({doc,prior,body,pages:new Set([page])}),false);body[page-1].unresolved[i]=false;
 sections[page-1].units[i].orig+=' altered';assert.equal(source.ordinaryReconstructedPrimaryPagesCurrent({doc,prior,body,pages:new Set([page])}),false);
 assert.equal(source.ordinaryReconstructedPrimaryPagesCurrent({doc:{...doc,fileDigest:'a'.repeat(64)},prior,body,pages:new Set([page])}),false);
});
