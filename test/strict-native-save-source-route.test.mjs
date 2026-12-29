import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import catalog from '../src/public-reconstructed-body-catalog.json' with {type:'json'};
import {fo17CompactEdition,prepareFo17CompactMarkerPlan} from '../src/public-fo17-compact-descriptor.mjs';
import {prepareDualBomMarkerPlan} from '../src/public-dual-bom-descriptor.mjs';
const source=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
const method=source.match(/    async hasCurrentStrictNativeSaveRoute[\s\S]*?\n    },\n    nativeNormalPreviewRevision/)?.[0]?.split('\n    nativeNormalPreviewRevision')[0]?.trim().replace(/^async /,'async function ').replace(/,$/,'');
function harness({edition=fo17CompactEdition,section,read,overrides={}}={}){
 const sections=[section??{p:1,view:{rotation:0},units:[]}],result={sections,fileDigest:edition};
 const none=()=>null;
 const bindings={result,sections,inventoryEdition:edition,lazySkeleton:false,hydratedNativePages:new Set(),prepareFo17CompactMarkerPlan,prepareDualBomMarkerPlan,readPublicPrimaryBodyReading:read??none,fo13HostReading:none,fo13Page4HostReading:none,fo13Revisions:new WeakMap(),imageGeometry:new Map(),bindReviewedKlaBoldRow:none,klaBoldRevisions:new WeakMap(),readReviewedContextualNative:none,hitsRaster:()=>false,verifiedNativeHeading:none,documentBuffer:{byteLength:1},telCompositeBytes:2,prepareTelCompositeHostPlan:none,nativePageReviewFor:none,reviewedReplacement:null,reviewedSingletonPages:{hasCurrentSelection:()=>false},reviewedDamagedHosts:{capture:none},atomicPrimaryHostIntent:none,legacyPrimarySingleIntent:none,legacyPrimaryMultiIntent:none,nativeReplacementProducer:none,disjointFitHostIntent:async()=>null,hasPublicTrailingUrlPage:()=>false,preparePublicTrailingUrlHostIntent:async()=>null,...overrides};
 assert.ok(method,'ordinary Save must consult the actual existing private native source route');
 result.hasCurrentStrictNativeSaveRoute=new Function(...Object.keys(bindings),'return ('+method+')')(...Object.values(bindings));
 return result;
}
const operation={current:()=>true};
function markers(){
 const group=catalog.find(g=>g.edition===fo17CompactEdition&&g.page===1).primaryGroups[0],units=Array.from({length:28},()=>({tr:null})),m=new Map();
 for(const r of group.rows)m.set(units[r.index],Object.freeze({group:'public-primary-'+fo17CompactEdition+':1:0',sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,text:r.target,literal:false,primaryOnly:true,sourceOnly:true,paintAuthority:false,ownerApproved:false}));
 return {units,m,section:{p:1,view:{rotation:0,viewBox:[0,0,612,792]},units}};
}
test('exact existing Fo17 strict native marker routes Save without building or rendering a native candidate',async()=>{
 const {units,m,section}=markers(),doc=harness({section,read:u=>m.get(u),overrides:{nativeReplacementProducer:()=>{throw Error('must not dispatch');}}});
 assert.equal(await doc.hasCurrentStrictNativeSaveRoute(operation),true);
 const saved=m.get(units[23]);m.delete(units[23]);assert.equal(await doc.hasCurrentStrictNativeSaveRoute(operation),false);m.set(units[23],saved);
 units[22].tr='changed target';assert.equal(await doc.hasCurrentStrictNativeSaveRoute(operation),false);units[22].tr=null;
 assert.equal(await harness({edition:'a'.repeat(64),section,read:u=>m.get(u)}).hasCurrentStrictNativeSaveRoute(operation),false);
 assert.equal(await doc.hasCurrentStrictNativeSaveRoute({...operation,signal:{aborted:true}}),null);
 assert.equal(await doc.hasCurrentStrictNativeSaveRoute.call({...doc},operation),null);
 doc.fileDigest='0'.repeat(64);assert.equal(await doc.hasCurrentStrictNativeSaveRoute(operation),null);
});
test('ordinary source is visual-draft eligible; only one live native source intent selects strict, async invalidation holds',async()=>{
 assert.equal(await harness().hasCurrentStrictNativeSaveRoute(operation),false);
 assert.equal(await harness({overrides:{atomicPrimaryHostIntent:(_e,_s,_c,routingOnly)=>{assert.equal(routingOnly,true);return {current:()=>true};}}}).hasCurrentStrictNativeSaveRoute(operation),true);
 assert.equal(await harness({overrides:{atomicPrimaryHostIntent:()=>({current:()=>false})}}).hasCurrentStrictNativeSaveRoute(operation),false);
 let live=true;
 assert.equal(await harness({overrides:{disjointFitHostIntent:async(_e,_s,_c,_trace,routingOnly)=>{assert.equal(routingOnly,true);live=false;return {current:()=>true};}}}).hasCurrentStrictNativeSaveRoute({current:()=>live}),null);
});
