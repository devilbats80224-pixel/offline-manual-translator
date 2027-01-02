import test from 'node:test';import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';
import {getDocument,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText,readNativeSeedLegacyOwnerMap} from '../src/native-page-text.mjs';
import {verifiedPublicFilenameFooterLiteral} from '../src/native-filename-footer.mjs';
import {printedLiteralPolicy} from '../src/printed-literal-policy.mjs';
import {conditionScreen} from '../src/whole-source-operational-screen.mjs';
import catalog from '../src/native-filename-footer-catalog.json' with {type:'json'};
const fixtures=process.env.ORDINARY_CURRENT_FOOTER_FIXTURES;
test('exact real Fo31/Fo32/Fo34 regrouped page-two footers preserve unchanged current raw owner', {skip:!fixtures},async()=>{
 for(const id of ['foamtec-31','foamtec-32','foamtec-34']){
  const bytes=await readFile(fixtures+'/'+id+'.pdf'),edition=createHash('sha256').update(bytes).digest('hex'),pin=catalog.find(r=>r.document===id&&r.page===2);assert.equal(edition,pin.edition);
  const task=getDocument({data:new Uint8Array(bytes),useSystemFonts:true,disableFontFace:true});try{
   const pg=await (await task.promise).getPage(2),raw=await pg.getTextContent(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:2,OPS}),old=readNativeSeedLegacyOwnerMap(section);
   assert.ok(old?.current());assert.ok(section.units.length<pin.count);assert.equal(old.legacy.units.length,pin.count);
   const [i]=old.map([pin.index]),source=section.units[i].orig,ctx={documentDigest:edition,sourcePage:2,sourceOrdinal:i,nativePageLines:section.units.map(u=>u.orig),nativePageUnits:section.units,nativePageRotation:section.view.rotation,nativePageView:section.view,nativeSectionRef:section};
   assert.ok(verifiedPublicFilenameFooterLiteral(source,ctx),id+' current footer');
   assert.ok(verifiedPublicFilenameFooterLiteral(source,{...ctx,nativeDocumentRef:{fileDigest:edition}}),id+' private regrouping remains independent of absent optional recurrence sections');
   assert.equal(printedLiteralPolicy(source,ctx).role,'verified-public-filename-footer');
   const clone=JSON.parse(JSON.stringify(section));assert.equal(verifiedPublicFilenameFooterLiteral(source,{...ctx,nativeSectionRef:clone,nativePageUnits:clone.units,nativePageView:clone.view}),false);
   assert.equal(verifiedPublicFilenameFooterLiteral(source,{...ctx,documentDigest:'0'.repeat(64)}),false);
   const box=section.units[i].boxes[0],x=box.x;box.x++;assert.equal(verifiedPublicFilenameFooterLiteral(source,ctx),false);box.x=x;assert.equal(verifiedPublicFilenameFooterLiteral(source,ctx),false);
  }finally{await task.destroy();}
 }
});
test('actual current equivalent complete optional bake and numbered finished-storage readings, not opposite instruction',()=>{
 const a='When complete wipe quartz piece with MiraWIPE® and IPA, then bake if possible',b='完成後，使用 MiraWIPE® 高纖無塵布及 異丙醇（IPA） 擦拭石英件，若可以則進行烘烤。';
 assert.ok(conditionScreen(a,b));assert.equal(conditionScreen(a,b.replace('若可以則','不論是否可行皆')),false);
 const c='6.2.7 When finished, the reticle box should be stored on the stepper.',d='6.2.7 完成後，應將光罩盒存放在步進式曝光機上。';assert.ok(conditionScreen(c,d));assert.equal(conditionScreen(c,d.replace('完成後','完成前')),false);
});

