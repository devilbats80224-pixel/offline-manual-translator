import assert from 'node:assert/strict';
import test from 'node:test';
import {createHash} from 'node:crypto';
import {buildReviewedPairIndex,captureReviewedPairDocument,compileReviewedPairRecords,lookupReviewedPairs,reviewedPairContextSHA,reviewedPageLocalContextSHA,reviewedStructuralRoleSHA,reviewedPairSuggestions} from '../src/reviewed-pair-index.mjs';

const H=x=>createHash('sha256').update(x).digest('hex'),source='Inspect the chamber before maintenance.',target='保養前檢查 Chamber。',previous='Review the vacuum maintenance procedure.',next='Document the result after inspection.';
const unit=orig=>({orig,text:orig,tr:null});
const make=(texts=[previous,source,next],ed='a'.repeat(64))=>({fileDigest:ed,renderComparison(){},sections:[{p:1,units:texts.map(unit)}]});
const record=async({s=source,t=target,prev=previous,after=next,edition='a'.repeat(64),page=1,ordinal=2,state='approved-complete',sourceRole='complete-native-prose'}={})=>{
 const sourceSHA=H(s),targetSHA=H(t),contextSHA=await reviewedPairContextSHA({profile:'fab',scope:null,previousSHA:H(prev),sourceSHA,nextSHA:H(after)});
 return {edition,page,ordinal,sourceSHA,targetSHA,target:state==='approved-complete'?t:null,sourceNativeSHA:H('source-native'),sourceGeometrySHA:H('source-geometry'),nativeAnchorSHA:H('native-anchor'),contextSHA,profile:'fab',scope:null,role:sourceRole,state,reviewEvidenceSHA:H('exact-independent-review-'+state+targetSHA)};
};
// Test adapter models an immutable independently reviewed registry; no
// invented user approval or actual original/corpus data in this fixture.
const authority=rows=>{const pins=new Map(rows.map(r=>[JSON.stringify(r),r.state]));return r=>pins.get(JSON.stringify(r))??null;};
const build=rows=>buildReviewedPairIndex(rows,{verifyReview:authority(rows)});
const live=()=>true;
const take=async(ix,doc,opts={})=>lookupReviewedPairs(ix,captureReviewedPairDocument(doc,{current:live}),[doc.sections[0].units[1]],opts);

