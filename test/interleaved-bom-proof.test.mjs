import test from 'node:test';
import assert from 'node:assert/strict';
import {nativeRepeatedBomGlyphs,recoverNativeInterleavedBomRows} from '../src/pdf-interleaved-bom.mjs';

const OPS={setFont:1,setTextMatrix:2,showText:3,setTextRenderingMode:4,transform:5,save:6,restore:7,setGState:8};
const base=(x,y)=>[12,0,0,12,x,y];
function row(y,value,kind,skuDigit='8'){
 return [
  {str:'•',transform:base(50,y),width:5,height:12,fontName:'bullet'},
  {str:'(2',transform:base(66,y),width:11,height:12,fontName:'roman'},
  {str:'2) QA31'+skuDigit+'D',transform:base(71,y),width:57,height:12,fontName:'roman'},
  {str:'D-A',transform:base(120,y),width:18,height:12,fontName:'roman'},
  {str:value+' Grit Diamond Scrub'+kind,transform:base(142,y),width:147,height:12,fontName:'roman'},
 ];
}
const rows=[row(222,'840','PAD'),row(207,'960','BELT','9')];
const stream=rows[0].flatMap((a,i)=>[a,rows[1][i]]);
function opsFor({a=2,b=2,wrong=false,invisible=false,offset=0,transparent=false}={}){
 const fnArray=[OPS.setFont],argsArray=[['roman',1]];
 for(const y of [222,207]){
  for(const [x,s,width,n] of [[71,'2',500,a],[120,wrong?'P':'D',667,b]])for(let i=0;i<n;i++){
   if(invisible&&i===1){fnArray.push(OPS.setTextRenderingMode);argsArray.push([3]);}
   if(transparent&&i===1){fnArray.push(OPS.setGState);argsArray.push([[['ca',0]]]);}
   fnArray.push(OPS.setTextMatrix,OPS.showText);argsArray.push([base(x+(i===1?offset:0),y)],[[{unicode:s,width}]]);
   if(invisible&&i===1){fnArray.push(OPS.setTextRenderingMode);argsArray.push([0]);}
  }
 }
 return {fnArray,argsArray};
}
test('recover physically printed quantities and disjoint row values only from repeated native proof',()=>{
 const witness=nativeRepeatedBomGlyphs(opsFor(),OPS);
 assert.equal(witness.length,4);
 const fixed=recoverNativeInterleavedBomRows(stream,witness);
 assert.deepEqual(fixed.map(x=>x.text),['• (2) QA318D-A 840 Grit Diamond ScrubPAD','• (2) QA319D-A 960 Grit Diamond ScrubBELT']);
 assert.deepEqual(fixed.map(x=>x.indices),[[0,2,4,6,8],[1,3,5,7,9]]);
});
test('a missing duplicate, mismatched glyph or hidden text layer cannot overwrite a rendered row',()=>{
 for(const cfg of [{a:1},{b:1},{wrong:true},{invisible:true},{offset:.4},{transparent:true}]){
  assert.deepEqual(recoverNativeInterleavedBomRows(stream,nativeRepeatedBomGlyphs(opsFor(cfg),OPS)),[],JSON.stringify(cfg));
 }
 // Native rows already follow reading order: avoid moving independently rendered units.
 assert.deepEqual(recoverNativeInterleavedBomRows(rows.flat(),nativeRepeatedBomGlyphs(opsFor(),OPS)),[]);
});

test('an isolated adjacent table column cannot supply a missing grit or product label',()=>{
 const sparse=stream.map((r,i)=>i===8?{...r,transform:base(181,222)}:r);
 assert.deepEqual(recoverNativeInterleavedBomRows(sparse,nativeRepeatedBomGlyphs(opsFor(),OPS)),[]);
});

