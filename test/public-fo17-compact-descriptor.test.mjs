import {hasExactNativeBomLane} from './public-native-bom-lane-admission.mjs';
import {dualBomEdition} from '../src/public-dual-bom-descriptor.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import catalog from '../src/public-reconstructed-body-catalog.json' with {type:'json'};
import {boundedScopedSaveWorkerRequest,createNativePdfWorkerClient,isNativeWorkerReceipt} from '../src/pdf-native-worker-boundary.mjs';
import {fo17CompactEdition,fo17CompactRequestRows,fo17CompactScopes,exactFo17CompactRequest,exactFo17CompactReply,prepareFo17CompactMarkerPlan} from '../src/public-fo17-compact-descriptor.mjs';
const source=new TextEncoder().encode('%PDF-1.7 small boundary fixture'),out=new TextEncoder().encode('%PDF-1.7 output boundary fixture'),version='a'.repeat(64),H=b=>createHash('sha256').update(b).digest('hex');
const page=()=>({pageNumber:1,displayRotation:0,view:[0,0,612,792],rows:fo17CompactRequestRows()});
const request=()=>({source,sourceSha:fo17CompactEdition,scopedPage:page()});
function markers(){
 const group=catalog.find(g=>g.edition===fo17CompactEdition&&g.page===1).primaryGroups[0],units=Array.from({length:28},()=>({tr:null})),m=new Map();
 for(const r of group.rows)m.set(units[r.index],Object.freeze({group:'public-primary-'+fo17CompactEdition+':1:0',sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,text:r.target,literal:false,primaryOnly:true,sourceOnly:true,paintAuthority:false,ownerApproved:false}));
 return {units,m,section:{p:1,view:{rotation:0,viewBox:[0,0,612,792]},units}};
}
test('Fo17 exact pair source marker, wire and host live fence; no generic fallback',()=>{
 const {units,m,section}=markers(),args={edition:fo17CompactEdition,section,read:u=>m.get(u)},plan=prepareFo17CompactMarkerPlan(args);
 assert.ok(plan?.current());assert.ok(exactFo17CompactRequest(fo17CompactEdition,page()));
 assert.deepEqual(boundedScopedSaveWorkerRequest(request(),version).scopedPage.rows,plan.rows);
 const old=m.get(units[23]);m.delete(units[23]);assert.equal(plan.current(),false);assert.equal(prepareFo17CompactMarkerPlan(args),null);m.set(units[23],old);
 units[22].tr='not primary';assert.equal(plan.current(),false);units[22].tr=null;
 for(const mod of [p=>p.rows.pop(),p=>p.rows.reverse(),p=>p.rows[1]={...p.rows[0]},p=>p.rows[0].targetSHA='0'.repeat(64),p=>p.rows[0].sourceSHA='0'.repeat(64),p=>p.rows[0].extra=true,p=>p.view[0]=1,p=>p.displayRotation=90]){
  const r=request();mod(r.scopedPage);assert.equal(boundedScopedSaveWorkerRequest(r,version),null);
 }
});
function reply(nonce){return {kind:'scoped-reviewed',version,nonce,sourceSha:fo17CompactEdition,pageNumber:1,displayRotation:0,finalSha:H(out),bytes:out.slice(),fo17Compact:true,scopes:fo17CompactScopes(),canonicalRows:fo17CompactRequestRows().map(r=>({index:r.rowIndex,sourceSHA:r.sourceSHA,targetSHA:r.targetSHA})),measuredPoints:[11.5,11.5],sourceOmissionSHA:'b'.repeat(64),proofs:[1,1.5].map(scale=>({scale,removed:[30,30],written:[30,30],finalDelta:[30,30]}))};}
test('Fo17 only nonce-bound exact two scopes/canonical receipt/fit admitted',async()=>{
 assert.ok(exactFo17CompactReply(reply('x')));
 for(const mutate of [r=>r.scopes[0][0]+=1,r=>r.canonicalRows.pop(),r=>r.canonicalRows[0].targetSHA='0'.repeat(64),r=>r.measuredPoints[1]=7.75,r=>r.fo17Compact=false,r=>r.sourceOmissionSHA='wrong',r=>{delete r.proofs[0];},r=>{delete r.proofs[1].written[0];},r=>r.proofs[0].removed[0]=0]){
  const r=reply('x');mutate(r);assert.equal(exactFo17CompactReply(r),false);
 }
 let endpoint,channel;const client=createNativePdfWorkerClient({version,newChannel:()=>channel={port1:{start(){},close(){}},port2:{close(){}}},start:()=>endpoint={postMessage(r){this.req=r;},terminate(){}}});
 const pending=client(request());await Promise.resolve();channel.port1.onmessage({data:reply(endpoint.req.nonce)});
 const receipt=await pending;assert.ok(isNativeWorkerReceipt(receipt)&&receipt.fo17Compact&&exactFo17CompactReply(receipt));
});
test('Fo17 transitive worker and actual Ordinary/SOP test routes stay separately mandatory',async()=>{
 const build=await readFile(new URL('../build.mjs',import.meta.url),'utf8'),workflow=await readFile(new URL('../.github/workflows/verify.yml',import.meta.url),'utf8');
 for(const f of ['public-fo17-compact-descriptor','pdf-native-fo17-partial-omission','pdf-native-fo17-compact-candidate'])assert.ok(build.includes('src/'+f+'.mjs'));
 assert.ok(workflow.includes('native-bom-foam17-ordinary, native-bom-foam17-sop'));
 assert.ok(workflow.indexOf('test/fo17-compact-native-candidate-fixture.mjs')>workflow.lastIndexOf('Verify Traditional Chinese font before native source and browser proofs'));
});