test('exact independently reviewed complete pair is indexed once and reused across edition only with the same live semantic context',async()=>{
 const r=await record(),ix=await build([r,{...r,edition:'b'.repeat(64)}]);
 assert.deepEqual({...ix},{records:2,held:0,sourceKeys:1,contextKeys:1,conflicts:0,automaticStore:false,paintAuthority:false});
 const fresh=make([previous,source,next],'c'.repeat(64)),out=await take(ix,fresh);assert.equal(out.length,1);assert.equal(out[0].text,target);assert.equal(out[0].sourceSHA,H(source));assert.equal(out[0].current(),true);assert.equal(out[0].automaticStore,false);
 for(const txt of [[previous+' changed',source,next],[previous,source+' changed',next],[previous,source,next+' changed'],[next,source,previous],[previous,source+' ',next]])assert.equal((await take(ix,make(txt))).length,0);
 assert.equal(reviewedPairSuggestions(ix,H(source)).length,2);assert.equal(reviewedPairSuggestions(ix,H(source))[0].target,undefined);
 fresh.sections[0].units[0].orig+=' drift';assert.equal(out[0].current(),false);
});
test('unverified authority, source-only, fuzzy, visual/unbound and conflicting exact contexts never become active pairs',async()=>{
 const approved=await record(),only=await record({state:'source-only'}),candidate=await record({state:'candidate'});
 const ix=await build([only,candidate]);assert.equal((await take(ix,make())).length,0);assert.equal(reviewedPairSuggestions(ix,H(source)).length,2);
 const fake={...approved,reviewEvidenceSHA:H('fake')},untrusted=await buildReviewedPairIndex([fake],{verifyReview:authority([approved])});assert.equal(untrusted.records,0);assert.equal(untrusted.held,1);
 const conflicting=await record({t:'維護前確認 Chamber。',edition:'b'.repeat(64),state:'source-only'}),conflict=await build([approved,conflicting]);assert.equal(conflict.conflicts,1);assert.equal((await take(conflict,make())).length,0);
 const differentContext=await record({t:'維護前確認 Chamber。',prev:'Other topic',edition:'b'.repeat(64)}),scoped=await build([approved,differentContext]);assert.equal(scoped.conflicts,0);assert.equal((await take(scoped,make()))[0].text,target);
 const badRole=await record({sourceRole:'unbound'});assert.equal((await take(await build([badRole]),make())).length,0);
 // Same physical locator with conflicting context must hold both.
 const occurrence=await record({prev:'Other topic'}),collision=await build([approved,occurrence]);assert.equal(collision.conflicts,2);
 let getter=0;const hostile={...approved};Object.defineProperty(hostile,'state',{get(){getter++;return approved.state},enumerable:true});const safe=await buildReviewedPairIndex([hostile],{verifyReview:()=>approved.state});assert.equal(safe.records,0);assert.equal(getter,0);
});
test('numeric order/protected model/negative/wrong target are validated even with a trusted record',async()=>{
 for(const [s,t] of [['Inspect 2 valves and 3 filters.','檢查 3 個閥門和 2 個過濾器。'],['Do not remove the protective cover.','移除防護蓋。'],['Inspect the TEL LITHIUS CLEANTRACK module.','檢查 TEL 利硫磷清潔軌道模組。'],['Inspect the chamber before maintenance.','Inspect the chamber before maintenance.']]){
  const r=await record({s,t}),ix=await build([r]);assert.equal((await take(ix,make([previous,s,next]))).length,0);
 }
});
test('actual deterministic relation must independently reprove; async revocation and live source drift deny whole batch',async()=>{
 const r=await record({state:'verified-relation'}),ix=await build([r]);
 assert.equal((await take(ix,make())).length,0);
 assert.equal((await take(ix,make(),{verifyRelation:async()=>false})).length,0);
 assert.equal((await take(ix,make(),{verifyRelation:async()=>true})).length,0);
 assert.equal((await take(ix,make(),{verifyRelation:async()=>target+'!'})).length,0);
 assert.equal((await take(ix,make(),{verifyRelation:async()=>target})).length,1);
 let allowed=true;const d=make(),context=captureReviewedPairDocument(d,{current:()=>allowed}),u=d.sections[0].units[1];
 assert.equal(await lookupReviewedPairs(ix,context,[u],{verifyRelation:async()=>{allowed=false;return target;}}),null);
 const broken=make(),b=captureReviewedPairDocument(broken,{current:live});
 assert.equal(await lookupReviewedPairs(ix,b,[broken.sections[0].units[1]],{verifyRelation:async()=>{broken.sections[0].units[2].orig='changed';return target;}}),null);
 const stale=make(),c=captureReviewedPairDocument(stale,{current:live});
 assert.deepEqual(await lookupReviewedPairs(ix,c,[stale.sections[0].units[1]],{verifyRelation:async()=>{stale.sections[0].units[1].tr='manual correction';return target;}}),[]);
});

