import test from 'node:test';
import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {retainedDraftOverridePlan} from '../src/retained-draft-local-overrides.mjs';
import {appendVerifiedContextualBackfill,readBundledVerifiedContextualBackfillPage} from '../src/verified-contextual-backfill.mjs';
const p=packs.find(x=>x.id==='foamtec-13'),scope='fab:document-'+p.rawSHA,other='fab:document-'+'a'.repeat(64);
const defaults={edition:p.rawSHA,body:p.body,images:p.images,corrections:[],terms:new Map(),scope,exactScope:scope,memory:appendVerifiedContextualBackfill([]).rows};
test('the exact six-page installed original selects only its local correction source and not the same source in a different scope',()=>{
 const source=p.body[1].lines[12],target=p.body[1].result[12];
 assert.equal(retainedDraftOverridePlan({...defaults,corrections:[{scope:other,source,translation:target}]}).changed,0);
 const result=retainedDraftOverridePlan({...defaults,corrections:[{scope,source,translation:target}]});
 assert.equal(result.changed,1);assert.equal(result.body[1][12].manual,target);
 assert.equal(result.body.flat().filter(Boolean).length,1);assert.equal(result.images.flat().filter(Boolean).length,0);
});
test('edited vocabulary hits only source-word occurrences, and a disabled verified current-edition association selects its exact member only',()=>{
 const terms=new Map([['ignitor','點火器']]);Object.defineProperty(terms,'userKeys',{value:new Set(['ignitor'])});
 const changed=retainedDraftOverridePlan({...defaults,terms});assert.ok(changed.changed>0);
 for(const [p1,page] of p.body.entries())for(const [i,s] of page.lines.entries())assert.equal(Boolean(changed.body[p1][i]),/(?<![A-Za-z0-9])ignitor(?![A-Za-z0-9])/iu.test(s));
 const {ordinal,row}=readBundledVerifiedContextualBackfillPage(p.rawSHA,3)[0];
 const memory=defaults.memory.map(r=>r.key===row.key?{key:r.key,blocked:true}:r);
 const plan=retainedDraftOverridePlan({...defaults,memory});assert.equal(plan.changed,1);assert.equal(plan.body[2][ordinal-1].association,true);assert.equal(plan.images.flat().filter(Boolean).length,0);
 assert.equal(retainedDraftOverridePlan({...defaults,memory:[...memory,{key:'b'.repeat(64),translation:'其他'}]}),null);
});

test('exact installed damaged-source targets retain their draft-only custody, copied or changed values do not',async()=>{
 const {readEarlyBundledDraft,retainedInstalledBodyDraft}=await import('../src/reviewed-results-pack.mjs'),{captureRetainedDamagedSourceDraftPlan}=await import('../src/retained-draft-local-overrides.mjs');
 const pack=packs.find(r=>r.id==='tel-oxs-appnote'),args={sha:pack.rawSHA,bytes:pack.rawBytes,recipe:pack.recipe},prior=readEarlyBundledDraft(args);assert.ok(prior);
 const source=pack.body[0].lines[0],target=pack.body[0].result[0],read=()=>retainedInstalledBodyDraft(prior,pack.rawSHA,1,0,source);
 const expected={source,target,unresolved:false,sourceOnly:true,semanticApproved:false,automaticStore:false,paintAuthority:false,saveAuthority:false};assert.deepEqual(read(),expected);
 assert.equal(retainedInstalledBodyDraft({...prior},pack.rawSHA,1,0,source),null);assert.equal(retainedInstalledBodyDraft(readEarlyBundledDraft({...args,packs:[pack]}),pack.rawSHA,1,0,source),null);
 prior.body[0].result[0]='其他';assert.equal(read(),null);prior.body[0].result[0]=target;assert.deepEqual(read(),expected);
 const flags=prior.body[0].unresolved??(prior.body[0].unresolved=prior.body[0].lines.map(()=>false));flags[0]=true;assert.equal(read(),null);flags[0]=false;
 const doc={fileDigest:pack.rawSHA,sections:pack.nativeSkeleton.map(s=>({...s,units:s.units.map(u=>({...u}))}))};
 const overrides={body:prior.body.map(r=>r.lines.map(()=>null))},blocked=()=>false,current=()=>true;
 const plan=captureRetainedDamagedSourceDraftPlan({doc,prior,overrides,blocked,current});assert.ok(plan?.current());assert.equal(plan.has(1,0),false);
 // Matching text alone cannot impersonate a privately bound native candidate.
 doc.nativeSplitClipCandidatesAt=p=>p===1?[doc.sections[0].units[0]]:[];
 assert.equal(plan.current(),false);assert.equal(captureRetainedDamagedSourceDraftPlan({doc,prior,overrides,blocked,current}),null);
 delete doc.nativeSplitClipCandidatesAt;assert.equal(plan.current(),false);
 prior.body[0].nativeLabelReadings=[{}];assert.equal(captureRetainedDamagedSourceDraftPlan({doc,prior,overrides,blocked,current}),null);
});
