import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import {gzipSync} from 'node:zlib';
import {exactReviewedOcrScriptBlock} from './packaged-reviewed-ocr.mjs';
test('reviewed OCR uses exact producer boundaries and source bytes, not retired ONNX tag',()=>{
 const h=b=>createHash('sha256').update(b).digest('hex'),first='<template data-translation-assets-ready></template>',last='<template data-ocr-assets-ready></template>',v={'frontend.js':'const x=1;','worker.js':'worker','core.js':'core','eng.gz':'language','NOTICE.txt':'notice'};
 const pins=Object.fromEntries(Object.entries(v).map(([k,b])=>[k,h(b)])),tags=Object.entries(v).slice(1).map(([name,b])=>'<script type="application/octet-stream" data-ocr="'+name+'">'+(name==='eng.gz'?Buffer.from(b):gzipSync(b)).toString('base64')+'</script>');
 const body='<script>'+v['frontend.js']+'</script>\n'+tags.join('\n'),packageWith=(prefix,b=body)=>Buffer.from(prefix+first+b+last);
 const r3='<script type="application/octet-stream" data-resource="mozilla-wasm">eA==</script>';
 assert.equal(exactReviewedOcrScriptBlock(packageWith(r3),pins),body+last);
 const old='<script type="application/octet-stream" data-resource="onnx/decoder_model_merged_quantized.onnx">eA==</script>';
 assert.equal(exactReviewedOcrScriptBlock(packageWith(old),pins),body+last);
 for(const bad of [packageWith(r3,body.replace(v['frontend.js'],'foreign')),packageWith(r3,body.replace(tags[0],'')),packageWith(r3,body+tags[0]),packageWith(first,body),packageWith(r3,body.replace(tags[2],tags[2].replace(Buffer.from('language').toString('base64'),Buffer.from('foreign').toString('base64'))))])assert.throws(()=>exactReviewedOcrScriptBlock(bad,pins));
});