test('batch compiler derives exact native context, never accepts typed opaque context or stale geometry',async()=>{
 const r=await record(),d=make(),u=d.sections[0].units[1];u.boxes=[{x:1,y:100,w:100,h:10,styleRuns:[]}];
 const doc=captureReviewedPairDocument(d,{current:live}),{contextSHA,profile,scope,...rest}=r,input={...rest,unit:u};
 const result=await compileReviewedPairRecords(doc,[input],{verifySourceReview:(row,s,unit)=>s===source&&unit===u&&row.contextSHA===contextSHA&&row.targetSHA===r.targetSHA?row.state:null});
 assert.deepEqual(result.records,[r]);assert.equal(result.held,0);
 const invalid=await compileReviewedPairRecords(doc,[{...input,contextSHA},{...input,ordinal:3},{...input,sourceSHA:H('not source')},{...input,target:'錯誤'}],{verifySourceReview:()=>r.state});assert.equal(invalid.held,4);assert.equal(invalid.records.length,0);
 const before=await lookupReviewedPairs(await build(result.records),doc,[u]);assert.equal(before[0].current(),true);
 u.boxes[0].x++;assert.equal(before[0].current(),false);assert.equal(await compileReviewedPairRecords(doc,[input],{verifySourceReview:()=>r.state}),null);
});

test('context-only deterministic reviewer state revalidates exact context at lookup, never universal automatic store',async()=>{
 const r=await record({state:'context-verified-relation'}),ix=await build([r]),scope=[];
 const accept=async(s,t,u,row)=>{scope.push(row.state);return s===source&&t===H(target)&&row.contextSHA===r.contextSHA?target:null;};
 assert.deepEqual(await take(ix,make()),[]);
 const out=await take(ix,make(),{verifyRelation:accept});assert.equal(out.length,1);assert.deepEqual(scope,['context-verified-relation']);assert.equal(out[0].automaticStore,false);
 assert.deepEqual(await take(ix,make([previous+' changed',source,next]),{verifyRelation:accept}),[]);
 assert.deepEqual(await take(ix,make(),{verifyRelation:async()=>false}),[]);
});

test('batch evidence conflict cannot disappear through async caller truncation, mutation or reimport',async()=>{
 const a=await record(),b=await record({t:'維護前確認 Chamber。',edition:'b'.repeat(64)});
 const records=Array.from({length:128},()=>({...a})).concat({...b}),expected=await build(records);
 assert.equal(expected.records,2);assert.equal(expected.conflicts,1);assert.equal((await take(expected,make())).length,0);
 const trusted=authority(records);let first=true;
 const truncated=await buildReviewedPairIndex(records,{verifyReview:async r=>{if(first){first=false;records.length=128;}return trusted(r);}});assert.equal(truncated,null);
 for(const alter of [rows=>rows[128].targetSHA=H('foreign'),rows=>rows.reverse(),rows=>rows[128]={...rows[128]}]){
  const rows=Array.from({length:128},()=>({...a})).concat({...b}),trust=authority(rows);let once=true;
  assert.equal(await buildReviewedPairIndex(rows,{verifyReview:async r=>{if(once){once=false;alter(rows);}return trust(r);}}),null);
 }
 const rep=await build([a,a,a]);assert.deepEqual(rep,await build([a]));assert.equal(reviewedPairSuggestions(rep,H(source)).length,1);
});

test('requested-unit list and batch compiler evidence remain exact through async mutation',async()=>{
 const a=await record({state:'verified-relation'}),ix=await build([a]),d=make(),u=d.sections[0].units[1],other=d.sections[0].units[2],doc=captureReviewedPairDocument(d,{current:live});
 for(const change of [list=>list.pop(),list=>list.reverse(),list=>list[1]=list[0],list=>list.push(make().sections[0].units[0])]){
  const request=[u,other];assert.equal(await lookupReviewedPairs(ix,doc,request,{verifyRelation:async()=>{change(request);return target;}}),null);
 }
 const {contextSHA,profile,scope,...rest}=a,entries=[{...rest,unit:u}];
 assert.equal(await compileReviewedPairRecords(doc,entries,{verifySourceReview:async r=>{entries.length=0;return {state:r.state,text:target};}}),null);
 const req=[u,other],out=await lookupReviewedPairs(ix,doc,req,{verifyRelation:async()=>target});assert.equal(out.length,1);req.reverse();assert.equal(out[0].current(),false);
});

