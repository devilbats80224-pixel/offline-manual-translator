import test from 'node:test';
import assert from 'node:assert/strict';
import {createCanvas} from '@napi-rs/canvas';
import {rasterizeAdaptiveStyledRows,matchesAdaptivePreviewLineContract} from '../src/pdf-adaptive-paragraph-carrier.mjs';
import {scopedCjkGlyphCoverage} from '../src/pdf-native-chinese-carrier.mjs';
import {nativeFigureCaptionFit} from '../src/native-white-island.mjs';
import {planReviewedRoleTargetFlow} from '../src/native-logical-role-physical-candidate.mjs';
import {reviewedNativeEmphasisBoundary} from '../src/native-paragraph-physical-source.mjs';
import {planRecoveredBomPaint} from '../src/pdf-interleaved-bom.mjs';

const scale=4,ctx=createCanvas(1,1).getContext('2d');
const text='測試晶圓';
assert.ok(scopedCjkGlyphCoverage(createCanvas),'actual current non-tofu CJK font coverage');
const font=px=>px+'px sans-serif';
function actualMeasure(value,size){
 ctx.font=font(size*scale);const m=ctx.measureText(value);return {width:m.width/scale,left:m.actualBoundingBoxLeft/scale,right:m.actualBoundingBoxRight/scale,ascent:m.actualBoundingBoxAscent/scale,descent:m.actualBoundingBoxDescent/scale,carrier:m.width/scale};
}
function assertActualVisibleInk(row){
 const {box:[l,b,r,t],placement:p,localized}=row,w=Math.floor((r-l)*scale),h=Math.floor((t-b)*scale),canvas=createCanvas(w,h),c=canvas.getContext('2d');
 c.fillStyle='white';c.fillRect(0,0,w,h);c.fillStyle='black';c.font=font(p.size*scale);c.textBaseline='alphabetic';c.fillText(localized,(p.x-l)*scale,(t-p.y)*scale);
 const pixels=c.getImageData(0,0,w,h).data;let count=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const j=(y*w+x)*4;if(pixels[j]===255&&pixels[j+1]===255&&pixels[j+2]===255)continue;assert.ok(x>0&&x<w-1&&y>0&&y<h-1,'actual glyph must not clip any source scope edge');count++;}
 assert.ok(count>0,'actual painted glyphs are nonempty');
}
test('actual canvas glyph measurement admits authored 6pt and 24pt roles without arbitrary typography floors or caps, while refusing every impossible owned geometry',()=>{
 for(const size of [6,24]){
  const width=Math.ceil(actualMeasure(text,size).width+8),height=Math.ceil(size*2+5),scope=[0,0,width,height],line={scope,placement:{x:0,y:Math.ceil(size*.5+3),size},ink:'#000000',traits:{bold:false,italic:false}};
  const p=planReviewedRoleTargetFlow([{ordinal:0,target:text,lines:[line]}],actualMeasure);assert.ok(p);assert.equal(p.rows[0].placement.size,size);assert.equal(p.rows[0].localized,text);assertActualVisibleInk(p.rows[0]);
  assert.equal(planReviewedRoleTargetFlow([{ordinal:0,target:text,lines:[{...line,scope:[0,0,1,height]}]}],actualMeasure),null,'actual scope cannot admit any glyph beyond its physical edge');
  assert.equal(planReviewedRoleTargetFlow([{ordinal:0,target:text,lines:[line]},{ordinal:1,target:text,lines:[line]}],actualMeasure),null,'foreign owner overlap stays held');
 }
});
test('caption uses actual measured glyph bounds below former 8pt floor and refuses source edge collision',()=>{
 const size=6,px=size*scale,m=actualMeasure(text,size),width=Math.ceil(m.width*scale+12),height=Math.ceil((m.ascent+m.descent)*scale+14),baseline=Math.ceil(m.ascent*scale+6);
 const measure=n=>{const q=actualMeasure(text,n/scale);return Object.fromEntries(['width','left','right','ascent','descent'].map(k=>[k,q[k]*scale]));};
 assert.equal(nativeFigureCaptionFit({width,height,left:4,baseline,pointSize:size,scale},measure),px);
 const narrow=nativeFigureCaptionFit({width:Math.ceil(width*.65),height,left:4,baseline,pointSize:size,scale},measure);assert.ok(narrow>0&&narrow<px);
 assert.equal(nativeFigureCaptionFit({width:6,height,left:4,baseline,pointSize:size,scale},measure),null);
 assert.equal(nativeFigureCaptionFit({width,height,left:4,baseline,pointSize:size,scale},()=>({width:1,left:1000,right:1000,ascent:1,descent:0})),null);
});
test('measured native emphasis gap at authored 6pt and 24pt does not waive ownership/word-edge checks',()=>{
 for(const h of [6,24]){
  const a={text:'X',bounds:[0,0,h,h]},b={text:'TEST',bounds:[h*1.3,0,h*2.8,h]};
  assert.equal(reviewedNativeEmphasisBoundary(a,b,h),true);
  assert.equal(reviewedNativeEmphasisBoundary(a,{...b,bounds:[h,0,h*2.8,h]},h),false);
  assert.equal(reviewedNativeEmphasisBoundary(a,{...b,bounds:[h*1.3,1,h*2.8,h+1]},h),false);
 }
});
test('BOM source-owned grade and descriptor geometry scales with authored type without changing literal IDs or allowing foreign row overlap',()=>{
 const src='• (1) XY930-L 840 Grit Diamond ScrubDISK®',tr='• (1) XY930-L 840 Grit 鑽石研磨盤（Diamond ScrubDISK®）';
 for(const k of [.5,2]){
  const item=(str,size,x,y,width)=>({str,transform:[size*k,0,0,size*k,x*k,y*k],width:width*k,height:size*k});
  const items=[item('• (1) XY930-L',12,30,100,70),item('840',12,108,100,19.6),item('Grit Diamond ScrubDISK',12,131,100,137),item('®',8,268,105.5,6),item('adjacent material',12,61,114.5,149)];
  const box={x:30*k,y:100*k,w:244*k,h:13.5*k,recoveredBom:true,proof:{sourceItemIndices:[0,1,2,3],duplicateOperators:[[31,84],[54,99]]}};
  const plan=planRecoveredBomPaint(box,src,tr,items);assert.ok(plan);assert.ok(plan.body[0]>127.6*k&&plan.body[0]<131*k);assert.equal(plan.tail,'Grit 鑽石研磨盤（ScrubDISK®）');
  assert.equal(planRecoveredBomPaint(box,src,tr.replace('840','960'),items),null);
  assert.equal(planRecoveredBomPaint(box,src,tr,[...items,item('unrelated',12,200,100,20)]),null);
 }
});

