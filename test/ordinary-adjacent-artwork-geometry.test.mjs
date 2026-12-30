import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {getDocument} from 'pdfjs-dist/legacy/build/pdf.mjs';
import * as artwork from '../src/ordinary-adjacent-wordmark-visual.mjs';
import {rotatedOrdinaryRawDisplayRect} from '../src/ordinary-rotated-preview-source.mjs';
import * as completion from '../src/ordinary-visual-completion.mjs';
const fixture=process.env.ORDINARY_CURRENT_FOOTER_FIXTURES;
test('actual Fo03 italic source occupancy uses full authored font parallelogram rather than rejecting unrelated source geometry',{skip:!fixture},async()=>{
 const task=getDocument({data:new Uint8Array(await readFile(fixture+'/foamtec-03.pdf')),disableFontFace:true,useSystemFonts:true});
 try{const page=await(await task.promise).getPage(1),raw=await page.getTextContent(),v=page.getViewport({scale:1.5});
  const sheared=raw.items.filter(x=>x.str?.trim()&&!rotatedOrdinaryRawDisplayRect(x,v));assert.deepEqual(sheared.map(x=>x.str),['High','Precision PM Technique']);
  for(const item of sheared){const bounds=artwork.ordinaryAdjacentProtectedTextRect(item,v,raw.styles),[a,b,c,d,e,f]=item.transform,style=raw.styles[item.fontName],factor=item.width/Math.hypot(a,b);
   assert.ok(bounds);
   for(const u of [0,factor])for(const w of [style.descent,style.ascent]){
    const [x,y]=v.convertToViewportPoint(e+a*u+c*w,f+b*u+d*w);assert.ok(x>=bounds[0]-1e-7&&x<=bounds[2]+1e-7&&y>=bounds[1]-1e-7&&y<=bounds[3]+1e-7);
   }
   assert.equal(artwork.ordinaryAdjacentProtectedTextRect(item,v,{}),null);assert.equal(artwork.ordinaryAdjacentProtectedTextRect({...item,dir:'rtl'},v,raw.styles),null);
  }
  assert.ok(raw.items.filter(x=>x.str?.trim()).every(x=>artwork.ordinaryAdjacentProtectedTextRect(x,v,raw.styles)));
 }finally{await task.destroy();}
});
test('closed graphic stage evidence preserves exact first refusal and fit result within bounded trace',()=>{
 for(const stage of ['adjacent-product-source-geometry-held','adjacent-product-target-fit-held','adjacent-product-target-fit-current','adjacent-wordmark-target-backing-held','adjacent-product-committed'])assert.deepEqual(completion.ordinaryVisualStageEvidence({stage,raw:'ignored'},5),{stage,elapsedMs:5});
 assert.notEqual(completion.ordinaryVisualStageEvidence({stage:'adjacent-product-secret-thing'},5)?.stage,'adjacent-product-secret-thing');
 const stages=[];for(let i=0;i<48;i++)completion.appendOrdinaryVisualStageEvidence(stages,{stage:'ordinary-owner-'+i+'-attempted',elapsedMs:i});
 for(const stage of ['adjacent-product-source-geometry-current','adjacent-product-target-fit-held'])completion.appendOrdinaryVisualStageEvidence(stages,{stage,elapsedMs:50});
 for(let i=0;i<100;i++)completion.appendOrdinaryVisualStageEvidence(stages,{stage:'ordinary-owner-'+i+'-attempted',elapsedMs:55+i});
 assert.equal(stages.length,48);assert.ok(stages.some(x=>x.stage==='adjacent-product-source-geometry-current'));assert.ok(stages.some(x=>x.stage==='adjacent-product-target-fit-held'));
});

test('actual glyph mask changes only unoccupied white support, never marks elsewhere in the local rectangle',()=>{
 const width=12,height=12,prior=new Uint8ClampedArray(width*height*4).fill(255),original=prior.slice(),mask=new Uint8ClampedArray(prior.length),out=prior.slice();
 const at=(x,y)=>(y*width+x)*4;
 prior[at(1,1)]=0;original[at(1,1)]=0;prior[at(9,9)+1]=12;
 for(let y=3;y<8;y++)for(let x=3;x<8;x++){const i=at(x,y);mask.set([0,0,0,128],i);}
 const args={prior,original,mask,out,width,height,lines:1};
 assert.deepEqual(artwork.composeAdjacentArtworkInk(args),{counts:[25]});assert.equal(out[at(1,1)],0);assert.equal(out[at(9,9)+1],12);assert.equal(out[at(3,3)],127);
 for(const plane of ['prior','original']){const pixels=args[plane].slice();pixels[at(4,4)]--;assert.deepEqual(artwork.composeAdjacentArtworkInk({...args,[plane]:pixels}),{held:'target-backing'});}
 const edge=mask.slice();edge[at(0,4)+3]=255;assert.deepEqual(artwork.composeAdjacentArtworkInk({...args,mask:edge}),{held:'target-clip'});
});
