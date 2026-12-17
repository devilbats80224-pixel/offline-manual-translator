import assert from 'node:assert/strict';
import test from 'node:test';
import {imageTextCandidates} from '../src/ocr-coverage.mjs';

const figure={x:0,y:0,w:600,h:230};
const args={imageRegions:[figure],textRegions:[]};
function row(left,right,options={}){
 const {gap=94,y=55,conf=96}=options;
 const words=[];let at=21;
 for(const [i,group] of [left,right].entries()){
  if(i)at+=gap-4;
  for(const word of group.split(' ')){
   const x0=at,x1=at+word.length*7;at=x1+4;
   words.push({text:word,bbox:{x0,x1,y0:y,y1:y+14},confidence:conf});
  }
 }
 return {text:left+' '+right,confidence:96,bbox:{x0:21,x1:at-4,y0:y,y1:y+14},words};
}
test('two high-confidence graphical captions separated by a figure gutter keep their own direction and box',()=>{
 const src=row('Stage in the scan position','Stage in the loading position');
 const r=imageTextCandidates([src],args);
 assert.deepEqual(r.labels.map(x=>x.text),['Stage in the scan position','Stage in the loading position']);
 const [left,right]=r.labels;
 assert.equal(left.rect.x,src.words[0].bbox.x0);
 assert.equal(left.rect.x+left.rect.w,src.words[4].bbox.x1);
 assert.equal(right.rect.x,src.words[5].bbox.x0);
 assert.equal(right.rect.x+right.rect.w,src.words[9].bbox.x1);
 assert.equal(left.confidence,96);
 assert.equal(right.confidence,96);
});
test('do not guess new captions from body spacing, low-confidence words, or printed measurements',()=>{
 for(const src of [row('Set the valve','to the center',{gap:94}),
    row('Stage in scan position','Stage in loading position',{gap:12}),
    row('Stage in scan position','Stage in loading position',{conf:70}),
    row('Set the distance at','120 nm for the gauge')]){
  const r=imageTextCandidates([src],args);
  assert.equal(r.labels.length,1);
  assert.equal(r.labels[0].text,src.text);
 }
});
test('splitting does not bypass native text exclusion or invent words',()=>{
 const src=row('Stage in the scan position','Stage in the loading position');
 const x=src.words[5].bbox.x0;
 const r=imageTextCandidates([src],{...args,textRegions:[{x,y:55,w:125,h:14}]});
 assert.deepEqual(r.labels.map(x=>x.text),['Stage in the scan position']);
 assert.equal(r.rejected.textLayer,1);
 const bad={...src,words:src.words.slice(1)};
 assert.equal(imageTextCandidates([bad],args).labels[0].text,bad.text);
});