test('actual TEOS chamber letter suffix has its own current source owner and printed punctuation', {skip:!fixtures},async()=>{
 const id='amat-p5000-rit-teos',bytes=await readFile(fixtures+'/'+id+'.pdf'),edition=createHash('sha256').update(bytes).digest('hex');assert.equal(edition,'5b3e3c74885d505247a36a98916158e555458e61ebc71aae0d40313e8023fbe7');
 const task=getDocument({data:new Uint8Array(bytes),useSystemFonts:true,disableFontFace:true});try{
  const pg=await (await task.promise).getPage(8),raw=await pg.getTextContent(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:8,OPS});
  const i=section.units.findIndex(u=>u.orig==='A.'),source=section.units[i].orig,ctx={documentDigest:edition,sourcePage:8,sourceOrdinal:i,nativePageLines:section.units.map(u=>u.orig),nativePageUnits:section.units,nativePageRotation:section.view.rotation,nativePageView:section.view,nativeSectionRef:section};
  assert.equal(printedLiteralPolicy(source,ctx).role,'verified-native-chamber-letter-suffix');assert.equal(printedLiteralPolicy(source).approved,false);
  const {renderText,parseGlossary,glossarySeed}=await import('../src/core.mjs'),{projectRequiredTerminology}=await import('../src/required-chamber-terminology.mjs');const terms=parseGlossary(glossarySeed);
  assert.equal(await renderText(source,terms,()=>assert.fail('no provider'),ctx).then(r=>r.text),'A.');assert.equal(projectRequiredTerminology('A.','A。',terms),'A.');
  const fake=JSON.parse(JSON.stringify(section));assert.equal(printedLiteralPolicy(source,{...ctx,nativeSectionRef:fake,nativePageUnits:fake.units,nativePageView:fake.view}).approved,false);
  section.units[i-1].orig='Foreign source';assert.equal(printedLiteralPolicy(source,ctx).approved,false);
 }finally{await task.destroy();}
});

test('actual accumulated waste label mistranslation is corrected without guessing broader material or operator meaning',async()=>{
 const {default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),{projectRequiredTerminology}=await import('../src/required-chamber-terminology.mjs'),{parseGlossary,glossarySeed}=await import('../src/core.mjs');
 const row=packs.find(p=>p.id==='foamtec-10').body[6],i=row.lines.indexOf('WASTE ACCUMULATED');assert.ok(i>=0);const terms=parseGlossary(glossarySeed);assert.equal(projectRequiredTerminology(row.lines[i],'廢棄物已濫用',terms),'累積的廢棄物');assert.equal(projectRequiredTerminology('WASTE ACCUMULATED IN THE PUMP','廢棄物已濫用',terms),'廢棄物已濫用');
 Object.defineProperty(terms,'userKeys',{value:new Set(['waste'])});assert.equal(projectRequiredTerminology(row.lines[i],'廢棄物已濫用',terms),'廢棄物已濫用');
});

