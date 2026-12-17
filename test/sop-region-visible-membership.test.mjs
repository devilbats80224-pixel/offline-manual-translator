import assert from 'node:assert/strict';
import test from 'node:test';
import {getDocument,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {createCanvas} from '@napi-rs/canvas';
import {PDFDocument,PDFName,PDFString,StandardFonts} from 'pdf-lib';
import {fileURLToPath} from 'node:url';
import {verifiedPdfRegion} from '../src/sop-region-pdfjs-provider-20261217.mjs';

async function checked({visible=true,overlap=false,reset=true}={}){
 const d=await PDFDocument.create(),p=d.addPage([300,100]),ctx=d.context,f=await d.embedFont(StandardFonts.Helvetica);
 const group=ctx.register(ctx.obj({Type:'OCG',Name:PDFString.of('Synthetic optional illustration')}));
 const member=ctx.register(ctx.obj({Type:'OCMD',OCGs:[group],P:'AnyOn'}));
 d.catalog.set(PDFName.of('OCProperties'),ctx.obj({OCGs:[group],D:{BaseState:visible?'ON':'OFF',Name:PDFString.of('Default view')}}));
 p.node.set(PDFName.of('Resources'),ctx.obj({Font:{F1:f.ref},Properties:{Decor:member}}));
 const row='BT /F1 17 Tf 20 45 Td (OBJECTIVE) Tj 0.081 Tc (:) Tj '+
  (reset?'0 -24 Td (BODY) Tj':'(OTHER) Tj')+' ET\n';
 const graphic='/OC /Decor BDC q 0 0 0.8 rg 24 '+(overlap?48:40)+' 60 2 re f Q EMC\n';
 p.node.set(PDFName.of('Contents'),ctx.register(ctx.flateStream(new TextEncoder().encode(row+graphic))));
 const task=getDocument({data:await d.save(),standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url))});
 try{
  const pdf=await task.promise,page=await pdf.getPage(1),ops=await page.getOperatorList({annotationMode:0}),oc=await pdf.getOptionalContentConfig();
  const x=ops.fnArray.findIndex((n,i)=>n===OPS.beginMarkedContentProps&&ops.argsArray[i][0]==='OC');
  assert.equal(ops.argsArray[x][1].type,'OCMD');
  assert.equal(oc.isVisible(ops.argsArray[x][1]),visible);
  assert.ok(ops.fnArray.includes(OPS.moveText));
  assert.equal(ops.fnArray.filter(n=>n===OPS.showText).length,3,'Split source punctuation and separate text painted by native PDF.js');
  const rect={x:.06,y:.35,w:.44,h:.29};
  const r=await verifiedPdfRegion(page,rect,{OPS,makeCanvas:createCanvas,annotationMode:0,optionalContentConfigPromise:Promise.resolve(oc)});
  if(!r)return null;
  const {target,occupied,base}=r.layers;
  const count=mask=>mask.filter((value,i)=>i%4===3&&value>0).length;
  const protectedBlue=base.data.some((v,i)=>i%4===2&&v>155&&base.data[i-2]<45&&occupied[i+1]>0);
  r.canvas.width=r.canvas.height=0;
  return {source:r.nativeText,ink:count(target),protected:count(occupied),protectedBlue};
 }finally{await task.destroy();}
}

test('matching initial moveText and punctuation pair can isolate text beside a real visible optional layer',async()=>{
 const result=await checked();
 assert.equal(result?.source,'OBJECTIVE:');
 assert.ok(result.ink>150&&result.protected>50&&result.protectedBlue,'Optional blue illustration remains unlike erased source glyphs');
});
test('hidden visibility, overlapping real optional paint, or no following position reset remain refused',async()=>{
 assert.equal(await checked({visible:false}),null);
 assert.equal(await checked({overlap:true}),null);
 assert.equal(await checked({reset:false}),null);
});

async function checkedRelative({lineCap=false,unsafeAdvance=false,overlap=false}={}){
 const d=await PDFDocument.create(),p=d.addPage([300,100]),ctx=d.context,f=await d.embedFont(StandardFonts.Helvetica);
 p.node.set(PDFName.of('Resources'),ctx.obj({Font:{F1:f.ref}}));
 const rows='BT /F1 1 Tf 16 0 0 16 20 72 Tm (Title above) Tj 0 -1.6875 TD (Inspection result) Tj '+
   (unsafeAdvance?'( and next) Tj':'0 -1.6875 Td (Next line) Tj')+' ET\n';
 const graphic=(lineCap?'1 J ':'')+'q 0 0 0.8 rg 24 '+(overlap?'48':'38')+' 60 2 re f Q\n';
 p.node.set(PDFName.of('Contents'),ctx.register(ctx.flateStream(new TextEncoder().encode(rows+graphic))));
 const task=getDocument({data:await d.save(),standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url))});
 try{
  const pdf=await task.promise,page=await pdf.getPage(1),oc=await pdf.getOptionalContentConfig();
  const r=await verifiedPdfRegion(page,{x:.06,y:.36,w:.5,h:.28},{OPS,makeCanvas:createCanvas,annotationMode:0,optionalContentConfigPromise:Promise.resolve(oc)});
  if(!r)return null;
  const value=r.layers&&r.layers.base.data.some((v,i)=>i%4===2&&v>155&&r.layers.base.data[i-2]<45&&r.layers.occupied[i+1]>0)?r.nativeText:null;
  r.canvas.width=r.canvas.height=0;
  return value;
 }finally{await task.destroy();}
}

test('relative line move is bound to the exact transformed native row with a proven following reset',async()=>{
 assert.equal(await checkedRelative(),'Inspection result');
 assert.equal(await checkedRelative({lineCap:true}),'Inspection result');
 assert.equal(await checkedRelative({unsafeAdvance:true}),null);
 assert.equal(await checkedRelative({lineCap:true,overlap:true}),null);
});
