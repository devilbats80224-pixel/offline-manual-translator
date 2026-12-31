import test from 'node:test';
import assert from 'node:assert/strict';
import {pdfEmphasisPlan} from '../src/pdf-style.mjs';

const normal={bold:false,italic:false},bold={bold:true,italic:false};
const source='6.8.4 Select Start Chamber pump down. Chamber will pump down. When complete it';
const target='6.8.4 選取 開始腔室抽真空（Start Chamber pump down）。腔室開始抽真空。完成後，';
const runs=[
 {text:'6.8.4',...normal},{text:'Select',...normal},
 {text:'Start Chamber pump down',...bold},{text:'.',...normal},
 {text:'Chamber will pump down. When complete it',...normal}
];
test('original UI control text retained in parentheses can carry the actual source emphasis without a fixed translated sentence',()=>{
 const expected={base:normal,spans:[{target:'Start Chamber pump down',...bold}]};
 assert.deepEqual(pdfEmphasisPlan(runs,target,{source,singleLine:true}),expected);
 assert.deepEqual(pdfEmphasisPlan(runs,target.replace('選取 開始腔室抽真空','選擇腔室抽真空'),{source,singleLine:true}),expected);
 for(const [s,t,r] of [
  [source.replace('Select','Inspect'),target,runs],
  [source,target.replace('Start Chamber pump down','Start Chamber purge'),runs],
  [source,target+'（Start Chamber pump down）',runs],
  [source,target.replace('（Start Chamber pump down）','Start Chamber pump down'),runs],
  [source+' Start Chamber pump down',target,runs],
  [source,target,runs.map(v=>v.bold?{...v,text:'Chamber pump down'}:v)]
 ])assert.equal(pdfEmphasisPlan(r,t,{source:s,singleLine:true}),null);
});
