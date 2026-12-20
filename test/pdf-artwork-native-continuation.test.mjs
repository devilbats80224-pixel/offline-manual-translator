import test from 'node:test';
import assert from 'node:assert/strict';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import {createCanvas} from '@napi-rs/canvas';

const hooks=registerHooks({load(url,context,next){
 if(url.endsWith('.wasm')&&url.includes('/pdfjs-dist/wasm/')){
  return {shortCircuit:true,format:'module',source:'export default Uint8Array.from(Buffer.from('+JSON.stringify(readFileSync(new URL(url)).toString('base64'))+',"base64"))'};
 }
 return next(url,context);
}});
const {openLayout,pipePDF}=await import('../src/layout.mjs');
const {pdfjs}=await import('../src/read.mjs');
hooks.deregister();
function withDeadline(p,ms=5000){
 let id;
 return Promise.race([p,new Promise((_,reject)=>{id=setTimeout(()=>reject(new Error('optional PDF image held ordinary work')),ms);})]).finally(()=>clearTimeout(id));
}

test('missing optional XObject keeps a two-line unknown mark original but cold scan, native preview and full PDF finish',async()=>{
 const image=createCanvas(353,173),ink=image.getContext('2d');
 ink.fillStyle='#fff';ink.fillRect(0,0,353,173);
 ink.fillStyle='#111';ink.fillRect(7,8,18,32);
 ink.font='bold 30px sans-serif';ink.fillText('SYNTHETIC',63,49);ink.fillText('TWO LINES',63,104);
 const doc=await PDFDocument.create(),page1=doc.addPage([440,340]),page2=doc.addPage([440,340]);
 const png=await doc.embedPng(image.toBuffer('image/png')),font=await doc.embedFont(StandardFonts.Helvetica);
 page1.drawImage(png,{x:140,y:178,width:176.5,height:86.5});
 page1.drawText('Native title 1',{x:29,y:292,size:12,font});
 page2.drawText('Native title 2',{x:29,y:292,size:12,font});
 const bytes=await doc.save(),sample=pdfjs.getDocument({...pipePDF(),data:new Uint8Array(bytes)});
 let pending=0,subscriptions=0;
 const paper=globalThis.document,windowBefore=globalThis.window;
 const p=await (await sample.promise).getPage(1);
 const proto=Object.getPrototypeOf(p.objs),has=proto.has,get=proto.get;
 const isOptional=()=>/rasterWordmarkPixels|pdf-optional-artwork\.mjs/u.test(new Error().stack);
 proto.has=function(...args){if(isOptional()){pending++;return false;}return has.apply(this,args);};
 proto.get=function(id,cb,...rest){if(cb&&isOptional()){subscriptions++;return null;}return get.call(this,id,cb,...rest);};
 globalThis.document={createElement(name){assert.equal(name,'canvas');return createCanvas(1,1);}};
 globalThis.window={document:globalThis.document,requestAnimationFrame:setImmediate,cancelAnimationFrame:clearImmediate};
 try{
  const d=await openLayout(new File([bytes],'synthetic-two-line-mark.pdf'),()=>{},{allowOcr:true});
  const results=[];
  await withDeadline(d.scanIllustrations(async()=>[],1,2,(page,data)=>results.push([page,data]),()=>false));
  assert.deepEqual(results.map(([page,data])=>[page,data.imageCount]),[[1,1],[2,0]]);
  assert.equal(results[0][1].wordmark,null);
  assert.match(d.sections[0].units[0].orig,/Native title 1/);
  d.sections[0].units[0].put('New title 1');
  const preview=await withDeadline(d.export([],[],1,[createCanvas(1,1),createCanvas(1,1)]));
  assert.equal(preview.direct,true);assert.equal(preview.nativeRegion.rows.length,1);
  assert.ok(preview.nativeRegion.placements.some(row=>row.translation==='New title 1'));
  assert.equal(preview.layout.some(r=>r.state==='image-text-replaced'),false);

  assert.equal(preview.layout.some(r=>r.state==='image-caption-unplaced'),true);
  const exportAll=await withDeadline(d.export());
  assert.equal(exportAll.laidOutPages,2);
  assert.equal((await PDFDocument.load(await exportAll.blob.arrayBuffer())).getPages().length,2);
  assert.equal(exportAll.layout.some(r=>r.state==='image-text-replaced'),false);
  assert.ok(pending>1);
  assert.equal(subscriptions,0);
  // The same synthetic two-line image, now actually readable, is a known
  // negative shape: dimensions alone must not trigger wordmark output.
  proto.has=has;proto.get=get;
  const ok=[];
  await withDeadline(d.scanIllustrations(async()=>[],1,1,(page,data)=>ok.push([page,data]),()=>false));
  assert.equal(ok[0][1].wordmark,null);
  const different=await withDeadline(d.export());
  assert.equal(different.layout.some(r=>r.state==='image-text-replaced'||r.state==='image-caption-unplaced'),false);
  await d.closeComparison();
 }finally{
  globalThis.document=paper;globalThis.window=windowBefore;
  proto.has=has;proto.get=get;
  await sample.destroy();
 }
});
