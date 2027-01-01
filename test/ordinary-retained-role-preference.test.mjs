import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {reviewedLogicalRolePins,reviewedLogicalRoleTargets} from '../src/logical-role-source-pins.mjs';
import {prepareOrdinaryExactRecoveredRoleReading} from '../src/native-split-clip-runtime.mjs';
import pack from '../src/public-draft-result-pack.json' with {type:'json'};
import catalogue from '../src/known-recovered-retained-reading-catalog.json' with {type:'json'};
import {reviewedMemoryOverridePresent} from '../src/reviewed-memory-revalidation.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8'),start=app.indexOf('async function prepareLogicalOwnerPage('),end=app.indexOf('function nativeSplitClipSection(',start);
const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
test('actual retained Fo14 and TEL approved source pins route ordinary single reading ahead of bundled role only without active owner/correction',async()=>{
 const execute=new AsyncFunction('j','input','activePrivateEntriesFor','privateEntriesFor','corrections','readSplitClipNativeInput','reviewedMemoryOverride','reviewedMemoryOverridePresent','sourceConflictFor','findScopedCorrection','resolveReviewedLogicalSource','reviewedLogicalRolePin','reviewedLogicalRoleProjection','prepareOrdinaryExactRecoveredRoleReading',app.slice(start,end)+'return prepareLogicalOwnerPage(j,input);');
 for(const [prefix,ordinal,source,target] of [
  ['6b257c08',9,'Application Note for Vacuum Chamber Preventative Maintenance (PM) Procedure','真空腔室預防保養（PM）程序應用說明'],
  ['74e51010',0,'Vacuum Chamber Preventive Maintenance Procedure to Wet Clean TEL OXS Modules','TEL OXS 模組濕式清潔的真空腔室預防保養程序']
 ]){
  const pin=reviewedLogicalRolePins.find(p=>p.edition.startsWith(prefix)&&p.page===2&&p.ordinal===ordinal),d=pack.find(r=>r.rawSHA===pin.edition),units=d.body[1].lines.map(orig=>({orig,text:orig,tr:null})),unit=units[ordinal],section={p:2,units},doc={fileDigest:pin.edition,sections:[{},section],renderComparison(){}},j={doc,docConsumables:{},sessionContextualEntries:[]},token={};
  assert.equal(H(unit.orig),pin.members[0].originalSourceSHA);assert.equal(H(source),pin.members[0].logicalSourceSHA);
  if(prefix==='74e51010')assert.ok(catalogue.records.some(r=>r.slice(0,5).join()=== [pin.edition,2,ordinal,H(unit.orig),H(source)].join()&&r[5]===H(target)));
  const whole=pin.members.length===2?source+' '+units[ordinal+1].orig:source;assert.equal(H(whole),pin.sourceSHA);
  const role={source:whole,members:pin.members.map(m=>({page:2,ordinal:m.ordinal})),target:reviewedLogicalRoleTargets[pin.targetSHA]};
  const scope='fab:document-'+pin.edition,proof={kind:'damaged-ligature',ordinal,source},terms=new Map(),context={};
  // Source-free app selection test uses actual retained source hashes and
  // approved target. The genuine helper on a fabricated token MUST reject;
  // positive native token admission remains the existing original fixture.
  assert.equal(prepareOrdinaryExactRecoveredRoleReading({token,doc,page:2,unit,terms,context,current:()=>true,blocked:()=>false}),null);
  const run=async({ordinary=true,rows=[],corrections=[],denyProof=false,forceWhole=false}={})=>{
   let selected=0,wholeCalls=0,live=true;
   const reservations=ordinary?new Map():null,input={doc,section,byUnit:new Map([[unit,token]]),terms,context,revision:[],readRevision:()=>[],current:()=>live,scope,exactScope:scope,ordinaryRetainedSingles:reservations};
   const result=await execute(j,input,()=>rows,()=>rows,corrections,()=>proof,()=>false,reviewedMemoryOverridePresent,()=>false,(list,scope,source)=>list.find(e=>e.scope===scope&&e.source===source)??null,async()=>{wholeCalls++;return {text:role.target,current:()=>true};},()=>pin,()=>forceWhole?null:role,({blocked,current})=>{
    selected++;if(denyProof||blocked(unit,source)||!current())return null;
    return {source,text:target,targetSHA:H(target),current:()=>current()&&!blocked(unit,source)};
   });
   return {result,reservations,selected,wholeCalls,stop:()=>{live=false;}};
  };
  const fresh=await run();assert.equal(fresh.result.size,0);assert.equal(fresh.reservations.get(unit)?.targetSHA,H(target));assert.equal(fresh.selected,1);assert.equal(fresh.wholeCalls,0);
  fresh.stop();assert.equal(fresh.reservations.get(unit).current(),false);
  for(const opt of [{ordinary:false},{denyProof:true},{forceWhole:true},{rows:[{scope,source:whole,translation:role.target,association:{version:2,edition:pin.edition,page:2}}]},{corrections:[{scope,source:whole,translation:'自訂'}]},{rows:Array.from({length:2},()=>({scope,source:whole,translation:role.target,association:{version:2,edition:pin.edition,page:2}}))}]){
   const r=await run(opt);assert.equal(r.reservations?.size??0,0);assert.ok(r.result.has(unit),'existing known role/private hold remains');
  }
  if(pin.members.length===2){const r=await run({corrections:[{scope,source:units[ordinal+1].orig,translation:'自訂'}]});assert.equal(r.reservations.size,0);assert.ok(r.result.has(unit));}
 }
 assert.match(app,/splitClipTechnicalBlocked=\(u,source\)=>ordinaryRetainedSingles\?\.has\(u\)/);
 assert.match(app,/logicalGroupBlocked=u=>ordinaryRetainedSingles\?\.has\(u\)/);
 assert.match(app,/requiredRetainedReading:retainedSingle\?\?null/);
});
