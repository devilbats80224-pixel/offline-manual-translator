import test from 'node:test';import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {resolveTrainedMozillaResult} from '../src/trained-mozilla-product-authority.mjs';

test('public fallback and consent deliberately unverified model replies use the exact selected wire',async()=>{
 for(const file of ['public-sentence-fallback-browser.mjs','consented-excerpts-browser.mjs']){
  const source=await readFile(new URL(file,import.meta.url),'utf8');
  const {fixtureTranslationReply}=await import('./fixture-translation-worker-protocol.mjs');
  assert.match(source,/await installFixtureTranslationReply\(ctx\)/u);
  const first=source.indexOf('const reply=globalThis.fixtureTranslationReply('),last=source.indexOf('if(reply.handled)',first);
  assert.ok(first>=0&&last>first);
  const response=new Function('m','globalThis',source.slice(first,last)+'return reply.value;');
  const invoke=m=>response(m,{fixtureTranslationReply});
  const text='unverified word sequence',msg={type:'translate',text:'Synthetic sentence',nativeScope:null};
  assert.throws(()=>resolveTrainedMozillaResult(msg.text,text,null),/trained native result unavailable/);
  const actual=invoke(msg);assert.equal(resolveTrainedMozillaResult(msg.text,actual,null),text);assert.equal(actual.exactNativeAction,false);
  assert.equal(invoke({type:'translate',text:msg.text}),text);
  assert.equal(resolveTrainedMozillaResult('Safety check',invoke({type:'translate',text:'Safety check',nativeScope:null}),null),'安全檢查');
  const sources=[msg.text,'Safety check'],native=invoke({type:'translate-batch',sources,nativeScopes:[null,null]});
  assert.deepEqual(native.map((r,i)=>resolveTrainedMozillaResult(sources[i],r,null)),[text,'安全檢查']);assert.ok(native.every(r=>r.exactNativeAction===false&&r.provisional===true));
  assert.deepEqual(invoke({type:'translate-batch',sources}),[{ok:true,target:text},{ok:true,target:'安全檢查'}]);
 }
});
test('streaming fixture interrupts actual model data and leaves the later required model asset unreceived for both engines',async()=>{
 const code=await readFile(new URL('./embedded-model-streaming-browser.mjs',import.meta.url),'utf8'),a=code.indexOf('const marker=name=>'),b=code.indexOf('function aliasCount()',a);assert.ok(a>=0&&b>a);
 const read=new Function('html','assert',code.slice(a,b)+'return {cut,contentAt,chunkEnd,nextAt,modelName,nextName};');
 const tag=(name,data)=>'<script type="application/octet-stream" data-resource="'+name+'" data-resource-index="0">'+data+'</script>';
 for(const [model,next] of [['mozilla-model','mozilla-lex'],['onnx/encoder_model_quantized.onnx','onnx/decoder_model_merged_quantized.onnx']]){
  const body=Buffer.from('<script>const oldName="data-resource=\\\"onnx/encoder_model_quantized.onnx\\\""</script>'+tag(model,'YQ=='.repeat(8))+tag(next,'Yg==')+'<template data-translation-assets-ready></template>');
  const proof=read(body,assert);assert.equal(proof.modelName,model);assert.equal(proof.nextName,next);assert.ok(proof.cut>proof.contentAt&&proof.cut<proof.chunkEnd&&proof.cut<proof.nextAt);assert.equal(body.subarray(0,proof.cut).includes(Buffer.from('data-translation-assets-ready')),false);
  assert.throws(()=>read(Buffer.from(tag(model,'YQ==')),assert),/current packaged model and later required asset/);
 }
});