test('real PDF intake owns just physically proven SKU fragments, not adjacent quantities or text',async()=>{
 const {registerHooks}=await import('node:module');
 const {readFileSync}=await import('node:fs');
 const hooks=registerHooks({load(url,context,next){
  if(url.endsWith('.wasm')&&url.includes('/pdfjs-dist/wasm/'))
   return {shortCircuit:true,format:'module',source:'export default Uint8Array.from(Buffer.from('+JSON.stringify(readFileSync(new URL(url)).toString('base64'))+',"base64"))'};
  return next(url,context);
 }});
 const {openLayout,pipePDF}=await import('../src/layout.mjs');hooks.deregister();
 const [{PDFDocument,StandardFonts},{renderText,glossarySeed,parseGlossary}]=await Promise.all([import('pdf-lib'),import('../src/core.mjs')]);
 async function produce(admit){
  const d=await PDFDocument.create(),page=d.addPage([612,792]);
  const font=await d.embedFont(StandardFonts.Helvetica),size=12,w=s=>font.widthOfTextAtSize(s,size);
  const draw=(text,x,y)=>page.drawText(text,{font,size,x,y});
  draw('Verified synthetic service guide',46,690);
  const good=[{y:560,sku:'QX318D',grade:'840',kind:'DISK',qty:'1'},
              {y:545,sku:'QX319D',grade:'960',kind:'PAD',qty:'2'}];
  for(const row of good){draw('•',50,row.y);draw('(',70,row.y);draw(row.qty,70+w('('),row.y);}
  for(const row of good){const x=70+w('(');draw(row.qty+') '+row.sku.slice(0,-1),x,row.y);draw('D',x+w(row.qty+') '+row.sku.slice(0,-1)),row.y);}
  for(const [i,row] of good.entries()){
   const src='('+row.qty+') '+row.sku;
   const offset=(!admit&&i===1)?1.3:0;
   draw('D-L',70+w(src)-w('D')+offset,row.y);
  }
  for(const row of good)draw(row.grade,70+w('('+row.qty+') '+row.sku+'-L '),row.y);
  for(const row of good)draw('Grit Diamond Scrub'+row.kind,70+w('('+row.qty+') '+row.sku+'-L '+row.grade+' '),row.y);
  draw('Neighbor count (3) XT110 remains on its own line',380,560);
  draw('Technical note stays below the consumables.',48,510);
  return new File([await d.save()],'invented-table.pdf');
 }
 const fixture=await produce(true);
 const d=await openLayout(fixture);
 const rows=d.sections[0].units.filter(u=>u.boxes.some(b=>b.recoveredBom));
 assert.deepEqual(rows.map(x=>x.text),[
  '• (1) QX318D-L 840 Grit Diamond ScrubDISK',
  '• (2) QX319D-L 960 Grit Diamond ScrubPAD',
 ]);
 assert.ok(d.sections[0].units.some(x=>x.text.includes('Neighbor count (3) XT110')));
 assert.ok(d.sections[0].units.some(x=>x.text.includes('Technical note stays below the consumables.')));
 for(const [u,name] of rows.map((u,i)=>[u,i===0?'840 Grit 鑽石研磨盤':'960 Grit 鑽石研磨墊'])){
  assert.equal(u.boxes.length,1);
  assert.equal(u.boxes[0].noOverlay,true,'reading proof alone never permits paint');
  assert.ok(u.boxes[0].proof.duplicateOperators.every(ops=>ops.length>=2));
  const out=await renderText(u.text,parseGlossary(glossarySeed),()=>assert.fail('typed BOM label tried model'));
  assert.ok(out.text.includes(name)&&!out.untranslated);
  u.put(out.text);
 }
 const held=await openLayout(await produce(false));
 assert.ok(held.sections[0].units.every(u=>u.boxes.every(b=>!b.recoveredBom)));

 // Read the actual writer output through a fresh PDF.js document. Its
 // dimensions and every pixel outside the two descriptor tiles must match.
 const {createCanvas}=await import('@napi-rs/canvas'),{pdfjs}=await import('../src/read.mjs');
 const old=[globalThis.document,globalThis.window];
 globalThis.document={createElement(tag){
  assert.equal(tag,'canvas');const c=createCanvas(1,1);
  c.toBlob=cb=>{c.encode('png').then(b=>cb(new Blob([b],{type:'image/png'})));};
  return c;
 }};
 globalThis.window={document,requestAnimationFrame:fn=>setTimeout(fn,0),cancelAnimationFrame:clearTimeout};
 try{
  const out=await d.export([],[],1), painted=out.layout.filter(x=>x.kind==='native-bom-description');
  assert.equal(painted.length,2);
  assert.equal(out.overflow.length,0);
  async function raster(file){
   const task=pdfjs.getDocument({...pipePDF(),data:new Uint8Array(await file.arrayBuffer())});
   try{
    const pdf=await task.promise;assert.equal(pdf.numPages,1);
    const page=await pdf.getPage(1),v=page.getViewport({scale:1.5});
    const c=createCanvas(Math.ceil(v.width),Math.ceil(v.height));
    await page.render({canvas:c,viewport:v,background:'white'}).promise;
    return {v,w:c.width,h:c.height,data:c.getContext('2d').getImageData(0,0,c.width,c.height).data};
   }finally{await task.destroy();}
  }
  const a=await raster(fixture),b=await raster(out.blob);
  assert.deepEqual([a.w,a.h],[b.w,b.h]);
  const tiles=painted.map(row=>row.boxes.map(({x,y,width,height})=>{
   const [l,t]=a.v.convertToViewportPoint(x,y+height),[r,bot]=a.v.convertToViewportPoint(x+width,y);
   return [Math.floor(l),Math.floor(t),Math.ceil(r),Math.ceil(bot)];
  }));
  const changes=[0,0];let outside=0;
  for(let i=0;i<a.data.length;i+=4){
   if([0,1,2,3].every(k=>a.data[i+k]===b.data[i+k]))continue;
   const x=(i/4)%a.w,y=Math.floor(i/4/a.w);
   const r=tiles.findIndex(row=>row.some(([l,t,r,b])=>x>=l&&x<r&&y>=t&&y<b));
   if(r<0)outside++;else changes[r]++;
  }
  assert.equal(outside,0);assert.ok(changes.every(x=>x>0));
 }finally{
  for(const [k,v] of ['document','window'].map((k,i)=>[k,old[i]])){if(v===undefined)delete globalThis[k];else globalThis[k]=v;}
 }

});

