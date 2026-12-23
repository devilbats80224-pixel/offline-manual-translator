import {test} from 'node:test';
import assert from 'node:assert/strict';
import {comparePage} from './public-51-output-gate.mjs';
const item=(text,x=0,y=10)=>({text,x,y,w:30,h:10});
test('exact anchor, wrong anchor and unchanged original distinguish searchable from acceptance',()=>{
 const base={page:1,native:[item('Clean valve')],body:{source:['Clean valve'],target:['清潔閥門']},samePageGeometry:true};
 const r=comparePage({...base,output:[item('清潔閥門')]});
 assert.equal(r.placement.searchableAtOriginalAnchor,1);assert.equal(r.nativeVisibleAcceptance,0);assert.equal(r.semanticAcceptance,0);
 assert.equal(comparePage({...base,output:[item('清潔閥門',30)]}).placement.unknown,1);
 assert.equal(comparePage({...base,output:[item('Clean valve')]}).placement.unchangedNativeRegion,1);
});
test('numeric mutation flag, exact numeric literal, English and duplicate native all conservative',()=>{
 const r=comparePage({page:1,native:[item('Use 12 mm'),item('100',0,50),item('Pump',0,60),item('Pump',20,80)],body:{source:['Use 12 mm','100','Pump'],target:['使用 13 mm','100','Pump']}});
 assert.equal(r.reading.screenFlagged,1);assert.equal(r.reading.knownLiteral,1);assert.equal(r.reading.unchangedEnglishCandidate,1);assert.equal(r.nativeBoundItems,2);assert.equal(r.nativeUnboundItems,2);
});
test('OCR and malformed pairing never create native proof',()=>{
 const r=comparePage({page:1,native:[item('Pump')],body:{source:['Pump'],target:[]},ocr:{source:['Pump'],target:['真空幫浦']}});
 assert.equal(r.bodyPaired,false);assert.equal(r.ocrRows,1);assert.equal(r.nativeUnboundItems,1);assert.equal(r.visualCoverage,'unverified');
});

test('duplicate reading line never reuses a sole native occurrence as two owners',()=>{
 const r=comparePage({page:1,native:[item('100')],body:{source:['100','100'],target:['100','100']}});
 assert.equal(r.nativeBoundItems,0);assert.equal(r.reading.knownLiteral,0);
});