test('actual browser startup admits one complete Fo17 canonical group and retains exact Fo11 pair',async()=>{
 const source=await readFile(new URL('./public-technical-phrase-browser.mjs',import.meta.url),'utf8');
 const startup=source.split('\n').find(line=>line.includes("'expected public technical groups'"));
 assert.ok(startup?.includes('need(')&&startup.includes('isUrl?!!publicTrailingUrlRows(row.sha256):isBom?hasExactNativeBomLane(reconstructedPack,row.sha256,{fo17:isFo17}):isReconstructed?reconstructed.length>0'),'startup must still apply the exact Fo17/BOM predicate and reject incomplete groups after the additional MIT lane');
 // The hosted old guard required two groups in both lanes; the exact
 // public Fo17 edition has one complete group and two distinct rows.
 assert.equal(catalog.some(g=>g.edition===fo17CompactEdition&&g.primaryGroups?.length===2),false);
 assert.equal(hasExactNativeBomLane(catalog,fo17CompactEdition,{fo17:true}),true);
 assert.equal(hasExactNativeBomLane(catalog,dualBomEdition),true);
 assert.equal(hasExactNativeBomLane(catalog,fo17CompactEdition),false);
 assert.equal(hasExactNativeBomLane(catalog,dualBomEdition,{fo17:true}),false);
 assert.equal(hasExactNativeBomLane(catalog,'0'.repeat(64),{fo17:true}),false);
 const mutations=[
  g=>g.primaryGroups[0].rows.pop(),
  g=>g.primaryGroups[0].rows.reverse(),
  g=>g.primaryGroups[0].rows[0].targetSHA='0'.repeat(64),
  g=>g.primaryGroups[0].rows[1].sourceSHA='0'.repeat(64),
  g=>g.primaryGroups.push(g.primaryGroups[0])
 ];
 for(const mutate of mutations){
  const copy=structuredClone(catalog),g=copy.find(x=>x.edition===fo17CompactEdition&&x.page===1);mutate(g);
  assert.equal(hasExactNativeBomLane(copy,fo17CompactEdition,{fo17:true}),false);
 }
 const duplicate=structuredClone(catalog);duplicate.push(duplicate.find(x=>x.edition===fo17CompactEdition&&x.page===1));
 assert.equal(hasExactNativeBomLane(duplicate,fo17CompactEdition,{fo17:true}),false);
});
