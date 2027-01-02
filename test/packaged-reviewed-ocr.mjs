import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {extractPinnedOcrFrontend} from '../scripts/mozilla-ocr-frontend.mjs';
// These exact source pins are the producer's OCR inputs, independent of
// the selected translation engine and the retired ONNX filenames.
export const packagedReviewedOcrPins=Object.freeze({
 'frontend.js':'000c27d9cd0def655f77b36c72a389c0ab13793aa31cb4d7aab56d09c0afbc7e',
 'worker.js':'576b7df7e3393e137e51849357c9adb53fe7ac1bb69bfa06cf3d61520f182c6d',
 'core.js':'eef5f8b2f8e20e150680b20adaec4a60babafee3adbe8a94583c81fee46e8680',
 'eng.gz':'45b4cb346724ac1774f1c36f42f182b887bcdb28ebe63e6fff90ac41f3fcff91',
 'NOTICE.txt':'7920cb52664c4cd1496c4fe4976efc60d957fd2e8286d14140a0b67bdb824713',
});
const first='<template data-translation-assets-ready></template>',last='<template data-ocr-assets-ready></template>';
export function exactReviewedOcrScriptBlock(bytes,pins=packagedReviewedOcrPins){
 const m=bytes.indexOf(first),end=bytes.indexOf(last);
 if(m<0||m!==bytes.lastIndexOf(first)||end<=m||end!==bytes.lastIndexOf(last))throw Error('reviewed OCR exact producer boundary');
 const body=bytes.toString('utf8',m+first.length,end);
 extractPinnedOcrFrontend(first+body+last,pins['frontend.js']);
 const seen=new Set(['frontend.js']);
 for(const entry of body.matchAll(/<script type="application\/octet-stream" data-ocr="([^"]+)">([A-Za-z0-9+/=]+)<\/script>/gu)){
  const [,name,wire]=entry;
  if(seen.has(name)||!Object.hasOwn(pins,name))throw Error('reviewed OCR unexpected or duplicate resource');
  const packed=Buffer.from(wire,'base64');if(packed.toString('base64')!==wire)throw Error('reviewed OCR invalid resource encoding');
  const decoded=name==='eng.gz'?packed:gunzipSync(packed);
  if(createHash('sha256').update(decoded).digest('hex')!==pins[name])throw Error('reviewed OCR source identity mismatch');
  seen.add(name);
 }
 if(seen.size!==Object.keys(pins).length)throw Error('reviewed OCR incomplete resource inventory');
 // The reviewed browser consumer must see the same actual completed OCR
 // package boundary; returning only validated asset tags is still incomplete.
 return body+last;
}
