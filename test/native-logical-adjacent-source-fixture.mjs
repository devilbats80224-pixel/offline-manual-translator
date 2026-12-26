// Fixed public original, source-only. No target, raw source or font bytes
// in repository, logs, network or durable memory.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {compileSourceExtraction} from './source-extraction-closure.mjs';
import {reviewedReconstructedGroup} from '../src/reviewed-reconstructed-reading.mjs';
import {parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {maintenanceContext} from '../src/translation-quality.mjs';
import {deriveConsumableTerms} from '../src/document-consumables.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {verifiedPublicSource} from '../src/verified-public-query.mjs';
import {resolveScopedLexicalTerms} from '../src/scoped-lexical-resolution.mjs';
import {unrelatedDomainSenseIssues} from '../src/domain-source-sense.mjs';
import {reviewedMemoryOverridePresent} from '../src/reviewed-memory-revalidation.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {captureSplitClipNativePage,bindSplitClipNativePage,prepareSplitClipNativeInputs,readSplitClipNativeInput,prepareAdjacentLogicalReading,readAdjacentLogicalReading,translateAdjacentLogicalReading,readAdjacentLogicalDraft,translateSplitClipLogicalInput,readSplitClipLogicalIdentity,readSplitClipLogicalOutcome} from '../src/native-split-clip-runtime.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
export async function verifyAdjacentLogicalSourceFixture(root){
 assert.equal(H(await readFile(path.join(root,'manifest.json'))),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 let positive=0,negative=0;
 for(const [id,edition,page,first,expected] of [
  ['foamtec-14','6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7',1,2,'6e5c9881e23d3867f7266d8101c0a6bf09d9069c69ca0f67750e8cc712e0e7e9'],
  ['tel-oxs-appnote','74e5101041acbe79c79ffbb571f20b04756fec4f42e5b6223520d47c49321e03',7,8,null]
 ]){
  const bytes=await readFile(path.join(root,'fixtures',id+'.pdf'));assert.equal(H(bytes),edition);
  const base={useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS},task=getDocument({...base,data:new Uint8Array(bytes)}),sections=[];
  let candidate;
  try{
   const pdf=await task.promise;
   for(let p=1;p<=pdf.numPages;p++){
    const pg=await pdf.getPage(p);try{const raw=await pg.getTextContent(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS});sections.push(section);
     if(p===page)candidate=captureSplitClipNativePage({section,items:raw.items,list:await pg.getOperatorList(),OPS});
    }finally{pg.cleanup();}
   }
   const doc={fileDigest:edition,sections},revision=['fixture'],section=sections[page-1];assert.ok(candidate&&bindSplitClipNativePage(candidate,doc,edition));
   let sourceChecks=0;
   const claims=await prepareSplitClipNativeInputs({candidate,doc,section,edition,source:new Uint8Array(bytes),OPS,revision,readRevision:()=>revision,current:()=>{sourceChecks++;return true;},open:(data,extra)=>getDocument({...base,...extra,data})});
   assert.ok(claims.length);
   let live=true;const args={doc,page,first,claims,current:()=>live};
   if(expected){
    const g=prepareAdjacentLogicalReading(args);assert.ok(g);assert.equal(g.sourceSHA,expected);assert.equal(H(g.source),expected);assert.equal(g.members.length,2);assert.equal(g.paintAuthority,false);assert.equal(g.automaticStore,false);assert.equal(g.oldMemoryEligible,false);assert.ok(section.units.every(u=>u.tr===null));positive++;
    // The real app guard must notice raw correction presence even when the
    // active lookup filters a wrong-sense row. No user corrections are read.
    const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
    const start=app.indexOf('        const logicalGroupSourceBlocked='),end=app.indexOf('        const logicalGroupClaims=',start);
    assert.ok(start>=0&&end>start);
    const scope='fixture-named',exactScope='fixture-exact',member=section.units[first];
    const memberSource=claims.map(t=>readSplitClipNativeInput(t,doc,page,member)).find(Boolean)?.source;
    assert.ok(memberSource);
    const activeStart=app.indexOf('const activePrivateEntriesFor='),activeEnd=app.indexOf('const exactPrivateSlotsFor=',activeStart);
    assert.ok(activeStart>=0&&activeEnd>activeStart);
    for(const source of [memberSource,g.source])for(const where of ['correction','private','sop-rejected','ordinary-off']){
     const row={scope:exactScope,source,translation:where==='sop-rejected'||where==='ordinary-off'?'大學':'無關的錯誤語義',association:{version:2,edition,page}};
     const rows=where==='correction'?[row]:[],privateRows=where==='private'||where==='sop-rejected'?[row]:[];
     const fullSopOffline=where==='sop-rejected',checked=where!=='ordinary-off',j={sessionContextualEntries:privateRows};
     const entries=new Function('fullSopOffline','memoryOption','corrections','unrelatedDomainSenseIssues',app.slice(activeStart,activeEnd)+'return {activePrivateEntriesFor,privateEntriesFor};')(fullSopOffline,{checkbox:{checked}},where==='ordinary-off'?[row]:where==='private'?privateRows:rows,unrelatedDomainSenseIssues);
     if(where==='sop-rejected'){assert.ok(unrelatedDomainSenseIssues(source,row.translation).length);assert.equal(entries.privateEntriesFor(j).length,0);assert.equal(entries.activePrivateEntriesFor(j)[0],row);}
     if(where==='ordinary-off')assert.equal(entries.activePrivateEntriesFor(j).length,0);
     const guard=new Function('sourceConflictFor','catalog','terms','reviewedMemoryOverridePresent','correctionSnapshot','scope','exactScope','privateEntriesFor','activePrivateEntriesFor','j','splitClipOwners','batchOverridden','splitClipByUnit','readSplitClipNativeInput','coverageDoc','s',app.slice(start,end)+'return {logicalGroupSourceBlocked,logicalGroupBlocked};')(()=>null,null,null,reviewedMemoryOverridePresent,rows,scope,exactScope,entries.privateEntriesFor,entries.activePrivateEntriesFor,j,new Map(),()=>false,new Map([[member,claims.find(t=>readSplitClipNativeInput(t,doc,page,member))]]),readSplitClipNativeInput,doc,section);
     assert.equal(guard.logicalGroupSourceBlocked(source),where!=='ordinary-off');
     assert.equal(guard.logicalGroupBlocked(member),source===memberSource&&where!=='ordinary-off');
     // The very same pre-provider callback is held for an active refused
     // reviewed-v2 row; a usable target is never read from this presence gate.
     if(where==='sop-rejected'){
      let providerCalls=0;
      const held=prepareAdjacentLogicalReading({...args,current:()=>!guard.logicalGroupSourceBlocked(source)});
      if(held)await translateAdjacentLogicalReading(held,doc,{terms:new Map(),context:{},current:()=>!guard.logicalGroupSourceBlocked(source),translate:async()=>{providerCalls++;return row.translation;}});
      assert.equal(held,null);assert.equal(providerCalls,0);
     }
     negative++;
    }
    const context={documentDigest:edition,sourcePage:page,nativePageLines:section.units.map(u=>u.text),maintenanceContext:true};
    // Actual first damaged member is incomplete standalone. The distinct
    // current attempt marker is sourced from the real runtime outcome, not
    // inferred from an empty target or a historical row.
    const memberToken=claims.find(t=>readSplitClipNativeInput(t,doc,page,member));
    let attemptLive=true,attemptCalls=0;
    const attemptOptions={terms:new Map(),context,current:()=>attemptLive,translate:async()=>{attemptCalls++;return '不得推論';}};
    assert.equal(await translateSplitClipLogicalInput(memberToken,doc,page,member,attemptOptions),null);assert.equal(attemptCalls,0);
    const identity=readSplitClipLogicalIdentity(memberToken,doc,page,member),outcome=()=>readSplitClipLogicalOutcome(memberToken,doc,page,member);
    assert.equal(outcome()?.state,'source-not-admissible');assert.match(identity.ownerSHA,/^[a-f0-9]{64}$/u);
    const body={lines:section.units.map(u=>u.orig),result:section.units.map(u=>u.orig),unresolved:section.units.map(()=>true)},job={doc,sections:[body]};
    const attempt={...identity,token:memberToken,current:()=>attemptLive,observe:outcome},map=new WeakMap([[body,[attempt]]]);
    const markerStart=app.indexOf('  if(j)for(const attempt of nativeSplitClipAttempts.get(s)'),markerEnd=app.indexOf('  const paragraph=j&&nativeParagraphSection',markerStart);assert.ok(markerStart>=0&&markerEnd>markerStart);
    const marker=new Function('j','s','nativeSplitClipAttempts','revokedNativeSplitClipAttempts','readSplitClipLogicalIdentity','el','document',app.slice(markerStart,markerEnd));
    const revoked=new WeakSet();const observe=()=>{const nodes=[];marker(job,body,map,revoked,readSplitClipLogicalIdentity,{append:x=>nodes.push(x)},{createElement:()=>({dataset:{}})});return nodes;};
    sourceChecks=0;const observed=observe();assert.equal(sourceChecks,3);assert.equal(observed.length,1);assert.deepEqual(observed[0].dataset,{nativeLogicalAttempt:'source-not-admissible',page:String(page),ordinal:String(identity.ordinal),edition,ownerSha:identity.ownerSHA,originalSourceSha:identity.originalSourceSHA,logicalSourceSha:identity.logicalSourceSHA});
    body.result[identity.ordinal]='different';assert.equal(observe().length,0);body.result[identity.ordinal]=member.orig;assert.equal(observe().length,0);
    attemptLive=false;assert.equal(outcome(),null);assert.equal(observe().length,0);attemptLive=true;assert.equal(outcome(),null);assert.equal(observe().length,0);negative+=3;
    let calls=0;const options={terms:new Map(),context:{...context,maintenanceContext:false},current:()=>live,translate:async()=>{calls++;return '錯誤 999999 nm';}};
    assert.equal(await translateAdjacentLogicalReading(g,doc,options),null);
    assert.equal(await translateAdjacentLogicalReading(g,doc,options),null);
    // This exact source now has an approved group relation. An empty
    // glossary cannot bypass its current-term gate, even with an altered
    // maintenance heuristic. No provider is authorized for this known hold.
    const prior=reviewedReconstructedGroup({edition,page,first,group:g});assert.ok(prior&&prior.sourceSHA===expected);
    assert.equal(calls,0);assert.equal(readAdjacentLogicalDraft(g,doc),null);
    const profile=detectDocumentProfile(sections),defaults=parseGlossary(defaultTerms(profile)),terms=resolveScopedLexicalTerms({defaults,current:defaults,catalogue:applyCatalogFacts(deriveConsumableTerms(sections),sections,[]),reviewed:reviewedCorpusTerms(sections,edition),reviewedAuthoritative:!!verifiedPublicSource(edition)}).terms;
    const adjacent=offset=>{const q=sections[page-1+offset];return q?{page:q.p,lines:q.units.map(u=>u.text)}:null;};
    const currentContext={documentDigest:edition,sourcePage:page,nativePageLines:section.units.map(u=>u.text),nativeDocumentLines:sections.slice(0,2).flatMap(s=>s.units.map(u=>u.text)),maintenanceContext:maintenanceContext(section.units.map(u=>u.text)),documentMaintenanceContext:maintenanceContext(sections.slice(0,2).flatMap(s=>s.units.map(u=>u.text))),nativeAdjacentPageLines:{prev:adjacent(-1),next:adjacent(1)}};
    const known=prepareAdjacentLogicalReading(args);assert.ok(known);const accepted=await translateAdjacentLogicalReading(known,doc,{...options,terms,context:currentContext});
    assert.equal(accepted?.targetSHA,prior.targetSHA);assert.equal(accepted?.reviewedRelation?.sourceSHA,expected);assert.equal(readAdjacentLogicalDraft(known,doc),accepted);assert.equal(calls,0);
    // Keep the original one-provider/QA rejection regression for an unknown
    // relation. Extract the actual function; only the registry lookup is
    // absent in this controlled boundary. Native token proof remains real.
    const sourceURL=new URL('../src/native-split-clip-runtime.mjs',import.meta.url),runtimeSource=await readFile(sourceURL,'utf8'),from=runtimeSource.indexOf('export async function translateAdjacentLogicalReading('),to=runtimeSource.indexOf('export function readAdjacentLogicalDraft(',from);assert.ok(from>=0&&to>from);
    const same=runtimeSource.match(/^const same=.*;$/mu)?.[0];assert.ok(same);
    const compile=await compileSourceExtraction({sourceURL,source:runtimeSource,body:runtimeSource.slice(from).replace(/export (async )?function /gu,(_m,a)=>a?'async function ':'function '),mockImports:['reviewedReconstructedGroup'],prelude:same+'\nconst {readAdjacentLogicalReading,token,section,page,first}=ctx;const adjacentLogicalDrafts=new WeakMap(),adjacentLogicalReadings=new WeakMap([[token,{section,page,first,count:token.members.length}]]);',suffix:'return {translateAdjacentLogicalReading,readAdjacentLogicalDraft};'});
    const unknown=compile({reviewedReconstructedGroup:()=>null,readAdjacentLogicalReading,token:g,section,page,first});
    assert.equal(await unknown.translateAdjacentLogicalReading(g,doc,options),null);assert.equal(await unknown.translateAdjacentLogicalReading(g,doc,options),null);assert.equal(calls,1);assert.equal(unknown.readAdjacentLogicalDraft(g,doc),null);
    assert.ok(section.units.every(u=>u.tr===null));negative+=2;
    for(const changed of [{claims:[]},{claims:[{}]},{claims:[...claims,claims[0]]},{first:first+1},{doc:{...doc}}]){assert.equal(prepareAdjacentLogicalReading({...args,...changed}),null);negative++;}
    const box=section.units[first+1].boxes[0],x=box.x;box.x+=.1;assert.equal(readAdjacentLogicalReading(g,doc),null);box.x=x;assert.equal(readAdjacentLogicalReading(g,doc),null);negative++;
    for(const invalid of [Object.assign([...claims],{slice:()=>claims}),Object.assign([...claims],{every:()=>true}),Object.assign([...claims],{extra:true}),Array(claims.length),Object.defineProperty([...claims],'0',{get:()=>claims[0]})]){
     assert.equal(prepareAdjacentLogicalReading({...args,claims:invalid}),null);negative++;
    }
    const mutable=[...claims],bound=prepareAdjacentLogicalReading({...args,claims:mutable});assert.ok(bound);
    const old=mutable[0];mutable[0]={};mutable.every=()=>true;
    assert.equal(readAdjacentLogicalReading(bound,doc),null);mutable[0]=old;delete mutable.every;
    assert.equal(readAdjacentLogicalReading(bound,doc),null);negative++;
    let flip=false;const during=[...claims],duringToken=prepareAdjacentLogicalReading({...args,claims:during,current:()=>{if(flip)during[0]={};return true;}});assert.ok(duringToken);
    flip=true;assert.equal(readAdjacentLogicalReading(duringToken,doc),null);during[0]=claims[0];flip=false;
    assert.equal(readAdjacentLogicalReading(duringToken,doc),null);negative++;
    const fresh=prepareAdjacentLogicalReading(args);assert.ok(fresh);live=false;assert.equal(readAdjacentLogicalReading(fresh,doc),null);live=true;assert.equal(readAdjacentLogicalReading(fresh,doc),null);negative++;
   }else {assert.equal(prepareAdjacentLogicalReading(args),null);negative++;}
  }finally{await task.destroy();}
 }
 return {positive,negative,sourceOnly:true,paintAuthority:false,automaticStore:false};
}
