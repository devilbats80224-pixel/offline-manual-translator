import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readAdaptiveUploadSourcePage,retainedAdaptiveUploadPage,canShareAdaptiveUploadSource} from '../src/adaptive-preview-source-session.mjs';
import {pdfDirectSourceSession,readPdfDirectOriginalLease} from '../src/pdf-preview-session.mjs';
const H=b=>createHash('sha256').update(b).digest('hex');
test('actual same original white and text-free source planes render once and remain exact on current Preview reuse',async()=>{
 const {createCanvas}=await import('@napi-rs/canvas'),{PDFDocument,PDFName}=await import('pdf-lib'),{getDocument,OPS,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs');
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
  counts.opens++;const task=getDocument({data:new Uint8Array(bytes),disableFontFace:true,fontExtraProperties:true,useSystemFonts:false,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),verbosity:VerbosityLevel.ERRORS,...extra});
  const seen=new WeakSet();
  return {promise:task.promise.then(pdf=>{const get=pdf.getPage.bind(pdf);pdf.getPage=async n=>{const page=await get(n);if(!seen.has(page)){seen.add(page);const text=page.getTextContent.bind(page),ops=page.getOperatorList.bind(page),paint=page.render.bind(page);page.getTextContent=(...a)=>{counts.text++;return text(...a)};page.getOperatorList=(...a)=>{counts.ops++;return ops(...a)};page.render=(...a)=>{counts.renders++;return paint(...a)};}return page;};return pdf;}),destroy:async()=>{counts.destroy++;await task.destroy();}};
 };
 const oldOpen=counted(old),newOpen=counted(now);
 const direct=pdfDirectSourceSession({open:()=>newOpen(source),sourceBytes:source,readEdition:()=>edition,openSource:newOpen});
 let cache=null,routeModule=null;try{routeModule=await import('../src/native-preview-source-plane-cache.mjs');cache=routeModule.createPreviewSourcePlaneCache();}catch(e){if(e.code!=='ERR_MODULE_NOT_FOUND')throw e;}
 const data=c=>c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,c.width,c.height).data,Hc=c=>H(data(c));
 let highRenders=0,baseWhite,baseClean,whiteHash,cleanHash,baseHost;
 try{
  await direct.withDocument(async(pdf,lease)=>{const uploaded=await readAdaptiveUploadSourcePage({directLease:lease,source,edition,page:1,sections:doc.sections,OPS});assert.ok(uploaded?.retained);doc.sections.push(uploaded.extracted.section);});
  const section=doc.sections[0];
  const layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
  const route=(c,{bodyOnly=false,accepted=null,scoped=[],displayRows=[],save=false,generic=false,bytes=source,sourceCurrent=c.current}={})=>{
   if(routeModule?.previewSourcePlaneRoute)return routeModule.previewSourcePlaneRoute({direct:true,selected:true,save,generic,sourceLease:!!c.lease&&!!bytes,viewport:c.viewport,sourceCurrent});
   const old=/const sourcePlaneContext=([^\n]+)\?\{/u.exec(layout)?.[1];assert.ok(old,'actual previous source route gate');
   const enabled=Function('direct','previewPage','s','artworkControl','explicitSave','genericPageToken','accepted','scoped','displayRows','directOriginalLease','uploadBytes','canvasViewport','return Boolean('+old+')')(true,1,c.section,{nativeBodyOnlyPreview:bodyOnly},save,generic,accepted,scoped,displayRows,c.lease,bytes,c.viewport);
   return enabled?'route-current':'route-held';
  };
  async function input(pdf,lease){
   const page=await pdf.getPage(1),viewport=page.getViewport({scale:1}),before=createCanvas(Math.ceil(viewport.width),Math.ceil(viewport.height));await page.render({canvas:before,viewport,background:'white'}).promise;
   return {document:pdf,pageObject:page,section,edition,page:1,before,viewport,lease,current:()=>doc.sections[0]===section&&page.pageNumber===1&&pdf.annotationStorage?.size===0&&readPdfDirectOriginalLease(lease,{source,edition})===pdf};
  }
  const textOps=new Set([OPS.showText,OPS.showSpacedText,OPS.nextLineShowText,OPS.nextLineSetSpacingShowText]);
  async function plane(c,kind,scale=2.7){
   const viewport=c.pageObject.getViewport({scale}),canvas=createCanvas(Math.ceil(viewport.width),Math.ceil(viewport.height));highRenders++;
   await c.pageObject.render({canvas,viewport,background:'white',...(kind==='clean'?{operationsFilter:(i,op)=>!textOps.has(op.fnArray[i])}:{})}).promise;
   return {kind,canvas,viewport};
  }
  await direct.withDocument(async(pdf,lease)=>{
   const c=await input(pdf,lease);baseHost=c.before;assert.equal(route(c,{bodyOnly:true}),'route-current','actual selected provisional body-only source raster route is independent of target figures');
   baseWhite=await plane(c,'white');baseClean=await plane(c,'clean');whiteHash=Hc(baseWhite.canvas);cleanHash=Hc(baseClean.canvas);assert.notEqual(whiteHash,cleanHash,'actual original text removed only in independent clean source plane');
   if(cache){const retained=await cache.remember(c,[baseWhite,baseClean]);assert.equal(retained.size,2);}
  });
  await direct.withDocument(async(pdf,lease)=>{
   const c=await input(pdf,lease);assert.equal(route(c,{accepted:{targetOnly:true},scoped:[{}],displayRows:[{}]}),'route-current','competing target review cannot remove exact original source-only plane custody');assert.equal(route(c,{save:true}),'save-held');assert.equal(route(c,{generic:true}),'generic-held');const altered=source.slice();altered[0]^=1;assert.equal(route(c,{bytes:altered,sourceCurrent:()=>readPdfDirectOriginalLease(lease,{source:altered,edition})===pdf}),'source-held');
   const sameRows=[...section.units];section.units=sameRows;assert.equal(retainedAdaptiveUploadPage({directLease:lease,source,edition,page:c.pageObject,section}),false,'changed source-layout owner array is not retained as target evidence');assert.equal(c.current(),true,'exact original parser lease and current source page remain private');const old=await cache?.take(c),v=c.pageObject.getViewport({scale:2.7});
   const white=await old?.read('white',v)??(await plane(c,'white')).canvas,clean=await old?.read('clean',v)??(await plane(c,'clean')).canvas;
   assert.equal(highRenders,2,'same original two source-plane renders must not repeat on full Preview');
   assert.equal(Hc(white),whiteHash);assert.equal(Hc(clean),cleanHash);assert.equal(Hc(c.before),Hc(baseHost));
   assert.equal(await old.read('white',v),null,'one retained physical plane cannot be accepted twice');old.close();assert.notEqual(white.width,Math.ceil(v.width));
  });
  let poisoned;
  await direct.withDocument(async(pdf,lease)=>{
   const c=await input(pdf,lease);poisoned=await plane(c,'white');assert.equal((await cache.remember(c,[poisoned])).size,1);
  });
  poisoned.canvas.getContext('2d').fillRect(0,0,1,1);
  await direct.withDocument(async(pdf,lease)=>{
   const c=await input(pdf,lease),old=await cache.take(c);assert.ok(old);assert.equal(await old.read('white',c.pageObject.getViewport({scale:2.7})),null,'mutated retained source plane held');old.close();
  });
  await direct.withDocument(async(pdf,lease)=>{
   const c=await input(pdf,lease),p=await plane(c,'white');assert.equal((await cache.remember(c,[p])).size,1);
  });
  await direct.withDocument(async(pdf,lease)=>{
   const c=await input(pdf,lease);c.before.getContext('2d').fillRect(0,0,1,1);assert.equal(await cache.take(c),null,'different actual current original host pixels cannot reuse a high source plane');
  });
  await direct.withDocument(async(pdf,lease)=>{
   const c=await input(pdf,lease),p=await plane(c,'white');assert.equal((await cache.remember(c,[p])).size,1);
  });
  await direct.withDocument(async(pdf,lease)=>{
   const c=await input(pdf,lease),old=await cache.take(c);assert.ok(old);assert.equal(await old.read('white',c.pageObject.getViewport({scale:3})),null,'foreign exact viewport cannot reuse');old.close();
  });
  await direct.withDocument(async(pdf,lease)=>{
   const c=await input(pdf,lease),p=await plane(c,'white'),pending=cache.remember(c,[p]);cache.clear();
   assert.equal((await pending).size,0,'clear must invalidate a pending source plane publication');assert.equal(await cache.take(c),null);
  });
  await direct.withDocument(async(pdf,lease)=>{
   const c=await input(pdf,lease),p=await plane(c,'white');assert.equal((await cache.remember(c,[p])).size,1);
   const old=await cache.take(c);assert.ok(old);const v=c.pageObject.getViewport({scale:2.7});
   const [a,b]=await Promise.all([old.read('white',v),old.read('white',v)]);assert.equal([a,b].filter(Boolean).length,1,'concurrent same-kind cannot claim twice');old.close();
  });
  await direct.withDocument(async(pdf,lease)=>{
   const c=await input(pdf,lease),p=await plane(c,'white');assert.equal((await cache.remember(c,[p])).size,1);
   const old=await cache.take(c);assert.ok(old);const v=c.pageObject.getViewport({scale:2.7}),pending=old.read('white',v);cache.clear();
   assert.equal(await pending,null,'clear invalidates active asynchronous reuse');old.close();
  });
  await direct.withDocument(async(pdf,lease)=>{
   const c=await input(pdf,lease),p=await plane(c,'white');assert.equal((await cache.remember(c,[p])).size,1);
   const old=await cache.take(c);assert.ok(old);const v=c.pageObject.getViewport({scale:2.7});
   assert.equal(await old.read('white',v,()=>c.before.getContext('2d').fillRect(0,0,1,1)),null,'observer mutation cannot publish stale source plane');old.close();
  });
  await direct.withDocument(async(pdf,lease)=>{
   const c=await input(pdf,lease),p=await plane(c,'white');assert.equal((await cache.remember(c,[p])).size,1);
   pdf.annotationStorage.setValue('synthetic-state',{value:'changed'});assert.equal(pdf.annotationStorage.size,1);assert.equal(route(c),'source-held');assert.equal(await cache.take(c),null,'dynamic source annotation state forbids cached original planes');
  });
 }finally{cache?.clear();await direct.close();}
});
test('actual direct current only retains source planes and never carries a PDF.js render task or uses Save evidence',async()=>{
 const {readFile}=await import('node:fs/promises'),layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8'),build=await readFile(new URL('../build.mjs',import.meta.url),'utf8');
 assert.match(layout,/const sourcePlaneRoute=previewSourcePlaneRoute\(\{direct,selected:previewPage===s\.p,save:explicitSave,generic:!!genericPageToken,sourceLease:!!directOriginalLease&&!!uploadBytes,viewport:canvasViewport,sourceCurrent:sourcePlaneInputCurrent\}\)/);
 assert.match(layout,/sourceDoc\.annotationStorage\?\.size===0&&readPdfDirectOriginalLease\(directOriginalLease,\{source:uploadBytes,edition:uploadedEdition\}\)===sourceDoc/);
 assert.match(layout,/const sourcePlaneContext=sourcePlaneRoute==='route-current'\?/);
 assert.match(layout,/sourcePlaneReuse\?await sourcePlaneReuse\.read\(kind,pv,\(\)=>uiLayoutPhase\(/);
 assert.match(layout,/const proof=cached\?\?document\.createElement\('canvas'\);let renderTask=null/);
 assert.match(layout,/sourcePlaneReuse\?await sourcePlaneReuse\.read\('clean',proof\.pv,\(\)=>uiLayoutPhase\(/);
 assert.match(layout,/basePreviewOnly&&sourcePlaneContext\?await previewSourcePlanes\.remember/);assert.match(layout,/sourcePlaneReuse\?\.close\(\)/);assert.match(build,/'src\/native-preview-source-plane-cache\.mjs'/);
});