test('typed label and page-local complete prose need exact page/adjacent context and finite live role reproof',async()=>{
 for(const [s,t,role,state] of [['Focus','對焦','profilometer-ui','typed-role-verified'],[source,target,'complete-native-prose','page-local-context-verified']]){
  const p=[previous,s,next],contextSHA=await reviewedPageLocalContextSHA({role,sourceSHA:H(s),pageLinesSHA:H(JSON.stringify(p)),previousSHA:H(previous),nextSHA:H(next),profile:null,scope:null});
  const r={...await record({s,t,state,sourceRole:role}),contextSHA,profile:null,scope:null},ix=await build([r]);
  const good=await take(ix,make(p),{verifyRelation:(actual,sha,u,record)=>actual===s&&sha===H(t)&&record.role===role?t:null});assert.equal(good.length,1);assert.equal(good[0].text,t);assert.equal(good[0].automaticStore,false);
  assert.deepEqual(await take(ix,make([...p,'Other page text']),{verifyRelation:()=>t}),[]);
  assert.deepEqual(await take(ix,make([previous+' different',s,next]),{verifyRelation:()=>t}),[]);
  assert.deepEqual(await take(ix,make(p),{verifyRelation:()=>null}),[]);
  const invalid={...r,role:'unbound'};assert.equal((await build([invalid])).records,0);
 }
});
test('printed Step role is exact canonical structural reading across different actual scope/context, never an action or universal store',async()=>{
 const {safeLabels}=await import('../src/core.mjs'),s='Step 7:',t=safeLabels(s),contextSHA=await reviewedStructuralRoleSHA({role:'printed-step-heading',sourceSHA:H(s)});
 const row={...await record({s,t,state:'structural-role-verified',sourceRole:'printed-step-heading'}),profile:null,scope:null,contextSHA},ix=await build([row]);
 for(const lines of [[previous,s,next],['Other heading',s,'Different preceding or following prose']]){
  const a=await take(ix,make(lines),{verifyRelation:(text,sha,u,record)=>record.role==='printed-step-heading'&&H(safeLabels(text))===sha?safeLabels(text):null});
  assert.equal(a.length,1);assert.equal(a[0].text,t);assert.equal(a[0].automaticStore,false);
 }
 const fake={...row,targetSHA:H('程序 7：')};assert.deepEqual(await take(await build([fake]),make([previous,s,next]),{verifyRelation:()=> '程序 7：'}),[]);
 assert.deepEqual(await take(ix,make([previous,'Step 7: Remove the cover.',next]),{verifyRelation:()=>t}),[]);
 assert.equal((await build([{...row,role:'complete-native-prose'}])).records,0);
 assert.equal((await build([{...row,profile:'fab'}])).records,0);
});

test('new contextual label without named scope is re-used only in the exact physical source occurrence',async()=>{
 const s='Scan Speed',t='掃描速度',before='Scan Length',after='Sampling Rate',role='context-scan-speed-setting-label',edition='a'.repeat(64),lines=[before,s,after];
 const r={...await record({s,t,prev:before,after,edition,state:'typed-label-verified',sourceRole:role}),contextSHA:await reviewedPageLocalContextSHA({role,sourceSHA:H(s),pageLinesSHA:H(JSON.stringify(lines)),previousSHA:H(before),nextSHA:H(after),profile:'fab',scope:null})};
 const ix=await build([r]);assert.equal(ix.records,1);
 const opts={verifyRelation:()=>t};
 assert.equal((await take(ix,make(lines,edition),opts)).length,1);
 assert.equal((await take(ix,make(lines,'b'.repeat(64)),opts)).length,0);
 assert.equal((await take(ix,make([before,s,'Foreign'],edition),opts)).length,0);
 assert.equal((await take(ix,make(lines,edition),{verifyRelation:()=>t+'錯'})).length,0);
});

