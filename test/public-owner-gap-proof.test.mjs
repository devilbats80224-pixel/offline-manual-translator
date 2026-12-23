import {test} from 'node:test';import assert from 'node:assert/strict';
import {sha} from './public-source-group-proof.mjs';
import {exactOwnerCandidate,corroborateOwner,validateCrop,pngDimensions,countPriorOCRLineMatches} from './public-owner-gap-proof.mjs';
const viewport={width:100,height:100,convertToViewportPoint:(x,y)=>[x,y]};
const item=(text,x,y,w)=>({text,box:[x,y,w,10]});
const target={rawBoxes:[[10,20,35,10],[10,40,30,10]],sourceSHA:sha('Exact source'),sourceLength:12};
const exact=[[item('Exact',10,20,35)],[item('source',10,40,30)]];
test('independent two-box source plus OCR corroborates but never accepts owner or prefix',()=>{
 assert.equal(exactOwnerCandidate(exact,target,viewport).text,'Exact source');
 assert.deepEqual(corroborateOwner(exact,exact,target,viewport,'Exact source'),{nativeExact:true,ocrExact:true,sourceOwnerAccepted:false,semanticAccepted:false,visualAccepted:false});
 assert.equal(corroborateOwner(exact,exact,target,viewport,'Exact different source').ocrExact,false);
 assert.equal(corroborateOwner(exact,exact,target,viewport,'Exact source2').ocrExact,false);
 assert.equal(corroborateOwner(exact,exact,target,viewport,'Exact source Exact source').ocrExact,false);
});
test('foreign owner geometry, missing box, duplicated box, changed digits are held',()=>{
 for(const bad of [[[item('Exact',70,20,35)],[item('source',10,40,30)]],[[item('Exact',10,20,35)]],[...exact,exact[0]],[[item('Exact',10,20,35)],[item('source2',10,40,30)]]])assert.equal(exactOwnerCandidate(bad,target,viewport),null);
});
test('crop validates exact displayed region and PNG dimensions, no larger crop',()=>{
 assert.equal(validateCrop([10,20,30,40],[10,20,30,40],viewport),true);
 assert.equal(validateCrop([10,20,30,40],[10,20,31,40],viewport),false);
 const b=Buffer.alloc(24);Buffer.from([137,80,78,71,13,10,26,10]).copy(b);b.write('IHDR',12);b.writeUInt32BE(30,16);b.writeUInt32BE(40,20);
 assert.deepEqual(pngDimensions(b),[30,40]);assert.equal(pngDimensions(Buffer.alloc(24)),null);
});

test('duplicate prior OCR hashes cannot overcount observed occurrences',()=>{
 assert.equal(countPriorOCRLineMatches(['a','a','b'],['a']),1);
 assert.equal(countPriorOCRLineMatches(['a','a','b'],['a','a','a','b']),3);
});
test('overlapping complete token matches are not unique OCR evidence',()=>{
 const short={rawBoxes:[[10,20,35,10]],sourceSHA:sha('a a'),sourceLength:3};
 const row=[[item('a a',10,20,35)]];
 assert.equal(corroborateOwner(row,row,short,viewport,'a a a').ocrExact,false);
 assert.equal(corroborateOwner(row,row,short,viewport,'a a').ocrExact,true);
});
test('row crop exact 216dpi padding, prior bounds and adjacent rejection',async()=>{
 const {safeRowCrop,nativeOwnerDiagnostic}=await import('./public-owner-gap-proof.mjs');
 const scaled={width:300,height:300,convertToViewportPoint:(x,y)=>[x*3,y*3]};
 const prior=[0,0,300,300],row=[10,20,30,12];
 assert.deepEqual(safeRowCrop(row,[],scaled,prior),{region:[24,54,102,48],marginPixels:6});
 assert.deepEqual(safeRowCrop(row,[[10,33,30,12]],scaled,prior),{region:[27,57,96,42],marginPixels:3});
 assert.equal(safeRowCrop(row,[[10,31,30,12]],scaled,prior),null);
 assert.equal(safeRowCrop(row,[],scaled,[31,60,89,36]),null);
 const pin={rawBoxes:[[10,20,35,10]],sourceSHA:sha('Exact'),sourceLength:5};
 const d=nativeOwnerDiagnostic([[item('Exact',60,20,35)]],pin,viewport);
 assert.equal(d.exact,false);assert.equal(d.singleExactHashCount,1);assert.deepEqual(d.singleExactDeltas,[[50,0,50,0]]);
});

test('row crop proof is distinct and cannot erase original whole-crop failure',async()=>{
 const {summarizeOwnerEvidence}=await import('./public-owner-gap-proof.mjs');
 assert.deepEqual(summarizeOwnerEvidence(5,5,0,5),{wholeCropStatus:'held',rowCropStatus:'pass',success:false});
 assert.deepEqual(summarizeOwnerEvidence(5,5,5,0),{wholeCropStatus:'pass',rowCropStatus:'held',success:false});
 assert.deepEqual(summarizeOwnerEvidence(5,3,5,5),{wholeCropStatus:'held',rowCropStatus:'held',success:false});
 assert.deepEqual(summarizeOwnerEvidence(5,5,5,5),{wholeCropStatus:'pass',rowCropStatus:'pass',success:true});
});
