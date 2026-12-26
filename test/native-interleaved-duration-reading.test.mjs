import test from 'node:test';
import assert from 'node:assert/strict';
import {recoverInterleavedDurationReading} from '../src/native-interleaved-duration-reading.mjs';
const raw=(str,x,y,width)=>({str,dir:'ltr',fontName:'InventedFont',transform:[10,0,0,10,x,y],width,height:10});
const items=[raw('Ne',12,100,10),raw('33 minute',120,100,50),raw('ew Proced',17,100,50),raw('es using A',165,100,50),raw('ure:',67,100,20),raw('Atlas L',210,100,35),raw('Lab’s products w',240,100,80),raw('with',315,100,20),raw('DI water',120,88,40)];
const w=(char,x,i)=>({char,x,y:100,font:'InventedFont',size:10,width:5,operatorIndices:[i,i+1000]});
const witnesses=[w('e',17,1),w('e',165,2),w('A',210,3),w('L',240,4),w('w',315,5)];
test('invented interleaved table has unique duplicated source glyph receipts and exact liquid continuation',()=>{
 const r=recoverInterleavedDurationReading(items,witnesses);assert.equal(r?.source,'33 minutes using Atlas Lab’s products with DI water');assert.equal(r.target,'耗時 33 分鐘，使用 Atlas Lab 的產品搭配去離子水。');assert.equal(r.sourceDuration,'33 minutes');assert.equal(r.paintAuthority,false);assert.equal(r.automaticStore,false);
 for(const bad of [witnesses.slice(1),[...witnesses,w('w',315,9)],witnesses.map((a,i)=>i===2?{...a,width:1}:a)])assert.equal(recoverInterleavedDurationReading(items,bad),null);
 for(const bad of [items.slice(0,-1),[...items,raw('Foreign',135,88,20)],items.map((a,i)=>i===8?{...a,str:'IPA'}:a),items.map((a,i)=>i===7?{...a,transform:[10,0,0,10,317,100]}:a),[...items,{...raw('Foreign',150,100,20),fontName:'OtherFont'}]])assert.equal(recoverInterleavedDurationReading(bad,witnesses),null);
});
