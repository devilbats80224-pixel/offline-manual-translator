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

test('preserves readable reference marks but does not turn photo date stamps or random fragments into translated instructions',()=>{
 const result=imageTextCandidates([
  row('a 2007/05/26 16:19',2,2,100,10),
  row('E 7] —',2,12,65,20),
  row('1 N',2,22,45,30),
  row('A1',2,32,36,40),
  row('RF',2,42,28,50),
  row('DEGAS HEATER',2,52,90,60)
 ],{imageRegions:[{x:0,y:0,w:120,h:70}],textRegions:[]});
 assert.deepEqual(result.labels.map(x=>[x.text,x.kind]),[['A1','reference'],['RF','label'],['DEGAS HEATER','label']]);
 assert.equal(result.rejected.unverified,3);
});

test('plans zoomed image crops in page coordinates without re-scanning successfully read images',()=>{
 const detected=[{rect:{x:18,y:20,w:28,h:15}}];
 const crops=planImageCrops([
  {x:0,y:10,w:80,h:90},
  {x:280,y:190,w:130,h:45},
  {x:280,y:190,w:130,h:45}, // repeated PDF image instruction
  {x:50,y:40,w:6,h:10}, // decoration
 ],detected,360,230);
 assert.equal(crops.length,1);
 assert.deepEqual([crops[0].x,crops[0].y,crops[0].w,crops[0].h],[276,186,84,44]);
 assert.ok(crops[0].zoom>1);
 assert.deepEqual(projectOcrRows([row('COIL',24,12,72,36)],crops[0])[0].bbox,{
   x0:276+24/crops[0].zoom,y0:186+12/crops[0].zoom,x1:276+72/crops[0].zoom,y1:186+36/crops[0].zoom
 });
});
import {planImageCrops,planSuspectCrops,projectOcrRows} from '../src/ocr-coverage.mjs';

test('a second faint label in an already recognized image gets a bounded retry crop',()=>{
 const settings={imageRegions:[{x:20,y:10,w:200,h:170}],textRegions:[{x:30,y:135,w:95,h:14}]};
 const s=imageTextCandidates([
  row('CHAMBER',32,30,103,45), row('EXHAUST VALVE',36,100,112,112,48),
  row('PDF HEADER',30,135,110,147,41), row('A DATE MARK',280,100,380,115,40),
 ],settings);
 assert.deepEqual(s.labels.map(x=>x.text),['CHAMBER']);
 const plans=planSuspectCrops(s.suspects,s.labels,320,220);
 assert.equal(plans.length,1);
 assert.deepEqual([plans[0].x,plans[0].y,plans[0].w,plans[0].h],[27,94,94,24]);
 assert.ok(plans[0].zoom>=2);
});
