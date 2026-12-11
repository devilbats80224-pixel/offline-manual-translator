import test from 'node:test';
import assert from 'node:assert/strict';
import {imageTextCandidates} from '../src/ocr-coverage.mjs';
const row=(text,x0,y0,x1,y1,confidence=91)=>({text,bbox:{x0,y0,x1,y1},confidence});
test('OCR picks image labels without counting PDF text, outside regions or nonsense as translated',()=>{
 const result=imageTextCandidates([
  row('SHUTTER SENSOR',15,20,90,30),
  row('Safety Notes',20,51,90,64),
  row('Chamber ready',100,20,160,30),
  row('OVERRIDE',20,32,60,44,55),
  row('---',20,36,60,44),
  row('SHUTTER SENSOR',15,20,90,30)
 ],{imageRegions:[{x:10,y:10,w:80,h:60}],textRegions:[{x:20,y:50,w:70,h:16}]});
 assert.deepEqual(result.labels.map(x=>x.text),['SHUTTER SENSOR']);
 assert.equal(result.rejected.lowConfidence,1);
 assert.equal(result.rejected.textLayer,1);
});
test('image text candidate coordinates are numerically valid and duplicates on distinct photos survive',()=>{
 const result=imageTextCandidates([
  row('A1',10,10,23,20),row('A1',60,10,74,20),row('BAD',1,2,0,5), row('INVALID',NaN,2,60,5)
 ],{imageRegions:[{x:0,y:0,w:29,h:30},{x:50,y:0,w:29,h:30}],textRegions:[]});
 assert.equal(result.labels.length,2);
 assert.equal(result.rejected.invalid,2);
});