test('actual Fo10 current source members [6,7] admit complete reviewed whole reading without requiring a fabricated fragment translation', {skip:!fixtures},async()=>{
 const bytes=await readFile(fixtures+'/foamtec-10.pdf'),edition=createHash('sha256').update(bytes).digest('hex');assert.equal(edition,'e0d1ddd1ce70631d6b9eec37859238098472c962a8028444de849a10c5d07acf');
 const {default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),{bindNativeItemOwnershipDocument}=await import('../src/native-item-ownership.mjs'),{currentOrdinaryCompleteSupplementGroups}=await import('../src/ordinary-complete-supplement-source.mjs'),{projectRequiredTerminology}=await import('../src/required-chamber-terminology.mjs'),{parseGlossary,glossarySeed}=await import('../src/core.mjs');
 const p=packs.find(x=>x.rawSHA===edition),old=p.body[6],terms=parseGlossary(glossarySeed),task=getDocument({data:new Uint8Array(bytes),useSystemFonts:true,disableFontFace:true});try{
  const pg=await (await task.promise).getPage(7),raw=await pg.getTextContent(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:7,OPS}),sections=Array.from({length:p.pages},(_,i)=>i===6?section:{p:i+1}),doc={fileDigest:edition,sections,renderComparison(){assert.fail('source-only test never renders');},nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,edition)};
  const body={...old,lines:old.lines.slice(),result:old.result.map((t,i)=>projectRequiredTerminology(old.lines[i],t,terms,{retainHeldReading:true})),unresolved:old.unresolved.slice()};
  assert.equal(section.units[6].tr,null);assert.equal(section.units[7].tr,null);
  const args={doc,section,body,terms,current:()=>true},g=currentOrdinaryCompleteSupplementGroups(args).find(q=>q.ordinals.join()==='6,7');
  assert.ok(g?.current());assert.equal(g.source,old.lines[6]+' '+old.lines[7]);assert.match(g.target,/未使用 UltraSOLV® 泡棉擦拭片/u);
  assert.equal(currentOrdinaryCompleteSupplementGroups({...args,blocked:u=>u===section.units[7]}).some(q=>q.ordinals.join()==='6,7'),false);
  section.units[7].tr='Current conflicting user correction';assert.equal(g.current(),false);assert.equal(currentOrdinaryCompleteSupplementGroups(args).some(q=>q.ordinals.join()==='6,7'),false);
 }finally{await task.destroy();}
});
test('actual exact paired WXZ/WXP equipment title remains the printed model rather than a missing translation',{skip:!fixtures},async()=>{
 const bytes=await readFile(fixtures+'/amat-wxp-wxz-correct.pdf'),edition=createHash('sha256').update(bytes).digest('hex');assert.equal(edition,'c3282c495a90aff9f9ef0e6d472a6d5ef61a4e5c272e3e3e30b8fd5284609fb3');
 const task=getDocument({data:new Uint8Array(bytes),useSystemFonts:true,disableFontFace:true});
 try{
  const pg=await(await task.promise).getPage(1),raw=await pg.getTextContent(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:1,OPS}),i=4,source=section.units[i].orig;
  assert.equal(source,'AMAT WXZ/WXP');
  const ctx={documentDigest:edition,sourcePage:1,sourceOrdinal:i,nativePageLines:section.units.map(u=>u.orig),nativePageUnits:section.units,nativePageRotation:section.view.rotation,nativePageView:section.view,nativeSectionRef:section};
  assert.equal(printedLiteralPolicy(source,ctx).role,'verified-native-paired-equipment-model');
  assert.equal(printedLiteralPolicy(source).approved,false);
  for(const change of [{documentDigest:'f'.repeat(64)},{sourceOrdinal:5},{sourcePage:2},{nativePageLines:ctx.nativePageLines.map((x,i)=>i===6?x.replace('WxZ/WxP','Other Model'):x)}])assert.equal(printedLiteralPolicy(source,{...ctx,...change}).approved,false);
  const clone=JSON.parse(JSON.stringify(section));assert.equal(printedLiteralPolicy(source,{...ctx,nativeSectionRef:clone,nativePageUnits:clone.units,nativePageView:clone.view}).approved,false);
  const {inspectOrdinaryVisualPage}=await import('../src/ordinary-visual-completion.mjs'),body={lines:ctx.nativePageLines,result:ctx.nativePageLines.slice(),unresolved:ctx.nativePageLines.map(()=>false)},image={lines:[],result:[],unresolved:[]};
  const frame={page:1,sourceSHA:edition,current:()=>true,rows:body.lines.map((s,rowId)=>({rowId,source:s,translation:s,boxes:[[0,rowId*12,10,rowId*12+10]]})),layout:[],overflow:[]};assert.ok(!inspectOrdinaryVisualPage({page:1,body,image,frame,nativeSection:section}).evidence.bodyReadingHeld.includes(i));
  section.units[i].boxes[0].x+=1;assert.equal(printedLiteralPolicy(source,ctx).approved,false);
 }finally{await task.destroy();}
});

