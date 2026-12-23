import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import {createContextualReviewEntry,contextualReviewPack,contextualPageDigest,contextualUnitNeighbors,admitContextualReviewPack} from '../src/private-contextual-reviewed-batch.mjs';
import {resolveReviewedSourcePage,markReviewedContextualNative,readReviewedContextualNative} from '../src/private-reviewed-source-association.mjs';
import {serializeCorrections,readCorrections} from '../src/translation-memory.mjs';
import {approveSopContextualPack,scopeSopContextualPack,admitSopContextualSession,releaseSopContextualPack} from '../src/sop-contextual-session.mjs';
import {boundedScopedSaveWorkerRequest} from '../src/pdf-native-worker-boundary.mjs';
const sha=s=>createHash('sha256').update(s).digest('hex'),edition='a'.repeat(64),scope='fab:document-'+edition,review='b'.repeat(64);
const examples=[['Synthetic calibration station is ready for the next observation.','合成校正站已準備好進行下一次觀察。'],['Record the confirmed optical alignment before starting the next operation.','開始下一個作業前，記錄確認過的光學對準結果。']];
const unit=(text,i,noOverlay=false)=>({text,orig:text,boxes:[{x:40,y:200-i*20,w:300,h:12,noOverlay}]});
const make=(rotation=90)=>{const section={p:1,view:{rotation},units:[unit('Prior independent description.',0),...examples.map((x,i)=>unit(x[0],i+1,true)),unit('Next independent description.',3)]};return {fileDigest:edition,sections:[section]};};
async function fixture(grouped=true){const doc=make(),section=doc.sections[0],group=grouped?examples.map(([s,t])=>[sha(s),sha(t)]):null,entries=[];for(const [i,[source,translation]] of examples.entries()){const u=section.units[i+1];entries.push(await createContextualReviewEntry({scope,source,translation,semanticOnly:true,association:{edition,page:1,rotation:90,pageSha:await contextualPageDigest(section,3),boxes:u.boxes.map(({x,y,w,h})=>[x,y,w,h]),neighbors:await contextualUnitNeighbors(doc,section,i+1),sourceReviewSha:review,group}}));}assert.ok(entries.every(Boolean));return {doc,section,entries,pack:await contextualReviewPack(entries)};}
const solve=(entries,doc,options={})=>resolveReviewedSourcePage({entries,doc,section:doc.sections[0],scope,terms:new Map(),options:{maintenanceContext:true},...options});
test('semantic-only rotated/noOverlay reviewed pack is owner-confirmed once, fresh/saved body match, never native paint',async()=>{
 const f=await fixture();assert.ok(f.pack);const raw=JSON.stringify(f.pack);assert.equal(await admitContextualReviewPack({raw,existing:[],confirm:()=>false}),null);let count=0;const accepted=await admitContextualReviewPack({raw,existing:[],confirm:()=>{count++;return true;}});assert.equal(count,1);assert.equal(accepted.length,2);assert.ok(accepted.every(e=>e.association.version===3&&e.association.role==='semantic-contextual'));
 const fresh=await solve(accepted,f.doc);assert.deepEqual([...fresh.values()],examples.map(x=>x[1]));
 const serialized=serializeCorrections(accepted);assert.throws(()=>readCorrections(serialized));const saved=readCorrections(serialized,{contextual:'trusted-local'});const reopened=make();assert.deepEqual([...await solve(saved,reopened).then(m=>m.values())],examples.map(x=>x[1]));
 for(const [i,u] of f.section.units.slice(1,3).entries()){u.tr=examples[i][1];markReviewedContextualNative(u,u.tr);assert.equal(readReviewedContextualNative(u,{section:f.section,edition}),null);}
 const entry=accepted[0],source=new TextEncoder().encode('%PDF-1.7\nsource fixture'),version='f'.repeat(64);assert.equal(boundedScopedSaveWorkerRequest({source,sourceSha:edition,contextualEdition:edition,scopedPage:{pageNumber:1,view:[0,0,612,792],displayRotation:0,rows:[{rowIndex:1,kind:'contextual',original:entry.source,localized:entry.translation,current:entry.translation,boxes:[{x:40,y:180,w:300,h:12}],contextualEntry:entry}]}},version),null);
});
test('atomic context refuses missing/changed members, foreign page/rotation and changed source review digest',async()=>{
 const f=await fixture();assert.equal(await contextualReviewPack(f.entries.slice(0,1)),null);const entries=await admitContextualReviewPack({raw:JSON.stringify(f.pack),existing:[],confirm:()=>true});assert.equal((await solve(entries.slice(0,1),f.doc)).size,0);
 assert.equal((await solve(entries,f.doc,{overridden:u=>u.text===examples[0][0]})).size,0);
 for(const mutate of [d=>d.fileDigest='d'.repeat(64),d=>d.sections[0].view.rotation=0,d=>d.sections[0].units[1].boxes[0].y++,d=>d.sections[0].units[2].text+='changed']){const doc=make();mutate(doc);assert.equal((await solve(entries,doc)).size,0);}
 const altered=structuredClone(entries);altered[0].association.sourceReviewSha='e'.repeat(64);assert.equal((await solve(altered,f.doc)).size,0);
});
test('SOP authenticated page focus carries atomic reviewed semantic group only and resolves without model',async()=>{
 const f=await fixture(),token=await approveSopContextualPack(JSON.stringify(f.pack),()=>true),request={edition,nonce:'c'.repeat(32),id:'d'.repeat(32),mode:'page-focus',page:1};const scoped=await scopeSopContextualPack(token,request);assert.equal(scoped.consent.count,2);const accepted=await admitSopContextualSession({...scoped,request});assert.deepEqual([...await solve(accepted,f.doc).then(m=>m.values())],examples.map(x=>x[1]));assert.equal(await scopeSopContextualPack(token,{...request,page:2}),null);releaseSopContextualPack(token);
});

