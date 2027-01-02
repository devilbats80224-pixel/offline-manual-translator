import test from 'node:test';import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createCanvas} from '@napi-rs/canvas';
import {readFile} from 'node:fs/promises';
import {PDFDocument,PDFName,degrees} from 'pdf-lib';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {prepareRotatedOrdinarySourcePlan,prepareRotatedOrdinaryVisualPreview} from '../src/ordinary-rotated-preview-source.mjs';
async function originalFixture(source){
 const fontBytes=await readFile(new URL('../node_modules/pdfjs-dist/standard_fonts/LiberationSans-Regular.ttf',import.meta.url)),N=PDFName.of;
 const u=o=>fontBytes.readUInt16BE(o),i=o=>fontBytes.readInt16BE(o),U=o=>fontBytes.readUInt32BE(o);
 const tables=Object.fromEntries(Array.from({length:u(4)},(_,k)=>[fontBytes.toString('ascii',12+k*16,16+k*16),U(20+k*16)]));
 const head=tables.head,hhea=tables.hhea,hmtx=tables.hmtx,cmap=tables.cmap,units=u(head+18),metrics=u(hhea+34),fontScale=n=>Math.round(1000*n/units);
 const record=Array.from({length:u(cmap+2)},(_,k)=>cmap+4+k*8).find(k=>u(k)===3&&u(k+2)===1&&u(cmap+U(k+4))===4);assert.ok(record&&units&&metrics);
 const map=cmap+U(record+4),segments=u(map+6)/2,end=map+14,start=end+segments*2+2,delta=start+segments*2,range=delta+segments*2;
 const glyph=code=>{let k=0;while(k<segments&&code>u(end+k*2))k++;assert.ok(k<segments&&code>=u(start+k*2));const x=u(range+k*2);if(!x)return (code+i(delta+k*2))&65535;const g=u(range+k*2+x+2*(code-u(start+k*2)));return g?(g+i(delta+k*2))&65535:0;};
 const widths=Array.from({length:95},(_,k)=>fontScale(u(hmtx+4*Math.min(glyph(k+32),metrics-1))));
 const pdf=await PDFDocument.create({updateMetadata:false}),page=pdf.addPage([600,800]),ctx=pdf.context;
 const descriptor=ctx.register(ctx.obj({Type:'FontDescriptor',FontName:'LiberationSans',Flags:32,FontBBox:[36,38,40,42].map(k=>fontScale(i(head+k))),ItalicAngle:0,Ascent:fontScale(i(hhea+4)),Descent:fontScale(i(hhea+6)),CapHeight:fontScale(i(hhea+4)),StemV:80,FontFile2:ctx.register(ctx.flateStream(fontBytes,{Length1:fontBytes.length}))}));
 const font=ctx.register(ctx.obj({Type:'Font',Subtype:'TrueType',BaseFont:'LiberationSans',FirstChar:32,LastChar:126,Widths:widths,Encoding:'WinAnsiEncoding',FontDescriptor:descriptor}));
 page.node.set(N('Resources'),ctx.obj({Font:{F1:font}}));

 page.setRotation(degrees(90));page.node.set(N('Contents'),ctx.register(ctx.flateStream('0 0 0 rg BT /F1 18 Tf 0 1 -1 0 50 100 Tm ('+source+') Tj ET')));return new Uint8Array(await pdf.save({useObjectStreams:false}));
}
test('rotated native plan binds the current source continuation before the later destination owner exists',async()=>{
 const source='Safety check',translated='安全檢查',bytes=await originalFixture(source),edition=createHash('sha256').update(bytes).digest('hex'),task=getDocument({data:bytes,disableFontFace:true,fontExtraProperties:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS,standardFontDataUrl:new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url).pathname});
 try{
  const native=await task.promise,pg=await native.getPage(1),raw=await pg.getTextContent(),list=await pg.getOperatorList(),viewport=pg.getViewport({scale:1}),{section}=await extractNativePdfPageText({pg,raw,view:viewport,p:1,OPS});
  assert.deepEqual(section.units.map(u=>u.orig),[source]);
  section.units[0].tr=translated;const doc={fileDigest:edition,sections:[section]};doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(doc.sections,edition);
  let alive=true;const body=[{lines:[source],result:[translated],unresolved:[false]}],current=()=>alive;
  const stages=[];const plan=prepareRotatedOrdinarySourcePlan({doc,section,body,page:pg,raw,list,OPS,viewport,current,blocked:()=>false,onStage:s=>stages.push(s)});
  assert.ok(plan?.current(),'real original raw/SHOW scope establishes source plan '+JSON.stringify(stages));
  const before=createCanvas(Math.ceil(viewport.width),Math.ceil(viewport.height)),after=createCanvas(before.width,before.height),host=after.getContext('2d');
  await pg.render({canvas:before,viewport,background:'white'}).promise;host.drawImage(before,0,0);
  const orig=pg.render.bind(pg),calls=[];pg.render=(args)=>{calls.push(args);return orig(args);};
  const seen=[],visual=await prepareRotatedOrdinaryVisualPreview({plan,page:pg,list,OPS,viewport,before,host,createCanvas,onStage:s=>seen.push(s)});
  assert.equal(calls.length,1);assert.notEqual(seen[0],'exception','valid current source cannot throw before awaiting renderer');
  // A complete actual display must either produce a trustworthy owner or
  // point to a later dedicated native renderer/target constraint, never
  // silently treat an exception as a successful source lease.
  assert.ok(visual?.current(),JSON.stringify(seen));assert.ok(visual.commit());assert.ok(visual.current());assert.equal(visual.placements[0].target,translated);
  alive=false;assert.equal(visual.current(),false);assert.equal(await prepareRotatedOrdinaryVisualPreview({plan,page:pg,list,OPS,viewport,before,host,createCanvas}),null);
  alive=true;host.drawImage(before,0,0);
  const next=prepareRotatedOrdinarySourcePlan({doc,section,body,page:pg,raw,list,OPS,viewport,current,blocked:()=>false});assert.ok(next?.current());
  const initial=host.getImageData(0,0,after.width,after.height).data.slice();
  assert.equal(await prepareRotatedOrdinaryVisualPreview({plan:next,page:pg,list:{...list},OPS,viewport,before,host,createCanvas}),null,'foreign cloned source operator list cannot authorize this plan');
  pg.render=args=>{const rendering=orig(args);alive=false;return rendering;};
  assert.equal(await prepareRotatedOrdinaryVisualPreview({plan:next,page:pg,list,OPS,viewport,before,host,createCanvas}),null,'mid-render source withdrawal cannot lead to host placement');
  assert.deepEqual(host.getImageData(0,0,after.width,after.height).data,initial);
 }finally{await task.destroy();}
});
