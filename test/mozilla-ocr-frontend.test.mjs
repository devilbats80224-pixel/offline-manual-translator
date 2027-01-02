import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import {extractPinnedOcrFrontend} from '../scripts/mozilla-ocr-frontend.mjs';
const first='<template data-translation-assets-ready></template>',last='<template data-ocr-assets-ready></template>',body='const test="</script>";',escaped=body.replace(/<\/script/gu,'<\\/script'),sha=createHash('sha256').update(body).digest('hex');
test('exact first OCR frontend after huge app, no recursive regex scan',()=>{
 const huge='<script>'+'x'.repeat(8*1024*1024)+'</script>';
 const doc=huge+first+'\n<script>'+escaped+'</script>'+last;
 assert.equal(extractPinnedOcrFrontend(doc,sha).toString(),body);
 for(const bad of [doc.replace(first,''),doc.replace(first,first+first),doc.replace(escaped,'foreign'),doc.replace(first,first+'<p>foreign</p>')])assert.throws(()=>extractPinnedOcrFrontend(bad,sha));
});
