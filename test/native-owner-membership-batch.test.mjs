import test from 'node:test';import assert from 'node:assert/strict';
import * as native from '../src/native-item-ownership.mjs';
function fixture(){
 let counted=0;const actual=Array.from({length:80},(_,i)=>({str:'Native source owner '+i,dir:'ltr',transform:[10,0,0,10,30,1300-i*12],width:90,height:10,hasEOL:true,fontName:'F1'}));
 const items=new Proxy(actual,{getOwnPropertyDescriptor(t,k){counted++;return Reflect.getOwnPropertyDescriptor(t,k);}}),raw={items};
 const section={p:1,view:{width:600,height:1400,rotation:0,viewBox:[0,0,600,1400],transform:[1,0,0,-1,0,1400]},units:actual.map(item=>({text:item.str,orig:item.str,boxes:[{...native.nativeLineSourceProjection([item]),noOverlay:false}]}))};
 native.recordNativeItemOwnership(raw,section,new Map(section.units.map((u,i)=>[u.boxes[0],[i]])));
 return {raw,section,actual,reset:()=>{counted=0;},count:()=>counted};
}
test('same synchronous source census verifies all selected owner exact raw hashes once per batch, never per-owner whole census',t=>{
 const x=fixture(),ordinals=Array.from({length:40},(_,i)=>i+2);x.reset();
 const expected=ordinals.map(n=>native.nativeOwnedLineIndicesForPage(x.section,n,x.raw)),repeated=x.count();assert.ok(expected.every(Boolean));
 x.reset();const selected=native.readNativeOwnedLineMembershipBatch(x.section,ordinals,x.raw),batched=x.count();
 assert.ok(selected);assert.deepEqual(ordinals.map(n=>selected.lines.get(n)),expected);
 assert.ok(batched<repeated,JSON.stringify({batched,repeated})); t.diagnostic(JSON.stringify({selectedOwners:ordinals.length,batched,repeated}));
 assert.equal(selected.census.rows.length,80);
 x.actual[ordinals[2]].str+='!';const changed=native.readNativeOwnedLineMembershipBatch(x.section,ordinals,x.raw);assert.equal(changed?.lines.has(ordinals[2]),false);
 const wrong={items:x.raw.items.slice()};assert.equal(native.readNativeOwnedLineMembershipBatch(x.section,ordinals,wrong),null);
 assert.equal(native.readNativeOwnedLineMembershipBatch(x.section,[2,2],x.raw),null);
 x.section.units[3].boxes[0].x++;assert.equal(native.readNativeOwnedLineMembershipBatch(x.section,[2,3],x.raw)?.lines.has(3),false);
});
