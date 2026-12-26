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
 assert.deepEqual(retainedNativePreviewDiagnostic({stage:'target-not-current',recognized:1,candidates:0,targetCurrent:false,raw:'secret'}),{stage:'target-not-current',recognized:1,candidates:0,targetCurrent:false,ownerGeometry:false,exactOwnerLedger:false,procedureCurrent:false,priorStamps:0,hardStamps:0,protectedKind:'unknown'});
});

test('only exact live committed stamp identity changes coarse crop overlap to prior pixel protection',async()=>{
 const {partitionRetainedPreviewStampOwners,retainedPreviewHardConflict,retainedPriorOwnerPixelOverlap}=await import('../src/native-retained-preview.mjs');
 const stamp=[10,20,30,40],box=[10,20,30,40],painted=[box],units=[{orig:'prior',tr:'先前'}],placements=[{rowId:0,source:'prior',translation:'先前',boxes:painted}],receipts=new WeakMap([[stamp,{painted,box}]]),args={stamps:[stamp],receipts,project:q=>q.slice(),placements,units,selectedOrdinal:1};
 const crop=[[25,35,50,55]];assert.equal(retainedPreviewHardConflict(crop,[box],[]),'fixed'); // old held
 const classified=partitionRetainedPreviewStampOwners(args);assert.deepEqual(classified,{hard:[],prior:[box]});
 assert.equal(retainedPreviewHardConflict(crop,[],[{kind:'stamp-unknown',boxes:classified.hard}]),null);
 assert.equal(retainedPriorOwnerPixelOverlap(classified.prior,28,38),true); // actual target/source delta must hold
 assert.equal(retainedPriorOwnerPixelOverlap(classified.prior,31,41),false);
 for(const bad of [{receipts:new WeakMap()},{placements:[{...placements[0],boxes:[box.slice()]}]},{units:[{orig:'prior',tr:'不同'}]},{selectedOrdinal:0},{placements:[placements[0],placements[0]]},{protectedPaint:[box]},{stamps:[stamp,stamp.slice()]}]){
  const r=partitionRetainedPreviewStampOwners({...args,...bad});assert.equal(r.prior.length,0);assert.equal(retainedPreviewHardConflict(crop,[],[{kind:'stamp-unknown',boxes:r.hard}]),'stamp-unknown');
 }
 assert.equal(retainedPreviewHardConflict(crop,[],[{kind:'protected-paint',boxes:[box]}]),'protected-paint');
 assert.equal(retainedPreviewHardConflict(crop,[],[{kind:'halo',boxes:[box]}]),'halo');
 assert.equal(retainedPreviewHardConflict(crop,[],[{kind:'foreign-private-data',boxes:[box]}]),'unknown');
});
