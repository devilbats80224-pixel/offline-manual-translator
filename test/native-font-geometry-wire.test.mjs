import test from 'node:test';import assert from 'node:assert/strict';
import {boundedNativeWorkerRequest} from '../src/pdf-native-ordinary-worker-request.mjs';
import {disjointFitWireProof} from '../src/pdf-native-disjoint-fit-wire.mjs';
import {atomicPrimaryWireRequest,atomicPrimaryWireProof} from '../src/pdf-native-atomic-primary-wire.mjs';
import {fitMixedNativeMember,mixedCarrierLineReceipt,exactMixedCarrierReadback} from '../src/pdf-native-mixed-member-fit.mjs';
import {boundedSourceSHA256 as hash} from '../src/bounded-source-sha.mjs';
import pack from '../src/public-draft-result-pack.json' with {type:'json'};
import catalogue from '../src/public-reconstructed-body-catalog.json' with {type:'json'};
const version='a'.repeat(64);
test('ordinary request font size follows actual containing source scope, not arbitrary 8–18 points',()=>{
 const source='Wipe down the affected chamber area using a water-dampened HT1234 UltraSOLV sponge',localized='用水沾濕的無塵清潔海綿（UltraSOLV HT1234）擦拭腔室受影響的區域。',[before,after]=localized.split('HT1234');
 const b={text:source.split(' UltraSOLV')[0],x:20,y:50,w:40,h:11},unit={text:source,boxes:[b,{...b,text:'UltraSOLV sponge',y:39}]};
 const plan={pageNumber:1,pageCount:2,source,localized,unit,code:'HT1234',scope:[15,34,280,75],markedPath:20,placement:{x:20,y:50,size:10},segments:[{text:before,role:'body'},{text:'HT1234',role:'markedSku'},{text:after,role:'body'}]};
 const input={source:new TextEncoder().encode('%PDF-1.7\nshape fixture'),sourceSha:version,plan,allPageUnits:[unit]};
 for(const size of [5,22])assert.ok(boundedNativeWorkerRequest({...input,plan:{...plan,placement:{...plan.placement,size}}},version));
 for(const size of [0,-1,100,Infinity])assert.equal(boundedNativeWorkerRequest({...input,plan:{...plan,placement:{...plan.placement,size}}},version),null);
});
test('disjoint receipt accepts geometry-fitting size outside historical font cap, refuses clipping/foreign target',()=>{
 const edition='fc1db5e63dbbd88707c247779d1a218aec441c8764069e7e9646553e3f3d0e1f';
 const b={x:10,y:40,w:160,h:36},row={rowIndex:25,original:'Generic source',localized:'通用內容',boxes:[b]},packet={pageNumber:1,view:[0,0,612,792],displayRotation:0,nativeFit:{revision:1},rows:[row]},sourceScope=[9,30,171,75],placementScope=[9,30,200,76],proof={revision:1,rowIndex:25,sourceSHA:hash(row.original),targetSHA:hash(row.localized),sourceScope,placementScope,placement:{x:10,y:40,size:8},advances:[1000,1000,1000,1000],requiredPx:128,measuredFenceUsed:true,sourceOnly:true,hostAdmitted:false,paintAuthority:false},scopes=[placementScope],proofs=[1,1.5].map(scale=>({scale,removed:[20],written:[20],finalDelta:[20]}));
 for(const size of [5,24])assert.ok(disjointFitWireProof(packet,edition,scopes,proofs,{...proof,placement:{...proof.placement,size}}));
 for(const size of [0,-1,60,Infinity])assert.equal(disjointFitWireProof(packet,edition,scopes,proofs,{...proof,placement:{...proof.placement,size}}),null);
 assert.equal(disjointFitWireProof(packet,edition,scopes,proofs,{...proof,targetSHA:version}),null);
});
test('atomic exact catalogue source/target readback accepts physically fitting alternate scale, rejects overlap',()=>{
 const g=catalogue.find(g=>g.semanticRole==='reticle-unload-ui-pair-v1'),p=pack.find(p=>p.rawSHA===g.edition),section=p.nativeSkeleton[g.page-1],group=g.primaryGroups[0],sources=group.rows.map((r,i)=>({rowIndex:r.index,original:section.units[r.index].orig,localized:r.target,boxes:[{x:10,y:100+i*100,w:400,h:28}]}));
 const packet={pageNumber:g.page,view:[0,0,612,792],displayRotation:0,atomicPrimary:{group:'public-primary-'+g.edition+':'+g.page+':0',revision:1},rows:sources};
 const wire=atomicPrimaryWireRequest(g.edition,packet);assert.ok(wire);
 const small=structuredClone(packet);for(const row of small.rows)row.boxes[0].h=6;assert.ok(atomicPrimaryWireRequest(g.edition,small));
 const multiple=structuredClone(packet);multiple.rows[0].boxes=Array.from({length:4},(_,i)=>({x:10,y:50+i*10,w:400,h:5}));assert.ok(atomicPrimaryWireRequest(g.edition,multiple));
 const overlapMultiple=structuredClone(multiple);overlapMultiple.rows[0].boxes[1]=overlapMultiple.rows[0].boxes[0];assert.equal(atomicPrimaryWireRequest(g.edition,overlapMultiple),null);
 const proofs=[1,1.5].map(scale=>({scale,removed:[20,20],written:[20,20],finalDelta:[20,20]}));
 for(const size of [5,20]){
  const members=sources.map(r=>({rowIndex:r.rowIndex,sourceSHA:hash(r.original),targetSHA:hash(r.localized),scopes:1,boldSpans:1}));
  const lines=sources.map(r=>({rowIndex:r.rowIndex,targetSHA:hash(r.localized),chars:r.localized.length,width:r.localized.length*size*.25,placement:{x:r.boxes[0].x+2,y:r.boxes[0].y+1,size},advances:Array(r.localized.length).fill(250)}));
  const receipt={...packet.atomicPrimary,members,lines,sourceOnly:true,hostAdmitted:false,paintAuthority:false};assert.ok(atomicPrimaryWireProof(packet,g.edition,wire.scopes,proofs,receipt));
  const bad=structuredClone(receipt);bad.lines[0].placement.size=0;assert.equal(atomicPrimaryWireProof(packet,g.edition,wire.scopes,proofs,bad),null);
 }
 const overlap=structuredClone(packet);overlap.rows[1].boxes[0]={...overlap.rows[0].boxes[0]};assert.equal(atomicPrimaryWireRequest(g.edition,overlap),null);
});
test('measured mixed font fits below and above historical caps preserving ordered text, glyph style and actual geometry',()=>{
 const target='完整內容',spans=[{start:0,end:2,bold:true,italic:false}],measure=(text,{bold},size)=>({width:size*.8,left:0,right:size*.65,ascent:size*.7,descent:size*.1});
 for(const size of [5,24]){
  const scopes=[[10,10,200,90]],placements=[{x:10,y:35,size}],f=fitMixedNativeMember({target,spans,scopes,placements,measure});assert.ok(f);assert.equal(f.size,size);assert.equal(f.lines[0].localized,target);assert.equal(f.paintAuthority,false);const l=f.lines[0],r=mixedCarrierLineReceipt(l);assert.ok(r);assert.equal(exactMixedCarrierReadback([target,[size,0,0,size,l.placement.x,l.placement.y],r.width,size],l),true);
  assert.equal(exactMixedCarrierReadback([target,[size,0,0,size,l.placement.x,l.placement.y],r.width+size*.5,size],l),false);
  assert.equal(fitMixedNativeMember({target,spans,scopes,placements:[{...placements[0],size:0}],measure}),null);
 }
});