test('actual Fo30 three full caption groups bind current raw owners and original SHOWs, without borrowing a photo or another caption',{skip:!fixtures},async()=>{
 const source=new Uint8Array(await readFile(fixtures+'/foamtec-30.pdf')),edition=createHash('sha256').update(source).digest('hex');assert.equal(edition,'c044b568e506cb860df010c9dc283fcc44587e9f0a73510e56ed851748ec69fe');
 const {beginPdfUploadIdentity,pdfDirectSourceSession}=await import('../src/pdf-preview-session.mjs'),{readAdaptiveUploadSourcePage,createAdaptivePreviewSourceSession,closeAdaptivePreviewSourceSession}=await import('../src/adaptive-preview-source-session.mjs'),{bindNativeItemOwnershipDocument}=await import('../src/native-item-ownership.mjs'),{currentOrdinaryCompleteSupplementGroups,prepareOrdinaryCompleteSupplementSource}=await import('../src/ordinary-complete-supplement-source.mjs'),{default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}});
 const identity=beginPdfUploadIdentity(source);assert.equal(await identity.digest,edition);const open=(data,extra={})=>getDocument({data:new Uint8Array(data),disableFontFace:false,fontExtraProperties:true,useSystemFonts:false,...extra}),direct=pdfDirectSourceSession({open:()=>open(source),sourceBytes:source,readEdition:()=>edition,uploadIdentity:identity.token,openSource:open});
 const pack=packs.find(p=>p.rawSHA===edition);assert.ok(pack);
 try{await direct.withDocument(async(pdf,lease)=>{
  const sections=Array.from({length:pdf.numPages},(_,i)=>({p:i+1}));
  for(const [page,idsList] of [[3,[[10,11]]],[4,[[11,12],[13,14]]]]){
   const initial=await readAdaptiveUploadSourcePage({directLease:lease,source,edition,page,sections,OPS});assert.ok(initial?.retained);const section=sections[page-1]=initial.extracted.section,doc={fileDigest:edition,sections,renderComparison(){assert.fail('source-only test never renders');},nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,edition)},pg=await pdf.getPage(page),session=createAdaptivePreviewSourceSession({doc,source,page,edition,open,OPS,directLease:lease,borrowedPage:pg,ordinaryVisual:true});assert.ok(session);
   try{const old=pack.body[page-1],body={label:old.label,lines:old.lines.slice(),result:old.result.slice(),review:false,caution:false},terms=new Map(),current=()=>true,args={doc,section,body,terms,current};assert.deepEqual(section.units.map(u=>u.orig),body.lines);
    for(const ids of idsList){for(const i of ids)section.units[i].put(body.result[i]);}
    for(const ids of idsList){const g=currentOrdinaryCompleteSupplementGroups(args).find(q=>q.ordinals.join()===ids.join());assert.ok(g?.current(),`${page}:${ids}`);assert.equal(g.requiredWholeReading,true);const proof=await prepareOrdinaryCompleteSupplementSource({...args,source,edition,sourceSession:session,OPS,ordinals:ids,target:g.target});assert.ok(proof?.current(),`raw source SHOW ${page}:${ids}`);assert.equal(proof.rows.length,2);assert.ok(proof.selectedShows.length>=2);assert.equal(new Set(proof.selectedRawIndices).size,proof.selectedRawIndices.length);assert.equal(proof.paintAuthority,false);assert.equal(proof.saveAuthority,false);assert.equal(await prepareOrdinaryCompleteSupplementSource({...args,source,edition,sourceSession:session,OPS,ordinals:ids,target:g.target+'錯誤'}),null);assert.equal(currentOrdinaryCompleteSupplementGroups({...args,blocked:u=>u===section.units[ids[1]]}).some(q=>q.ordinals.join()===ids.join()),false);console.log('Fo30 actual source',page,ids,'raw',proof.selectedRawIndices,'SHOW',proof.selectedShows);}
   }finally{await closeAdaptivePreviewSourceSession(session);}
  }
 });}finally{await direct.close();}
});

