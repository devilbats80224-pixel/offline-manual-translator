import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const layout=readFileSync(new URL('../src/layout.mjs',import.meta.url),'utf8');
const worker=readFileSync(new URL('../node_modules/pdfjs-dist/build/pdf.worker.mjs',import.meta.url),'utf8');
test('all shared host PDF readers choose the same deterministic JPEG decoder before PDF.js memoizes capability',async()=>{
 const opts=Function('EmbeddedPdfBinaryData','return '+layout.match(/export const pipePDF=(\(\)=>\(\{[^\n]+\}\));/)[1])({})();
 assert.equal(opts.isImageDecoderSupported,false);
 // Exercise the installed worker implementation (without a browser or PDF
 // render). Earlier unrelated documents must not poison the cached capability.
 const start=worker.indexOf('class JpegStream extends');
 const source=worker.slice(start),field=source.match(/static #isImageDecoderSupported = [^;]+;/)[0],get=source.match(/static get canUseImageDecoder\(\) \{[^}]+\}/)[0],set=source.match(/static setOptions\(\{[\s\S]*?\}\) \{[^}]+\}/)[0];
 const shadow=Function(worker.match(/function shadow\(obj, prop, value, nonSerializable = false\) \{[\s\S]*?\n\}/)[0]+'; return shadow;')();
 const Jpeg=()=>Function('FeatureTest','ImageDecoder','shadow',`return class {${field}${get}${set}}`)({isImageDecoderSupported:true},{isTypeSupported:async()=>true},shadow);
 const formerlyMixed=Jpeg();formerlyMixed.setOptions({isImageDecoderSupported:true});assert.equal(await formerlyMixed.canUseImageDecoder,true);formerlyMixed.setOptions({isImageDecoderSupported:false});assert.equal(await formerlyMixed.canUseImageDecoder,true,'installed worker caches first decoder capability');
 const canonical=Jpeg();canonical.setOptions(opts);assert.equal(await canonical.canUseImageDecoder,false);canonical.setOptions({...opts,isOffscreenCanvasSupported:false});assert.equal(await canonical.canUseImageDecoder,false);
 assert.match(layout,/openSource:data=>pdfjs\.getDocument\(\{\.\.\.pipePDF\(\),\.\.\.reviewedUIDecoder,data,disableFontFace:false,fontExtraProperties:true\}\)/);
 assert.match(layout,/const renderTask=pdfjs\.getDocument\(\{\.\.\.pipePDF\(\),\.\.\.reviewedUIDecoder,data:/);
});
