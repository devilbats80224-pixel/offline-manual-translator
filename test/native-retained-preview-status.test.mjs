import test from 'node:test';
import assert from 'node:assert/strict';
import {historicalBandSourceRemoval,noteRetainedNativePreview} from '../src/native-retained-preview.mjs';
test('historical band accepts exact clean white removal only, not new target ink on removed source',()=>{
 const white=[255,255,255,255],source=[10,10,10,255],bleed=[200,200,200,255];
 assert.equal(historicalBandSourceRemoval(source,white,white,0),true);
 assert.equal(historicalBandSourceRemoval(source,white,bleed,0),false);
 assert.equal(historicalBandSourceRemoval(white,white,white,0),false);
 assert.equal(historicalBandSourceRemoval(source,bleed,bleed,0),false);
});
test('visible preview remains distinct from physical unplaced export and preserves existing nonmatching issues',()=>{
 for(const existing of [false,true]){
 const issue={page:1,state:'unsupported-layout',source:'source',translation:'target'},foreign={...issue,page:2};
 const layout=existing?[issue]:[],overflow=existing?[issue,foreign]:[foreign],nativeRegion={placements:[]};
 noteRetainedNativePreview({layout,overflow,nativeRegion,page:1,ordinal:3,source:'source',translation:'target',boxes:[[1,1,2,2]]});
 assert.equal(overflow.length,2);assert.ok(overflow.includes(foreign));assert.equal(overflow.find(x=>x.page===1).state,'unsupported-layout');assert.equal(overflow.find(x=>x.page===1).previewOnly,true);
 assert.equal(layout.at(-1).state,'preview-only');assert.equal(nativeRegion.placements[0].previewOnly,true);
 }
});
