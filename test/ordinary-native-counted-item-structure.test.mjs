import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as bom from '../src/pdf-legacy-counted-bom.mjs';
import {pdfSupplyAnchor} from '../src/pdf-style.mjs';
import {planAdaptivePdfParagraph} from '../src/pdf-paragraph-reflow.mjs';
const pack=JSON.parse(readFileSync(new URL('../src/public-draft-result-pack.json',import.meta.url)));
const extract=(id,i)=>{const p=pack.find(x=>x.id===id);return {unit:p.nativeSkeleton[0].units[i],source:p.body[0].lines[i],target:p.body[0].result[i]};};
test('actual Unity ordinal25 native three counted rows require all three distinct physical starts, no text rewrite',()=>{
 const {unit,source,target}=extract('tel-unity-drm',25),read=bom.readNativeCountedItemBoundaries??(()=>null);
 const proof=read({source,target,boxes:unit.boxes});assert.ok(proof?.current);
 assert.deepEqual(proof.breaks,target.matchAll(/ • /gu).toArray().map(x=>x.index+1));
 const scopes=unit.boxes.map(b=>[b.x,b.y-1,b.x+b.w,b.y+b.h]);
 const options={target,sourceScopes:scopes,page:[0,0,612,792],area:[100,125,520,200],nominalSize:13.5,baseStyle:{ink:'#000000',bold:false,italic:false},measure:(s,n)=>({width:[...s].length*n*.48,left:0,right:[...s].length*n*.48,ascent:n*.7,descent:n*.15}),isVacant:()=>true,current:()=>true};
 const plan=planAdaptivePdfParagraph({...options,requiredLineStarts:proof.breaks});assert.ok(plan);
 assert.equal(plan.lines.map(l=>l.text).join(''),target);
 assert.equal(plan.lines.filter(l=>l.text.startsWith('•')).length,3);
 for(const bad of [target.replace('HT1732','HT1733'),target.replace('(15-20)','(15-21)'),target.replace(' • (15-20)',' (15-20)')])assert.equal(read({source,target:bad,boxes:unit.boxes}),null);
 const boxes=structuredClone(unit.boxes);boxes[2].y=boxes[1].y;assert.equal(read({source,target,boxes}),null);
});
test('actual Fo17 same native swab cohort accepts exact range and single-count SKU anchors',()=>{
 for(let i=25;i<=28;i++){const {unit,source,target}=extract('foamtec-17',i),a=pdfSupplyAnchor(unit.boxes[0].styleRuns,source,target);
 assert.equal(a?.code,['HT1700','HT1701','HT1702','HT1714'][i-25]);
 assert.equal(a.wholeRun,true);assert.equal(a.run,2);assert.equal(pdfSupplyAnchor(unit.boxes[0].styleRuns,source,target.replace(a.code,'HT9999')),null);}
});
