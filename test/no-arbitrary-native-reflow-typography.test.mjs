import test from 'node:test';
import assert from 'node:assert/strict';
import {createCanvas} from '@napi-rs/canvas';
import {planAdaptivePdfParagraph} from '../src/pdf-paragraph-reflow.mjs';
import {fitIndependentCountedBomRows} from '../src/native-recovered-line-matching.mjs';
const baseStyle={bold:false,italic:false,ink:'#000000'};
const c=createCanvas(8,8),g=c.getContext('2d');
const measured=(text,size)=>{g.font=size*4+'px sans-serif';const m=g.measureText(text);return {width:m.width/4,left:m.actualBoundingBoxLeft/4,right:m.actualBoundingBoxRight/4,ascent:m.actualBoundingBoxAscent/4,descent:m.actualBoundingBoxDescent/4};};

test('real rendered glyph metrics, not an imposed preferred font floor or character count, decide source-owned reflow',()=>{
 const target='1 個（ea.）', sourceScopes=[[0,0,25,12]],page=[0,0,25,12];
 const p=planAdaptivePdfParagraph({target,sourceScopes,page,nominalSize:12,minSize:10.2,maxCharsPerLine:2,measure:measured,baseStyle,isVacant:()=>false,current:()=>true});
 assert.ok(p);assert.ok(p.size<10.2);assert.equal(p.lines.map(x=>x.text).join(''),target);assert.ok(p.targetScopes.every(q=>q[0]>=0&&q[1]>=0&&q[2]<=25&&q[3]<=12));assert.equal(p.paintAuthority,false);
 const ink=measured(target,p.size);assert.ok(ink.width>0&&ink.ascent+ink.descent>0);
 assert.equal(planAdaptivePdfParagraph({target,sourceScopes,page,nominalSize:12,measure:measured,baseStyle,protectedScopes:[[0,0,25,12]],isVacant:()=>true,current:()=>true}),null);
});
test('counted BOM can use actual source-sized small text without a minimum point floor',()=>{
 const row={b:{h:7},texts:['1 個（ea.）'],W:30,H:12};
 const output=fitIndependentCountedBomRows([row],(s,size,r)=>{const m=measured(s,size);return m.width>0&&m.ascent+m.descent>0&&m.width<r.W&&m.ascent+m.descent<r.H;});
 assert.ok(output);assert.equal(output.selected[0].text,row.texts[0]);assert.ok(output.size<=7);assert.equal(fitIndependentCountedBomRows([row],()=>false),null);
});
test('ordinary/rotated graphical paths use actual glyph fit rather than old fixed width/height and six-point floor',async()=>{
 const {readFile}=await import('node:fs/promises'),{geometryFitSizes}=await import('../src/geometry-fit-sizes.mjs');
 const layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const flat=layout.slice(layout.indexOf('async function replaceFlatOcrLabel'),layout.indexOf('async function replaceRotatedOcrLabel'));
 assert.doesNotMatch(flat,/outsideLegacyFlatSize&&!measuredDraftSize|smallFlatHighProofs|h=8;|h=Math.max\(8/);
 assert.doesNotMatch(layout,/size<6\*pv\.scale|size>=6\*pv\.scale/);
 const width=36,height=14,target='電漿控制';
 const tile=createCanvas(width,height),ctx=tile.getContext('2d');
 ctx.textAlign='center';ctx.textBaseline='middle';let selected=null;
 for(const size of geometryFitSizes(10,{preferred:8,coordinateExtent:Math.max(width,height)})){
  ctx.font=size+'px sans-serif';const m=ctx.measureText(target);
  if(m.width>0&&m.actualBoundingBoxAscent+m.actualBoundingBoxDescent>0&&m.width<=width-6&&m.actualBoundingBoxLeft<=width/2-2&&m.actualBoundingBoxRight<=width/2-2&&m.actualBoundingBoxAscent<=height/2-2&&m.actualBoundingBoxDescent<=height/2-2){selected=size;break;}
 }
 assert.ok(selected);ctx.fillText(target,width/2,height/2);const rgba=ctx.getImageData(0,0,width,height).data;let ink=0;
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){const a=rgba[(y*width+x)*4+3];if(a){ink++;assert.ok(x>0&&x<width-1&&y>0&&y<height-1);}}
 assert.ok(ink>0);
});
