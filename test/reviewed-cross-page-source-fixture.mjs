import {hasCurrentApprovedNativeWholeRecipe} from '../src/approved-native-group-source.mjs';
import {readOrdinaryReviewedCrossPageSuffix} from '../src/complete-retained-procedure.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {makeWorkspace,readWorkspace} from '../src/workspace.mjs';
import reviewed from '../src/reviewed-complete-native-source-groups.json' with {type:'json'};
import {prepareReviewedCrossPageSourcePage,readReviewedCrossPageSourceGroup,readReviewedCrossPageCurrent,readReviewedCrossPageOrdinarySuffixSourceGroup,readReviewedCrossPageOrdinarySuffixCurrent,publicReviewedCrossPageSourcePages} from '../src/public-reconstructed-body-reading.mjs';
import {compatibleReviewedParagraphTerms} from '../src/source-semantic-group.mjs';
import {parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {detectAutomaticMemoryScopeForDocument} from '../src/automatic-translation-memory.mjs';
import {deriveConsumableTerms,catalogConflict} from '../src/document-consumables.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {verifiedPublicSource} from '../src/verified-public-query.mjs';
import {resolveScopedLexicalTerms,scopedLexicalConflict,captureScopedLexicalInputCurrent,captureScopedLexicalResultCurrent} from '../src/scoped-lexical-resolution.mjs';
import {reviewedMemoryOverridePresent} from '../src/reviewed-memory-revalidation.mjs';
import {findScopedCorrection,fileCorrectionScope} from '../src/translation-memory.mjs';
import {readPublicPrimaryBodyReading} from '../src/public-technical-phrases.mjs';
import {prepareNativeMainBodyProjection} from '../src/native-main-body-projection.mjs';
import {prepareCrossPageMainProjection,readCrossPageMainProjection,nativeCrossMainPairRevoked} from '../src/native-cross-page-main-projection.mjs';
import {translationIssues as regionIssues} from '../src/translation-quality.mjs';
import {guardDomainSenseDraft} from '../src/domain-candidate-admission.mjs';
const H=s=>createHash('sha256').update(s).digest('hex');
export async function verifyReviewedCrossPageSource({source,doc,rawPages,appSource=null}){
 const all=reviewed.crossPageGroups.filter(g=>g.edition===doc.fileDigest);
 const logical=new Map();
 for(const g of all){const key=JSON.stringify([g.left.page,g.right.page,g.sourceSHA,g.targetSHA]);const list=logical.get(key)??[];list.push(g);logical.set(key,list);}
 const nativeSHA=p=>{const s=doc.sections[p-1];return s&&H(JSON.stringify([s.p,s.view.rotation,s.units.map(u=>[u.text,u.orig,u.boxes.map(b=>[b.x,b.y,b.w,b.h,b.noOverlay===true])])]));};
 const pins=[...logical.values()].map(list=>{const exact=list.filter(g=>g.left.nativeSHA===nativeSHA(g.left.page)&&g.right.nativeSHA===nativeSHA(g.right.page));assert.equal(exact.length,1,'exact current cross shape identity');return exact[0];});
 if(!pins.length)return {groups:0,negatives:0};
 const layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8'),app=appSource??await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 assert.ok(layout.includes('const token=await prepareReviewedCrossPageSourcePage({source:new Uint8Array(documentBuffer),edition,pageCount:pd.numPages,raw,section,sections})'));
 const start=layout.indexOf('publicCrossPageReviewedReadingAt(p){'),end=layout.indexOf('},graphicInventoryAt(p)',start);
 assert.ok(start>0&&end>start);
 const map=new Map(),sections=doc.sections;
 const method=new Function('reviewedCrossPageProofs','sections','readReviewedCrossPageSourceGroup','return ({'+layout.slice(start,end+1)+'}).publicCrossPageReviewedReadingAt;')(map,sections,readReviewedCrossPageSourceGroup);
 doc.publicCrossPageReviewedReadingAt=method;
 const appStart=app.indexOf('function reviewedCrossPageSection('),appEnd=app.indexOf('function nativeParagraphCoverage(',appStart);
 assert.ok(appStart>0&&appEnd>appStart);assert.ok(app.includes('if(j){mountReviewedCrossPageCard(el,j,s);mountReviewedSingletonCard(el,j,s);}'));assert.ok(app.includes("$('results').append(card(saved,j));refreshReviewedCrossPageCards();"));assert.ok(app.includes("$('results').append(card(entry,j));refreshReviewedCrossPageCards();"));assert.ok(app.includes('...body.map(s=>cross.get(s)?.pair.current()?null:reviewedCrossPageSection(j,s))'));assert.ok(app.includes("$('terms').addEventListener('input',invalidateReviewedCrossPageCards)")&&app.includes('updateAssociationBatchTerminal(current);refreshReviewedCrossPageCards();void saveManualGlossary();'));assert.ok(app.includes('corrections=items;localCache.clear();refreshReviewedCrossPageCards();')&&app.includes('memoryOption.write();invalidateReviewedCrossPageCards();')&&app.includes('sessionContextualEntries=Object.freeze(entries);if(j===current)refreshReviewedCrossPageCards();'));
 const profile=detectDocumentProfile(sections),scope=detectAutomaticMemoryScopeForDocument(doc,profile),exactScope=fileCorrectionScope(profile,doc.fileDigest);
 const catalogue=applyCatalogFacts(deriveConsumableTerms(sections),sections,[]),defaults=parseGlossary(defaultTerms(profile)),resolved=resolveScopedLexicalTerms({defaults,current:defaults,catalogue,reviewed:reviewedCorpusTerms(sections,doc.fileDigest),reviewedAuthoritative:!!verifiedPublicSource(doc.fileDigest)});
 let negatives=0;
 for(const g of pins){
  assert.equal(g.profile,profile);assert.equal(g.scope,scope);
  for(const side of [g.left,g.right]){
   const section=sections[side.page-1],raw=rawPages.get(side.page),token=await prepareReviewedCrossPageSourcePage({source,edition:g.edition,pageCount:g.pageCount,raw,section,sections});
   assert.ok(token);map.set(side.page,{edition:g.edition,section,token});
  }
  const proof=method.call(doc,g.left.page);assert.ok(proof?.current());assert.equal(H(proof.source),g.sourceSHA);assert.equal(H(proof.target),g.targetSHA);assert.deepEqual(proof.members,[{page:g.left.page,index:g.left.index},{page:g.right.page,index:g.right.index}]);
  assert.equal(readReviewedCrossPageCurrent(proof,doc),proof);assert.equal(readReviewedCrossPageCurrent({...proof},doc),null);assert.equal(readReviewedCrossPageCurrent(proof,{...doc}),null);negatives+=2;
  assert.equal(method.call(doc,g.right.page),null);
  if(g.right.page===14){
   const sourceBytes=source;const readingSource=sections[g.right.page-1].units[g.right.index].orig,args={doc,page:g.right.page,ordinal:g.right.index,source:readingSource,terms:resolved.terms,ordinary:true,blocked:()=>false};
   const suffix=readOrdinaryReviewedCrossPageSuffix(args);assert.ok(suffix?.current());assert.equal(suffix.text,proof.target.slice(proof.target.indexOf('操作人員應努力提升這些技能。')));assert.equal(suffix.paintAuthority,false);assert.equal(suffix.saveAuthority,false);
   assert.equal(readOrdinaryReviewedCrossPageSuffix({...args,ordinary:false}),null);assert.equal(readOrdinaryReviewedCrossPageSuffix({...args,blocked:()=>true}),null);
   const old=doc.publicCrossPageReviewedReadingAt;doc.publicCrossPageReviewedReadingAt=()=>({...proof});assert.equal(readOrdinaryReviewedCrossPageSuffix(args),null);doc.publicCrossPageReviewedReadingAt=old;negatives+=3;
   // The ordinary lazy archive retains its existing left page; only the
   // exact real original source parser provides the slightly different row grouping.
   const ordinarySections=sections.slice(),actualLeft=sections[g.left.page-1],storedLeft={...actualLeft,units:[{orig:'Earlier independent heading.',text:'Earlier independent heading.'},...actualLeft.units]};ordinarySections[g.left.page-1]=storedLeft;
   const ordinaryDoc={fileDigest:doc.fileDigest,sections:ordinarySections};
   const tokens=await Promise.all([g.left,g.right].map(side=>prepareReviewedCrossPageSourcePage({source:sourceBytes,edition:g.edition,pageCount:g.pageCount,raw:rawPages.get(side.page),section:sections[side.page-1],sections:ordinarySections})));
   assert.ok(tokens.every(Boolean));assert.equal(readReviewedCrossPageSourceGroup(...tokens,ordinaryDoc),null);
   ordinaryDoc.publicOrdinaryCrossPageSuffixSourceAt=()=>readReviewedCrossPageOrdinarySuffixSourceGroup(...tokens,ordinaryDoc);
   const ordinaryProof=ordinaryDoc.publicOrdinaryCrossPageSuffixSourceAt();assert.ok(ordinaryProof?.current());assert.equal(readReviewedCrossPageCurrent(ordinaryProof,ordinaryDoc),null);assert.equal(readReviewedCrossPageOrdinarySuffixCurrent(ordinaryProof,ordinaryDoc),ordinaryProof);
   const ordinarySuffix=readOrdinaryReviewedCrossPageSuffix({...args,doc:ordinaryDoc});assert.equal(ordinarySuffix?.text,suffix.text);
   const terminal=storedLeft.units.at(-1);storedLeft.units[storedLeft.units.length-1]={...terminal,orig:'Foreign source',text:'Foreign source'};assert.equal(ordinarySuffix.current(),false);assert.equal(ordinaryProof.current(),false);negatives+=3;

  }

  for(const fullSopOffline of [false,true]){
   // Real original rows and sealed native proof, controlled committed
   // untranslated results; ordinary/SOP differ only in current owner source.
   const corrections=[],session=[],memoryOption={checkbox:{checked:true}},activeStart=app.indexOf('const activePrivateEntriesFor='),activeEnd=app.indexOf('\nconst privateEntriesFor=',activeStart);
   const activePrivateEntriesFor=new Function('fullSopOffline','memoryOption','corrections',app.slice(activeStart,activeEnd)+';return activePrivateEntriesFor;')(fullSopOffline,memoryOption,corrections);
   let revision=0,terms=resolved.terms,selectedProfile=profile;
   const rows=[g.left,g.right].map(side=>{const s=sections[side.page-1];return {label:s.label,lines:s.units.map(u=>u.text),result:s.units.map(u=>u.text),unresolved:s.units.map(()=>true)};});
   const job={doc,sections:rows,profile,automaticScope:scope,sessionContextualEntries:session,docConsumables:catalogue};
   const domNode=()=>({hidden:false,isConnected:true,dataset:{},children:[],replaceChildren(...nodes){this.children=nodes;},append(...nodes){this.children.push(...nodes);}});
   const document={createElement:domNode},visibleReviewedCrossPageCards=new Map(),visibleNativeMainBodyCards=new Map(),nativeParagraphReadings=new WeakMap(),crossMainLeases=new WeakMap(),activeCrossMainBodies=new Set(),activeCrossMainLeftBodies=new Set(),activeCrossMainPairs=new Set();
   const bindings={document,visibleReviewedCrossPageCards,visibleNativeMainBodyCards,nativeParagraphReadings,nativeSplitClipReadings:new WeakMap(),crossMainLeases,activeCrossMainBodies,activeCrossMainLeftBodies,activeCrossMainPairs,publicReviewedCrossPageSourcePages,readReviewedCrossPageCurrent,prepareNativeMainBodyProjection,hasCurrentApprovedNativeWholeRecipe,prepareCrossPageMainProjection,readCrossPageMainProjection,nativeCrossMainPairRevoked,current:job,memoryPending:false,coverageRevision:()=>[revision],termsFor:()=>terms,captureScopedLexicalInputCurrent,captureScopedLexicalResultCurrent,defaultTerms,activeGlossary:()=>undefined,verifiedPublicSource,scopeFor:()=>selectedProfile,memoryScopeFor:()=>exactScope,fileCorrectionScope,activePrivateEntriesFor,corrections,readPublicPrimaryBodyReading,regionIssues,reviewedMemoryOverridePresent,findScopedCorrection,guardDomainSenseDraft,compatibleReviewedParagraphTerms,sourceConflictFor:s=>catalogConflict(s,catalogue)??scopedLexicalConflict(s,resolved)};
   const mainStart=app.indexOf('function mainBodyProjection('),mainEnd=app.indexOf('async function restoreMainBodyGroups(',mainStart);assert.ok(mainStart>=0&&mainEnd>mainStart);
   const run=new Function(...Object.keys(bindings),app.slice(mainStart,mainEnd)+app.slice(appStart,appEnd)+ 'return {reviewedCrossPageSection,mountReviewedCrossPageCard,mountMainBodyProjection,refreshReviewedCrossPageCards,invalidateReviewedCrossPageCards,nativeCrossMainObservation};')(...Object.values(bindings));
   const api=run,reading=api.reviewedCrossPageSection;
   const before=JSON.stringify(rows),read=reading(job,rows[0]);assert.ok(read?.current());assert.equal(H(read.section.result[0]),g.targetSHA);assert.equal(JSON.stringify(rows),before);assert.equal(reading(job,rows[1]),null);negatives++;
   job.sections=[rows[0]];assert.equal(reading(job,rows[0]),null);assert.equal(read.current(),false);job.sections=rows;assert.equal(read.current(),false);negatives++;
   const correction={scope:exactScope,source:sections[g.right.page-1].units[g.right.index].text,translation:'核對中的更正'};
   (fullSopOffline?session:corrections).push(correction);assert.equal(reading(job,rows[0]),null);(fullSopOffline?session:corrections).pop();negatives++;
   const edited=reading(job,rows[0]);assert.ok(edited?.current());rows[1].result[g.right.index]='修改';assert.equal(edited.current(),false);rows[1].result[g.right.index]=rows[1].lines[g.right.index];assert.equal(edited.current(),false);negatives++;
   selectedProfile='fab';assert.equal(reading(job,rows[0]),null);selectedProfile=profile;negatives++;
   const changedTerms=new Map(terms);changedTerms.set('reticle','不同術語');changedTerms.set('metrology','不同術語');terms=changedTerms;assert.equal(reading(job,rows[0]),null);terms=resolved.terms;negatives++;
   const revisionRead=reading(job,rows[0]);assert.ok(revisionRead?.current());revision++;assert.equal(revisionRead.current(),false);negatives++;
   // Actual visible slot remains empty until the adjacent body commits.
   job.sections=[rows[0]];const parent=domNode();api.mountReviewedCrossPageCard(parent,job,rows[0]);const slot=parent.children[0];assert.ok(slot?.hidden);assert.equal(slot.children.length,0);
   job.sections=rows;api.refreshReviewedCrossPageCards();assert.equal(slot.hidden,false);assert.equal(H(slot.children[1].textContent),g.targetSHA);
   const events={},profileControl={get value(){return selectedProfile;},set value(v){selectedProfile=v;},addEventListener:(k,f)=>events['profile:'+k]=f},termsControl={value:defaultTerms(profile),addEventListener:(k,f)=>events['terms:'+k]=f};
   const otherControls={addEventListener(){}},eventStart=app.indexOf("$('profile').addEventListener('change',"),eventEnd=app.indexOf('let engineBoot=',eventStart);assert.ok(eventStart>0&&eventEnd>eventStart);
   new Function('$','lastPreset','defaultTerms','confirm','updateAssociationBatchTerminal','current','saveManualGlossary','refreshReviewedCrossPageCards','invalidateReviewedCrossPageCards',app.slice(eventStart,eventEnd))(id=>id==='profile'?profileControl:id==='terms'?termsControl:otherControls,profile,defaultTerms,()=>true,()=>{},job,()=>{},api.refreshReviewedCrossPageCards,api.invalidateReviewedCrossPageCards);
   profileControl.value='fab';events['profile:change']();assert.equal(slot.hidden,true);assert.equal(slot.children.length,0);assert.equal(slot.dataset.reviewedCrossPageReading,undefined);profileControl.value=profile;events['profile:change']();assert.equal(slot.hidden,false);
   (fullSopOffline?session:corrections).push(correction);api.refreshReviewedCrossPageCards();assert.equal(slot.hidden,true);assert.equal(slot.children.length,0);(fullSopOffline?session:corrections).pop();api.refreshReviewedCrossPageCards();assert.equal(slot.hidden,false);
   terms=changedTerms;events['terms:input']();assert.equal(slot.hidden,true);assert.equal(slot.children.length,0);events['terms:change']();assert.equal(slot.hidden,true);terms=resolved.terms;events['terms:change']();assert.equal(slot.hidden,false);
   // Extract the actual late term retry commit, and observe its local
   // visible slot before any following awaited retry or final redraw.
   const retryStart=app.indexOf('async function retrySettledEvidence('),commitStart=app.indexOf('commit:(item,result)=>{',retryStart),commitEnd=app.indexOf('\n    },',commitStart);
   assert.ok(retryStart>0&&commitStart>retryStart&&commitEnd>commitStart);
   const item={section:0,unit:g.left.index,source:rows[0].lines[g.left.index]},target={put(){}},binding={page:sections[g.left.page-1],target},retrySources=new Map([[item,binding]]);
   const commitBindings={retrySources,currentRetrySource:()=>binding,sourceConflictFor:()=>false,after:new Map(),terms,job,current:job,refreshReviewedCrossPageCards:api.refreshReviewedCrossPageCards,changedPages:new Set()};
   const commit=new Function(...Object.keys(commitBindings),'return '+app.slice(commitStart+'commit:'.length,commitEnd+6))(...Object.values(commitBindings));
   // Use an independent body array: the prior left slot must lose custody
   // when the actual commit replaces it, not only after the final redraw.
   job.sections=rows.slice();assert.equal(commit(item,{text:'更新譯文'}),true);assert.notEqual(job.sections[0],rows[0]);assert.equal(slot.hidden,true);assert.equal(slot.children.length,0);assert.equal(slot.dataset.reviewedCrossPageReading,undefined);negatives++;
   job.sections=rows;
   slot.isConnected=false;api.refreshReviewedCrossPageCards();assert.equal(visibleReviewedCrossPageCards.size,0);assert.equal(slot.children.length,0);negatives+=4;
   // Actual app main BODY pair. Neither one-sided source nor an independently
   // established companion can be blanked; both raw results stay unchanged.
   const mainCard=body=>{const pre={...domNode(),textContent:body.result.join('\n'),before(node){this.note=node;}},el={...domNode(),querySelector:()=>pre};return {pre,el,body};};
   const leftCard=mainCard(rows[0]),rightCard=mainCard(rows[1]),rawBefore=JSON.stringify(rows);
   job.sections=[rows[0]];api.mountMainBodyProjection(leftCard.el,job,rows[0]);api.refreshReviewedCrossPageCards();
   assert.equal(leftCard.pre.dataset.nativeCrossPageGroups,undefined);assert.equal(leftCard.pre.textContent,rows[0].result.join('\n'));
   job.sections=rows;api.mountMainBodyProjection(rightCard.el,job,rows[1]);api.refreshReviewedCrossPageCards();
   const l=JSON.parse(leftCard.pre.dataset.nativeCrossPageGroups),r=JSON.parse(rightCard.pre.dataset.nativeCrossPageGroups);
   assert.deepEqual(l,[{members:proof.members.map(m=>({page:m.page,ordinal:m.index+1})),sourceSHA:g.sourceSHA,targetSHA:g.targetSHA,side:'first'}]);
   assert.deepEqual(r,[{...l[0],side:'continuation'}]);
   assert.deepEqual(api.nativeCrossMainObservation(job),[{members:l[0].members,sourceSHA:g.sourceSHA,targetSHA:g.targetSHA}]);
   const lp=JSON.parse(leftCard.pre.dataset.nativeBodyProjectedResults),rp=JSON.parse(rightCard.pre.dataset.nativeBodyProjectedResults);
   assert.equal(H(lp[g.left.index]),g.targetSHA);assert.equal(rp[g.right.index],'');assert.equal(leftCard.pre.textContent.split(proof.target).length,2);assert.ok(!rightCard.pre.textContent.includes(proof.target));
   assert.deepEqual(JSON.parse(leftCard.pre.dataset.nativeBodyResults),rows[0].result);assert.deepEqual(JSON.parse(rightCard.pre.dataset.nativeBodyResults),rows[1].result);assert.equal(JSON.stringify(rows),rawBefore);
   const oldMarker=rightCard.pre.dataset.nativeCrossPageGroups;delete rightCard.pre.dataset.nativeCrossPageGroups;assert.deepEqual(api.nativeCrossMainObservation(job),[]);rightCard.pre.dataset.nativeCrossPageGroups=oldMarker;assert.equal(api.nativeCrossMainObservation(job).length,1);negatives++;
   // Foreign/current companion drift invalidates BOTH slots synchronously.
   rows[1].result[g.right.index]='獨立目前譯文';assert.deepEqual(api.nativeCrossMainObservation(job),[]);assert.ok(leftCard.pre.dataset.nativeCrossPageGroups,'stale visible marker alone is not current authority');api.refreshReviewedCrossPageCards();
   assert.equal(leftCard.pre.dataset.nativeCrossPageGroups,undefined);assert.equal(rightCard.pre.dataset.nativeCrossPageGroups,undefined);assert.equal(leftCard.pre.textContent,rows[0].result.join('\n'));assert.equal(rightCard.pre.textContent,rows[1].result.join('\n'));
   rows[1].result[g.right.index]=rows[1].lines[g.right.index];api.refreshReviewedCrossPageCards();assert.equal(leftCard.pre.dataset.nativeCrossPageGroups,undefined);assert.equal(rightCard.pre.dataset.nativeCrossPageGroups,undefined);assert.equal(nativeCrossMainPairRevoked(rows[0],rows[1]),true);negatives+=2;
   // A genuinely new paired body can remint the exact current source view;
   // same record ABA remains revoked. Current terms and raw owner override
   // still outrank the new projection.
   const fresh=structuredClone(rows),freshLeft=mainCard(fresh[0]),freshRight=mainCard(fresh[1]);job.sections=fresh;
   api.mountMainBodyProjection(freshLeft.el,job,fresh[0]);api.mountMainBodyProjection(freshRight.el,job,fresh[1]);api.refreshReviewedCrossPageCards();
   assert.equal(H(JSON.parse(freshLeft.pre.dataset.nativeBodyProjectedResults)[g.left.index]),g.targetSHA);
   (fullSopOffline?session:corrections).push(correction);api.refreshReviewedCrossPageCards();assert.equal(freshLeft.pre.dataset.nativeCrossPageGroups,undefined);assert.equal(freshRight.pre.dataset.nativeCrossPageGroups,undefined);
   (fullSopOffline?session:corrections).pop();api.refreshReviewedCrossPageCards();assert.equal(freshLeft.pre.dataset.nativeCrossPageGroups,undefined);assert.equal(freshRight.pre.dataset.nativeCrossPageGroups,undefined);negatives+=2;
   job.sections=rows;
   // Same-value explicit user intent still outranks the main reading.
   const userKey=[...terms.keys()].find(k=>k.length>2&&proof.source.toLowerCase().includes(k.toLowerCase()));
   if(userKey&&terms.userKeys instanceof Set){
    const freshTerms=structuredClone(rows),lt=mainCard(freshTerms[0]),rt=mainCard(freshTerms[1]);job.sections=freshTerms;api.mountMainBodyProjection(lt.el,job,freshTerms[0]);api.mountMainBodyProjection(rt.el,job,freshTerms[1]);api.refreshReviewedCrossPageCards();assert.ok(lt.pre.dataset.nativeCrossPageGroups);
    terms.userKeys.add(userKey);api.refreshReviewedCrossPageCards();assert.equal(lt.pre.dataset.nativeCrossPageGroups,undefined);assert.equal(rt.pre.dataset.nativeCrossPageGroups,undefined);terms.userKeys.delete(userKey);api.refreshReviewedCrossPageCards();assert.equal(lt.pre.dataset.nativeCrossPageGroups,undefined);negatives++;
   }
   job.sections=rows;
   if(g===pins[0]&&!fullSopOffline){
    // Current source after actual binary workspace reopen: freshly parsed
    // original PDF, not stored projection data or a copied source view.
    const prefix=sections.slice(0,g.right.page).map(s=>({label:s.label,lines:s.units.map(u=>u.text),result:s.units.map(u=>u.text),unresolved:s.units.map(()=>true)}));
    const snapshot=await makeWorkspace([{file:new File([source],'source.pdf',{type:'application/pdf'}),sections:prefix}],'',profile),workspace=await readWorkspace(snapshot),bytes=new Uint8Array(await workspace.jobs[0].file.arrayBuffer());assert.equal(H(bytes),g.edition);
    const task=getDocument({data:bytes.slice(),disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
    try{
     const pdf=await task.promise,restoredSections=[],restoredRaw=new Map(),restoredMap=new Map();
     for(let p=1;p<=pdf.numPages;p++){const pg=await pdf.getPage(p),raw=await pg.getTextContent();restoredSections.push((await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS})).section);if(p===g.left.page||p===g.right.page)restoredRaw.set(p,raw);pg.cleanup();}
     const restoredDoc={fileDigest:g.edition,sections:restoredSections,scannedPages:[],nativeSourceItemAt:bindNativeItemOwnershipDocument(restoredSections,g.edition)};
     restoredDoc.publicCrossPageReviewedReadingAt=p=>p===g.left.page?readReviewedCrossPageSourceGroup(restoredMap.get(p),restoredMap.get(p+1),restoredDoc):null;
     for(const side of [g.left,g.right]){const section=restoredSections[side.page-1],token=await prepareReviewedCrossPageSourcePage({source:bytes,edition:g.edition,pageCount:g.pageCount,raw:restoredRaw.get(side.page),section,sections:restoredSections});assert.ok(token);restoredMap.set(side.page,token);}
     const actualProfile=detectDocumentProfile(restoredSections),actualScope=detectAutomaticMemoryScopeForDocument(restoredDoc,actualProfile),actualCatalogue=applyCatalogFacts(deriveConsumableTerms(restoredSections),restoredSections,[]),actualDefaults=parseGlossary(defaultTerms(actualProfile)),actualResolved=resolveScopedLexicalTerms({defaults:actualDefaults,current:actualDefaults,catalogue:actualCatalogue,reviewed:reviewedCorpusTerms(restoredSections,g.edition),reviewedAuthoritative:!!verifiedPublicSource(g.edition)}),restoredJob={doc:restoredDoc,sections:workspace.jobs[0].sections,profile:actualProfile,automaticScope:actualScope,sessionContextualEntries:[],docConsumables:actualCatalogue};
     const left=restoredJob.sections[g.left.page-1],right=restoredJob.sections[g.right.page-1],raw=JSON.stringify(restoredJob.sections),lc=mainCard(left),rc=mainCard(right);
     const restoredBindings={...bindings,current:restoredJob,termsFor:()=>actualResolved.terms,scopeFor:()=>actualProfile,sourceConflictFor:t=>catalogConflict(t,actualCatalogue)??scopedLexicalConflict(t,actualResolved),visibleNativeMainBodyCards:new Map(),visibleReviewedCrossPageCards:new Map(),crossMainLeases:new WeakMap(),activeCrossMainBodies:new Set(),activeCrossMainLeftBodies:new Set(),activeCrossMainPairs:new Set(),nativeParagraphReadings:new WeakMap()};
     const restoredApi=new Function(...Object.keys(restoredBindings),app.slice(mainStart,mainEnd)+app.slice(appStart,appEnd)+'return {mountMainBodyProjection,refreshReviewedCrossPageCards};')(...Object.values(restoredBindings));
     restoredApi.mountMainBodyProjection(lc.el,restoredJob,left);restoredApi.mountMainBodyProjection(rc.el,restoredJob,right);restoredApi.refreshReviewedCrossPageCards();
     assert.equal(H(JSON.parse(lc.pre.dataset.nativeBodyProjectedResults)[g.left.index]),g.targetSHA);assert.equal(JSON.parse(rc.pre.dataset.nativeBodyProjectedResults)[g.right.index],'');assert.equal(JSON.stringify(restoredJob.sections),raw);assert.notEqual(restoredDoc,doc);
    }finally{await task.destroy();}
   }

  }
  const bound=sections[g.right.page-1].units[g.right.index],original=bound.orig;bound.orig='foreign';
  assert.equal(readReviewedCrossPageCurrent(proof,doc),null);bound.orig=original;assert.equal(readReviewedCrossPageCurrent(proof,doc),null);negatives+=2;
  for(const side of [g.left,g.right]){const section=sections[side.page-1],token=await prepareReviewedCrossPageSourcePage({source,edition:g.edition,pageCount:g.pageCount,raw:rawPages.get(side.page),section,sections});assert.ok(token);map.set(side.page,{edition:g.edition,section,token});}
  const refreshed=method.call(doc,g.left.page);assert.ok(refreshed);assert.equal(readReviewedCrossPageCurrent(refreshed,doc),refreshed);assert.equal(H(refreshed.target),g.targetSHA);
 }
 return {groups:pins.length,negatives};
}
