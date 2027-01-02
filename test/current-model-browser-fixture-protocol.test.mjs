import test from 'node:test';import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {resolveTrainedMozillaResult} from '../src/trained-mozilla-product-authority.mjs';

test('public fallback and consent deliberately unverified model replies use the exact selected wire',async()=>{
 for(const file of ['public-sentence-fallback-browser.mjs','consented-excerpts-browser.mjs']){
  const source=await readFile(new URL(file,import.meta.url),'utf8'),first=source.indexOf("if(m?.type==='translate'){"),last=source.indexOf('queueMicrotask',first);
  assert.ok(first>=0&&last>first);const response=new Function('m',source.slice(first,last)+'return value;}') ;
  const text='unverified word sequence',msg={type:'translate',text:'Synthetic sentence',nativeScope:null};
  assert.throws(()=>resolveTrainedMozillaResult(msg.text,text,null),/trained native result unavailable/);
  const actual=response(msg);assert.equal(resolveTrainedMozillaResult(msg.text,actual,null),text);assert.equal(actual.exactNativeAction,false);
  assert.equal(response({type:'translate',text:msg.text}),text);
  assert.equal(resolveTrainedMozillaResult('Safety check',response({type:'translate',text:'Safety check',nativeScope:null}),null),'安全檢查');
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
