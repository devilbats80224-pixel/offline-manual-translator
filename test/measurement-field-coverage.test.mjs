import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText,safeLabels} from '../src/core.mjs';

test('known technical display labels translate and reuse their exact shown values and unit', async()=>{
 const noModel=async()=>{throw Error('verified measurement fields must not go through the model');};
 for(const [input,output] of [
  ['Stylus Radius (um): 200','觸針半徑（um）： 200'],
  ['Point Interval (μm): 0.043609','取樣點間距（μm）： 0.043609'],
  ['Applied Force (mg): 1.00','觸針施力（mg）： 1.00'],
  ['Sampling Rate (Hz): 5000','取樣率（Hz）： 5000'],
  ['Individual Trace (s): 8','單次掃描時間（s）： 8'],
  ['Stylus Radius (µm):','觸針半徑（µm）：'],
  ['Stylus Radius (um): 250','觸針半徑（um）： 250'],
  ['Individual Trace (s):  5','單次掃描時間（s）：  5'],
  ['Point Interval （μm）： ０.０４','取樣點間距（μm）： ０.０４'],
 ]){
  assert.equal(safeLabels(input),output,input);
  assert.equal((await renderText(input,new Map(),noModel)).text,output,input);
 }
});

test('ambiguous OCR or composite rows cannot be accepted as verified label values', async()=>{
 for(const input of [
  'Applied Force (ma): 1.00','Stylus Radius (mm): 200',
  'Histogram | Applied Force (mg): 1.00 v Recommended 2.00',
  'Stylus Radius (um): -200','Sampling Rate (Hz): 5000 then press Start',
  'PointInterval (jm): 0.043609',
 ])assert.equal(safeLabels(input),null,input);
});

test('OCR measurement fields translate only the English label and never reprint a guessed value',async()=>{
 const {imageTextCandidates}=await import('../src/ocr-coverage.mjs');
 const ws=(text,a,b)=>({text,bbox:{x0:a,y0:100,x1:b,y1:113}});
 const raw={text:'Stylus Radius (um): 200',confidence:96,bbox:{x0:20,y0:100,x1:172,y1:113},
   words:[ws('Stylus',20,56),ws('Radius',60,99),ws('(um):',103,131),ws('200',145,172)]};
 const options={imageRegions:[{x:10,y:90,w:200,h:50}],textRegions:[]};
 const [fixed]=imageTextCandidates([raw],options).labels;
 assert.equal(fixed.text,'Stylus Radius (um):');
 assert.deepEqual(fixed.rect,{x:20,y:100,w:111,h:13});
 assert.equal(fixed.readingOnly,undefined);
 const [unproven]=imageTextCandidates([{...raw,words:[]}],options).labels;
 assert.equal(unproven.text,'Stylus Radius (um):');
 assert.equal(unproven.readingOnly,true);
 const [crossed]=imageTextCandidates([{...raw,words:[...raw.words.slice(0,3),ws('200',125,172)]}],options).labels;
 assert.equal(crossed.readingOnly,true);
 assert.equal((await renderText(fixed.text,new Map(),async()=>null)).text,'觸針半徑（um）：');
});

test('crop coordinate mapping preserves independent word boundaries in the original image',async()=>{
 const {projectOcrRows}=await import('../src/ocr-coverage.mjs');
 const raw={bbox:{x0:8,y0:6,x1:28,y1:20},words:[{text:'Label',bbox:{x0:8,y0:6,x1:18,y1:16}}]};
 const [mapped]=projectOcrRows([raw],{x:20,y:30,zoom:2});
 assert.deepEqual(mapped.words[0].bbox,{x0:24,y0:33,x1:29,y1:38});
});
