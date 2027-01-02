import test from 'node:test';import assert from 'node:assert/strict';import {registerHooks} from 'node:module';import {readFile} from 'node:fs/promises';
const packs=JSON.parse(await readFile(new URL('../src/public-draft-result-pack.json',import.meta.url))),p=packs.find(x=>x.id==='foamtec-04');
const approved=JSON.parse(await readFile(new URL('../src/approved-native-compact-group-source-extent.json',import.meta.url))).rows.filter(r=>r.edition===p.rawSHA);
const empty=new Set(),hook=registerHooks({load(url,ctx,next){
 if(url.endsWith('/src/public-retained-reading-alignment.json')){empty.add('alignment');return{format:'json',source:JSON.stringify({schema:'public-exact-retained-source-alignment-v1',sourceOnly:true,semanticApproved:false,automaticStore:false,paintAuthority:false,rows:[],existingRecoveredGroups:[],directRows:[],currentRecoveredReadingClearances:[],currentRetainedOperationalCorrections:[]}),shortCircuit:true};}
 if(url.endsWith('/src/public-historical-draft-catalog.json')){empty.add('history');return{format:'json',source:JSON.stringify({schema:'public-exact-historical-draft-v1',approval:'unapproved-draft',automaticStore:false,paintAuthority:false,rows:[],recoveredGroups:[],separateDispositions:{},bulkDraftMeta:{}}),shortCircuit:true};}return next(url,ctx);
}});
const {readApprovedRotatedSourceCandidates,isCurrentApprovedRotatedSourceCandidate}=await import('../src/approved-native-group-source.mjs');
const {retainedCanonicalSourceGroups,projectApprovedRotatedDraftAlignmentPage}=await import('../src/retained-reading-alignment.mjs');
const {isCurrentBoundRotatedSourceGroup}=await import('../src/ordinary-rotated-preview-source.mjs');hook.deregister();
test('all exact current Fo04 original source rosters admit approved compact reconstructed groups without historical draft bytes',()=>{
 assert.deepEqual([...empty].sort(),['alignment','history']);let groups=0,members=0;
 for(let page=1;page<=p.pages;page++){
  const sources=p.nativeSkeleton[page-1].units.map(u=>u.orig);assert.deepEqual(retainedCanonicalSourceGroups({edition:p.rawSHA,page,sources}),[]);
  const g=readApprovedRotatedSourceCandidates({edition:p.rawSHA,page,sources});assert.ok(g.length>0,page);const refs=approved.filter(r=>r.page===page);assert.deepEqual(g.map(x=>[x.sourceSHA,x.targetSHA,x.indices]).sort(),refs.map(x=>[x.sourceSHA,x.targetSHA,x.ordinals]).sort());groups+=g.length;members+=g.flatMap(x=>x.indices).length;
  for(const x of g){assert.ok(isCurrentApprovedRotatedSourceCandidate(x));assert.equal(x.paintAuthority,false);assert.equal(x.saveAuthority,false);assert.equal(isCurrentBoundRotatedSourceGroup(x),false);assert.equal(isCurrentApprovedRotatedSourceCandidate({...x}),false);}
  const changed=sources.slice();changed[0]+='X';assert.deepEqual(readApprovedRotatedSourceCandidates({edition:p.rawSHA,page,sources:changed}),[]);
  const row={lines:sources.slice(),result:sources.slice(),unresolved:sources.map(()=>true)};
  // A source candidate alone (even correct approved target) cannot mint
  // physical native coverage absent the independent actual raw/SHOW lease.
  assert.equal(projectApprovedRotatedDraftAlignmentPage({edition:p.rawSHA,page,row,groups:g.map(x=>({...x,approvedSourceCandidate:x,current:()=>true})),current:()=>true}),row);
  sources[0]+='X';assert.ok(g.every(x=>!x.current()));sources[0]=sources[0].slice(0,-1);assert.ok(g.every(x=>!x.current()));
 }
 assert.equal(groups,approved.length);assert.equal(members,approved.reduce((n,r)=>n+r.ordinals.length,0));
});
test('current whole rotated owner wins only over generic single-source seeds; user/private and stale sources still hold',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),start=app.indexOf('const freshRotatedBlocked='),end=app.indexOf('for(const g of freshRotatedGroups)',start);assert.ok(start>=0&&end>start);
 const run=new Function('s','batchOverridden','privateRows','batchReadings','publicSeedReadings','bundledBackfillReadings','builtIn','reviewedMemory','publicTechnicalPhraseReading','publicTechnical','sourceConflictFor','catalog','terms','reviewedMemoryOverridePresent','correctionSnapshot','scope','exactScope','privateEntriesFor','j','findScopedCorrection','projectRequiredTerminology',app.slice(start,end)+'return freshRotatedBlocked;');
 const u={text:'source fragment'},empty=new Map(),known=new Map([[u,'older singleton']]);let override=false,privateRow=null,conflict=false,termChange=false;
 const block=run({units:[u]},()=>override,{get:()=>privateRow},known,empty,empty,empty,{actions:empty},()=>null,null,()=>conflict,null,new Map(),()=>false,null,'scope','exact',()=>[],{},()=>null,(_s,t)=>termChange?null:t);
 const g={indices:[0],source:'source whole',target:'完整目前核准語意',approvedSourceCandidate:{current:()=>true}};
 assert.equal(block(g),false);assert.equal(block({...g,approvedSourceCandidate:null}),true);assert.equal(block({...g,approvedSourceCandidate:{current:()=>false}}),true);
 override=true;assert.equal(block(g),true);override=false;privateRow='local';assert.equal(block(g),true);privateRow=null;conflict=true;assert.equal(block(g),true);conflict=false;termChange=true;assert.equal(block(g),true);
});
