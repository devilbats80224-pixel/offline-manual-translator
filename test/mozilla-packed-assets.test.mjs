import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import {gzipSync} from 'node:zlib';
import {readPackedMozillaAssets} from '../scripts/mozilla-packed-assets.mjs';
const b=Buffer.from('actual independent model asset test bytes'),pin={bytes:b.length,sha256:createHash('sha256').update(b).digest('hex')},pins={'mozilla-model':pin};
const start='<script type="application/octet-stream" data-translation-worker>worker</script>',end='<template data-translation-assets-ready></template>',tag='<script type="application/octet-stream" data-resource="mozilla-model">'+gzipSync(b).toString('base64')+'</script>';
test('only exact packed candidate resource set and hash recovered; no old model or duplicate tag',()=>{
 const p=start+tag+end;assert.deepEqual(readPackedMozillaAssets(p,pins).get('mozilla-model'),b);
 for(const bad of [start+tag+tag+end,start+tag.replace('mozilla-model','onnx-model')+end,start+'foreign'+tag+end,start+end,start+tag+end+end])assert.throws(()=>readPackedMozillaAssets(bad,pins));
 assert.throws(()=>readPackedMozillaAssets(p,{'mozilla-model':{...pin,sha256:'0'.repeat(64)}}));
});

test('retained exact package model block followed by independently pinned native font blocks',()=>{
 const faces={},blocks=[];const serif={schema:'reviewed-native-serif-v1',scopeSHA:'a'.repeat(64),faces};
 for(const style of ['Regular','Bold']){
  const body=Buffer.from('actual exact synthetic font '+style),r={bytes:body.length,sha:createHash('sha256').update(body).digest('hex'),alias:'PokadotReviewedTCSerif'+style,weight:style==='Regular'?'400':'700'};faces[style]=r;
  blocks.push('<script type="application/octet-stream" data-native-serif-font="'+style+'" data-native-serif-version="'+serif.schema+'" data-native-serif-scope="'+serif.scopeSHA+'" data-native-serif-alias="'+r.alias+'" data-native-serif-weight="'+r.weight+'" data-native-serif-sha="'+r.sha+'" data-native-serif-bytes="'+r.bytes+'">'+body.toString('base64')+'</script>\n');
 }
 const actual=start+tag+'\n'+blocks.join('')+end;
 assert.deepEqual(readPackedMozillaAssets(actual,pins,serif).get('mozilla-model'),b);
 for(const tail of [blocks.slice().reverse().join(''),blocks[0],blocks.join('')+blocks[1],blocks.join('').replace('data-native-serif-weight="400"','data-native-serif-weight="700"'),blocks[0].replace(/>[A-Za-z0-9+/]/u,'>A')+blocks[1],blocks.join('')+'foreign',tag+blocks.join('')])assert.throws(()=>readPackedMozillaAssets(start+tag+tail+end,pins,serif));
});