test('actual Fo30 redundant Celsius source chooses current approved complete owner instead of conflicting historical reconstruction',{skip:!fixtures},async()=>{
 const source=new Uint8Array(await readFile(fixtures+'/foamtec-30.pdf')),edition=createHash('sha256').update(source).digest('hex');
 const {beginPdfUploadIdentity,pdfDirectSourceSession}=await import('../src/pdf-preview-session.mjs'),{readAdaptiveUploadSourcePage,createAdaptivePreviewSourceSession,closeAdaptivePreviewSourceSession}=await import('../src/adaptive-preview-source-session.mjs'),{bindNativeItemOwnershipDocument}=await import('../src/native-item-ownership.mjs'),{currentOrdinaryCompleteSupplementGroups,prepareOrdinaryCompleteSupplementSource}=await import('../src/ordinary-complete-supplement-source.mjs'),{preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading,readPublicReconstructedFullRawGroups}=await import('../src/public-reconstructed-body-reading.mjs'),{nativeRaisedDegreeGroups}=await import('../src/native-raised-degree-groups.mjs'),{default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),{default:local}=await import('../src/public-local-native-group-reading.json',{with:{type:'json'}});
 const page=2,ids=[7,8],p=packs.find(p=>p.rawSHA===edition),claim=local.groups.find(r=>r.edition===edition&&r.page===page&&r.raisedCelsius?.redundant===true),identity=beginPdfUploadIdentity(source);assert.equal(await identity.digest,edition);
 const open=(data,extra={})=>getDocument({data:new Uint8Array(data),disableFontFace:false,fontExtraProperties:true,useSystemFonts:false,...extra}),direct=pdfDirectSourceSession({open:()=>open(source),sourceBytes:source,readEdition:()=>edition,uploadIdentity:identity.token,openSource:open});
 try{await direct.withDocument(async(pdf,lease)=>{
  const sections=Array.from({length:pdf.numPages},(_,i)=>({p:i+1})),initial=await readAdaptiveUploadSourcePage({directLease:lease,source,edition,page,sections,OPS});assert.ok(initial?.retained);
  const section=sections[page-1]=initial.extracted.section,doc={fileDigest:edition,sections,renderComparison(){assert.fail('source-only');},nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,edition)},pg=await pdf.getPage(page),session=createAdaptivePreviewSourceSession({doc,source,page,edition,open,OPS,directLease:lease,borrowedPage:pg,ordinaryVisual:true});
  try{
   const installed=await preparePublicReconstructedBodyReading({source,edition,pageCount:sections.length,raw:initial.raw,section,sections,operatorList:initial.list,OPS});assert.ok(installed);doc.publicReconstructedBodyReadingAt=n=>n===page?readPublicReconstructedBodyReading(installed):null;
   const reconstructed=doc.publicReconstructedBodyReadingAt(page),currentGroup=readPublicReconstructedFullRawGroups(reconstructed,{doc,page}).find(x=>x.ordinals.join()===ids.join());assert.ok(currentGroup?.current());assert.deepEqual(currentGroup.ordinals,ids);const {default:historicalCatalog}=await import('../src/public-reconstructed-body-catalog.json',{with:{type:'json'}}),oldRecord=historicalCatalog.find(x=>x.edition===edition&&x.page===page);assert.deepEqual(oldRecord?.affected.map(x=>[x.index,x.sourceSHA]),ids.map((n,i)=>[n,claim.sourceSHA[i]]));const historical=oldRecord.members.filter(x=>x.sourceSHA==='3a934a7ba486a407ceeaee81000fb6afa8a210b888998542d9681e6be51ac88a'&&x.target!==claim.targetLines.join(''));assert.equal(historical.length,1,'exact old compact source-only catalogue remains negative evidence, not a current target');assert.deepEqual(historical[0].indices,[23,24]);const oldTarget=historical[0].target;assert.equal(createHash('sha256').update(oldTarget).digest('hex'),historical[0].targetSHA);assert.equal(currentGroup.approvedCurrentGroup,true);assert.equal(currentGroup.expectedTarget,claim.targetLines.join(''));
   const original=p.body[page-1],body={...original,lines:original.lines.slice(),result:original.result.slice(),unresolved:original.unresolved?.slice()??original.lines.map(()=>false)};
   for(const [i,n] of ids.entries()){body.result[n]=claim.raisedCelsius.actualFragmentTargets[i];body.unresolved[n]=i===1;if(i===0)section.units[n].put(body.result[n]);}
   const degree=nativeRaisedDegreeGroups(section).find(g=>g.role==='redundant-raised-celsius-mark');assert.deepEqual(degree.memberOrdinals,ids);assert.deepEqual(degree.rawOrdinals,[23,24]);
   const args={doc,section,body,terms:new Map(),current:()=>true,source,edition,sourceSession:session,OPS};
   const group=currentOrdinaryCompleteSupplementGroups(args).find(g=>g.ordinals.join()===ids.join());assert.ok(group?.current());assert.equal(group.target,claim.targetLines.join(''));assert.equal(group.requiredWholeReading,true);
   const proof=await prepareOrdinaryCompleteSupplementSource({...args,ordinals:ids,target:group.target});assert.ok(proof?.current());assert.deepEqual(proof.selectedRawIndices,degree.rawOrdinals);assert.ok(proof.selectedShows.length>1);assert.equal(proof.paintAuthority,false);assert.equal(proof.saveAuthority,false);
   assert.equal(await prepareOrdinaryCompleteSupplementSource({...args,ordinals:ids,target:oldTarget}),null);
   assert.equal(currentOrdinaryCompleteSupplementGroups({...args,blocked:u=>u===section.units[8]}).some(g=>g.ordinals.join()===ids.join()),false);
   body.result[7]='使用者不同譯文';assert.equal(group.current(),false);assert.equal(proof.current(),false);assert.equal(currentOrdinaryCompleteSupplementGroups(args).some(g=>g.ordinals.join()===ids.join()),false);
  }finally{await closeAdaptivePreviewSourceSession(session);}
 });}finally{await direct.close();}
});

