import test from 'node:test';
import assert from 'node:assert/strict';
import {PDFDocument,StandardFonts,PDFName} from 'pdf-lib';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {createHash} from 'node:crypto';
import {getDocument,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {captureScopedNeighborSourceOwner,planScopedNeighborSourceClearance,restoreScopedNeighborSourceClearance} from '../src/scoped-neighbor-source-clearance.mjs';
const rgba=(...v)=>new Uint8ClampedArray(v.flatMap(x=>[x,x,x,255]));
test('transparent source margin must clear unchanged selected original ink, not the changed worker target or foreign source',()=>{
 const before=rgba(84,170,255,110),mounted=rgba(84,170,50,110),clean=rgba(255,255,255,255);
 const args={before,mounted,width:4,height:1,margin:[[0,0,4,1]],selected:[[0,0,3,1]],foreign:[[3,0,4,1]],footprint:(x,y)=>[x,y,x+1,y+1],backing:()=>clean.slice(0,4)};
 // Old transparent source margin leaves both source antialias values.
 const next=planScopedNeighborSourceClearance(args);assert.deepEqual(next.pixels,rgba(255,255,50,110));assert.equal(next.changed,2);assert.deepEqual(mounted,rgba(84,170,50,110));
 assert.equal(planScopedNeighborSourceClearance({...args,foreign:[[1,0,2,1]]}),null);
 assert.equal(planScopedNeighborSourceClearance({...args,backing:()=>null}),null);
 assert.equal(planScopedNeighborSourceClearance({...args,current:()=>false}),null);
 assert.equal(restoreScopedNeighborSourceClearance({owner:{current:()=>true},current:()=>true}),null);
});
test('genuine generated native selected SHOW source and current owner, rejects wrong row and observed stale target',async()=>{
 const pdf=await PDFDocument.create(),p=pdf.addPage([300,200]),font=await pdf.embedFont(StandardFonts.Helvetica);
 p.drawText('Neighbor descender gyp',{x:30,y:130,size:12,font});p.drawText('Foreign next line',{x:30,y:105,size:12,font});
 // Independently embedded actual font, not a hand-authored eligible SHOW.
 // Liberation Sans is provided by the locked PDF.js package.
 await font.embed();const context=pdf.context,dict=context.lookup(font.ref),require=createRequire(import.meta.url),fontBytes=readFileSync(join(dirname(require.resolve('pdfjs-dist/package.json')),'standard_fonts/LiberationSans-Regular.ttf')),fontFile=context.register(context.flateStream(fontBytes,{Length1:fontBytes.length}));
 dict.set(PDFName.of('Subtype'),PDFName.of('TrueType'));dict.set(PDFName.of('BaseFont'),PDFName.of('LiberationSans'));dict.set(PDFName.of('FontDescriptor'),context.register(context.obj({Type:'FontDescriptor',FontName:'LiberationSans',Flags:32,FontBBox:[-665,-325,2000,1040],ItalicAngle:0,Ascent:905,Descent:-212,CapHeight:687,StemV:80,FontFile2:fontFile})));
 const bytes=await pdf.save(),edition=createHash('sha256').update(bytes).digest('hex'),task=getDocument({data:bytes,fontExtraProperties:true});
 try{
  const doc=await task.promise,page=await doc.getPage(1),raw=await page.getTextContent(),list=await page.getOperatorList(),view=page.getViewport({scale:1}),{section}=await extractNativePdfPageText({pg:page,raw,view,p:1,OPS});
  const sections=[section],ownerDoc={fileDigest:edition,sections,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,edition)},unit=section.units[0],box=unit.boxes[0];unit.put('鄰近文字');
  const args={doc:ownerDoc,section,ordinal:0,unit,box,raw,page,list,OPS,view:view.viewBox,annotations:[],current:()=>true};
  const token=captureScopedNeighborSourceOwner(args);assert.ok(token?.current());assert.ok(token.selected.length);assert.ok(token.foreign.length);
  assert.equal(captureScopedNeighborSourceOwner({...args,ordinal:1}),null);
  assert.equal(captureScopedNeighborSourceOwner({...args,box:section.units[1].boxes[0]}),null);
  unit.put('不同目標');assert.equal(token.current(),false);unit.put('鄰近文字');assert.equal(token.current(),false);
 }finally{await task.destroy();}
});
