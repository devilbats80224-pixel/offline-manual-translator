import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';

test('actual original and marker observation initializes readback context before render and hashes every returned byte',async()=>{
 const src=await readFile(new URL('../src/pdf-native-browser-transcript.mjs',import.meta.url),'utf8');
 const first=src.indexOf('async function observe('),last=src.indexOf('// Tiny raw marker',first);
 assert.ok(first>=0&&last>first);
 const observe=new Function('transcript','pdfVectorMarks','sha','maxPixels',src.slice(first,last)+'return observe;')(()=>[{text:'synthetic'}],()=>[],async bytes=>createHash('sha256').update(bytes).digest('hex'),1500000);
 for(const marked of [false,true]){
  const order=[],pixels=new Uint8ClampedArray([10,20,30,255,40,50,60,255]);let context,options;
  const canvas={width:2,height:1,getContext(kind,opts){assert.equal(kind,'2d');if(!context){order.push('context');options=opts;context={getImageData(...rect){order.push('read');assert.deepEqual(rect,[0,0,2,1]);return {data:pixels};}};}return context;}};
  const page={rotate:0,view:[0,0,2,1],getViewport:()=>({width:2,height:1}),getOperatorList:async()=>({fnArray:[]}),render({canvas:actual,background}){assert.equal(actual,canvas);assert.equal(background,'white');actual.getContext('2d');order.push('render');return {promise:Promise.resolve()};},getTextContent:async()=>({items:[]}),cleanup(){order.push('cleanup');}};
  const out=await observe({bytes:new Uint8Array([1]),pageNumber:1,open:()=>({promise:Promise.resolve({numPages:1,getPage:async()=>page}),destroy:async()=>{order.push('destroy');}}),createCanvas:()=>canvas,OPS:{},fonts:{},raw:[],marked,note:()=>{}});
  assert.ok(out);assert.deepEqual(options,{willReadFrequently:true});assert.deepEqual(order,['context','render','read','cleanup','destroy']);
  assert.equal(out.ink,createHash('sha256').update(pixels).digest('hex'));assert.deepEqual(out.dimensions,[2,1,[0,0,2,1]]);assert.equal(canvas.width,1);
 }
});