test('separately reviewed prior target only recovers missing deterministic reading at exact occurrence, never changes existing reuse or procedure status',async()=>{
 const r=await record({state:'context-verified-relation'});let fallback=0,liveProof=true;
 const ix=await buildReviewedPairIndex([r],{verifyReview:authority([r]),verifyApprovedFallback:async(row,doc,u)=>{fallback++;assert.equal(row.sourceSHA,H(source));return {text:target,current:()=>liveProof&&doc.sections[0].units[1]===u};}});
 const doc=make();let calls=0;const good=await take(ix,doc,{verifyRelation:()=>{calls++;return target;}});assert.equal(good[0].state,r.state);assert.equal(fallback,0);assert.equal(calls,1);
 const held=await take(ix,doc,{verifyRelation:()=>null});assert.equal(held.length,1);assert.equal(held[0].state,'approved-complete');assert.equal(held[0].reviewedFallback,true);assert.equal(held[0].automaticStore,false);assert.equal(held[0].paintAuthority,false);assert.equal(fallback,1);
 const {contextBatchDraft}=await import('../src/reviewed-pair-app-bridge.mjs');assert.equal(contextBatchDraft(held[0],doc.sections[0].units[1]).a.verifiedProcedure,false);liveProof=false;assert.equal(held[0].current(),false);
 assert.deepEqual(await take(ix,make([previous,source,next],'b'.repeat(64)),{verifyRelation:()=>null}),[]);assert.equal(fallback,1);
 assert.equal((await take(ix,make([previous,source,next],'b'.repeat(64)),{verifyRelation:()=>target}))[0].state,r.state);assert.equal(fallback,1);
 assert.deepEqual(await take(ix,make([previous+' changed',source,next]),{verifyRelation:()=>null}),[]);assert.equal(fallback,1);
 assert.deepEqual(await take(ix,make(),{verifyRelation:()=> '其他有效翻譯。'}),[]);assert.equal(fallback,1);
 assert.deepEqual(await take(ix,make(),{}),[]);assert.equal(fallback,1);
});

