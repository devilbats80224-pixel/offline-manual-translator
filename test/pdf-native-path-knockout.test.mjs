import test from 'node:test';
import assert from 'node:assert/strict';
import {PDFDocument,setFillingColor,rgb,pushGraphicsState,popGraphicsState,concatTransformationMatrix,rectangle,fill} from 'pdf-lib';
import {createCanvas} from '@napi-rs/canvas';
import {getDocument,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {pdfNativePathKnockoutFilter,pdfNativePathKnockoutProof} from '../src/pdf-style.mjs';

async function synthetic(duplicate,work){
 const doc=await PDFDocument.create(),p=doc.addPage([200,200]);
 // PDF.js folds the save/transform/rectangle/restore group into one
 // render-time path. The later underline is not moved, but its index drifts.
 // Both paths share the same color, so ink cannot identify the safe path.
 p.pushOperators(setFillingColor(rgb(.2,.3,.7)),pushGraphicsState(),concatTransformationMatrix(1,0,0,1,24,95),rectangle(0,0,12,40),fill(),popGraphicsState(),
  rectangle(44,70,42,1),fill());
 if(duplicate)p.pushOperators(rectangle(44,70,42,1),fill());
 const job=getDocument({data:await doc.save()});
 try{const page=await (await job.promise).getPage(1),parsed=await page.getOperatorList(),source=parsed.fnArray.indexOf(OPS.constructPath,4);
  const context=async(operationsFilter)=>{
   const canvas=createCanvas(200,200),canvasContext=canvas.getContext('2d');
   await page.render({canvas,canvasContext,viewport:page.getViewport({scale:1}),operationsFilter}).promise;
   return (...box)=>canvasContext.getImageData(...box).data;
  };
  const before=await context();
  let actualIndex=-1;
  const plan=pdfNativePathKnockoutFilter(parsed,source,OPS.constructPath);
  const clean=await context((i,ops)=>{const keep=plan.filter(i,ops);if(!keep)actualIndex=i;return keep;});
  await work({source,actualIndex,plan,before,clean,context});
 }finally{await job.destroy();}
}
const within=(before,after)=>pdfNativePathKnockoutProof(before,after,200,200,43,127,44,5);

test('a real synthetic PDF changes render operator indexes without shifting the target vector',async()=>{
 await synthetic(false,async({source,actualIndex,plan,before,clean,context})=>{
  assert.notEqual(actualIndex,source);assert.ok(actualIndex>=0);
  assert.equal(plan.unique(),true);assert.equal(within(before,clean),true);
  // Old parsed-index subtraction cannot remove the real source mark.
  const old=await context(i=>i!==source);
  assert.equal(within(before,old),false);
  const proofWithOutsideChange=await context((i,ops)=>ops.fnArray[i]!==OPS.constructPath);
  assert.equal(within(before,proofWithOutsideChange),false);
 });
});

test('same ink and indistinguishable duplicated native paths cannot authorize a knockout',async()=>{
 await synthetic(true,async({actualIndex,plan,before,clean})=>{
  assert.ok(actualIndex>=0);
  assert.equal(within(before,clean),true,'a visual delta alone cannot distinguish duplicate overlapping marks');
  assert.equal(plan.unique(),false);
 });
});

test('a next row that borrows the same native patch cannot reintroduce a removed stroke',async()=>{
 const {pdfProvedNativeMarkInTile}=await import('../src/pdf-style.mjs');
 const w=60,h=50, page=createCanvas(w,h),out=page.getContext('2d');
 const old={x:8,y:20,width:8,height:2}, fresh={x:30,y:20,width:8,height:2};
 const place=([x,y,wide,high])=>[x,h-y-high,wide,high];
 const rect=r=>[r.x,r.y,r.width,r.height];
 const color='#334cb2';
 out.fillStyle='#fff';out.fillRect(0,0,w,h);
 out.fillStyle=color;out.fillRect(...place(rect(old)));
 const source=createCanvas(w,h),sourceCtx=source.getContext('2d');sourceCtx.drawImage(page,0,0);
 const lowerTile=createCanvas(60,15),ctx=lowerTile.getContext('2d');
 const bottom=11;
 ctx.drawImage(source,...place([0,bottom,w,lowerTile.height]),0,0,w,lowerTile.height);
 const y=50-old.y-1;
 const read=x=>Array.from(out.getImageData(x,y,1,1).data);
 // Removing old and drawing new before compositing the lower row
 // causes that overlapping row to restore the obsolete native vector.
 out.fillStyle='#fff';out.fillRect(...place(rect(old)));
 out.fillStyle=color;out.fillRect(...place(rect(fresh)));
 out.drawImage(lowerTile,0,h-bottom-lowerTile.height);
 assert.deepEqual(read(10),[51,76,178,255]);
 assert.deepEqual(read(32),[255,255,255,255]);
 // Remove only the proven native rule from every borrowed tile and
 // restore its new positions last.
 ctx.fillStyle='#fff';ctx.fillRect(...pdfProvedNativeMarkInTile(old,0,bottom,1,lowerTile.height));
 out.drawImage(lowerTile,0,h-bottom-lowerTile.height);
 out.fillStyle=color;out.fillRect(...place(rect(fresh)));
 assert.deepEqual(read(10),[255,255,255,255]);
 assert.deepEqual(read(32),[51,76,178,255]);
 assert.deepEqual(read(48),[255,255,255,255]);
});
