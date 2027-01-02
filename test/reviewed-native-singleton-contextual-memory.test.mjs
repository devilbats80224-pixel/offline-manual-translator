import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {registerHooks} from 'node:module';
// A source-free controlled reviewed catalogue. The actual production native
// owner recorder, catalogue fingerprint gate, private singleton reader, page
// commit receipt, contextual learner and durable ledger are unmodified.
test('independently current approved native singleton learns the existing portable one-row relation exactly once',async()=>{
 const H=s=>createHash('sha256').update(s).digest('hex');
 const original=new Uint8Array([1,11,2,17,3,29]),edition=H(original);
 const source='Inspect the carrier alignment and record the measurement before operating the equipment.';
 const target='操作設備之前，檢查載具對準狀況並記錄量測結果。';
 const lines=['P5000 Chamber A TEOS SOP',source,'Complete the maintenance record.'];
 let reviewed=null;const sourceCatalogue=new URL('../src/reviewed-complete-native-source-groups.json',import.meta.url).href;
 const hook=registerHooks({load(url,context,next){if(url===sourceCatalogue){assert.ok(reviewed,'only the controlled synthetic catalogue is substituted');return {format:'json',source:JSON.stringify(reviewed),shortCircuit:true};}return next(url,context);}});
 try{
  const {recordNativeItemOwnership,nativeLineSourceProjection,bindNativeItemOwnershipDocument,nativeItemOwnershipForPage}=await import('../src/native-item-ownership.mjs');
  const {detectDocumentProfile}=await import('../src/document-profile.mjs');
  const makeNative=()=>{
   const items=lines.map((str,i)=>({str,dir:'ltr',transform:[10,0,0,10,40,700-i*25],width:Math.min(500,str.length*5),height:10,hasEOL:true,fontName:'F1'})),raw={items};
   const boxes=items.map(item=>({...nativeLineSourceProjection([item]),noOverlay:false})),units=boxes.map((b,i)=>({text:lines[i],orig:lines[i],boxes:[b],tr:null,put(v){this.tr=v;}}));
   const view={width:600,height:800,rotation:0,viewBox:[0,0,600,800],transform:[1,0,0,-1,0,800]},section={p:1,label:'PDF 第 1 頁',view,units};
   recordNativeItemOwnership(raw,section,new Map(boxes.map((b,i)=>[b,[i]])));
   const doc={fileDigest:edition,sections:[section],scannedPages:[],renderComparison(){throw Error('source-only fixture must not render');}};
   doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(doc.sections,edition);
   return {raw,section,doc,units,view};
  };
  const first=makeNative(),p=first.section,owner=nativeItemOwnershipForPage(p).rows[1];
  const rawRows=first.raw.items.map(x=>[x.str,x.dir,x.transform,x.width,x.height,x.hasEOL]),nativeRows=p.units.map(u=>[u.text,u.orig,u.boxes.map(b=>[b.x,b.y,b.w,b.h,b.noOverlay===true])]);
  assert.equal(owner.role,'native-extraction-source-items-only');assert.deepEqual(owner.indices,[1]);assert.equal(owner.lineItemSHAs.length,1);
  assert.equal(detectDocumentProfile(first.doc.sections),'fab');
  reviewed={ownerProofVersion:2,pages:[{edition,page:1,pageCount:1,rotation:0,rawCount:rawRows.length,rawSHA:H(JSON.stringify(rawRows)),nativeSHA:H(JSON.stringify([1,0,nativeRows])),fontPartitionSHA:H(JSON.stringify([0,0,0])),
   groups:[{sourceSHA:H(source),targetSHA:H(target),target,previousSHA:H(lines[0]),nextSHA:H(lines[2]),rows:[{index:1,sourceSHA:H(source),ownerSHA:H(JSON.stringify([owner.ordinal,owner.sourceSHA,owner.geometrySHA,owner.indices,owner.role,[1]]))}],singletonBeforeProvider:{profile:'fab',scope:null,structure:'closed-standalone'}}]}],crossPageGroups:[]};
  const {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading}=await import('../src/public-reconstructed-body-reading.mjs');
  const {reviewedNativeSingletonGroupsForPage,translateNativeContinuedParagraph,commitContinuedParagraphReading,currentApprovedCommittedParagraphReading}=await import('../src/source-semantic-group.mjs');
  const {captureDocumentSourceContext,captureImageCoverageContext}=await import('../src/upload-coverage.mjs'),{parseGlossary}=await import('../src/core.mjs'),{defaultTerms}=await import('../src/glossary.mjs'),{maintenanceContext}=await import('../src/translation-quality.mjs');
  const {sealTranslationAssociationPage,readTranslationAssociationEvidence,currentNativeWholeContextualLearningRows}=await import('../src/translation-time-association.mjs');
  const {prepareVerifiedContextualGroupLearning,lookupVerifiedContextualGroupMemory,readVerifiedContextualLearning}=await import('../src/verified-contextual-memory.mjs');
  const {learnVerifiedContextualTranslations,serializeAutomaticMemory,readAutomaticMemory}=await import('../src/automatic-translation-memory.mjs');
  const {createDurableMemory}=await import('../src/local-durable-memory.mjs');
  async function setup(x=makeNative(),immediateTest=false){
   const {doc,raw,section,units,view}=x,profile='fab',scope=null,terms=parseGlossary(defaultTerms(profile)),revision=['current'];
   const tok=await preparePublicReconstructedBodyReading({source:original,edition,pageCount:1,raw,section,sections:doc.sections});
   assert.ok(tok,'actual synthetic compiled reviewed source/owner fingerprints');
   doc.publicReconstructedBodyReadingAt=()=>readPublicReconstructedBodyReading(tok);
   const groups=reviewedNativeSingletonGroupsForPage(doc,0,{profile,scope});assert.equal(groups.length,1,'actual private reviewed singleton');
   const group=groups[0],context={profile,documentScope:null,automaticMemoryScope:scope,documentDigest:edition,sourcePage:1,nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:units,nativePageView:view,nativePageRotation:0,nativePageLines:lines.slice(),nativeDocumentLines:lines.slice(),nativeAdjacentPageLines:{prev:null,next:null},maintenanceContext:maintenanceContext(lines),documentMaintenanceContext:maintenanceContext(lines)};
   const sourceProof=captureImageCoverageContext(doc,1,revision,captureDocumentSourceContext(doc));assert.ok(sourceProof);
   let providerCalls=0,blocked=false;const current=()=>true;
   const reading=await translateNativeContinuedParagraph(group,doc,{current,maintenance:context.maintenanceContext,reviewedTerms:terms,reviewedProfile:profile,reviewedScope:scope,reviewedContext:context,translate:()=>{providerCalls++;throw Error('approved singleton must not infer');},accept:t=>t===target});
   assert.ok(reading,'actual independent reviewed target current');assert.equal(reading.text,target);assert.equal(providerCalls,0);
   if(immediateTest){
    const input={doc,page:1,ordinals:[1],source,nativeGroup:group,profile,terms,context,sourceProof,readRevision:()=>revision,current,blocked:()=>blocked},token=await prepareVerifiedContextualGroupLearning(input,{target,immediateReading:reading});assert.ok(token,'independent genuine whole reading before page commit');
    assert.equal(await prepareVerifiedContextualGroupLearning(input,{target,immediateReading:{...reading}}),null);
    const {retainPendingVerifiedAssociation,pendingVerifiedAssociationCount}=await import('../src/pending-verified-association.mjs'),{reprovePendingVerifiedContextualGroupProposal}=await import('../src/verified-contextual-memory.mjs'),disk=new Map(),storage={get length(){return disk.size;},key:i=>[...disk.keys()][i],getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)};
    assert.ok(await retainPendingVerifiedAssociation(storage,token));assert.equal(pendingVerifiedAssociationCount(storage),1);assert.equal((await reprovePendingVerifiedContextualGroupProposal(storage,[],input))?.text,target);
   }
   assert.equal(commitContinuedParagraphReading(reading,doc,current),true);assert.ok(currentApprovedCommittedParagraphReading(reading,doc,1));
   const body={lines:lines.slice(),result:lines.slice(),unresolved:lines.map(()=>true)},rows=units.map(unit=>Object.freeze({unit,source:unit.text,target:unit.text,disposition:'source-only'}));
   assert.equal(await sealTranslationAssociationPage({doc,section,entry:body,rows,token:sourceProof,revision,readRevision:()=>revision,current,verify:async()=>false,committedReadings:[reading]}),true);
   assert.equal(readTranslationAssociationEvidence(doc,[body])[0].whole.length,1,'actual sealed approved one-member semantic reading');
   return {x,body,group,terms,reading,input:{doc,page:1,ordinals:[1],source,nativeGroup:group,profile,terms,context,sourceProof,readRevision:()=>revision,current,blocked:()=>blocked},block:()=>{blocked=true;}};
  }
  const a=await setup(first,true),candidates=currentNativeWholeContextualLearningRows(a.x.doc,a.body,1);
  // The real committed singleton's raw native row remains unresolved for
  // strict native/SOP handling. A separate visual frame must be reusable
  // only after the exact same current private source/target is proved.
  {
   const {captureOrdinaryArchiveBody,createVisualPageHistory}=await import('../src/visual-page-history.mjs');
   const {readOrdinaryArchiveBody}=await import('../src/ordinary-archive-body.mjs');
   const {makeDocumentHistory}=await import('../src/document-history.mjs');
   const {createCanvas}=await import('@napi-rs/canvas');
   const d=a.x.doc,section=d.sections[0],body={label:section.label,lines:lines.slice(),result:lines.slice(),unresolved:[false,true,false]},image={label:'PDF 第 1 頁 · 圖片辨識待校（0 段）',lines:[],result:[],imageReview:{images:0,labels:0,uncertain:0,untranslated:0}};
   let active=true;const current=()=>active,readings=[a.reading];
   const token=captureOrdinaryArchiveBody({doc:d,page:1,body,readings,current});
   const effective=readOrdinaryArchiveBody(token,{doc:d,page:1,body});assert.ok(effective?.current());
   assert.deepEqual(effective.effective.result,[lines[0],target,lines[2]]);assert.deepEqual(body.result,lines);assert.equal(body.unresolved[1],true);assert.equal(section.units[1].tr,null);
   assert.equal(captureOrdinaryArchiveBody({doc:d,page:1,body,readings:[{...a.reading}],current}),null);
   assert.equal(captureOrdinaryArchiveBody({doc:d,page:1,body,readings:[a.reading,a.reading],current}),null);
   assert.equal(readOrdinaryArchiveBody({...token},{doc:d,page:1,body}),null);
   let state={docs:new Map(),meta:new Map()},now=0;const history=makeDocumentHistory(async(mode,run)=>{const draft=structuredClone(state),out=await run({get:(s,k)=>structuredClone(draft[s].get(k)),all:s=>structuredClone([...draft[s].values()]),put(s,k,v){draft[s].set(k,structuredClone(v));},clear(s){draft[s].clear();}});if(mode==='readwrite')state=draft;return out;},{now:()=>++now});
   const identity={key:H('archive singleton key'),fileDigest:edition,recipe:H('archive singleton recipe')},generation=(await history.snapshot()).generation;
   const saved={...identity,name:'Controlled public synthetic.pdf',type:'pdf',completed:true,status:'draft',body:[body],images:[image],repairs:[],exportMeta:{pageCount:1}};
   assert.equal((await history.save(saved,{generation})).saved,true);
   const view=section.view.viewBox,w=view[2]-view[0],height=view[3]-view[1],ink=s=>{const c=createCanvas(w,height),g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,w,height);g.fillStyle='black';g.fillText(s,5,25);return new Uint8Array(c.toBuffer('image/png'));};
   const originalPNG=ink(source),png=ink(target),frame={page:1,width:w,height,rotation:0,canvasWidth:w,canvasHeight:height,sourceSHA:edition,originalPNG,originalPNGSHA:H(originalPNG),png,pngSHA:H(png),rows:lines.map((source,i)=>({rowId:i,source,translation:i===1?target:source,memberOrdinals:[i],boxes:[[5,10+i*20,100,24+i*20]]})),layout:[],overflow:[],current};
   const job={doc:d,file:{size:original.length},sections:[body],imageSections:[image],repairs:[]},args={job,store:history,identity,generation,current,pageCurrent:()=>current};
   assert.equal(await createVisualPageHistory(args).write(frame),false,'raw original unresolved previously held');
   const configured={...args,readBodyForPage:(page,body)=>captureOrdinaryArchiveBody({doc:d,page,body,readings,current})};
   assert.equal((await createVisualPageHistory(configured).write(frame))?.saved,true,'actual private singleton effective visual draft archives');
   const stored=(await history.get(identity)).record;assert.deepEqual(stored.body[0].result,lines);assert.equal(stored.body[0].unresolved[1],true);assert.equal(stored.visualPages[0].projection.length,1);
   const reused=await createVisualPageHistory(configured).read(1);assert.ok(reused?.current());assert.equal(reused.rows[1].translation,target);assert.equal(reused.saveVerified,false);
   assert.equal(await createVisualPageHistory(args).read(1),null,'stored bytes alone cannot restore native reading authority');
   // The same real private singleton projection must be usable by the
   // exact installed Save path; its independent pack reader still checks
   // the effective reading and bytes. This controlled test seam provides
   // the already exercised archive frame from the local fixture, not a
   // production installed receipt or any manufactured approved owner.
   const {readFile}=await import('node:fs/promises'),{capturePdfPageRenderGeneration}=await import('../src/pdf-preview-scope.mjs');
   const sourceCode=await readFile(new URL('../src/pdf-preview-scope.mjs',import.meta.url),'utf8'),start=sourceCode.indexOf('export async function captureBundledVisualDraftFrameForSave('),end=sourceCode.indexOf('export async function capturePdfVisualDraftFrameForSave(',start);
   assert.ok(start>=0&&end>start);
   const prior={completedFramePages:[1],revision:identity.recipe,body:[effective.effective],images:[image]};
   Object.assign(job,{bundledDraftPrior:prior,bundledDraftRevision:prior.revision,reviewedPackCheck:'draft',glossary:'current'});
   const reservation={},guard={},leases=new WeakMap([[reservation,{job,doc:d,reservation:guard,current,drained:()=>true}]]);let reads=0;
   const readArchive=async(_prior,page,{current:leaseCurrent,body:actual,geometry})=>{
    reads++;
    if(!leaseCurrent()||actual.result[1]!==target||actual.unresolved.some(Boolean)||geometry.viewBox[2]!==w)return null;
    return {page,edition,rawBytes:original.length,recipe:identity.recipe,sourceOnly:true,paintAuthority:false,saveAuthority:false,geometry,width:w,height,after:png,afterSHA:H(png),before:originalPNG,beforeSHA:H(originalPNG),rows:frame.rows,layout:[],overflow:[],current:leaseCurrent};
   };
   const use=new Function('draftSaveLeases','savePreviewReservation','activePreviewExports','capturePdfPageRenderGeneration','readBundledCompletedVisualFrame','readOrdinaryArchiveBody','sealCapturedVisualDraftFrame',sourceCode.slice(start,end).replace(/^export /u,'')+'return captureBundledVisualDraftFrameForSave;')(leases,guard,new Set(),capturePdfPageRenderGeneration,readArchive,readOrdinaryArchiveBody,Object.freeze);
   const options={job,page:1,reservation,figureRevision:()=>['current'],workCurrent:current,protectedSourcePages:[]};
   assert.equal(await use(options),null,'raw unresolved body cannot by itself borrow an archive');
   assert.equal(await use({...options,readBodyForPage:()=>({...token})}),null,'copied token cannot project an approved reading');
   const installed=await use({...options,readBodyForPage:configured.readBodyForPage});
   assert.ok(installed?.current(),'same authentic private approved singleton proves archive effective body');
   assert.equal(installed.rows[1].translation,target);assert.equal(installed.saveAuthority,false);
   assert.deepEqual(body.result,lines);assert.equal(body.unresolved[1],true);assert.equal(section.units[1].tr,null);
   active=false;assert.equal(installed.current(),false);active=true;assert.equal(installed.current(),false);

   const portable=await history.exportPortable();assert.equal(portable.rows[0].visualPages[0].projection[0].targetSHA,H(target));
   assert.equal((await history.save(saved,{generation})).saved,true);assert.equal((await history.get(identity)).record.visualPages.length,1);
   active=false;assert.equal(reused.current(),false);active=true;assert.equal(reused.current(),false);
   body.result[1]='改寫';assert.equal(await createVisualPageHistory(configured).read(1),null);
   history.close();
  }
  assert.equal(candidates.length,1,'approved singleton cannot be lost at whole-context eligibility');assert.equal(candidates[0].approved,true);
  const token=await prepareVerifiedContextualGroupLearning(a.input,{body:a.body,target});assert.ok(token);
  const lease=readVerifiedContextualLearning(token);assert.ok(lease);
  const termStamp=JSON.stringify([...a.terms].filter(([k])=>source.toLowerCase().includes(k.toLowerCase())).sort((x,y)=>x[0].localeCompare(y[0])));
  const expected=H(JSON.stringify(['verified-contextual-complete-v2','en','zh-Hant-TW','complete-procedure',source,['previous',lines[0]],['next',lines[2]],['fab',null,null,null,null,a.input.context.maintenanceContext,a.input.context.documentMaintenanceContext],termStamp]));
  assert.equal(lease.key,expected,'reuse existing portable single relation, not a second whole key');
  const rows=learnVerifiedContextualTranslations([],[token,token]);assert.equal(rows.length,1);
  let disk,writes=0;const seed={automatic:serializeAutomaticMemory([]),corrections:'[]',glossary:'fixed'};
  const memory=createDurableMemory({move:async update=>{if(update){const next=update(disk);if(next!==undefined){disk=structuredClone(next);writes++;}}return structuredClone(disk);},seed:()=>seed,validate:v=>v});
  const before=await memory.start();writes=0;
  const saved=await memory.save({automatic:serializeAutomaticMemory(rows)},{allowed:()=>readVerifiedContextualLearning(token)!==null,expected:before.data});
  assert.equal(saved.data.automatic,serializeAutomaticMemory(rows));assert.equal(writes,1);
  const reopened=await setup(),stored=readAutomaticMemory((await memory.start()).data.automatic);
  assert.equal((await lookupVerifiedContextualGroupMemory(stored,reopened.input))?.text,target);
  assert.equal(learnVerifiedContextualTranslations(stored,[await prepareVerifiedContextualGroupLearning(reopened.input,{body:reopened.body,target})]),stored,'same current key never appends a duplicate');
  assert.equal(await lookupVerifiedContextualGroupMemory([{...stored[0],translation:'未核對的替代譯文。'}],reopened.input),null);
  assert.equal(await prepareVerifiedContextualGroupLearning(reopened.input,{body:a.body,target}),null);
  assert.equal(await lookupVerifiedContextualGroupMemory(stored,{...reopened.input,nativeGroup:{...reopened.group}}),null,'equal-looking group cannot borrow private singleton role');
  const unapproved={lines:lines.slice(),result:lines.slice(),unresolved:lines.map(()=>true)};
  const unapprovedRows=reopened.x.units.map(unit=>Object.freeze({unit,source:unit.text,target:unit.text,disposition:'source-only'}));
  assert.equal(await sealTranslationAssociationPage({doc:reopened.x.doc,section:reopened.x.section,entry:unapproved,rows:unapprovedRows,token:reopened.input.sourceProof,revision:reopened.input.readRevision(),readRevision:reopened.input.readRevision,current:()=>true,verify:async()=>false}),true);
  assert.deepEqual(currentNativeWholeContextualLearningRows(reopened.x.doc,unapproved,1),[]);
  assert.equal(await prepareVerifiedContextualGroupLearning(reopened.input,{body:unapproved,target}),null,'unreviewed singleton cannot borrow a genuine source role');

  assert.equal(await prepareVerifiedContextualGroupLearning(reopened.input,{body:reopened.body,target:'未核對的替代譯文。'}),null);
  reopened.block();assert.equal(await lookupVerifiedContextualGroupMemory(stored,reopened.input),null);
  a.x.raw.items[1].transform[4]+=1;assert.equal(readVerifiedContextualLearning(token),null);a.x.raw.items[1].transform[4]-=1;assert.equal(readVerifiedContextualLearning(token),null);
 }finally{hook.deregister();}
});
