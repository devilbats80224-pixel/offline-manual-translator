import test from 'node:test';
import assert from 'node:assert/strict';
import catalog from '../src/public-reconstructed-body-catalog.json' with {type:'json'};
import {dualBomEdition,dualBomCompact,dualBomSourceCells,dualBomCanonicalGroups,prepareDualBomMarkerPlan,prepareVerifiedDualBomCanonicalPlan,dualBomScopedRequestShape,exactDualBomScopedRequest,exactDualBomScopes,dualBomProtectedBand,dualBomProtectedPreview} from '../src/public-dual-bom-descriptor.mjs';
import {boundedScopedSaveWorkerRequest} from '../src/pdf-native-worker-boundary.mjs';
import {dualBomPixelProof} from './public-dual-bom-visual.mjs';
const group=catalog.find(g=>g.edition===dualBomEdition&&g.page===1).primaryGroups;
function fixture(){const units=Array.from({length:30},()=>({tr:null})),markers=new Map();
 for(const [i,g] of group.entries())for(const r of g.rows)markers.set(units[r.index],Object.freeze({group:'public-primary-'+dualBomEdition+':1:'+i,sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,text:r.target,literal:r.literal,primaryOnly:true,sourceOnly:true,paintAuthority:false,ownerApproved:false}));
 const section={p:1,view:{rotation:0,viewBox:[0,0,612,792]},units};
 const args={edition:dualBomEdition,section,read:u=>markers.get(u)};
 return {units,markers,section,args};
}
test('paired compact descriptor request needs every live canonical primary member, without promoting its authority',()=>{
 const {args,units,markers,section}=fixture(),plan=prepareDualBomMarkerPlan(args);
 assert.ok(plan);assert.equal(plan.rows.length,2);assert.equal(plan.retained.length,4);assert.ok(plan.current());
 assert.ok(dualBomCanonicalGroups(group.map((g,i)=>({...g,group:'public-primary-'+dualBomEdition+':1:'+i}))));
 for(const i of [17,18,19,20,21,22]){
  const old=markers.get(units[i]);markers.delete(units[i]);assert.equal(plan.current(),false);assert.equal(prepareDualBomMarkerPlan(args),null);markers.set(units[i],old);
 }
 const old=markers.get(units[19]);markers.set(units[19],Object.freeze({...old,paintAuthority:true}));assert.equal(prepareDualBomMarkerPlan(args),null);markers.set(units[19],old);
 units[22].tr=dualBomCompact;assert.equal(plan.current(),false);units[22].tr=null;
 section.units=units.slice();assert.equal(plan.current(),false);
});
test('exact transport pair refuses foreign edition, partial row, scope/target drift and mixed native candidates',()=>{
 const {args}=fixture(),p={pageNumber:1,displayRotation:0,view:[0,0,612,792],rows:prepareDualBomMarkerPlan(args).rows};
 assert.ok(exactDualBomScopedRequest(dualBomEdition,p));
 const remapped={...p,rows:p.rows.map((r,i)=>({...r,rowIndex:16+i*3}))};
 assert.ok(dualBomScopedRequestShape(dualBomEdition,remapped));
 assert.equal(exactDualBomScopedRequest(dualBomEdition,remapped),false);
 assert.equal(exactDualBomScopedRequest(dualBomEdition,remapped,{current:()=>true,cellOrdinals:[16,19]}),false);
 assert.equal(prepareVerifiedDualBomCanonicalPlan(Object.freeze({}),{edition:dualBomEdition,section:args.section,sections:[args.section]}),null);

 const pdf=new Uint8Array(20);pdf.set([37,80,68,70,45]);
 const version='a'.repeat(64),request={source:pdf,sourceSha:dualBomEdition,scopedPage:p};
 assert.ok(boundedScopedSaveWorkerRequest(request,version));
 for(const m of [{pageNumber:2},{displayRotation:90},{view:[0,0,600,792]},
  {rows:p.rows.slice(0,1)},{rows:p.rows.toReversed()},{rows:[{...p.rows[0],rowIndex:14},p.rows[1]]},
  {rows:[{...p.rows[0],localized:'其他'},p.rows[1]]},
  {rows:[{...p.rows[0],boxes:[{...p.rows[0].boxes[0],x:0}]},p.rows[1]]},
  {rows:[...p.rows,{...p.rows[0],kind:'display'}]}]){
   assert.equal(boundedScopedSaveWorkerRequest({...request,scopedPage:{...p,...m}},version),null);
 }
 assert.equal(boundedScopedSaveWorkerRequest({...request,sourceSha:'a'.repeat(64)},version),null);
 const scopes=dualBomSourceCells().map(c=>c.scope);assert.ok(exactDualBomScopes(scopes));assert.equal(exactDualBomScopes(scopes.toReversed()),false);
});
test('visual witness rejects any protected-band pixel drift and demands both removal and addition in each cell',()=>{
 const before=new Uint8Array(10*10*3).fill(255),after=before.slice(),at=(x,y)=>(y*10+x)*3;
 for(const [x,y] of [[2,2],[2,6]])before.fill(0,at(x,y),at(x,y)+3);
 for(const [x,y] of [[3,2],[3,6]])after.fill(0,at(x,y),at(x,y)+3);
 const args={before,after,width:10,height:10,channels:3,band:[1,1,9,9],masks:[[2,2,5,4],[2,6,5,8]]};
 const proof=dualBomPixelProof(args);
 assert.equal(proof.protectedChanged,0);assert.deepEqual(proof.rows.map(r=>[r.removed,r.added]),[[1,1],[1,1]]);
 after.fill(0,at(6,3),at(6,3)+3);assert.equal(dualBomPixelProof(args).protectedChanged,1);
 assert.equal(dualBomPixelProof({...args,masks:[[2,2,5,7],[2,6,5,8]]}),null);
});

test('host preview veto protects the entire BOM band outside the exact masks',()=>{
 const band=dualBomProtectedBand(),L=Math.floor(band[0]),T=Math.floor(792-band[3]),R=Math.ceil(band[2]),B=Math.ceil(792-band[1]),w=R-L,h=B-T;
 const before=new Uint8Array(w*h*4).fill(255),after=before.slice();
 const viewport={convertToViewportPoint:(x,y)=>[x,792-y]};
 const canvas=data=>({width:612,height:792,getContext:()=>({getImageData:(x,y,W,H)=>{assert.deepEqual([x,y,W,H],[L,T,w,h]);return {data};}})});
 const set=(x,y)=>{const p=((y-T)*w+x-L)*4;after[p]=0;};
 const scope=dualBomSourceCells()[0].scope;
 set(Math.ceil(scope[0])+2,Math.ceil(792-scope[3])+2);
 assert.equal(dualBomProtectedPreview(canvas(before),canvas(after),viewport),true);
 set(L+1,T+1);
 assert.equal(dualBomProtectedPreview(canvas(before),canvas(after),viewport),false);
});
