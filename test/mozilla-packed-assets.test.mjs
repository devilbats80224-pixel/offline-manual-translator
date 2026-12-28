import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import {gzipSync} from 'node:zlib';
import {readPackedMozillaAssets} from '../scripts/mozilla-packed-assets.mjs';
const b=Buffer.from('actual independent model asset test bytes'),pin={bytes:b.length,sha256:createHash('sha256').update(b).digest('hex')},pins={'mozilla-model':pin};
const start='<script type="application/octet-stream" data-translation-worker>worker</script>',end='<template data-translation-assets-ready></template>',tag='<script type="application/octet-stream" data-resource="mozilla-model">'+gzipSync(b).toString('base64')+'</script>';
test('only exact packed candidate resource set and hash recovered; no old model or duplicate tag',()=>{
 const p=start+tag+end;assert.deepEqual(readPackedMozillaAssets(p,pins).get('mozilla-model'),b);
 for(const bad of [start+tag+tag+end,start+tag.replace('mozilla-model','onnx-model')+end,start+'foreign'+tag+end,start+end,start+tag+end+end])assert.throws(()=>readPackedMozillaAssets(bad,pins));
 assert.throws(()=>readPackedMozillaAssets(p,{'mozilla-model':{...pin,sha256:'0'.repeat(64)}}));
});
