import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createAdaptivePreviewSourceSession,readAdaptivePreviewSessionSource,acquireAdaptivePreviewSourcePage,closeAdaptivePreviewSourceSession,readAdaptiveUploadSourcePage,retainedAdaptiveUploadPage,canShareAdaptiveUploadSource} from '../src/adaptive-preview-source-session.mjs';
import {pdfDirectSourceSession} from '../src/pdf-preview-session.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {proveAdaptiveAuthoredShowFonts} from '../src/native-adaptive-authored-font.mjs';
const H=b=>createHash('sha256').update(b).digest('hex');
test('same exact source session proves independent native owners from one raw resource parser without a paint or model',async()=>{
 const {PDFDocument,PDFName}=await import('pdf-lib'),{getDocument,OPS,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const {readFile}=await import('node:fs/promises'),{fileURLToPath}=await import('node:url'),N=PDFName.of;
 const fontBytes=await readFile(new URL('../node_modules/pdfjs-dist/standard_fonts/LiberationSans-Regular.ttf',import.meta.url));
 const u=o=>fontBytes.readUInt16BE(o),i=o=>fontBytes.readInt16BE(o),U=o=>fontBytes.readUInt32BE(o);
 const tables=Object.fromEntries(Array.from({length:u(4)},(_,k)=>[fontBytes.toString('ascii',12+k*16,16+k*16),U(20+k*16)]));
 const head=tables.head,hhea=tables.hhea,hmtx=tables.hmtx,cmap=tables.cmap,units=u(head+18),metrics=u(hhea+34),fontScale=n=>Math.round(1000*n/units);
 const record=Array.from({length:u(cmap+2)},(_,k)=>cmap+4+k*8).find(k=>u(k)===3&&u(k+2)===1&&u(cmap+U(k+4))===4);
 assert.ok(record&&units&&metrics);const map=cmap+U(record+4),segments=u(map+6)/2,end=map+14,start=end+segments*2+2,delta=start+segments*2,range=delta+segments*2;
 const glyph=code=>{let k=0;while(k<segments&&code>u(end+k*2))k++;assert.ok(k<segments&&code>=u(start+k*2));const x=u(range+k*2),g=x?u(range+k*2+x+2*(code-u(start+k*2))):code;return g?(g+i(delta+k*2))&65535:0;};
 const widths=Array.from({length:95},(_,k)=>fontScale(u(hmtx+4*Math.min(glyph(k+32),metrics-1))));
 const d=await PDFDocument.create({updateMetadata:false}),p=d.addPage([240,120]),ctx=d.context;
 const descriptor=ctx.register(ctx.obj({Type:'FontDescriptor',FontName:'LiberationSans',Flags:32,FontBBox:[36,38,40,42].map(k=>fontScale(i(head+k))),ItalicAngle:0,Ascent:fontScale(i(hhea+4)),Descent:fontScale(i(hhea+6)),CapHeight:fontScale(i(hhea+4)),StemV:80,FontFile2:ctx.register(ctx.flateStream(fontBytes,{Length1:fontBytes.length}))}));
 const font=ctx.register(ctx.obj({Type:'Font',Subtype:'TrueType',BaseFont:'LiberationSans',FirstChar:32,LastChar:126,Widths:widths,Encoding:'WinAnsiEncoding',FontDescriptor:descriptor}));
 p.node.set(N('Resources'),ctx.obj({Font:{F1:font}}));
 p.node.set(N('Contents'),ctx.register(ctx.flateStream('BT /F1 12 Tf 20 80 Td (Synthetic upper native row) Tj ET\nBT /F1 12 Tf 20 30 Td (Synthetic lower native row) Tj ET')));

 const source=new Uint8Array(await d.save({useObjectStreams:false})),edition=H(source),viewBox=[0,0,240,120],doc={fileDigest:edition,sections:[]},scale=1.2,current=()=>true;
 assert.equal(canShareAdaptiveUploadSource({identify:true,edition,byteLength:source.length}),true,'unseen exact synthetic uploaded identity shares the parser, not a catalogue membership');
 assert.equal(canShareAdaptiveUploadSource({identify:true,edition,byteLength:8*1024*1024+1}),true,'source reuse has no arbitrary upload byte ceiling');
 for(const bad of [{identify:false},{edition:'not-a-digest'},{byteLength:13},{byteLength:NaN},{byteLength:1.5},{lite:true},{host:true}])assert.equal(canShareAdaptiveUploadSource({identify:true,edition,byteLength:source.length,...bad}),false);
 const counters=()=>({opens:0,text:0,ops:0,renders:0,destroy:0}),old=counters(),now=counters();
 const counted=(counts)=>(bytes,extra={})=>{
  counts.opens++;const task=getDocument({data:new Uint8Array(bytes),disableFontFace:false,fontExtraProperties:true,useSystemFonts:false,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),verbosity:VerbosityLevel.ERRORS,...extra});
  const seen=new WeakSet();
  return {promise:task.promise.then(pdf=>{const get=pdf.getPage.bind(pdf);pdf.getPage=async n=>{const page=await get(n);if(!seen.has(page)){seen.add(page);const text=page.getTextContent.bind(page),ops=page.getOperatorList.bind(page),paint=page.render.bind(page);page.getTextContent=(...a)=>{counts.text++;return text(...a)};page.getOperatorList=(...a)=>{counts.ops++;return ops(...a)};page.render=(...a)=>{counts.renders++;return paint(...a)};}return page;};return pdf;}),destroy:async()=>{counts.destroy++;await task.destroy();}};
 };
 const oldOpen=counted(old),newOpen=counted(now);
 const direct=pdfDirectSourceSession({open:()=>newOpen(source),sourceBytes:source,readEdition:()=>edition,openSource:newOpen});
 try{await direct.withDocument(async(pdf,lease)=>{
  const uploaded=await readAdaptiveUploadSourcePage({directLease:lease,source,edition,page:1,sections:doc.sections,OPS});assert.ok(uploaded?.retained);doc.sections.push(uploaded.extracted.section);
 });
 await direct.withDocument(async(pdf,lease)=>{
  const page=await pdf.getPage(1),token=createAdaptivePreviewSourceSession({doc,source,page:1,edition,open:newOpen,OPS,directLease:lease,borrowedPage:page});assert.ok(token);
  try{
   const first=await acquireAdaptivePreviewSourcePage(token,{source,page:1,edition,doc});assert.ok(first);
   const shows=first.list.fnArray.flatMap((n,i)=>n===OPS.showText?[i]:[]);assert.equal(shows.length,2);
   const loadOriginal=PDFDocument.load;let rawLoads=0;
   PDFDocument.load=async function(bytes,...args){if(H(bytes)===edition)rawLoads++;return loadOriginal.call(this,bytes,...args);};
   try{
    const opts={source,sourceSha:edition,pageNumber:1,page:first.page,list:first.list,OPS,current,sourceSession:token};
    const a=await proveAdaptiveAuthoredShowFonts({...opts,indices:[shows[0]]}),b=await proveAdaptiveAuthoredShowFonts({...opts,indices:[shows[1]]});
    assert.ok(a&&b);assert.equal(rawLoads,1,'one original raw resource parser for two distinct genuine current owners');
    const whole=await proveAdaptiveAuthoredShowFonts({...opts,indices:shows});assert.ok(whole);assert.deepEqual([...a.roles,...b.roles],whole.roles);
    const independent=await proveAdaptiveAuthoredShowFonts({...opts,sourceSession:null,indices:shows});assert.ok(independent);assert.deepEqual(independent,whole);assert.equal(rawLoads,2);
    assert.equal(await proveAdaptiveAuthoredShowFonts({...opts,indices:shows,sourceSession:{}}),null,'unbranded session cannot fall back to a raw parser');
    assert.equal(rawLoads,2);
    const box=first.independent.units[0].boxes[0],x=box.x;box.x+=1;
    assert.equal(await proveAdaptiveAuthoredShowFonts({...opts,indices:shows}),null,'cache must hold after observed source drift');box.x=x;
    assert.equal(await proveAdaptiveAuthoredShowFonts({...opts,indices:shows}),null,'restoring source cannot revive stale session');
    assert.equal(rawLoads,2);
   }finally{PDFDocument.load=loadOriginal;}
  }finally{await closeAdaptivePreviewSourceSession(token);}
 });
 }finally{await direct.close();}
});