test('actual adaptive styled carrier paints verified 4pt and 24pt alpha rows without typography thresholds, preserving optical allocation and exact text/clip gates',async()=>{
 const fontFamily='"PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';
 for(const size of [4,24]){
  const m=createCanvas(8,8).getContext('2d');m.font=(size*4)+'px '+fontFamily;
  const width=Math.max(m.measureText(text).width/4,Array.from(text).reduce((n,ch)=>n+Math.round(m.measureText(ch).width/(size*4)*1000),0)*size/1000),x=3,y=Math.ceil(size*.45+3),scope=[0,0,Math.ceil(width+8),Math.ceil(size*2+8)];
  const run={text,start:0,end:text.length,ink:'#000000',bold:false,italic:false,advance:0,width};
  const row={box:scope,localized:text,placement:{x,y,size},runs:[run]},line={text,start:0,end:text.length,size,runs:[run]};
  assert.ok(matchesAdaptivePreviewLineContract([line],text));
  assert.equal(matchesAdaptivePreviewLineContract([{...line,size:0}],text),false);
  assert.equal(matchesAdaptivePreviewLineContract([{...line,text:text+'錯'}],text),false);
  const paint=rows=>rasterizeAdaptiveStyledRows({rows,createCanvas,current:()=>true,captureAlpha:true,encodePNG:false});
  const actual=await paint([row]);assert.ok(actual&&actual.actualTiles.length===1);const {alpha,width:w,height:h}=actual.actualTiles[0];assert.ok(alpha.some(a=>a>0));
  for(let i=0;i<alpha.length;i++)if(alpha[i]){const xx=i%w,yy=Math.floor(i/w);assert.ok(xx>=2&&xx<w-2&&yy>=2&&yy<h-2);}
  assert.equal(await paint([{...row,box:[0,0,4,scope[3]]}]),null,'visible target cannot be clipped out of its true source scope');
  assert.equal(await paint([{...row,box:[0,0,Number.MAX_SAFE_INTEGER,1000]}]),null,'unrepresentable RGBA geometry must be refused before allocation');
  if(size===4){
   // Actual modest elongated strip exceeds the former 300,000-pixel
   // gate without repeatedly allocating a giant 1000pt square canvas.
   const strip=await paint([{...row,box:[0,0,1000,Math.max(scope[3],20)]}]),tile=strip?.actualTiles[0];
   assert.ok(tile&&tile.width*tile.height>300000,'representable large source scope may paint');
   let visible=0,originalVisible=0;for(const a of alpha)if(a)originalVisible++;
   for(let yy=0;yy<tile.height;yy++)for(let xx=0;xx<tile.width;xx++){
    const a=tile.alpha[yy*tile.width+xx],localY=yy-(tile.height-h),expected=xx<w&&localY>=0&&localY<h?alpha[localY*w+xx]:0;
    assert.equal(a,expected,'same actual authored target ink and untouched enlarged exterior');
    if(a)visible++;
   }
   assert.equal(visible,originalVisible);
  }
  assert.equal(await paint([{...row,placement:{...row.placement,size:Infinity}}]),null);
  assert.equal(await paint([{...row,runs:[{...run,text:text+'錯'}]}]),null,'exact source-approved target cannot be replaced');
 }
});