test('one exact native source artifact retains independent current targets, policy and sticky observed source drift',async()=>{
 const {readFile}=await import('node:fs/promises'),code=await readFile(new URL('../src/reviewed-pair-index.mjs',import.meta.url),'utf8'),start=code.indexOf('function reviewedPairSourceSnapshot'),end=code.indexOf('function sourceSafe',start);assert.ok(start>=0&&end>start);
 const {captureAutomaticSourceGraph,detectAutomaticMemoryScope}=await import('../src/automatic-translation-memory.mjs'),{detectDocumentProfile}=await import('../src/document-profile.mjs'),{captureDocumentSourceContext,captureImageCoverageContext,pageSourceContextCurrent,ownPageSourceContextCurrent,sealedOwnPageSourceContextCurrent}=await import('../src/upload-coverage.mjs');
 const documents=new WeakMap(),snapshots=new WeakMap();let sourceCaptures=0,geometryCaptures=0,scopeReads=0,profileReads=0,oldCurrentReads=0;
 const dense=(a,n)=>Array.isArray(a)&&Object.getPrototypeOf(a)===Array.prototype&&a.length<=n&&Reflect.ownKeys(a).length===a.length+1&&a.every((_,i)=>Object.hasOwn(Object.getOwnPropertyDescriptor(a,String(i)),'value'));
 const create=new Function('reviewedSourceSnapshots','documents','hex','dense','detectAutomaticMemoryScope','captureAutomaticSourceGraph','captureDocumentSourceContext','captureImageCoverageContext','ownPageSourceContextCurrent','sealedOwnPageSourceContextCurrent','pageSourceContextCurrent','detectDocumentProfile',code.slice(start,end).replace('export function captureReviewedPairDocument','function captureReviewedPairDocument')+'return captureReviewedPairDocument;');
 const capture=create(snapshots,documents,s=>/^[a-f0-9]{64}$/.test(s),dense,s=>{scopeReads++;return detectAutomaticMemoryScope(s);},(d,scope)=>{sourceCaptures++;const current=captureAutomaticSourceGraph(d,scope);return ()=>{oldCurrentReads++;return current();};},d=>{geometryCaptures++;return captureDocumentSourceContext(d);},captureImageCoverageContext,ownPageSourceContextCurrent,sealedOwnPageSourceContextCurrent,pageSourceContextCurrent,s=>{profileReads++;return detectDocumentProfile(s);});
 const d=make(),u=d.sections[0].units[1];let firstLive=true,secondLive=true;
 const first=capture(d,{current:()=>firstLive});assert.ok(first);u.tr='new current target';const second=capture(d,{current:()=>secondLive});assert.ok(second);assert.notEqual(first,second);
 assert.equal(documents.get(first).flat[1].target,null);assert.equal(documents.get(second).flat[1].target,'new current target');
 assert.equal(documents.get(first).hashes,documents.get(second).hashes);assert.equal(documents.get(first).pageHashes,documents.get(second).pageHashes);
 for(let i=0;i<100;i++)assert.equal(second.current(),true);
 assert.deepEqual([sourceCaptures,geometryCaptures,scopeReads,profileReads,oldCurrentReads],[1,1,1,1,1]);
 firstLive=false;assert.equal(first.current(),false);assert.equal(second.current(),true);firstLive=true;assert.equal(first.current(),false);
 const original=d.sections[0].units[0].text;d.sections[0].units[0].text='drift';assert.equal(second.current(),false);assert.equal(capture(d,{current:()=>true}),null);d.sections[0].units[0].text=original;assert.equal(second.current(),false);const renewed=capture(d,{current:()=>true});assert.ok(renewed?.current());assert.equal(second.current(),false);assert.equal(documents.get(renewed).hashes,documents.get(second).hashes);d.sections[0].units[1]={...u};assert.equal(renewed.current(),false);assert.equal(capture(d,{current:()=>true}),null);d.sections[0].units[1]=u;const again=capture(d,{current:()=>true});assert.ok(again?.current());assert.equal(renewed.current(),false);assert.equal(second.current(),false);
 const foreign=make();assert.ok(capture(foreign,{current:()=>true}));assert.equal(sourceCaptures,2);
 const unsupported=make();const renderer=unsupported.renderComparison;delete unsupported.renderComparison;Object.setPrototypeOf(unsupported,{renderComparison:renderer});assert.ok(capture(unsupported,{current:()=>true}));assert.ok(capture(unsupported,{current:()=>true}));assert.equal(sourceCaptures,4);
});

test('two current original Fo08 native body source readings remain exact-source only and cannot become generic candidate records',async()=>{
 const {verifyCurrentSourceScopedPairReading:verify}=await import('./reviewed-pair-source-fixture.mjs'),{default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),{parseGlossary}=await import('../src/core.mjs'),{defaultTerms}=await import('../src/glossary.mjs');
 const d=packs.find(x=>x.id==='foamtec-08'),page=2,lines=d.nativeSkeleton[page-1].units.map(u=>u.orig),terms=parseGlossary(defaultTerms('fab')),context={documentScope:'fab:amat-endura-degas',nativePageLines:lines,maintenanceContext:true,documentDigest:d.rawSHA,sourcePage:page};
 for(const [sourceSHA,targetSHA] of [['cc159ebcffa49357ada25651abd6f01775a65d2df872fc83da4c7b42978e738b','3daeba33482fb4debc1f2d0864f41dc7c39fcac5f521e72f81e02d2ff8784c4b'],['0532339c197e79ef0a5c664de8a31e59f0a31734b02f410bd25518751b81e328','b2e2ee5772f81e8f1c4dd4e14070424a3c9a14ac29ffb840edf4eb9fdffe9cf5']]){const s=lines.find(s=>H(s)===sourceSHA);assert.ok(s);assert.equal(H(await verify(s,terms,context,()=>assert.fail('unneeded provider'),sourceSHA,targetSHA)),targetSHA);}
});
