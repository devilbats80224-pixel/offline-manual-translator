import {test} from 'node:test';
import assert from 'node:assert/strict';
import {prepareOwnedOcrContextReadings} from '../src/ocr-closed-context.mjs';
const figure=[0,0,600,500];
const rows=(texts)=>texts.map((text,i)=>({text,kind:'label',confidence:95,rect:{x:20,y:30+i*15,w:450,h:12},box:[20,400-i*15,470,412-i*15],figure:[...figure]}));
test('closed same-image objective and whole final-wipe grammar produce Chinese for every member before inference',()=>{
 const objective=rows(['TO PM THE AMAT EXAMPLE 123 CHAMBER IN AN EFFECTIVE AND TIMELY MANNER, WHILE','IMPROVING PARTICLE PERFORMANCE, TOOL RECOVERY AND MAXIMIZE TOOL UPTIME']);
 const result=prepareOwnedOcrContextReadings(objective,{current:()=>true});
 assert.equal(result.size,2);
 assert.match(result.get(objective[0]).text,/AMAT EXAMPLE 123 Chamber/u);
 assert.match(result.get(objective[1]).text,/復機效率/u);
 const final=rows(['THE USE OF HT5790S MiraWIPES® DURING FINAL WIPE PORTION OF','PROCEDURE IS A CRITICAL STEP TO EFFECTIVELY REMOVING','PARTICLE DEFECTS FROM LAM 1234 METAL ETCH']);
 const q=prepareOwnedOcrContextReadings(final,{current:()=>true});
 assert.equal(q.size,3);
 assert.match(q.get(final[0]).text,/HT5790S MiraWIPES®.*高纖無塵布/u);
 assert.match(q.get(final[2]).text,/LAM 1234.*粒子缺陷/u);
});
test('deny ambiguous adjacency, other figure/column, corrupted source, override, stale and changed numeric scope',()=>{
 const pair=()=>rows(['TO PM THE AMAT DEMO 45 CHAMBER IN AN EFFECTIVE AND TIMELY MANNER, WHILE','IMPROVING PARTICLE PERFORMANCE, TOOL RECOVERY AND MAXIMIZE TOOL UPTIME']);
 for(const mutate of [
  q=>{q[1].figure=[0,0,500,500]},
  q=>{q[1].rect.x=370},
  q=>{q[1].rect.y=100},
  q=>{q[1].text='IMPROVING � PARTICLE PERFORMANCE, TOOL RECOVERY AND MAXIMIZE TOOL UPTIME'},
  q=>{q[1].readingOnly=true},
  q=>{q[1].confidence=65},
  q=>{q.push({...q[1],rect:{...q[1].rect}})},
  q=>{q[1].text+=' IN ONLY 3 MINUTES'}
 ]){const q=pair();mutate(q);assert.equal(prepareOwnedOcrContextReadings(q,{current:()=>true}).size,0);}
 const q=pair();assert.equal(prepareOwnedOcrContextReadings(q,{current:()=>true,overridden:x=>x===q[1]}).size,0);
 let live=true;const map=prepareOwnedOcrContextReadings(q,{current:()=>live});live=false;assert.equal(map.get(q[0]).current(),false);
});
