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
test('passive preview boundary reports only closed stage names',async()=>{
 const {retainedNativePreviewStage}=await import('../src/native-retained-preview.mjs');
 for(const name of ['target-not-current','owner-held','source-owner','protected-owner-overlap','historical-blank-held','proved'])assert.equal(retainedNativePreviewStage(name),name);
 for(const bad of [null,{},'raw-content-or-secret','data:','scope 1 2'])assert.equal(retainedNativePreviewStage(bad),'unknown');
});
test('Fo17-shaped protected source-only markers with null target do not obscure one eligible row',async()=>{
 const {collectRetainedNativePreviewCandidates,retainedNativePreviewDiagnostic}=await import('../src/native-retained-preview.mjs');
 const {readRetainedNativeUltraSolvBom}=await import('../src/supply-labels.mjs');
 const orig='• (5-7) ZX4401 or ZX4402 UltraSOLV® Wipers',tr=readRetainedNativeUltraSolvBom(orig);
 assert.ok(tr);
 const units=[{orig:'Protected primary A',tr:null},{orig:'Protected primary B',tr:null},{orig,tr}];
 const old=units.filter(u=>readRetainedNativeUltraSolvBom(u.orig)===u.tr&&u.tr!==u.orig);
 assert.equal(old.length,3);
 const {recognized,candidates}=collectRetainedNativePreviewCandidates(units);
 assert.deepEqual(recognized.map(x=>x.ordinal),[2]);assert.deepEqual(candidates.map(x=>x.ordinal),[2]);
 assert.equal(collectRetainedNativePreviewCandidates(units.slice(0,2)).candidates.length,0);
 assert.equal(collectRetainedNativePreviewCandidates([...units,{orig,tr:null}]).candidates.length,1);
 assert.equal(collectRetainedNativePreviewCandidates([...units,{orig,tr}]).candidates.length,2);
 assert.deepEqual(retainedNativePreviewDiagnostic({stage:'target-not-current',recognized:1,candidates:0,targetCurrent:false,raw:'secret'}),{stage:'target-not-current',recognized:1,candidates:0,targetCurrent:false,ownerGeometry:false,exactOwnerLedger:false,procedureCurrent:false});
});