test('actual final page draft gate rejects partial semantic-only group and saved marker clears generic paint input',async()=>{
 const {enforceSemanticDraftAtomicity,keepSemanticReadingOnly}=await import('../src/private-semantic-reading.mjs');const {readReceipt}=await import('../src/workspace.mjs');
 const group=examples.map(([s,t])=>[sha(s),sha(t)]),base=examples.map(([source,target],i)=>({u:{text:source,tr:target},a:{text:target,semanticOnly:true,semanticBinding:{sourceReviewSha:review,unitSha:group[i][0],targetSha:group[i][1],group}}}));let fallback=0;
 assert.deepEqual(await enforceSemanticDraftAtomicity(base,()=>{assert.fail('complete group replaced');}),base);
 const mixed=[base[0],{...base[1],a:{text:'較新獨立規則',verifiedProcedure:true}}];const resolved=await enforceSemanticDraftAtomicity(mixed,d=>{fallback++;return {...d,a:{text:'重新核對的獨立譯文'}};});assert.equal(fallback,1);assert.equal(resolved[0].a.semanticOnly,undefined);assert.equal(resolved[1].a.text,'較新獨立規則');
 for(const d of base){keepSemanticReadingOnly(d.u);assert.equal(d.u.tr,null);assert.ok(d.a.text.includes('。'));}
 const receipt={label:'page1',lines:examples.map(x=>x[0]),result:examples.map(x=>x[1]),semanticOnly:[true,true]};const reopened=readReceipt([receipt])[0];assert.deepEqual(reopened.semanticOnly,[true,true]);assert.deepEqual(reopened.result,receipt.result);const stale={tr:'stale previous paint'};if(reopened.semanticOnly[0])keepSemanticReadingOnly(stale);assert.equal(stale.tr,null);assert.throws(()=>readReceipt([{...receipt,semanticOnly:[true]}]));
});

test('domain admission rejects a noncanonical bound atom before contextual pack or saved retrieval, and excludes a dormant group atomically',async()=>{
 const source='The alignment system maps wafer die locations before the next operation.',bad='對準系統在下一道作業前建立晶粒位置圖。',good='對準系統在下一道作業前建立晶圓上的晶粒位置圖。';
 const companion=examples[1],section={p:1,view:{rotation:90},units:[unit('Prior independent description.',0),unit(source,1,true),unit(companion[0],2,true),unit('Next independent description.',3)]},doc={fileDigest:edition,sections:[section]},pageSha=await contextualPageDigest(section,3);
 const associations=async(target,group)=>({edition,page:1,rotation:90,pageSha,boxes:[[40,180,300,12]],neighbors:await contextualUnitNeighbors(doc,section,1),sourceReviewSha:review,group});
 const badGroup=[[sha(source),sha(bad)],[sha(companion[0]),sha(companion[1])]],goodGroup=[[sha(source),sha(good)],[sha(companion[0]),sha(companion[1])]];
 assert.equal(await createContextualReviewEntry({scope,source,translation:bad,semanticOnly:true,association:await associations(bad,badGroup)}),null,'reviewed domain atom is required at admission, not only at storage');
 assert.ok(await createContextualReviewEntry({scope,source,translation:good,semanticOnly:true,association:await associations(good,goodGroup)}));
 // Exact old version-3 storage receipt created before the domain filter:
 // no malformed source/geometry/hash is needed to exercise group exclusion.
 const makeOld=async(source,target,i)=>{
  const boxes=section.units[i].boxes.map(({x,y,w,h})=>[x,y,w,h]),neighbors=await contextualUnitNeighbors(doc,section,i),unitSha=sha(source),targetSha=sha(target);
  const bind=[scope,edition,1,90,unitSha,targetSha,pageSha,boxes.map(v=>v.map(x=>Math.round(x*1000))),neighbors,3,'semantic-contextual',review,badGroup];
  const reviewSha=sha(JSON.stringify(bind)),batchSha='c'.repeat(64),approvalSha=sha(JSON.stringify(['paperflow-contextual-reviewed-pack-v1',batchSha,reviewSha,...bind]));
  return {scope,source,translation:target,association:{version:3,state:'owner-approved',role:'semantic-contextual',edition,page:1,rotation:90,unitSha,targetSha,pageSha,reviewSha,boxes,neighbors,sourceReviewSha:review,group:badGroup,batchSha,approvalSha}};
 };
 const old=[await makeOld(source,bad,1),await makeOld(companion[0],companion[1],2)],other={scope:'fab',source:'The calibration station is ready for operation.',translation:'校正站已準備好進行作業。'},raw=JSON.stringify({schema:'paperflow-corrections-v1',items:[other],reviewedSlots:old});
 assert.throws(()=>readCorrections(raw,{contextual:'trusted-local'}));
 assert.deepEqual(readCorrections(raw,{contextual:'trusted-local',dropDormantDomain:true}),[other]);
 assert.equal((await solve(old,doc)).size,0,'stale group cannot reach runtime lookup');
});
