import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {PDFDocument,PDFName,StandardFonts,rgb} from 'pdf-lib';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {createCanvas} from '@napi-rs/canvas';
import {pdfDirectSourceSession,beginPdfUploadIdentity,readPdfDirectOriginalLease} from '../src/pdf-preview-session.mjs';
import {readAdaptiveUploadSourcePage,createAdaptivePreviewSourceSession,acquireAdaptivePreviewSourcePage,closeAdaptivePreviewSourceSession,canShareAdaptiveUploadSource} from '../src/adaptive-preview-source-session.mjs';
import {boundedOrderedPageWork,createAdaptivePageWorkController,estimateNativePageWork} from '../src/bounded-page-work.mjs';
import {rereadNativeFinal} from '../src/pdf-native-browser-readback.mjs';
const H=b=>createHash('sha256').update(b).digest('hex');
const open=(data,extra={})=>getDocument({data:new Uint8Array(data),verbosity:VerbosityLevel.ERRORS,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),fontExtraProperties:true,...extra});
async function embedded(pdf){
 const N=PDFName.of;
 const fontBytes=await readFile(new URL('../node_modules/pdfjs-dist/standard_fonts/LiberationSans-Regular.ttf',import.meta.url));
 const u=o=>fontBytes.readUInt16BE(o),i=o=>fontBytes.readInt16BE(o),U=o=>fontBytes.readUInt32BE(o);
 const tables=Object.fromEntries(Array.from({length:u(4)},(_,k)=>[fontBytes.toString('ascii',12+k*16,16+k*16),U(20+k*16)]));
 const head=tables.head,hhea=tables.hhea,hmtx=tables.hmtx,cmap=tables.cmap,units=u(head+18),metrics=u(hhea+34),fontScale=n=>Math.round(1000*n/units);
 const record=Array.from({length:u(cmap+2)},(_,k)=>cmap+4+k*8).find(k=>u(k)===3&&u(k+2)===1&&u(cmap+U(k+4))===4);
 assert.ok(record&&units&&metrics);const map=cmap+U(record+4),segments=u(map+6)/2,end=map+14,start=end+segments*2+2,delta=start+segments*2,range=delta+segments*2;
 const glyph=code=>{let k=0;while(k<segments&&code>u(end+k*2))k++;assert.ok(k<segments&&code>=u(start+k*2));const x=u(range+k*2),g=x?u(range+k*2+x+2*(code-u(start+k*2))):code;return g?(g+i(delta+k*2))&65535:0;};
 const widths=Array.from({length:95},(_,k)=>fontScale(u(hmtx+4*Math.min(glyph(k+32),metrics-1))));
 const ctx=pdf.context;
 const descriptor=ctx.register(ctx.obj({Type:'FontDescriptor',FontName:'LiberationSans',Flags:32,FontBBox:[36,38,40,42].map(k=>fontScale(i(head+k))),ItalicAngle:0,Ascent:fontScale(i(hhea+4)),Descent:fontScale(i(hhea+6)),CapHeight:fontScale(i(hhea+4)),StemV:80,FontFile2:ctx.register(ctx.flateStream(fontBytes,{Length1:fontBytes.length}))}));
 const font=ctx.register(ctx.obj({Type:'Font',Subtype:'TrueType',BaseFont:'LiberationSans',FirstChar:32,LastChar:126,Widths:widths,Encoding:'WinAnsiEncoding',FontDescriptor:descriptor}));
 return font;
}
async function make(count,word='ORIGINAL',changed=false,large=false){
 const pdf=await PDFDocument.create(),font=count===25?await pdf.embedFont(StandardFonts.Courier):await embedded(pdf);
 for(let n=1;n<=count;n++){
  const p=pdf.addPage([80,60]);
  if(count===25)p.drawText(n===count?word:'SIBLING',{x:4,y:15,size:8,font});
  else{p.node.set(PDFName.of('Resources'),pdf.context.obj({Font:{F1:font}}));p.node.set(PDFName.of('Contents'),pdf.context.register(pdf.context.flateStream('BT /F1 12 Tf 4 15 Td ('+(n===count?word:'SIBLING')+') Tj ET')));}
  if(n===1&&count===25)p.drawRectangle({x:changed?5:4,y:40,width:8,height:5,color:rgb(.2,.3,.5)});
 }
 if(large)pdf.context.register(pdf.context.stream(new Uint8Array(8*1024*1024)));
 return pdf.save({useObjectStreams:false});
}
test('actual 401-page PDF admits first and last through the same exact leased parser, never opens an out-of-range page',async()=>{
 const source=await make(401),edition=H(source),identity=beginPdfUploadIdentity(source);
 assert.equal(await identity.digest,edition);let opens=0,closes=0;
 const direct=pdfDirectSourceSession({sourceBytes:source,readEdition:()=>edition,uploadIdentity:identity.token,open:()=>assert.fail('reopened raw parser'),openSource:bytes=>{opens++;const task=open(bytes);return {promise:task.promise,destroy(){closes++;return task.destroy();}};}});
 const doc={fileDigest:edition,sections:[]};
 try{await direct.withDocument(async(pdf,lease)=>{
  assert.equal(pdf.numPages,401);
  const controller=createAdaptivePageWorkController({pages:pdf.numPages,bytes:source.length,cores:4,memory:8});
  for await(const {page:n,value:got} of boundedOrderedPageWork({first:1,last:pdf.numPages,controller,prepare:page=>readAdaptiveUploadSourcePage({directLease:lease,source,edition,page,sections:doc.sections,OPS}),costOf:got=>estimateNativePageWork({section:got.extracted.section,raw:got.raw,operatorList:got.list,OPS})})){
   assert.ok(got?.extracted?.section,'actual source page '+n);doc.sections[n-1]=got.extracted.section;
   assert.equal(doc.sections.length,n);assert.equal(got.extracted.section.p,n);assert.ok(got.raw.items.some(x=>x.str===(n===401?'ORIGINAL':'SIBLING')));
  }
  for(const n of [0,402,1.5])assert.equal(await readAdaptiveUploadSourcePage({directLease:lease,source,edition,page:n,sections:doc.sections,OPS}),null);
  const page=await pdf.getPage(401),token=createAdaptivePreviewSourceSession({doc,source,edition,page:401,open,OPS,directLease:lease,borrowedPage:page,ordinaryVisual:true});
  assert.ok(token);try{const current=await acquireAdaptivePreviewSourcePage(token,{source,page:401,edition,doc});assert.ok(current);const viewport=current.page.getViewport({scale:1}),canvas=createCanvas(viewport.width,viewport.height);await current.page.render({canvas,viewport,background:'white'}).promise;assert.ok(canvas.getContext('2d').getImageData(0,0,viewport.width,viewport.height).data.some((v,i)=>i%4!==3&&v<200));}finally{await closeAdaptivePreviewSourceSession(token);}
 });assert.equal(opens,1); }finally{await direct.close();}
 assert.equal(closes,1);
 const code=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');assert.doesNotMatch(code,/pd\.numPages>400|pd\.numPages>24/u);
});
test('actual 25-page native independent readback keeps every foreign page and target page exact',async()=>{
 const sourcePdf=await make(25),draftPdf=await make(25,'LOCALIZED'),plan={pageCount:25,pageNumber:25,scope:[0,10,80,28],source:'ORIGINAL',localized:'LOCALIZED'};
 const args={sourcePdf,draftPdf,plan,open,createCanvas};
 const read=await rereadNativeFinal(args);assert.equal(read?.otherPagesExact,true);assert.equal(read.nativeText,'LOCALIZED');
 assert.equal(await rereadNativeFinal({...args,draftPdf:await make(25,'LOCALIZED',true)}),null);
 assert.equal(await rereadNativeFinal({...args,plan:{...plan,pageNumber:26}}),null);
 assert.equal(await rereadNativeFinal({...args,plan:{...plan,pageCount:24}}),null);
});
test('actual unfamiliar >8MiB original shares exact ordinary reader and strict native source session',async()=>{
 const source=await make(1,'ORIGINAL',false,true),edition=H(source);
 assert.ok(source.length>8*1024*1024);assert.equal(canShareAdaptiveUploadSource({identify:true,edition,byteLength:source.length}),true);
 const identity=beginPdfUploadIdentity(source);assert.equal(await identity.digest,edition);
 const direct=pdfDirectSourceSession({sourceBytes:source,readEdition:()=>edition,uploadIdentity:identity.token,open:()=>assert.fail('reopened raw parser'),openSource:open});
 const doc={fileDigest:edition,sections:[]};
 try{await direct.withDocument(async(pdf,lease)=>{
  assert.equal(readPdfDirectOriginalLease(lease,{source,edition}),pdf);
  const got=await readAdaptiveUploadSourcePage({directLease:lease,source,edition,page:1,sections:doc.sections,OPS});assert.ok(got);doc.sections.push(got.extracted.section);
  const args={doc,source,edition,page:1,open,OPS,directLease:lease,borrowedPage:got.page};
  const strict=createAdaptivePreviewSourceSession(args);assert.ok(strict);
  try{assert.ok(await acquireAdaptivePreviewSourcePage(strict,{source,page:1,edition,doc}));}finally{await closeAdaptivePreviewSourceSession(strict);}
  const token=createAdaptivePreviewSourceSession({...args,ordinaryVisual:true});assert.ok(token);
  try{assert.ok(await acquireAdaptivePreviewSourcePage(token,{source,page:1,edition,doc}));}finally{await closeAdaptivePreviewSourceSession(token);}
  source[0]^=1;assert.equal(readPdfDirectOriginalLease(lease,{source,edition}),null);source[0]^=1;
  assert.equal(readPdfDirectOriginalLease(lease,{source,edition}),null,'observed source mutation is sticky');
 });}finally{await direct.close();}
});