test('native BOM paint admits only the descriptor gutter and an owned superscript, not a numeric literal or neighboring row',async()=>{
 const {planRecoveredBomPaint,verifyBomPaintPixels}=await import('../src/pdf-interleaved-bom.mjs');
 const items=[
  {str:'• (1) XY930-L',transform:base(30,100),width:70,height:12},
  {str:'840',transform:base(108,100),width:19.6,height:12},
  {str:'Grit Diamond ScrubDISK',transform:base(131,100),width:137,height:12},
  {str:'®',transform:[8,0,0,8,268,105.5],width:6,height:8},
  {str:'adjacent material',transform:base(61,114.5),width:149,height:12},
 ];
 const box={x:30,y:100,w:244,h:13.5,recoveredBom:true,proof:{sourceItemIndices:[0,1,2,3],duplicateOperators:[[31,84],[54,99]]}};
 const source='• (1) XY930-L 840 Grit Diamond ScrubDISK®';
 const tr='• (1) XY930-L 840 Grit 鑽石研磨盤（Diamond ScrubDISK®）';
 const plan=planRecoveredBomPaint(box,source,tr,items);
 assert.ok(plan&&plan.body[0]>127.6&&plan.body[0]<131);
 assert.equal(plan.tail,'Grit 鑽石研磨盤（ScrubDISK®）');
 assert.ok(plan.cap&&plan.cap[0]>266&&plan.cap[1]===plan.body[3]);
 assert.equal(planRecoveredBomPaint(box,source,tr.replace('840','960'),items),null);
 assert.equal(planRecoveredBomPaint(box,source,tr.replace('840 Grit','840 號'),items),null);
 assert.equal(planRecoveredBomPaint(box,source,tr,[...items,{...items[4],transform:base(200,100)}]),null);
 assert.equal(planRecoveredBomPaint(box,source,tr,[...items,{...items[4],transform:base(269,108)}]),null);
 const w=32,h=20,clean=new Uint8ClampedArray(w*h*4).fill(255),before=clean.slice();
 const areas=[[3,4,26,16]],pixel=(buf,x,y,v)=>buf.set([v,v,v,255],(y*w+x)*4);
 for(let y=7;y<12;y++)for(let x=8;x<18;x++)pixel(before,x,y,0);
 assert.equal(verifyBomPaintPixels(before,clean,w,h,areas),true);
 pixel(before,3,6,0);assert.equal(verifyBomPaintPixels(before,clean,w,h,areas),false);
 pixel(before,3,6,255);pixel(clean,9,11,0);assert.equal(verifyBomPaintPixels(before,clean,w,h,areas),false);
});
