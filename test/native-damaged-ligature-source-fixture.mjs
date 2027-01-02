// Original source proof only. No private text, font data, or output pixels
// echoed; the exact recovered source SHA is independently pinned.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,realpath} from 'node:fs/promises';
import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {recoverNativeDamagedLigatureSource} from '../src/native-damaged-ligature-source.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const cases=[
 ['foamtec-14','6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7',[[8,17,'43741a50d2c9faf34ada0013ebf7fdb36c82589d4e66b4c21a974f06b2900f1a','c5a25199396ce97176a360796031abec9c72b7d9d6becbf93244f23b0eaefaaa',[[46,366],[48,370],[50,374]]]]],
 ['tel-oxs-appnote','74e5101041acbe79c79ffbb571f20b04756fec4f42e5b6223520d47c49321e03',[
  [1,6,'07f6348232fa8fe7781d56d0db77330205eb126c30c5a0f8e5ecbf0f26b282e0','580fbf18d4232c86c4623a7949b42ca8943dbbd9c769625eb8cd41f631577c27',[[9,290],[11,294],[12,296],[12,296],[13,298]]],
  [3,5,'c42b04f873fa3202b24c0cdba7311c88125ebefe4ebf76ce86373064422c1104','12e39fd9354c2918644e5b8d1a46c530e2c792223b741e8ac8cb194e72cfecd4',[[15,299],[17,303]]],
  [3,6,'61915118a4700d28853be28d15101fdba2878818ff4d620c56cfbdcc1e5f8219','52bb100ca8e1c782cc8259a8b1c18eebb17b9163ecbe0682e245bd5774c31797',[[24,315]]],
  [6,7,'4269490199ac65b31b7bb245f5e45ec35027bd1bcdcc1a5e4dbbd399999c57e0','56990213cf4122cbd8d7f38671833a956fffb838aa5594f1f3139c8f7968591f',[[11,293],[14,298]]]]]
];
export async function verifyNativeDamagedLigatureSourceFixture(root){
 assert.equal(H(await readFile(path.join(root,'manifest.json'))),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 let rows=0,characters=0,negatives=0;
 for(const [id,edition,records] of cases){
  const file=path.join(root,'fixtures',id+'.pdf');assert.equal(await realpath(file),file);
  const bytes=await readFile(file);assert.equal(H(bytes),edition);
  const task=getDocument({data:new Uint8Array(bytes),disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
  try{const doc=await task.promise;
   for(const [p,o,before,after,expected] of records){
    const pg=await doc.getPage(p),raw=await pg.getTextContent(),list=await pg.getOperatorList(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS}),unit=section.units[o-1];
    const input={section,unit,raw,list,OPS,resolveFont:id=>pg.commonObjs.get(id),resolvePath:(f,c)=>pg.commonObjs.get(f.loadedName+'_path_'+c).path};
    const q=recoverNativeDamagedLigatureSource(input);
    assert.equal(H(unit.orig),before);assert.ok(q&&q.sourceOnly&&!q.paintAuthority&&!q.automaticStore&&!q.reusePreviousMemory);
    assert.equal(q.previousSourceSHA,before);assert.equal(q.sourceSHA,after);assert.equal(H(q.source),after);
    assert.ok(!q.source.includes('\ufffd')&&unit.orig.includes('\ufffd'));assert.deepEqual(q.occurrences.map(x=>[x.rawIndex,x.operator]),expected);
    rows++;characters+=q.occurrences.length;
    const deny=patch=>{assert.ok(recoverNativeDamagedLigatureSource({...input,...patch})===null,'damaged-source refusal');negatives++;};
    deny({resolvePath:()=>null});deny({resolveFont:()=>null});deny({unit:{...unit}});
    const drift=structuredClone(raw);drift.items[expected[0][0]].transform[4]+=.01;deny({raw:drift});
    const op=expected[0][1],changed=structuredClone(list),glyphs=changed.argsArray[op][0].slice(),i=glyphs.findIndex(g=>g?.unicode==='\ufffd');
    glyphs[i]={...glyphs[i],width:glyphs[i].width+1};changed.argsArray[op]=[glyphs];deny({list:changed});
    const wrong=structuredClone(list),gg=wrong.argsArray[op][0].slice(),j=gg.findIndex(g=>g?.unicode==='\ufffd');gg[j]={...gg[j],fontChar:'\uFFFD'};wrong.argsArray[op]=[gg];deny({list:wrong});
    const missing=structuredClone(list),v=missing.argsArray[op][0].slice();v[i]={...v[i],unicode:'x'};missing.argsArray[op]=[v];deny({list:missing});
    // Mutation from a font/path resolver must revoke the entire call. The
    // second callback would restore the first mutation if reached; sticky
    // refusal prevents that ABA and does not allow a stale returned proof.
    const width=section.view.width;let fontCalls=0;
    try{deny({resolveFont:id=>{fontCalls++;section.view.width=fontCalls===1?width+1:width;return input.resolveFont(id);}});assert.equal(fontCalls,1);}
    finally{section.view.width=width;}
    const previousArgs=list.argsArray[op];let pathCalls=0;
    try{deny({resolvePath:(f,c)=>{pathCalls++;list.argsArray[op]=pathCalls===1?[[]]:previousArgs;return input.resolvePath(f,c);}});assert.equal(pathCalls,1);}
    finally{list.argsArray[op]=previousArgs;}
    const rawItem=raw.items[expected[0][0]],priorX=rawItem.transform[4];let rawCalls=0;
    try{deny({resolvePath:(f,c)=>{rawCalls++;rawItem.transform[4]=rawCalls===1?priorX+1:priorX;return input.resolvePath(f,c);}});assert.equal(rawCalls,1);}
    finally{rawItem.transform[4]=priorX;}
    // An unaffected fresh read after restoring test-owned fixture state is
    // independent proof, not revival of the revoked invocation.
    assert.equal(recoverNativeDamagedLigatureSource(input)?.sourceSHA,after);
   }
  }finally{await task.destroy();}
 }
 assert.equal(rows,5);assert.equal(characters,13);assert.equal(negatives,50);
 return {rows,characters,negatives,sourceOnly:true,actualPaint:false,automaticStore:false};
}

export async function verifyNativeDamagedLigatureRuntimeFixture(root){
 const {captureSplitClipNativePage,bindSplitClipNativePage,prepareSplitClipNativeInputs,readSplitClipNativeInput,translateSplitClipLogicalInput,readSplitClipLogicalDraft,readSplitClipLogicalOutcome}=await import('../src/native-split-clip-runtime.mjs');
 const {parseGlossary}=await import('../src/core.mjs'),{defaultTerms}=await import('../src/glossary.mjs');
 const terms=parseGlossary(defaultTerms('fab'));
 const {readReviewedLogicalContextBinding}=await import('../src/logical-contextual-source.mjs');
 const {contextualPageDigest}=await import('../src/private-contextual-reviewed-batch.mjs');
 const {maintenanceContext}=await import('../src/translation-quality.mjs');
 // The original provider success/QA/revocation tests must still exercise
 // the no-reviewed-relation branch. These actual original rows now have
 // reviewed pins, so execute the exact runtime implementation in a
 // separate controlled dependency seam where only the relation is absent.
 // Live source proofs, QA, budget, and result guards remain the real ones.
 const runtimeCode=await readFile(new URL('../src/native-split-clip-runtime.mjs',import.meta.url),'utf8'),start=runtimeCode.indexOf('const logicalDrafts=new WeakMap()'),end=runtimeCode.indexOf('// A corrected logical fragment',start);assert.ok(start>0&&end>start);
 const {nativeItemOwnershipForPage}=await import('../src/native-item-ownership.mjs'),{boundedSourceSHA256}=await import('../src/bounded-source-sha.mjs'),{renderText}=await import('../src/core.mjs'),{screenReading}=await import('../src/upload-coverage.mjs'),{admitsDomainSentence,guardDomainSenseDraft}=await import('../src/domain-candidate-admission.mjs'),{recoveredMaintenanceReading}=await import('../src/recovered-maintenance-reading.mjs'),{completeParagraphParts,screenClosedSourceOnlyDraft,screenRecoveredStructuredSourceOnlyDraft,compatibleReviewedParagraphTerms}=await import('../src/source-semantic-group.mjs'),{detectDocumentProfile}=await import('../src/document-profile.mjs');
 const {bindNativeRecoveredTranslationAuthority}=await import('../src/native-recovered-translation-authority.mjs');
 const same=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>v===b[i]);
 const providerInputRegistry=new WeakMap();
 const observeInput=(token,doc,page,unit)=>{const proof=readSplitClipNativeInput(token,doc,page,unit);if(proof)providerInputRegistry.set(token,{doc,page,row:{unit,sourceSHA:proof.sourceSHA}});return proof;};
 const providerBindings={draftInputs:providerInputRegistry,readSplitClipNativeInput:observeInput,nativeItemOwnershipForPage,boundedSourceSHA256,bindNativeRecoveredTranslationAuthority,renderText,screenReading,admitsDomainSentence,guardDomainSenseDraft,recoveredMaintenanceReading,completeParagraphParts,screenClosedSourceOnlyDraft,screenRecoveredStructuredSourceOnlyDraft,compatibleReviewedParagraphTerms,detectDocumentProfile,maintenanceContext,same,reviewedReconstructedSingle:()=>null,hasReviewedMergedOwnerVariant:()=>false,compatibleExactRecoveredTerms:()=>false,prepareExactRecoveredRetainedBodyReading:()=>null};
 const providerRuntime=new Function(...Object.keys(providerBindings),runtimeCode.slice(start,end).replaceAll('export function ','function ').replaceAll('export async function ','async function ')+'return {translateSplitClipLogicalInput,readSplitClipLogicalDraft,readSplitClipLogicalOutcome};')(...Object.values(providerBindings));

 const logicalBindingRows=[];
 let positive=0,chars=0,opens=0,closes=0,runtimeProved=0,runtimeProvedLigatures=0,syntheticProviderCalls=0,logicalDrafts=0,logicalHeld=0,reviewedDrafts=0,reviewedHeld=0;
 for(const [id,edition,records] of cases){
  const bytes=await readFile(path.join(root,'fixtures',id+'.pdf'));assert.equal(H(bytes),edition);
  const base={useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS};
  const active=getDocument({...base,data:new Uint8Array(bytes)}),sections=[],candidates=new Map();
  const splitPrimaryProofs=new Map();
  const primary=await import("../src/public-reconstructed-body-reading.mjs"),technical=await import("../src/public-technical-phrases.mjs");
  try{const pdf=await active.promise;
   for(let p=1;p<=pdf.numPages;p++){
    const pg=await pdf.getPage(p),raw=await pg.getTextContent(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS});
    if(id==='foamtec-14'&&[3,5,8].includes(p)){
     const splitPrimaryProof=await primary.preparePublicReconstructedBodyReading({source:new Uint8Array(bytes),edition,pageCount:pdf.numPages,raw,section,sections});
     assert.ok(splitPrimaryProof,'exact existing primary source');splitPrimaryProofs.set(p,splitPrimaryProof);
    }
    sections.push(section);
    if(records.some(r=>r[0]===p)||splitPrimaryProofs.has(p)){
     const candidate=captureSplitClipNativePage({section,items:raw.items,list:await pg.getOperatorList(),OPS});assert.ok(candidate);candidates.set(p,candidate);
    }
    pg.cleanup();
   }
   const doc={fileDigest:edition,sections},revision=['exact'];
   if(splitPrimaryProofs.size){
    for(const proof of splitPrimaryProofs.values())assert.equal(primary.sealPublicReconstructedBodyDocument(proof,sections),true);
    doc.publicReconstructedBodyReadingAt=p=>primary.readPublicReconstructedBodyReading(splitPrimaryProofs.get(p));
   }
   for(const [p,candidate] of candidates){
    assert.ok(bindSplitClipNativePage(candidate,doc,edition));
    const tokens=await prepareSplitClipNativeInputs({candidate,doc,section:sections[p-1],edition,source:new Uint8Array(bytes),OPS,revision,readRevision:()=>revision,current:()=>true,open(data,extra){
     assert.equal(extra.disableFontFace,true);opens++;const t=getDocument({...base,...extra,data});return {promise:t.promise,destroy(){closes++;return t.destroy();}};
    }});
    if(id==='foamtec-14'&&[3,5,8].includes(p)){
     const section=sections[p-1],u=section.units[p===3?11:p===5?12:18],claim=tokens.find(t=>readSplitClipNativeInput(t,doc,p,u));
     assert.equal(readSplitClipNativeInput(claim,doc,p,u)?.sourceSHA,p===3?'cb7287ef0cb729c071d48365b0a8c817537ce451c3fb733d41dad1203a265ca5':'7b68fe5510851da3d89100c569d3265e044d8656d95750c376b7a0972dea7330');
     const prepare=()=>technical.preparePublicTechnicalPhrasePage(doc,section),target=p===3?'c88cd7382eb11b6b9f893f99b96de5a03a61d86355d437b68fcd6265d911bad0':'3a146d30e34e937e42cd17c908f4cb91a8dffe248f4d7ec061a0f66e46bddbbd';
     const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),start=app.indexOf('          const splitClipTechnical='),end=app.indexOf('          if(splitClipUnits.has(u)||groupOwner){',start);
     assert.ok(start>0&&end>start);
     const dispatch=new Function('u','publicTechnicalPhraseReading','publicTechnical','splitClipOwners','splitClipCurrent','conflict','preserveInstruction',app.slice(start,end));
     let valid=true,blocked=false;const byUnit=new Map([[u,claim]]),bind=t=>technical.bindPublicSplitClipPrimaryReadings(t,{doc,section,byUnit,blocked:()=>blocked,current:()=>valid});
     const run=t=>dispatch(u,technical.publicTechnicalPhraseReading,t,new Map(),()=>valid,false,()=>false);
     const token=await prepare(),old=technical.publicTechnicalPhraseReading(token,u);
     assert.ok(old?.primaryOnly&&!old.splitClipPrimary&&old.targetSHA===target);assert.equal(Boolean(run(token)),false);
     if(p===3){
      const {reviewedReconstructedSingle,reviewedReconstructedSingleTargetCompatible}=await import('../src/reviewed-reconstructed-reading.mjs'),proof=readSplitClipNativeInput(claim,doc,p,u);
      const competing=reviewedReconstructedSingle({edition,page:p,ordinal:proof.ordinal,originalSourceSHA:proof.originalSourceSHA,source:proof.source});
      assert.equal(competing?.targetSHA,'c88cd7382eb11b6b9f893f99b96de5a03a61d86355d437b68fcd6265d911bad0');
      const args={edition,page:p,ordinal:proof.ordinal,originalSourceSHA:proof.originalSourceSHA,source:proof.source};
      assert.equal(competing.targetSHA,old.targetSHA);
      assert.equal(reviewedReconstructedSingleTargetCompatible({...args,targetSHA:'b6d59e728b9276d9828726ea28affdc0731c5358462d6b9baaedd21db136de53'}),false,'different exact reconstructed target must remain held');
      assert.equal(reviewedReconstructedSingleTargetCompatible({...args,targetSHA:target}),true);
      const runtime=await readFile(new URL('../src/reviewed-reconstructed-reading.mjs',import.meta.url),'utf8'),a=runtime.indexOf('export function reviewedReconstructedSingleTargetCompatible('),b=runtime.indexOf('export function reviewedReconstructedGroup(',a);
      assert.ok(a>0&&b>a);
      const pin=['invented-edition',1,2,'a'.repeat(64),'b'.repeat(64),'c'.repeat(64)];
      const guard=new Function('single','key','sha','relation','mergedOwnerVariants','hasReviewedMergedOwnerVariant',runtime.slice(a,b).replace('export function ','function ')+'return reviewedReconstructedSingleTargetCompatible;')(new Map([['known',pin]]),()=> 'known',()=>pin[4],()=>null,new Map(),()=>false);
      assert.equal(guard({edition:pin[0],page:1,ordinal:2,originalSourceSHA:pin[3],source:'invented source',targetSHA:pin[5]}),false,'known exact pin whose reproof refused cannot permit old target');
      assert.equal(guard({edition:pin[0],page:1,ordinal:2,originalSourceSHA:'d'.repeat(64),source:'other invented source',targetSHA:pin[5]}),true,'unrelated source is not a known exact pin');
     }
     // Foreign copied capability cannot originate a primary split reading.
     const foreign=await prepare();byUnit.set(u,{});bind(foreign);assert.equal(Boolean(run(foreign)),false);byUnit.set(u,claim);
     blocked=true;const refused=await prepare();bind(refused);assert.equal(Boolean(run(refused)),false);blocked=false;
     bind(token);const draft=run(token),reading=technical.publicTechnicalPhraseReading(token,u);
     assert.equal(draft?.a.text,old.text);assert.equal(draft.a.primaryOnly,true);assert.equal(reading.targetSHA,old.targetSHA);
     assert.equal(reading.paintAuthority,false);assert.equal(technical.commitPublicPrimaryBodyReadings(token,[{u,reading}]),true);
     assert.equal(u.tr,null);assert.equal(technical.readPublicPrimaryBodyReading(u),reading);
     valid=false;assert.equal(technical.readPublicPrimaryBodyReading(u),null);valid=true;assert.equal(technical.readPublicPrimaryBodyReading(u),null);
     technical.clearPublicPrimaryBodyReading(u);if(p===3||p===5)continue;
    }
    runtimeProved+=tokens.length;
    const ordinals=new Set(),pageClaims=[];
    for(const t of tokens){
     const matches=sections[p-1].units.flatMap((u,ordinal)=>{const r=readSplitClipNativeInput(t,doc,p,u);return r?[{r,u,ordinal}]:[];});
     assert.equal(matches.length,1);const {r,u,ordinal}=matches[0];
     assert.ok(!ordinals.has(ordinal));ordinals.add(ordinal);
     assert.equal(r.kind,'damaged-ligature');pageClaims.push({token:t,page:p,unit:u});assert.equal(H(r.source),r.sourceSHA);assert.equal(H(u.orig),r.originalSourceSHA);
     assert.ok(r.sourceSHA!==r.originalSourceSHA&&!r.source.includes('\ufffd'));assert.equal(u.tr,null);
     runtimeProvedLigatures+=(u.orig.match(/\ufffd/gu)?.length??0);
    }
    for(const [_,ordinal,before,after,raw] of records.filter(x=>x[0]===p)){
     const unit=sections[p-1].units[ordinal-1],token=tokens.find(t=>readSplitClipNativeInput(t,doc,p,unit)),reading=readSplitClipNativeInput(token,doc,p,unit);
     assert.ok(reading,'runtime damaged source missing');assert.equal(reading.sourceSHA,after);assert.equal(reading.originalSourceSHA,before);
     assert.equal(H(unit.orig),before);assert.equal(unit.tr,null);
     assert.equal(reading.kind,'damaged-ligature');assert.deepEqual(reading.operators,[...new Set(raw.map(x=>x[1]))]);
     assert.equal(reading.oldMemoryEligible,false);assert.equal(reading.paintAuthority,false);positive++;chars+=raw.length;
     // Actual current source-only token, all proved repaired rows on this
     // original page. No owner approval, target, storage, or provider used.
     // A missing/unproved row or neighbor is an explicit hold, never an
     // invented canonical page digest. Report only stable hash metadata.
     const binding=await readReviewedLogicalContextBinding({doc,page:p,unit,tokens:pageClaims,
      revision,readRevision:()=>revision,current:()=>true});
     if(binding){
      assert.equal(binding.sourceSHA,after);assert.equal(binding.sourceOnly,true);
      assert.equal(binding.paintAuthority,false);assert.equal(binding.automaticStore,false);assert.equal(binding.current(),true);
      assert.notEqual(binding.pageSha,await contextualPageDigest(sections[p-1]));
      assert.equal(binding.current(),true);
      logicalBindingRows.push({id,page:p,ordinal,sourceSHA:after,pageSHA:binding.pageSha,neighbors:binding.neighbors,
       boxesSHA:H(JSON.stringify(binding.boxes)),state:'proved-logical-source-context'});
     }else logicalBindingRows.push({id,page:p,ordinal,sourceSHA:after,state:'logical-source-context-held'});

     const context={documentDigest:edition,sourcePage:p,nativePageLines:sections[p-1].units.map(u=>u.text),nativeDocumentLines:sections.slice(0,2).flatMap(s=>s.units.map(u=>u.text)),maintenanceContext:true};
     if(id==='tel-oxs-appnote'&&p===3&&ordinal===6){
      // Fixed synthetic response for this exact public complete source;
      // actual normal renderer protects glossary and validates the target.
      const reply='ESC 上蓋安裝：MiraSATS® 完全浸潤 IPA 後，將 ESC 上蓋放在 ESC 上，以確保 MiraSATS® 與 ESC 表面完全接觸。組合應略為緊密。';
      const translate=async(text,_reason,logical)=>{syntheticProviderCalls++;assert.ok(!text.includes('\ufffd'));assert.equal(logical.nativePageLines[ordinal-1],reading.source);return reply;};
      const args={terms,context:{...context,maintenanceContext:false},translate,current:()=>true};
      const draft=await providerRuntime.translateSplitClipLogicalInput(token,doc,p,unit,args);
      assert.equal(draft?.text,'靜電吸盤 上蓋安裝：MiraSATS® 完全浸潤 異丙醇 後，將 靜電吸盤 上蓋放在 靜電吸盤 上，以確保 MiraSATS® 與 靜電吸盤 表面完全接觸。組合應略為緊密。');assert.equal(draft.targetSHA,H(draft.text));
      assert.equal(draft.sourceSHA,after);assert.equal(draft.paintAuthority,false);assert.equal(draft.semanticAccepted,false);assert.equal(draft.automaticStore,false);
      assert.equal(providerRuntime.readSplitClipLogicalOutcome(token,doc,p,unit)?.state,'screened');assert.equal(providerRuntime.readSplitClipLogicalDraft(token,doc,p,unit),draft);assert.equal(await providerRuntime.translateSplitClipLogicalInput(token,doc,p,unit,args),draft);
      assert.equal(await providerRuntime.translateSplitClipLogicalInput(token,doc,p,unit,{...args,context:{...context}}),null);assert.equal(unit.tr,null);
      logicalDrafts++;
     }
     if(id==='tel-oxs-appnote'&&p===3&&ordinal===5){
      let calls=0;const args={terms,context:{...context,maintenanceContext:false},current:()=>true,translate:async()=>{calls++;syntheticProviderCalls++;return '錯誤 999 nm';}};
      assert.equal(await providerRuntime.translateSplitClipLogicalInput(token,doc,p,unit,args),null);assert.equal(await providerRuntime.translateSplitClipLogicalInput(token,doc,p,unit,args),null);
      assert.equal(calls,1);assert.equal(providerRuntime.readSplitClipLogicalOutcome(token,doc,p,unit)?.state,'draft-retry-budget-held');assert.equal(providerRuntime.readSplitClipLogicalDraft(token,doc,p,unit),null);logicalHeld++;
     }
     if(id==='tel-oxs-appnote'&&p===1&&ordinal===6){
      let live=true,calls=0;const args={terms,context:{...context,maintenanceContext:false},current:()=>live,translate:async()=>{calls++;syntheticProviderCalls++;live=false;return '來源已變動';}};
      assert.equal(await providerRuntime.translateSplitClipLogicalInput(token,doc,p,unit,args),null);assert.equal(providerRuntime.readSplitClipLogicalOutcome(token,doc,p,unit),null);live=true;assert.equal(providerRuntime.readSplitClipLogicalOutcome(token,doc,p,unit),null);
      assert.equal(await providerRuntime.translateSplitClipLogicalInput(token,doc,p,unit,args),null);assert.equal(calls,1);logicalHeld++;
      assert.equal(await providerRuntime.translateSplitClipLogicalInput({},doc,p,unit,args),null);assert.equal(calls,1);logicalHeld++;
     }
     if(id==='tel-oxs-appnote'&&(p===1&&ordinal===6||p===3&&[5,6].includes(ordinal))){
      const target=p===1?'f5d7402fe866a9f5aa8c1be168a549747db53606bb374f54987f26f68dc732cd':ordinal===5?'77f04b269817d397737e255955f5ece3341ce517bd500e5e043545f838771b09':'23886fa2242113d2a7cb408463c841482799de1b0821752ff94e4872f2722cb3';
      let live=true,calls=0;const translate=async()=>{calls++;throw Error('reviewed source must not use inference');};
      const args={terms,context:{...context,maintenanceContext:false},current:()=>live,translate};
      assert.equal(await translateSplitClipLogicalInput(token,doc,p,unit,args),null);assert.equal(readSplitClipLogicalOutcome(token,doc,p,unit)?.state,'source-context-held');assert.equal(calls,0);reviewedHeld++;
      const adjacent=offset=>{const s=sections[p-1+offset];return s?{page:s.p,lines:s.units.map(u=>u.text)}:null;};
      const exact={...context,maintenanceContext:maintenanceContext(context.nativePageLines),documentMaintenanceContext:maintenanceContext(context.nativeDocumentLines),nativeAdjacentPageLines:{prev:adjacent(-1),next:adjacent(1)}};
      assert.equal(exact.maintenanceContext||exact.documentMaintenanceContext,false);
      const wrong={...exact,nativeAdjacentPageLines:{...exact.nativeAdjacentPageLines,next:{...exact.nativeAdjacentPageLines.next,page:p}}};
      assert.equal(await translateSplitClipLogicalInput(token,doc,p,unit,{...args,context:wrong}),null);assert.equal(readSplitClipLogicalOutcome(token,doc,p,unit)?.state,'source-context-held');assert.equal(calls,0);reviewedHeld++;
      const approved=await translateSplitClipLogicalInput(token,doc,p,unit,{...args,context:exact});
      assert.equal(approved?.targetSHA,target);assert.equal(approved.sourceSHA,after);assert.equal(approved.reviewedRelation?.kind,'bundled-reviewed-complete-reading');if(p===1){assert.equal(approved.reviewedRelation.retainedArchive,true);assert.match(approved.text,/真空腔室清潔.*首次復機成功率.*微粒控制表現.*豐美國際（Foamtec）.*高效/u);assert.doesNotMatch(approved.text,/Chamber/u);}
      assert.equal(approved.paintAuthority,false);assert.equal(approved.semanticAccepted,false);assert.equal(approved.automaticStore,false);assert.equal(calls,0);assert.equal(unit.tr,null);
      assert.equal(readSplitClipLogicalOutcome(token,doc,p,unit)?.state,'screened');assert.equal(readSplitClipLogicalDraft(token,doc,p,unit),approved);reviewedDrafts++;
      live=false;assert.equal(readSplitClipLogicalOutcome(token,doc,p,unit),null);live=true;assert.equal(readSplitClipLogicalOutcome(token,doc,p,unit),null);
      assert.equal(await translateSplitClipLogicalInput(token,doc,p,unit,{...args,context:exact}),null);assert.equal(calls,0);reviewedHeld++;
     }
    }
   }
  }finally{await active.destroy();}
 }
 assert.equal(positive,5);assert.equal(chars,13);assert.equal(runtimeProved,22);assert.equal(runtimeProvedLigatures,38);assert.equal(opens,closes);assert.equal(logicalDrafts,1);assert.equal(logicalHeld,3);assert.equal(syntheticProviderCalls,3);assert.equal(reviewedDrafts,3);assert.equal(reviewedHeld,9);
 assert.equal(logicalBindingRows.length,5);
 const logicalBindingProved=logicalBindingRows.filter(r=>r.state==='proved-logical-source-context').length;
 return {positive,chars,opens,closes,runtimeProved,runtimeProvedLigatures,logicalDrafts,logicalHeld,syntheticProviderCalls,reviewedDrafts,reviewedHeld,
  logicalBindingProved,logicalBindingHeld:5-logicalBindingProved,logicalBindingRows,sourceOnly:true,actualPaint:false,automaticStore:false};
}
