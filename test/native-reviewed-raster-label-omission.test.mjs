import test from 'node:test';import assert from 'node:assert/strict';
import {nativeRasterLabelShowIndices,prepareNativeRasterLabelOmission,readNativeRasterLabelOmission,nativeRasterLabelOmissionCurrent} from '../src/native-reviewed-raster-label-omission.mjs';
test('native raster label whole source may use exact adjacent native shows, never foreign or ambiguous',async()=>{
 const scope=[0,0,100,20],source='Example XY',a={i:1,text:'Example ',eligible:true,bounds:[2,2,35,12]},b={i:2,text:'XY',eligible:true,bounds:[36,2,48,12]};
 assert.deepEqual(nativeRasterLabelShowIndices({source,scope,shows:[a,b]}),[1,2]);
 for(const shows of [[a],[a,{...b,text:'X'}],[a,{...b,bounds:[200,2,218,12]}],[a,{...b,eligible:false}],[a,b,{...a,i:3},{...b,i:4}],[a,{...b,i:1}]]){
  assert.equal(nativeRasterLabelShowIndices({source,scope,shows}),null);
 }
 assert.equal(await prepareNativeRasterLabelOmission({token:Object.freeze({}),source:new Uint8Array(42),open(){throw Error('must not open');},OPS:{},current:()=>true}),null);
 assert.equal(readNativeRasterLabelOmission(Object.freeze({}),{}),null);assert.equal(nativeRasterLabelOmissionCurrent(Object.freeze({})),false);
});

test('typed native label uses distinct current preview route and cannot enter Save',async()=>{
 const {readFile}=await import('node:fs/promises');
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8'),carrier=await readFile(new URL('../src/pdf-adaptive-paragraph-carrier.mjs',import.meta.url),'utf8');
 assert.match(app,/reviewedRasterLabel:true,readRasterLabel/u);
 assert.match(layout,/row\.reviewedRasterLabel\?sourceOwnerDocument\.prepareNativeRasterLabelPreview/u);
 assert.match(carrier,/readNativeRasterLabelAdaptiveSource\(args\.sourceToken/u);
 assert.match(carrier,/p\.sourceProof\?\.ownerRole\|\|p\.previewClipped/u);
 assert.match(carrier,/p\.sourceProof\?\.ownerRole!=='reviewed-native-raster-label-v1'/u);
 assert.match(carrier,/deriveAdaptiveParagraphBackdrop/u);assert.match(carrier,/proveAdaptiveParagraphFramesStreaming/u);
});
