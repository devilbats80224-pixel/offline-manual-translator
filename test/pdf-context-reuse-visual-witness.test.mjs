import test from 'node:test';
import assert from 'node:assert/strict';
import {verifyContextVisual} from './pdf-context-reuse-visual-witness.mjs';
const width=100,height=100,sourceSha='a'.repeat(64),target='用去離子水沖洗遮罩。';
const white=()=>new Uint8ClampedArray(width*height*4).fill(255);
const set=(bytes,x,y)=>bytes.set([0,0,0,255],(y*width+x)*4);
const original=white();set(original,10,20);set(original,11,20);
const fresh=white();set(fresh,10,21);set(fresh,12,21);
const warm=white();set(warm,10,19);set(warm,13,19);set(warm,14,19);
function inputs(after=fresh,changes={}){return {frame:{current:true,edition:sourceSha,page:4,width,height},sourceSha,target,paints:[{phase:'cold',text:target,width:20,height:5,inkChanged:true}],before:original,after,width,height,sourcePage:{height:100,baseline:80,fontSize:5,fontHeight:5},phase:'cold',...changes};}
test('same source and exact target native paint admit different legitimate visible target layouts',async()=>{
 assert.notDeepEqual(fresh,warm);
 assert.equal((await verifyContextVisual(inputs())).ok,true);
 assert.equal((await verifyContextVisual(inputs(warm))).ok,true);
});
test('real untranslated source fallback, missing glyph ink, wrong target and stale source stay red',async()=>{
 assert.equal((await verifyContextVisual(inputs(original))).reason,'source-fallback-or-no-visible-target');
 assert.equal((await verifyContextVisual(inputs(fresh,{paints:[{phase:'cold',text:'錯譯',width:20,height:5,inkChanged:true}]}))).reason,'exact-target-not-painted');
 assert.equal((await verifyContextVisual(inputs(fresh,{paints:[{phase:'cold',text:target,width:20,height:5,inkChanged:false}]}))).reason,'exact-target-not-painted');
 assert.equal((await verifyContextVisual(inputs(fresh,{frame:{current:true,edition:'b'.repeat(64),page:4,width,height}}))).reason,'source-frame');
});
test('unrelated exterior changes are not considered Chinese placement',async()=>{
 const bad=warm.slice();set(bad,10,80);
 assert.equal((await verifyContextVisual(inputs(bad))).reason,'foreign-exterior');
});