test('actual Fo26 authentic SOP partial archive preserves independent exact p2 while current raised-mark p6 requires fresh visual',{skip:!fixtures},async()=>{
 const bytes=await readFile(fixtures+'/foamtec-26.pdf'),edition=createHash('sha256').update(bytes).digest('hex');assert.equal(edition,'dc6fb99874c296f7c1da9aec8709c98fc355fa925f63466d8fbe76a14b5aac7b');
 const {default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),{readBundledDraftResult,readCurrentSourceDerivedArchiveRestorePage}=await import('../src/reviewed-results-pack.mjs'),{verifiedCanonicalPublicSourceOrigin}=await import('../src/verified-public-query.mjs'),{canPrepareAuthenticatedFullSopArchivePage,eligibleFullSopVisualArchive,prepareAuthenticatedFullSopArchiveReading}=await import('../src/sop-current-visual-archive-route.mjs'),{createCurrentOrdinaryArchiveReader,commitCurrentOrdinaryArchiveFrame}=await import('../src/ordinary-current-archive-reader.mjs'),{canMountCompletedArchiveBeforeNativeHydration}=await import('../src/ordinary-archive-mount-route.mjs');
 const pack=packs.find(x=>x.rawSHA===edition),task=getDocument({data:new Uint8Array(bytes),useSystemFonts:false,disableFontFace:true});try{
  const pdf=await task.promise,sections=[];for(let p=1;p<=pdf.numPages;p++){const pg=await pdf.getPage(p),raw=await pg.getTextContent();sections.push((await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS})).section);}
  const prior=readBundledDraftResult({origin:verifiedCanonicalPublicSourceOrigin(edition,bytes.length,pdf.numPages),sections,recipe:pack.recipe});assert.ok(prior);assert.deepEqual(prior.completedFramePages,[1,2,3,4,5,7]);assert.equal(sections[5].units.length,17);assert.equal(pack.body[5].lines.length,20);assert.equal(prior.body[5].lines.length,17);assert.match(prior.body[5].result[10],/HT5790S MiraWIPES® 高纖無塵布.*粒子缺陷/u);
  const doc={fileDigest:edition,sections,scannedPages:[],renderComparison(){assert.fail('exact completed page never rerenders');}},job={doc,file:{size:bytes.length},sections:[],imageSections:[],repairs:[]},current=()=>true,blocked=()=>false,overrides={body:prior.body.map(r=>r.lines.map(()=>null)),images:prior.images.map(r=>r.lines.map(()=>null))},input={job,prior,authenticated:true,defaults:true,overrides,blocked,current};
  assert.equal(prepareAuthenticatedFullSopArchiveReading(input),null);assert.equal(canPrepareAuthenticatedFullSopArchivePage({...input,page:2}),true);assert.equal(canPrepareAuthenticatedFullSopArchivePage({...input,page:6}),false);assert.equal(canPrepareAuthenticatedFullSopArchivePage({...input,page:2,authenticated:false}),false);assert.equal(canPrepareAuthenticatedFullSopArchivePage({...input,page:2,defaults:false}),false);assert.equal(canPrepareAuthenticatedFullSopArchivePage({...input,page:2,ownerSession:true}),false);job.publicTechnicalImagePending=new Set([2]);assert.equal(canPrepareAuthenticatedFullSopArchivePage({...input,page:2}),false);job.publicTechnicalImagePending.clear();
  const args={prior,documentSHA:edition,section:sections[1],bodyOverrides:overrides.body[1],imageOverrides:overrides.images[1],blocked,current},exact=readCurrentSourceDerivedArchiveRestorePage(args);assert.ok(exact?.current());assert.equal(readCurrentSourceDerivedArchiveRestorePage({...args,blocked:()=>true}),null);
  job.sections=prior.body.slice();job.sections[1]=exact.body;job.imageSections=prior.images.slice();job.imageSections[1]=exact.image;job.bundledDraftPrior=prior;job.bundledDraftRevision=prior.revision;job.reviewedPackCheck='draft';const eligible=(_j,page)=>eligibleFullSopVisualArchive({job,prior,authenticated:true,defaults:true,page});assert.equal(eligible(job,2),true);assert.equal(eligible(job,6),false);assert.equal(eligible(job,undefined),false,'whole Save cannot use stale p6 archive');job.publicTechnicalImagePending.add(2);assert.equal(eligible(job,2),false);job.publicTechnicalImagePending.clear();
  const reader=createCurrentOrdinaryArchiveReader({eligible,captureLease:()=>current}),frame=await reader.read(job,2),q={generation:{current},frames:new Map(),complete:new Set(),attempted:new Set(),pageEvidence:new Map()};assert.ok(frame?.current());assert.equal(await reader.read(job,6),null);assert.ok(commitCurrentOrdinaryArchiveFrame({reader,queue:q,frame,page:2,body:job.sections[1],image:job.imageSections[1]}));assert.ok(canMountCompletedArchiveBeforeNativeHydration({queue:q,page:2,body:job.sections[1],image:job.imageSections[1],current}));assert.equal(frame.saveVerified,false);assert.equal(frame.archiveReceipt.paintAuthority,false);assert.equal(frame.archiveReceipt.saveAuthority,false);
  job.sections[1]={...job.sections[1],result:job.sections[1].result.slice()};job.sections[1].result[0]='foreign';assert.equal(frame.current(),false);assert.equal(await reader.read(job,2),null);
 }finally{await task.destroy();}
});

