import assert from 'node:assert/strict';
import test from 'node:test';
import {PDFDocument,StandardFonts,rgb} from 'pdf-lib';
import {createCanvas} from '@napi-rs/canvas';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import {verifiedTwoCaptionTiles} from '../src/pdf-wrapped-caption-tiles.mjs';
const hooks=registerHooks({load(url,c,next){
 if(url.includes('/pdfjs-dist/wasm/')&&url.endsWith('.wasm'))return {shortCircuit:true,format:'module',source:'export default Uint8Array.from(Buffer.from('+JSON.stringify(readFileSync(new URL(url)).toString('base64'))+',"base64"))'};
 return next(url,c);
}});
const {pdfjs}=await import('../src/read.mjs');
hooks.deregister();

test('actual synthetic PDF: only atomic pair, keep vector underline and adjacent figure',async()=>{
 const pdf=await PDFDocument.create(),page=pdf.addPage([260,160]),font=await pdf.embedFont(StandardFonts.Helvetica);
 page.drawText('Fig 4b: old actuator',{x:118,y:80,font,size:10});
 page.drawLine({start:{x:118,y:79},end:{x:145,y:79},color:rgb(0,0,0),thickness:1});
 page.drawText('piston',{x:118,y:66,font,size:10});
 page.drawText('Fig 4a: adjacent',{x:15,y:80,font,size:10});
 const data=await pdf.save(),doc=pdfjs.getDocument({data,useSystemFonts:true});
 try{
  const p=await (await doc.promise).getPage(1),vp=p.getViewport({scale:4}),width=vp.width,height=vp.height;
  const pixels=async mode=>{
   const c=createCanvas(width,height),g=c.getContext('2d');
   await p.render({canvas:c,canvasContext:g,viewport:vp,background:'white',operationsFilter:(i,list)=>{
    const op=list.fnArray[i];
    if(mode==='bare'&&op===pdfjs.OPS.constructPath)return false;
    if((mode==='bare'||mode==='vector')&&op===pdfjs.OPS.showText){
     const value=list.argsArray[i][0].map(g=>g?.unicode??'').join('');
     return value!=='Fig 4b: old actuator'&&value!=='piston';
    }
    return true;
   }}).promise;
   return g.getImageData(0,0,width,height).data;
  };
  const original=await pixels('original'),withoutText=await pixels('vector'),withoutTextOrUnderline=await pixels('bare');
  const tile=(l,t,r,b,text,baseline)=>{
   const c=createCanvas(r-l,b-t),g=c.getContext('2d');g.font='36px sans-serif';g.fillStyle='#151515';g.fillText(text,9,baseline);
   return {l,t,r,b,ink:g.getImageData(0,0,r-l,b-t).data};
  };
  const one=tile(466,280,880,331,'Fig 4b: serviced',35),two=tile(466,340,610,389,'piston',34);
  const args={original,withoutText,withoutTextOrUnderline,width,height,tiles:[one,two],underline:{l:468,t:319,r:584,b:328}};
  const good=verifiedTwoCaptionTiles(args);
  assert.ok(good);
  assert.ok(good.sourceInk.every(n=>n>12)&&good.targetInk.every(n=>n>12)&&good.underlineInk>3);
  const result=new Uint8ClampedArray(original);
  for(let y=0;y<good.h;y++)for(let x=0;x<good.w;x++){
   const i=(y*good.w+x)*4;
   if(good.rgba[i+3])result.set(good.rgba.subarray(i,i+4),((y+good.t)*width+x+good.l)*4);
  }
  let neighbor=0,under=0,external=0;
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
   const i=(y*width+x)*4,within=[one,two].some(s=>x>=s.l&&x<s.r&&y>=s.t&&y<s.b);
   if(!within&&result[i]!==original[i])external++;
   if(x<375&&y>285&&y<331&&result[i]!==original[i])neighbor++;
   if(withoutText[i]!==withoutTextOrUnderline[i]&&result[i]!==withoutText[i])under++;
  }
  assert.deepEqual([external,neighbor,under],[0,0,0]);
  // A one-slot paint leaves printed continuation outside accepted geometry.
  assert.equal(verifiedTwoCaptionTiles({...args,tiles:[one]}),null);
  // Move the upper replacement into the vector underline; the pair must fail.
  const overlaps={...one,ink:new Uint8ClampedArray(one.ink)};
  const idx=((323-one.t)*(one.r-one.l)+490-one.l)*4;
  overlaps.ink[idx+3]=255;
  assert.notEqual(withoutText[(323*width+490)*4],withoutTextOrUnderline[(323*width+490)*4]);
  assert.equal(verifiedTwoCaptionTiles({...args,tiles:[overlaps,two]}),null);
  const colored=new Uint8ClampedArray(original);
  const fakeRed=((one.t+2)*width+one.l+2)*4;
  colored.set([250,20,20,255],fakeRed);
  assert.equal(verifiedTwoCaptionTiles({...args,original:colored}),null);
  const badSource=new Uint8ClampedArray(original);badSource[(294*width+80)*4]^=1;
  assert.equal(verifiedTwoCaptionTiles({...args,original:badSource}),null);
 }finally{await doc.destroy();}
});
