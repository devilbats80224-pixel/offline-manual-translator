import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {publicTechnicalPhraseReading} from '../src/public-technical-phrases.mjs';
import {nativeReviewedSplitBodyProjectionRevoked} from '../src/native-reviewed-split-body-projection.mjs';
import {splitClipHeldPhysicalDraft} from '../src/native-split-clip-runtime.mjs';
import {unrelatedDomainSenseIssues} from '../src/domain-source-sense.mjs';
test('actual fresh candidate dispatch holds original without calling old inference or writing a provisional target',async()=>{
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8');
 const begin=app.indexOf('const groupOwner=splitClipOwners.get(u)?.group?'),end=app.indexOf('const grouped=await paragraphDraft(',begin);
 assert.ok(begin>0&&end>begin);
 const actual=app.slice(begin,end),unit={text:'RepeatRepeat',orig:'RepeatRepeat',tr:null},section={p:1,units:[unit]},doc={sections:[section]};
 const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
 const invoke=(...args)=>new AsyncFunction('publicTechnicalPhraseReading','u','splitClipUnits','splitClipCurrent','splitClipByUnit','splitClipHeldPhysicalDraft','coverageDoc','s','readSplitClipNativeInput','batchOverridden','sourceConflictFor','findScopedCorrection','translateSplitClipLogicalInput','terms','renderContext','translateDraft','lane','requestMeta','catalog','correctionSnapshot','scope','exactScope','splitClipOwners','const exactRosterReadings=new Map(),publicTechnical=null,recoveredHistoricalOwners=new Map(),acceptedBodyReadings=new Map(),freshRotatedOwners=new Map(),fullRawDrafts=new Map();'+actual+'return "ordinary";')(publicTechnicalPhraseReading,...args);
 const run=(set,current)=>invoke(unit,set,current,new Map(),splitClipHeldPhysicalDraft,doc,section,()=>{throw Error('unexpected proof');},()=>false,()=>false,()=>null,()=>{throw Error('unexpected logical translation');},new Map(),{},()=>{throw Error('unexpected provider');},0,()=>({}),{},[],null,null,new Map());
 const held=await run(new Set([unit]),()=>true);assert.equal(held.a.text,unit.orig);assert.equal(held.a.untranslated,true);
 assert.equal(held.a.sourceOnlyCandidate,true);assert.equal(held.a.nativeSplitClip,true);
 assert.equal(held.autoHit,null);assert.equal(held.remembered,null);assert.equal(unit.tr,null);
 await assert.rejects(run(new Set([unit]),()=>false),/原始字形來源已變更/);
 assert.equal(await run(new Set(),()=>true),'ordinary');
 assert.match(app,/if\(restoreSplitUnits\.has\(u\)\)\{[\s\S]*?restoredRow\.result\[k\]=u\.text;[\s\S]*?\[k\]=true;[\s\S]*?put\(u,null\);[\s\S]*?continue;/);
 assert.match(app,/if\(cached&&j\.doc\.nativeSplitClipCandidatesAt\?\.\(s\.p\)\?\.length\)cached=null/);
 assert.match(app,/!a\.nativeContinuedParagraph&&!a\.nativeSplitClip/);
 assert.match(app,/if\(a\.nativeContinuedParagraph\|\|a\.nativeSplitClip\|\|a\.nativeRawReconstructedBody\)u\.put\(null\)/);
 assert.match(app,/const paragraphBlocked=\(u,caption=null\)=>splitClipUnits\.has\(u\)\|\|acceptedBodyReadings\.has\(u\)\|\|recoveredTargets\.has\(u\)\|\|publicSeedReadings\.has\(u\)\|\|bundledBackfillReadings\.has\(u\)\|\|historicalDraftReadings\.has\(u\)\|\|recoveredHistoricalOwners\.has\(u\)\|\|batchOverridden/);
 assert.match(app,/if\(!splitClipPageCurrent\(\)\)throw Error/);
 assert.match(actual,/await translateSplitClipLogicalInput\(token,coverageDoc,s\.p,u/);
 assert.match(actual,/requestMeta\('body',logicalContext,token,reason\)/);
});

test('actual late verified-term retry holds structural source-only rows and rechecks live candidate at commit',async()=>{
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8');
 const begin=app.indexOf('async function retrySettledEvidence(){'),end=app.indexOf('const historyOption=',begin);
 assert.ok(begin>0&&end>begin);
 const actual=app.slice(begin,end);
 const {lateVerifiedTermPlan,retryLateVerifiedTerms}=await import('../src/late-verified-term-plan.mjs');
 const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
 const run=new AsyncFunction('lateEvidenceJobs','jobs','lateVerifiedTermPlan','retryLateVerifiedTerms','activeGlossary','refreshDocumentCatalog','termsFor','findScopedCorrection','memoryScopeFor','maintenanceRenderingContext','chamberScopeFor','sourceConflictFor','renderText','saveHistory','saveRepeat','$', 'setButtons','redraw', 'finished','awaitingImages','current','refreshReviewedCrossPageCards','activeBatch','publishCurrentNativePageCompletion',
 'let loading=false,running=null,pendingImagePrefetch=false,cancelled=false,corrections=[],halt=null,compareJob=null;'+actual+'return retrySettledEvidence();');
 for(const drift of [null,'candidate','identity','glossary','background','batch-active']){
  const writes=[],calls=[],refreshes=[],published=[],candidate=new Set();let glossary='current';
  const units=['Wafer malformed','Wafer ordinary','Wafer evolving'].map(text=>({text,orig:text,put:value=>writes.push([text,value])}));
  candidate.add(units[0]);
  const section={p:1,units},before=new Map(),after=new Map([['wafer','晶圓']]);
  const doc={sections:[section],nativeSplitClipCandidatesAt:p=>p===1?[...candidate]:[]};
  const job={doc,sections:[{lines:units.map(u=>u.text),result:units.map(u=>u.text),unresolved:[true,true,true]}],glossary:'current',incomplete:3,docConsumables:before};
  await run(new Map([[job,before]]),[job],lateVerifiedTermPlan,retryLateVerifiedTerms,()=>glossary,j=>{j.docConsumables=after;},()=>after,()=>null,()=>null,()=>({}),()=>null,()=>false,
   async source=>{calls.push(source);if(source===units[2].text){if(drift==='candidate')candidate.add(units[2]);if(drift==='identity')section.units[2]={...units[2]};if(drift==='glossary')glossary='changed';}return {text:'晶圓',untranslated:false};},async()=>{},async()=>{},()=>({checked:false}),()=>{},()=>{},()=>true,()=>false,drift==='background'?null:job,()=>refreshes.push(job.sections[0].unresolved.slice()),drift==='batch-active'?{}:null,(j,p)=>{assert.equal(j,job);published.push(p);});
  if(drift==='batch-active'){assert.deepEqual(published,[]);assert.deepEqual(calls,[]);assert.deepEqual(writes,[]);assert.deepEqual(job.sections[0].unresolved,[true,true,true]);continue;}
  const rejected=!!drift&&drift!=='background';
  assert.deepEqual(published,[1],'completion observer receives only actual changed page');
  assert.deepEqual(calls,[units[1].text,units[2].text]);
  assert.deepEqual(writes,rejected?[[units[1].text,'晶圓']]:[[units[1].text,'晶圓'],[units[2].text,'晶圓']]);
  assert.deepEqual(job.sections[0].unresolved,[true,false,rejected]);
  assert.deepEqual(refreshes,drift==='background'?[]:rejected?[[true,false,true]]:[[true,false,true],[true,false,false]]);
 }
});

// Actual app dispatch with controlled source-token/owner-resolver boundary.
// The real logical v2 seal and canonical conflict regression is independently
// exercised in logical-contextual-source.test.mjs; no genuine glyph claim here.
test('fresh logical owner slot takes priority with no provider; known hold never falls through',async()=>{
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8');
 const begin=app.indexOf('const groupOwner=splitClipOwners.get(u)?.group?'),end=app.indexOf('const grouped=await paragraphDraft(',begin),actual=app.slice(begin,end);
 const u={text:'Original damaged source.',orig:'Original damaged source.',tr:null},s={p:1,units:[u]},doc={sections:[s]},token=Object.freeze({});
 const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
 const invoke=(...args)=>new AsyncFunction('publicTechnicalPhraseReading','u','splitClipUnits','splitClipCurrent','splitClipByUnit','splitClipHeldPhysicalDraft','coverageDoc','s','readSplitClipNativeInput','batchOverridden','sourceConflictFor','findScopedCorrection','translateSplitClipLogicalInput','terms','renderContext','translateDraft','lane','requestMeta','catalog','correctionSnapshot','scope','exactScope','splitClipOwners','const exactRosterReadings=new Map(),publicTechnical=null,recoveredHistoricalOwners=new Map(),fullSopOffline=false,syntheticPublic=false,__LITE__=false,ordinaryRetainedSingles=null;'+actual+'return "ordinary";')(publicTechnicalPhraseReading,...args);
 let calls=0,live=true;
 const physical=()=>({u,a:{text:u.orig,nativeSplitClip:true,untranslated:true},remembered:null,builtinText:null,autoHit:null});
 const run=(owner=null)=>invoke(u,new Set([u]),()=>true,new Map([[u,token]]),physical,doc,s,()=>({source:'Corrected logical source.'}),()=>false,()=>false,()=>null,async()=>{calls++;},new Map(),{},()=>{throw Error('unexpected model');},0,()=>({}),{},[],null,null,owner?new Map([[u,owner]]):new Map());
 const approved={reviewed:{text:'核對譯文',paintAuthority:false,automaticStore:false},current:()=>live};
 const got=await run(approved);assert.equal(got.logicalOwner,approved);assert.equal(got.a.text,u.orig);assert.equal(got.a.untranslated,true);assert.equal(got.autoHit,null);assert.equal(u.tr,null);assert.equal(calls,0);
 const held={reviewed:null,current:()=>live};assert.equal((await run(held)).logicalOwner,held);assert.equal(calls,0);
 live=false;await assert.rejects(run(approved),/原始字形來源或用語已變更/);assert.equal(calls,0);
 assert.equal((await run()).logicalOwner,undefined);assert.equal(calls,1);
});
test('actual owner page selection enforces active exact source+scope, no old alias or corrected-source ordinary override',async()=>{
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8');
 const begin=app.indexOf('async function prepareLogicalOwnerPage('),end=app.indexOf('function nativeSplitClipSection(',begin);
 assert.ok(begin>0&&end>begin);
 const {reviewedMemoryOverridePresent}=await import('../src/reviewed-memory-revalidation.mjs');
 const {reviewedLogicalRolePin,reviewedLogicalRoleProjection}=await import('../src/logical-role-source.mjs');
 const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
 const execute=new AsyncFunction('j','input','activePrivateEntriesFor','privateEntriesFor','corrections','readSplitClipNativeInput','reviewedMemoryOverride','reviewedMemoryOverridePresent','sourceConflictFor','findScopedCorrection','resolveReviewedLogicalSource','reviewedLogicalRolePin','reviewedLogicalRoleProjection',app.slice(begin,end)+'return prepareLogicalOwnerPage(j,input);');
 const raw='The opera\ufffdon is complete.',source='The operation is complete.',unit={text:raw,orig:raw,tr:null},section={p:1,units:[unit]},edition='a'.repeat(64),exactScope='fab:document-'+edition,doc={sections:[section],fileDigest:edition,renderComparison(){}},token=Object.freeze({});
 const entry={scope:exactScope,source,translation:'操作已完成。',association:{version:2,edition,page:1}},corrections=[],j={doc,docConsumables:{},sessionContextualEntries:[]};
 let rows=[],calls=0,accept=true,live=true;
 const proof={kind:'damaged-ligature',ordinal:0,source};
 const input={doc,section,byUnit:new Map([[unit,token]]),terms:new Map(),context:{},revision:[],readRevision:()=>[],current:()=>live,scope:exactScope,exactScope};
 const run=()=>execute(j,input,()=>rows,()=>rows.filter(e=>!unrelatedDomainSenseIssues(e.source,e.translation).length),corrections,()=>proof,()=>false,reviewedMemoryOverridePresent,()=>false,()=>null,async arg=>{calls++;assert.equal(arg.tokens[0].token,token);assert.equal(arg.entries[0],entry);assert.equal(arg.overridden(unit,source),false);return accept?{text:entry.translation,current:()=>true}:null;},reviewedLogicalRolePin,reviewedLogicalRoleProjection);
 rows=[{...entry,source:raw}];assert.equal((await run()).size,0);assert.equal(calls,0);
 rows=[{...entry,scope:'other'}];assert.equal((await run()).size,0);assert.equal(calls,0);
 rows=[{...entry,translation:'大學'}];assert.ok(unrelatedDomainSenseIssues(source,rows[0].translation).length);
 const wrong=await run();assert.equal(wrong.size,1);assert.equal(wrong.get(unit).reviewed,null);assert.equal(calls,0);
 rows=[];assert.equal((await run()).size,0);assert.equal(calls,0); // inactive memory / no owner
 rows=[entry];const out=await run();assert.equal(out.get(unit).reviewed.text,entry.translation);assert.equal(calls,1);
 rows=[];assert.equal(out.get(unit).current(),false);rows=[entry];assert.equal(out.get(unit).current(),false);
 accept=false;assert.equal((await run()).get(unit).reviewed,null);assert.equal(calls,2);
 corrections.push({scope:exactScope,source,translation:'手動修正'});assert.equal((await run()).get(unit).reviewed,null);assert.equal(calls,2);
});
test('actual committed source-only card never shows revoked owner target or an old model fallback',()=>{
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8');
 const begin=app.indexOf('function nativeSplitClipSection('),end=app.indexOf('function nativeParagraphSection(',begin);
 const execute=new Function('j','body','nativeSplitClipReadings','readSplitClipNativeInput','termsFor','readSplitClipLogicalDraft','nativeReviewedSplitBodyProjectionRevoked',app.slice(begin,end)+'return nativeSplitClipSection(j,body);');
 const unit={text:'Damaged',tr:null},body={lines:['Damaged'],result:['Damaged'],unresolved:[true]},doc={sections:[{units:[unit]}]},j={doc,sections:[body]},readings=new WeakMap();let live=true;
 const record={token:{},page:1,ordinal:0,source:'Logical',sourceSHA:'exact',logicalOwner:{reviewed:{text:'審核譯文'},current:()=>live}};
 readings.set(body,[record]);const run=()=>execute(j,body,readings,()=>({kind:'damaged-ligature',sourceSHA:'exact'}),()=>new Map(),()=>assert.fail('old model fallback'),nativeReviewedSplitBodyProjectionRevoked);
 assert.deepEqual(run().targets,['審核譯文']);live=false;assert.equal(run(),null);
 assert.equal(unit.tr,null);assert.equal(body.result[0],'Damaged');
 assert.match(app,/restoreLogicalOwners=restoreSplitByUnit.size\?await prepareLogicalOwnerPage/);
 assert.match(app,/restoreSplitReadings.some\(r=>!\(r.token\?readSplitClipNativeInput[\s\S]*?readAdjacentLogicalIntactMember[\s\S]*?r.logicalOwner&&!r.logicalOwner.current\(\)/);
 assert.match(app,/if\(!splitClipPageCurrent\(\)\)throw Error\('原始字形來源或用語已變更。'\);\s*clearPendingRawCanonicalCards\(j\);\s*observeBodyCommitPhase\('page-completion-start',s\.p\);\s*j.sections.push\(entry\)/);
});

test('actual absent-owner session guard rejects SOP slot arrival during pending provider and observed ABA; ordinary stable remains bounded',async()=>{
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8');
 const captureStart=app.indexOf('function captureSplitClipSessionCurrent('),captureEnd=app.indexOf('// Owner-controlled contextual',captureStart);
 const capture=new Function(app.slice(captureStart,captureEnd)+'return captureSplitClipSessionCurrent;')();
 const guardStart=app.indexOf('const splitClipSessionCurrent=captureSplitClipSessionCurrent(j,batchSession,batchSessionState);'),guardEnd=app.indexOf('const splitClipTokens=',guardStart);
 const guard=new Function('captureSplitClipSessionCurrent','j','batchSession','batchSessionState','coverageDoc','index','s','signal','cancelled','alternatePageContext','ownPageSourceContextCurrent','coverageRevision','terms','batchTerms',app.slice(guardStart,guardEnd)+'return splitClipCurrent;');
 const begin=app.indexOf('const groupOwner=splitClipOwners.get(u)?.group?'),end=app.indexOf('const grouped=await paragraphDraft(',begin);
 const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
 const invoke=(...args)=>new AsyncFunction('publicTechnicalPhraseReading','u','splitClipUnits','splitClipCurrent','splitClipByUnit','splitClipHeldPhysicalDraft','coverageDoc','s','readSplitClipNativeInput','batchOverridden','sourceConflictFor','findScopedCorrection','translateSplitClipLogicalInput','terms','renderContext','translateDraft','lane','requestMeta','catalog','correctionSnapshot','scope','exactScope','splitClipOwners','const exactRosterReadings=new Map(),publicTechnical=null,fullSopOffline=false,syntheticPublic=false,__LITE__=false,ordinaryRetainedSingles=null;'+app.slice(begin,end)+'return "ordinary";')(publicTechnicalPhraseReading,...args);
 for(const mode of ['ordinary','arrive','aba']){
  const u={text:'Damaged',orig:'Damaged',tr:null},s={p:1,units:[u]},doc={sections:[s]},session=mode==='ordinary'?undefined:[],j={doc,sessionContextualEntries:session},token={};
  const current=guard(capture,j,session,JSON.stringify(session??null),doc,0,s,{aborted:false},false,{},()=>true,()=>[],new Map(),'[]');
  let calls=0;
  const run=invoke(u,new Set([u]),current,new Map([[u,token]]),()=>({u,a:{text:u.orig,nativeSplitClip:true,untranslated:true}}),doc,s,()=>({source:'Corrected logical source.'}),()=>false,()=>false,()=>null,
   async (_token,_doc,_p,_u,options)=>{calls++;assert.equal(options.current(),true);await Promise.resolve();if(mode!=='ordinary'){j.sessionContextualEntries=[{scope:'new owner'}];if(mode==='aba'){assert.equal(options.current(),false);j.sessionContextualEntries=session;assert.equal(options.current(),false);}}},new Map(),{},()=>{},0,()=>({}),{},[],null,null,new Map());
  if(mode==='ordinary'){assert.equal((await run).a.text,'Damaged');assert.equal(current(),true);}
  else{await assert.rejects(run,/原始字形來源或用語已變更/);assert.equal(current(),false);}
  assert.equal(calls,1);assert.equal(u.tr,null);
 }
 // Restore captures the session before any fresh token preparation and its
 // exact current predicate reaches both initial and final owner/row checks.
 assert.match(app,/restoreSplitSessionCurrent=captureSplitClipSessionCurrent\(j\),restoreSplitCurrent=\(\)=>restoreSplitSessionCurrent\(\)&&/);
 const restored={sessionContextualEntries:[]},rs=restored.sessionContextualEntries,read=capture(restored);
 rs.push({scope:'new'});assert.equal(read(),false);rs.pop();assert.equal(read(),false);
});

test('same privately bound logical draft checks one actual source read, rejects foreign and revoked input',()=>{
 const runtime=readFileSync(new URL('../src/native-split-clip-runtime.mjs',import.meta.url),'utf8');
 const a=runtime.indexOf('export function readSplitClipNativeInput('),b=runtime.indexOf('// Manufacturer spelling',a),c=runtime.indexOf('export function readSplitClipLogicalDraft('),d=runtime.indexOf('// A corrected logical fragment',c);
 const draftInputs=new WeakMap(),logicalDrafts=new WeakMap(),api=new Function('draftInputs','logicalDrafts',runtime.slice(a,b).replace('export function','function')+runtime.slice(c,d).replace('export function','function')+'return {readSplitClipNativeInput,readSplitClipLogicalDraft};')(draftInputs,logicalDrafts);
 const token={},unit={},doc={};let reads=0,valid=true;
 const input={doc,page:2,row:{unit,sourceSHA:'source'},live:()=>{reads++;return valid;}},target=Object.freeze({sourceSHA:'source',targetSHA:'target',text:'正確譯文'});
 draftInputs.set(token,input);logicalDrafts.set(token,{target,live:()=>!!api.readSplitClipNativeInput(token,doc,2,unit)});
 assert.equal(api.readSplitClipLogicalDraft(token,doc,2,unit),target);assert.equal(reads,1);
 assert.equal(api.readSplitClipLogicalDraft(token,{},2,unit),null);assert.equal(api.readSplitClipLogicalDraft(token,doc,3,unit),null);assert.equal(api.readSplitClipLogicalDraft(token,doc,2,{}),null);assert.equal(api.readSplitClipLogicalDraft({},doc,2,unit),null);assert.equal(reads,1);
 valid=false;assert.equal(api.readSplitClipLogicalDraft(token,doc,2,unit),null);assert.equal(reads,2);
 valid=true;logicalDrafts.set(token,{target,live:()=>{valid=false;return !!api.readSplitClipNativeInput(token,doc,2,unit);}});assert.equal(api.readSplitClipLogicalDraft(token,doc,2,unit),null);
});