test('actual Unity page-local prose exact source receipt replaces older scoped route without learning a generic relation',{skip:!fixtures},async()=>{
 const bytes=await readFile(fixtures+'/tel-unity-drm.pdf'),edition=createHash('sha256').update(bytes).digest('hex');assert.equal(edition,'5f4259f3ac252a76195ab765034c46370c07c71a645c0828a7129cd0d799f630');
 const {historicalSourceOnlyProseState}=await import('./reviewed-pair-app-public-fixture.mjs'),{bundledReviewedPairSourcePins,bundledReviewedPairIndex}=await import('../src/reviewed-pair-bundled.mjs'),{prepareContextBatchPage}=await import('../src/reviewed-pair-app-bridge.mjs'),{captureReviewedPairDocument}=await import('../src/reviewed-pair-index.mjs'),{prepareAcceptedNativeBodyPage,readPositiveApprovedSense}=await import('../src/reviewed-accepted-page-associations.mjs'),{bindNativeItemOwnershipDocument}=await import('../src/native-item-ownership.mjs'),{parseGlossary,renderText,verifyAutomaticRelation}=await import('../src/core.mjs'),{detectDocumentProfile}=await import('../src/document-profile.mjs'),{detectAutomaticMemoryScope}=await import('../src/automatic-translation-memory.mjs'),{defaultTerms}=await import('../src/glossary.mjs');
 const pin=bundledReviewedPairSourcePins().find(r=>r.edition===edition&&r.page===2&&r.ordinal===10),H=x=>createHash('sha256').update(x).digest('hex');assert.equal(pin.state,'page-local-context-verified');assert.equal(pin.role,'complete-native-prose');assert.ok(historicalSourceOnlyProseState(pin));assert.equal(historicalSourceOnlyProseState({...pin,role:'typed-label'}),false);assert.equal(historicalSourceOnlyProseState({...pin,state:'typed-role-verified'}),false);
 const task=getDocument({data:new Uint8Array(bytes),disableFontFace:true,useSystemFonts:false});try{
  const pdf=await task.promise,sections=[];for(let p=1;p<=pdf.numPages;p++){const pg=await pdf.getPage(p),raw=await pg.getTextContent();sections.push((await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS})).section);}
  const section=sections[1],u=section.units[9],doc={fileDigest:edition,sections,renderComparison(){assert.fail('source-only never renders');},nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,edition)},profile=detectDocumentProfile(sections),scope=detectAutomaticMemoryScope(sections),terms=parseGlossary(defaultTerms(profile)),context={documentScope:scope,nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:section.units,nativePageView:section.view,nativePageRotation:section.view.rotation,nativePageLines:section.units.map(v=>v.orig),nativeDocumentLines:sections.slice(0,2).flatMap(s=>s.units.map(v=>v.orig)),documentDigest:edition,sourcePage:2,sourceOrdinal:9,maintenanceContext:true,documentMaintenanceContext:true};assert.equal(H(u.orig),pin.sourceSHA);
  const args={doc,section,terms,context,current:()=>true,blocked:()=>false,ordinals:[9]},approved=prepareAcceptedNativeBodyPage(args).get(u);assert.ok(approved?.current());assert.equal(H(approved.text),pin.targetSHA);assert.equal(approved.evidenceSHA,'2757081ade7668a88abe517f5e6197081359f1d0ff402f52144497841b4b6f7a');assert.equal(approved.sourceOnly,true);assert.equal(approved.automaticStore,false);assert.equal(approved.paintAuthority,false);assert.equal(approved.saveAuthority,false);
  const positive=readPositiveApprovedSense(u.orig,{edition,page:2,kind:'body'});assert.equal(positive.scope,'exact-source-origin');assert.equal(positive.targetSHA,pin.targetSHA);let calls=0;const output=await renderText(u.orig,terms,()=>{calls++;throw Error('no model');},context);assert.equal(calls,0);assert.equal(H(output.text),pin.targetSHA);assert.equal(output.sourceOnlyCandidate,true);assert.equal(output.verifiedProcedure,false);assert.equal(await verifyAutomaticRelation(u.orig,output.text,terms,context),false);
  assert.ok(captureReviewedPairDocument(doc,{current:()=>true})?.current());const old=await prepareContextBatchPage(await bundledReviewedPairIndex(),{doc,units:[u],terms,context,current:()=>true,overridden:()=>false});assert.equal(old.has(u),false);assert.equal(prepareAcceptedNativeBodyPage({...args,blocked:()=>true}).has(u),false);assert.equal(prepareAcceptedNativeBodyPage({...args,context:{...context,documentDigest:'e'.repeat(64)}}).has(u),false);
  const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),begin=app.indexOf('          const acceptedBody=acceptedBodyReadings.get(u);'),end=app.indexOf('          const recoveredHistorical=',begin);assert.ok(begin>=0&&end>begin);const select=new Function('acceptedBodyReadings','u','conflict','preserveInstruction','fullRawDrafts',app.slice(begin,end)),actual=select(new Map([[u,approved]]),u,false,()=>false,new Map());assert.equal(H(actual.a.text),pin.targetSHA);assert.equal(actual.a.sourceOnlyCandidate,true);assert.equal(actual.a.verifiedProcedure,false);assert.equal(actual.autoHit,null);assert.equal(select(new Map([[u,approved]]),u,true,()=>false,new Map()),undefined);
 }finally{await task.destroy();}
});
