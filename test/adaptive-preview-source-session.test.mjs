import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createAdaptivePreviewSourceSession,readAdaptivePreviewSessionSource,acquireAdaptivePreviewSourcePage,closeAdaptivePreviewSourceSession,readAdaptiveUploadSourcePage,retainedAdaptiveUploadPage,canShareAdaptiveUploadSource,readRetainedAdaptiveUploadPageRaw,readRetainedAdaptiveUploadPageScene,currentOrdinaryVisualOperatorScene} from '../src/adaptive-preview-source-session.mjs';
import {pdfDirectSourceSession} from '../src/pdf-preview-session.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {readRetainedAdaptiveAuthoredSourcePageAtScale,prepareAdaptiveAuthoredSourceFilterSession} from '../src/pdf-native-display-replacement.mjs';
import {reviewedSingletonSelectedRawSHAs,captureOrdinaryVisualLogicalSourceTranscript} from '../src/pdf-native-scoped-omission.mjs';
import {proveAdaptiveAuthoredShowFonts} from '../src/native-adaptive-authored-font.mjs';
const H=b=>createHash('sha256').update(b).digest('hex');
test('actual selected source parser/IR reused across owners and independent original/filter rasters, with exact outline parity and finally custody',async()=>{
 const {PDFDocument,PDFName}=await import('pdf-lib'),{getDocument,OPS,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs'),{createCanvas}=await import('@napi-rs/canvas');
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
 for(const bad of [{identify:false},{edition:'not-a-digest'},{byteLength:13},{byteLength:NaN},{lite:true},{host:true}])assert.equal(canShareAdaptiveUploadSource({identify:true,edition,byteLength:source.length,...bad}),false);
 const counters=()=>({opens:0,text:0,ops:0,renders:0,destroy:0}),old=counters(),now=counters();
 const counted=(counts)=>(bytes,extra={})=>{
  counts.opens++;const task=getDocument({data:new Uint8Array(bytes),disableFontFace:false,fontExtraProperties:true,useSystemFonts:false,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),verbosity:VerbosityLevel.ERRORS,...extra});
  const seen=new WeakSet();
  return {promise:task.promise.then(pdf=>{const get=pdf.getPage.bind(pdf);pdf.getPage=async n=>{const page=await get(n);if(!seen.has(page)){seen.add(page);const text=page.getTextContent.bind(page),ops=page.getOperatorList.bind(page),paint=page.render.bind(page);page.getTextContent=(...a)=>{counts.text++;return text(...a)};page.getOperatorList=(...a)=>{counts.ops++;return ops(...a)};page.render=(...a)=>{counts.renders++;return paint(...a)};}return page;};return pdf;}),destroy:async()=>{counts.destroy++;await task.destroy();}};
 };
 const oldOpen=counted(old),newOpen=counted(now);
 const oldUpload=oldOpen(source,{fontExtraProperties:false}),oldUploadPage=await (await oldUpload.promise).getPage(1),oldUploadView=oldUploadPage.getViewport({scale:1}),oldUploadRaw=await oldUploadPage.getTextContent(),oldUploadExtract=await extractNativePdfPageText({pg:oldUploadPage,raw:oldUploadRaw,view:oldUploadView,p:1,OPS});assert.ok(oldUploadExtract?.section);if(!oldUploadExtract.operatorList)await oldUploadPage.getOperatorList();await oldUpload.destroy();
 const oldHost=oldOpen(source);const oh=await (await oldHost.promise).getPage(1),ov=oh.getViewport({scale});const hostCanvas=createCanvas(Math.ceil(ov.width),Math.ceil(ov.height));await oh.render({canvas:hostCanvas,viewport:ov,background:'white'}).promise;await oldHost.destroy();
 const oldOutline=oldOpen(source,{disableFontFace:true,fontExtraProperties:true}),op=await (await oldOutline.promise).getPage(1),raw=await op.getTextContent(),list=await op.getOperatorList(),shows=list.fnArray.flatMap((n,i)=>n===OPS.showText?[i]:[]),groups=shows.map(i=>[i]);
 assert.equal(shows.length,2);const sourceShowHashes=reviewedSingletonSelectedRawSHAs(list,OPS,groups);assert.ok(sourceShowHashes);
 const oldRoles=await proveAdaptiveAuthoredShowFonts({source,sourceSha:edition,pageNumber:1,page:op,list,OPS,indices:shows,current});assert.ok(oldRoles);await oldOutline.destroy();
 const proof={sourceSha:edition,sourceShowGroups:groups,sourceShowHashes,sourceOperatorCount:list.fnArray.length,sourceShowOpCode:OPS.showText,sourceUnderlineGroups:groups.map(()=>[]),protectedScopes:[]};
 const before=await readRetainedAdaptiveAuthoredSourcePageAtScale(oldOpen,source,1,createCanvas,null,scale,proof,current);assert.ok(before);
 const scopes=before.renders[0].sourcePaintSupport.map(g=>[Math.max(0,Math.min(...g.map(q=>q[0]))-1),Math.max(0,Math.min(...g.map(q=>q[1]))-1),Math.min(240,Math.max(...g.map(q=>q[2]))+1),Math.min(120,Math.max(...g.map(q=>q[3]))+1)]);
 const oldFilter=await prepareAdaptiveAuthoredSourceFilterSession({open:oldOpen,source,pageNumber:1,createCanvas,scale,proof,expected:before,sourceScopes:scopes,current});assert.ok(oldFilter);const oldHashes=[];try{for(let i=0;i<2;i++){const row=await oldFilter.read(i);assert.ok(row);oldHashes.push(H(row.pixels));}}finally{await oldFilter.close();}
 const direct=pdfDirectSourceSession({open:()=>newOpen(source),sourceBytes:source,readEdition:()=>edition,openSource:newOpen});let savedToken;
 let uploaded;
 try{
  await direct.withDocument(async(pdf,lease)=>{
   uploaded=await readAdaptiveUploadSourcePage({directLease:lease,source,edition,page:1,sections:doc.sections,OPS});
   assert.ok(uploaded?.retained);assert.deepEqual(uploaded.raw.items.map(r=>[r.str,r.transform,r.width,r.height]),oldUploadRaw.items.map(r=>[r.str,r.transform,r.width,r.height]));
   doc.sections.push(uploaded.extracted.section);
   const unit=doc.sections[0].units[0],put=unit.put.bind(unit);unit.put=v=>put(v);unit.put('正確測試譯文');
  });
  assert.equal(now.opens,1);assert.equal(now.text,1);assert.equal(now.ops,1);assert.equal(now.destroy,0);
  await direct.withDocument(async(pdf,lease)=>{
  assert.ok(lease);const page=await pdf.getPage(1),vp=page.getViewport({scale}),canvas=createCanvas(Math.ceil(vp.width),Math.ceil(vp.height));await page.render({canvas,viewport:vp,background:'white'}).promise;
  const retained=readRetainedAdaptiveUploadPageScene({directLease:lease,source,edition,page,section:doc.sections[0]});
  assert.ok(retained?.current());assert.equal(currentOrdinaryVisualOperatorScene(retained,{page,list:uploaded.list}),retained,'existing exact initial source scene available to early ordinary consumer without starting a source session');
  assert.equal(retained.independent,doc.sections[0]);assert.equal(retained.raw,uploaded.raw);assert.equal(retained.list,uploaded.list);
  assert.ok(captureOrdinaryVisualLogicalSourceTranscript(page,retained.list,OPS,retained)?.out.length);
  assert.equal(currentOrdinaryVisualOperatorScene({...retained},{page,list:uploaded.list}),null);
  assert.equal(currentOrdinaryVisualOperatorScene(retained,{page,list:{...uploaded.list}}),null);
  assert.equal(now.text,1);assert.equal(now.ops,1);
  const token=savedToken=createAdaptivePreviewSourceSession({doc,source,page:1,edition,open:newOpen,OPS,directLease:lease,borrowedPage:page});assert.ok(token);
  try{
   assert.equal(readAdaptivePreviewSessionSource(token,{doc,page:1,edition}),source);assert.equal(readAdaptivePreviewSessionSource(token,{doc:{},page:1,edition}),null);
   const first=await acquireAdaptivePreviewSourcePage(token,{source,page:1,edition,doc});assert.ok(first);const second=await acquireAdaptivePreviewSourcePage(token,{source,page:1,edition,doc});assert.equal(second,first);
   assert.equal(first.page,page);assert.equal(first.raw,uploaded.raw);assert.equal(first.list,uploaded.list);assert.equal(first.independent,doc.sections[0]);assert.equal(retainedAdaptiveUploadPage({directLease:lease,source,edition,page,section:doc.sections[0]}),true);assert.deepEqual(first.raw.items.map(r=>[r.str,r.transform,r.width,r.height]),raw.items.map(r=>[r.str,r.transform,r.width,r.height]));assert.deepEqual(reviewedSingletonSelectedRawSHAs(first.list,OPS,groups),sourceShowHashes);
   const loadOriginal=PDFDocument.load;let rawLoads=0;
   PDFDocument.load=async function(bytes,...args){if(H(bytes)===edition)rawLoads++;return loadOriginal.call(this,bytes,...args);};
   let newRoles;
   try{
    const opts={source,sourceSha:edition,pageNumber:1,page:first.page,list:first.list,OPS,current,sourceSession:token};
    const a=await proveAdaptiveAuthoredShowFonts({...opts,indices:[shows[0]]}),b=await proveAdaptiveAuthoredShowFonts({...opts,indices:[shows[1]]});
    assert.ok(a&&b);assert.equal(rawLoads,1,'one original raw resource parser for two distinct genuine current owners');
    assert.deepEqual([...a.roles,...b.roles],(await proveAdaptiveAuthoredShowFonts({...opts,indices:shows})).roles);
    assert.equal(await proveAdaptiveAuthoredShowFonts({...opts,indices:shows,sourceSession:{}}),null,'unbranded session cannot fall back to a raw parser');
    assert.equal(rawLoads,1);
    newRoles=await proveAdaptiveAuthoredShowFonts({...opts,indices:shows});
   }finally{PDFDocument.load=loadOriginal;}
   assert.ok(newRoles);const semanticRoles=roles=>roles.map(({renderedFont,...facts})=>facts);assert.deepEqual(semanticRoles(newRoles.roles),semanticRoles(oldRoles.roles));
   assert.ok(newRoles.roles.every(r=>first.raw.items.some(i=>i.fontName===r.renderedFont)));assert.ok(oldRoles.roles.every(r=>raw.items.some(i=>i.fontName===r.renderedFont)));
   const actual=await readRetainedAdaptiveAuthoredSourcePageAtScale(newOpen,source,1,createCanvas,null,scale,proof,current,undefined,token);assert.ok(actual);assert.equal(H(actual.renders[0].pixels),H(before.renders[0].pixels));
   const filter=await prepareAdaptiveAuthoredSourceFilterSession({open:newOpen,source,pageNumber:1,createCanvas,scale,proof,expected:actual,sourceScopes:scopes,current});assert.ok(filter);try{for(let i=0;i<2;i++){const row=await filter.read(i);assert.ok(row);assert.equal(H(row.pixels),oldHashes[i]);}}finally{await filter.close();}
   // First ordinary owner actually installed a real PDF.js recorder on the
   // same retained page. Older recovered admission rejects this nonnull
   // record before rendering. Reuse only the genuine complete current record.
   assert.ok(page.recordedBBoxes,'real previous owner recorded this same retained page');
   const recorded=page.recordedBBoxes,recordBytes=new Uint8Array(recorded.buffer).slice();
   const recoveredProof={...proof,ownerRole:'native-run-in-celsius-complete-source',sourceRasterOps:OPS,sourceDisplayDependencyOpCode:OPS.dependency};
   const recovered=await readRetainedAdaptiveAuthoredSourcePageAtScale(newOpen,source,1,createCanvas,null,scale,recoveredProof,current,undefined,token);
   assert.ok(recovered,'same borrowed page with prior verified recorder must remain usable');
   assert.equal(page.recordedBBoxes,recorded);assert.deepEqual(new Uint8Array(recorded.buffer),recordBytes);
   assert.equal(H(recovered.renders[0].pixels),H(before.renders[0].pixels));assert.deepEqual(recovered.renders[0].sourcePaintSupport,actual.renders[0].sourcePaintSupport);
   assert.equal(await readRetainedAdaptiveAuthoredSourcePageAtScale(newOpen,source,1,createCanvas,null,scale*.9,recoveredProof,current,undefined,token),null,'prior recorder at another scale held rather than falsely mapped');
   assert.equal(now.destroy,0,'borrowed selected source never destroys actual comparison reader');
   const box=first.independent.units[0].boxes[0],x=box.x;box.x+=1;assert.equal(currentOrdinaryVisualOperatorScene(retained,{page,list:uploaded.list}),null,'same initial scene loses its actual source owner');assert.equal(await proveAdaptiveAuthoredShowFonts({source,sourceSha:edition,pageNumber:1,page:first.page,list:first.list,OPS,indices:shows,current,sourceSession:token}),null,'stale cached source cannot authorize another owner');assert.equal(await acquireAdaptivePreviewSourcePage(token,{source,page:1,edition,doc}),null);box.x=x;assert.equal(currentOrdinaryVisualOperatorScene(retained,{page,list:uploaded.list}),null,'equal restored source cannot revive revoked retained scene');assert.equal(await acquireAdaptivePreviewSourcePage(token,{source,page:1,edition,doc}),null,'observed extracted owner mutation remains held');assert.equal(retainedAdaptiveUploadPage({directLease:lease,source,edition,page,section:doc.sections[0]}),false);
   const fresh=createAdaptivePreviewSourceSession({doc,source,page:1,edition,open:newOpen,OPS,directLease:lease,borrowedPage:page});assert.ok(fresh);try{assert.equal(await acquireAdaptivePreviewSourcePage(fresh,{source,page:1,edition,doc}),null,'same initial observed stale owner cannot trigger a new extraction');source[0]^=1;assert.equal(await acquireAdaptivePreviewSourcePage(fresh,{source,page:1,edition,doc}),null);source[0]^=1;assert.equal(await acquireAdaptivePreviewSourcePage(fresh,{source,page:1,edition,doc}),null);}finally{await closeAdaptivePreviewSourceSession(fresh);}
  }finally{await closeAdaptivePreviewSourceSession(token);}
 });}finally{await direct.close();}
 assert.equal(await acquireAdaptivePreviewSourcePage(savedToken,{source,page:1,edition,doc}),null);
 assert.equal(old.opens,4);assert.equal(now.opens,1);assert.equal(old.text,3);assert.equal(now.text,1);assert.equal(old.ops,3);assert.equal(now.ops,1);assert.equal(now.renders,old.renders+1);assert.equal(now.destroy,1);
});

 test('actual uploaded layout routes every exact identity to the same private original task without catalogue gating',async()=>{const {readFile}=await import('node:fs/promises'),code=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8'),part=code.slice(code.indexOf('const uploadLite='),code.indexOf('const hydratedNativePages=new Set(),'));assert.match(part,/canShareAdaptiveUploadSource\(\{identify,edition:uploadedEdition,byteLength:documentBuffer.byteLength,lite:uploadLite,host:uploadHost\}\)/u);assert.doesNotMatch(part,/publicReconstructedBodyPages|bundledReviewedPairSourcePins|uploadPairPages/u);assert.match(code,/const useUpload=Boolean\(uploadLease\);/u);});

test('ordinary selected owner loops reuse only the current exact borrowed source view and allocate no empty owner sessions',async()=>{
 const {borrowAdaptivePreviewSource}=await import('../src/adaptive-preview-source-session.mjs');
 assert.equal(typeof borrowAdaptivePreviewSource,'function');
 const source=new TextEncoder().encode('%PDF-1.7\ncontrolled exact bytes'),edition=H(source),pdf={numPages:1};let opens=0,destroys=0;
 const direct=pdfDirectSourceSession({sourceBytes:source,readEdition:()=>edition,open:()=>{assert.fail('unqualified raw reopen');},openSource:()=>{opens++;return {promise:Promise.resolve(pdf),destroy:async()=>{destroys++;}};}});
 let lease;
 try{
  await direct.withDocument(async(owner,token)=>{
   lease=token;assert.ok(lease);assert.equal(owner,pdf);
   const args={directLease:lease,source,edition,owner};
   const before=source.buffer;
   assert.equal(borrowAdaptivePreviewSource(args),source);
   assert.equal(borrowAdaptivePreviewSource(args).buffer,before);
   assert.equal(borrowAdaptivePreviewSource({...args,owner:{}}),null);
   assert.equal(borrowAdaptivePreviewSource({...args,edition:'f'.repeat(64)}),null);
   const altered=source.slice();altered[0]^=1;assert.equal(borrowAdaptivePreviewSource({...args,source:altered}),null);
   assert.equal(borrowAdaptivePreviewSource({...args,directLease:{}}),null);
  });
  assert.equal(borrowAdaptivePreviewSource({directLease:lease,source,edition,owner:pdf}),null,'retired same-document lease fails closed');
  assert.equal(opens,1);assert.equal(destroys,0);
 }finally{await direct.close();}
 assert.equal(destroys,1);
 const {readFile}=await import('node:fs/promises'),layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 assert.match(layout,/localCover\.localMultilineRows\?\.some\(reading=>!nativeRegion\.placements\.some\(p=>p\.rowId===reading\.ordinal\)\)/u);
 assert.match(layout,/adaptiveRowsNeedingSource&&directOriginalLease\?acquireOrdinaryAdaptiveSession/u);
 assert.match(layout,/borrowAdaptivePreviewSource\(\{directLease:directOriginalLease,source:uploadBytes,edition:exactEdition,owner:sourceDoc\}\)\?\?new Uint8Array\(documentBuffer\.slice\(0\)\)/u);
 assert.match(layout,/borrowAdaptivePreviewSource\(\{directLease:directOriginalLease,source:uploadBytes,edition:inventoryEdition,owner:sourceDoc\}\)\?\?new Uint8Array\(documentBuffer\.slice\(0\)\)/u);
});

// Exercise the actual layout cleanup statement with its real opaque source
// token. An ordinary overlay may be held or produced after the independent
// strict carrier succeeded; neither result may throw during token cleanup.
test('Fo13 detached ordinary label cleanup closes opaque source token without discarding strict carrier',async()=>{
 const {readFile}=await import('node:fs/promises'),layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const start=layout.indexOf('try{overlay=sourceSession&&await composeDetachedOrdinaryNativeLabels('),end=layout.indexOf('if(overlay?.current())',start);
 assert.ok(start>=0&&end>start);const block=layout.slice(start,end),i=block.indexOf('finally{');assert.ok(i>=0);
 const cleanup=block.slice(i).trim();
 const releaseSource=layout.slice(layout.indexOf('const releaseOrdinaryAdaptiveSession='),layout.indexOf('// The ordinary phase',layout.indexOf('const releaseOrdinaryAdaptiveSession=')));
 const release=new Function('ordinarySharedAdaptiveSource','backgroundOrdinaryVisual','closeAdaptivePreviewSourceSession',releaseSource+'return releaseOrdinaryAdaptiveSession;')(null,false,closeAdaptivePreviewSourceSession);
 const run=new Function('sourceSession','releaseOrdinaryAdaptiveSession','work','return (async()=>{try{return await work();}'+cleanup+'})()');
 const source=new TextEncoder().encode('%PDF-1.7\ncontrolled exact source data'),edition=H(source),section={p:1,view:{rotation:0}},doc={fileDigest:edition,sections:[section]};
 const issue=()=>createAdaptivePreviewSourceSession({doc,source,page:1,edition,open:()=>assert.fail('cleanup cannot reopen source'),OPS:{}});
 for(const result of [null,Object.freeze({current:()=>true,previewOnly:true,saveVerified:false})]){
  const token=issue();assert.ok(token);assert.equal(Object.isFrozen(token),true);assert.equal(Object.hasOwn(token,'close'),false);assert.equal(readAdaptivePreviewSessionSource(token,{doc,page:1,edition}),source);
  assert.equal(await run(token,release,async()=>result),result);
  assert.equal(readAdaptivePreviewSessionSource(token,{doc,page:1,edition}),null,'closed private source token revoked');
 }
 assert.equal(await run(null,release,async()=>null),null);
 const token=issue(),failure=Error('independent overlay held by exception');assert.ok(token);
 await assert.rejects(run(token,release,async()=>{throw failure;}),e=>e===failure);
 assert.equal(readAdaptivePreviewSessionSource(token,{doc,page:1,edition}),null);
});

test('foreground ordinary source scope is held once for local, white and adaptive consumers, while strict native routes remain isolated',async()=>{
 const {readFile}=await import('node:fs/promises'),layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const first=layout.indexOf('const acquireOrdinaryAdaptiveSession='),last=layout.indexOf('// The ordinary phase',first);assert.ok(first>=0&&last>first);
 const source={id:'same-private-original'},doc={},directLease={},args={source,doc,directLease,page:7,edition:'edition'};
 const run=(flags)=>{let created=0,closed=0;const tokens=new Map();const functions=new Function('ordinaryLocalVisual','explicitSave','exactOwnerLedger','createAdaptivePreviewSourceSession','readAdaptivePreviewSessionSource','closeAdaptivePreviewSourceSession',`let ordinarySharedAdaptiveSource=null;${layout.slice(first,last)}return {acquireOrdinaryAdaptiveSession,releaseOrdinaryAdaptiveSession,shared:()=>ordinarySharedAdaptiveSource};` )(flags.ordinary===true,flags.save,flags.ledger,a=>{const t={n:++created};tokens.set(t,a);return t;},(t,a)=>{const v=tokens.get(t);return v&&v.doc===a.doc&&v.page===a.page&&v.edition===a.edition?v.source:null;},async t=>{if(tokens.delete(t))closed++;});return {...functions,counts:()=>({created,closed}),argsFor:t=>tokens.get(t)};};
 const ordinary=run({ordinary:true,save:false,ledger:false}),a=ordinary.acquireOrdinaryAdaptiveSession(args);await ordinary.releaseOrdinaryAdaptiveSession(a);const b=ordinary.acquireOrdinaryAdaptiveSession(args);assert.equal(a,b);assert.equal(ordinary.argsFor(a).ordinaryVisual,true,'selected ordinary uses the same natural source scene as background');assert.deepEqual(ordinary.counts(),{created:1,closed:0});assert.equal(ordinary.acquireOrdinaryAdaptiveSession({...args,page:8}),null);assert.equal(ordinary.acquireOrdinaryAdaptiveSession({...args,source:{}}),null,'foreign source cannot reuse token');assert.equal(ordinary.shared(),a);
 for(const flags of [{save:true},{ledger:true}]){const isolated=run({background:false,...flags}),x=isolated.acquireOrdinaryAdaptiveSession(args);await isolated.releaseOrdinaryAdaptiveSession(x);const y=isolated.acquireOrdinaryAdaptiveSession(args);assert.notEqual(x,y);assert.deepEqual(isolated.counts(),{created:2,closed:1});}
});

test('actual synthetic SOP atomic host gets its distinct sealed original source only during current protected transaction',async()=>{
 const {pdfAtomicHostOriginalSourceSession,readAtomicHostOriginalProof,readPdfDirectOriginalLease}=await import('../src/pdf-preview-session.mjs');
 const {PDFDocument,StandardFonts}=await import('pdf-lib'),{getDocument,OPS,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const d=await PDFDocument.create(),p=d.addPage([300,240]),font=await d.embedFont(StandardFonts.Helvetica);p.drawText('Run button source.',{x:20,y:150,font,size:13});const source=await d.save(),edition=H(source),open=data=>getDocument({data,disableFontFace:false,fontExtraProperties:true,verbosity:VerbosityLevel.ERRORS});
 // Before: custom host renderer had no exact direct source lease.
 const old=pdfDirectSourceSession({open:()=>open(source.slice())});assert.equal(await old.withDocument((_doc,lease)=>lease),null);await old.close();
 let opens=0,current=true,saved;const host=pdfAtomicHostOriginalSourceSession({sourceBytes:source,readEdition:()=>edition,openSource:data=>{opens++;return open(data);}});
 try{
  assert.equal(await host.withDocument(()=>false,()=>assert.fail('unproved host called')),null);
  assert.equal(await host.withDocument(()=>current,async(pdf,token)=>{
   saved=token;const proof=readAtomicHostOriginalProof(token,{doc:pdf,edition});assert.ok(proof);assert.equal(readPdfDirectOriginalLease(proof.lease,{source:proof.source,edition}),pdf);
   assert.equal(readAtomicHostOriginalProof(token,{doc:{},edition}),null);assert.equal(readAtomicHostOriginalProof(token,{doc:pdf,edition:'f'.repeat(64)}),null);assert.equal(readAtomicHostOriginalProof({}, {doc:pdf,edition}),null);
   const pg=await pdf.getPage(1),raw=await pg.getTextContent(),section=(await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:1,OPS})).section,doc={sections:[section],fileDigest:edition};
   const token2=createAdaptivePreviewSourceSession({doc,source:proof.source,page:1,edition,open,OPS,directLease:proof.lease,borrowedPage:pg,ordinaryVisual:true});assert.ok(token2);
   const artifact=await acquireAdaptivePreviewSourcePage(token2,{doc,source:proof.source,page:1,edition});assert.ok(artifact?.current());assert.equal(artifact.page,pg);assert.equal(artifact.proofRows[0].sourceSHA,H(section.units[0].orig));assert.equal(await closeAdaptivePreviewSourceSession(token2),true);
   const staleToken=createAdaptivePreviewSourceSession({doc,source:proof.source,page:1,edition,open,OPS,directLease:proof.lease,borrowedPage:pg,ordinaryVisual:true});assert.ok(staleToken);assert.ok((await acquireAdaptivePreviewSourcePage(staleToken,{doc,source:proof.source,page:1,edition}))?.current());
   const reasons=[],oldSections=doc.sections;doc.sections=[section];assert.equal(await closeAdaptivePreviewSourceSession(staleToken,{onStage:s=>reasons.push(s)}),false);assert.deepEqual(reasons,['ordinary-final-source-session-document-graph-held']);doc.sections=oldSections;
   current=false;assert.equal(readAtomicHostOriginalProof(token,{doc:pdf,edition}),null);current=true;assert.equal(readAtomicHostOriginalProof(token,{doc:pdf,edition}),null);return true;
  }),null);
  assert.equal(readAtomicHostOriginalProof(saved,{doc:{},edition}),null);assert.equal(opens,1);
 }finally{await host.close();}
 const bad=pdfAtomicHostOriginalSourceSession({sourceBytes:source,readEdition:()=> 'e'.repeat(64),openSource:()=>assert.fail('wrong source opened')});assert.equal(await bad.withDocument(()=>true,()=>assert.fail('wrong source painted')),null);await bad.close();
});

// Actual independent source metadata may remain available even when its
// optional compound scene (annotations/operator graph) could not qualify.
// Ordinary native owner uses exact initial raw, never reads it a second time.
test('ordinary raw-only live upload source retained independently of unavailable full source scene',async()=>{
 const {PDFDocument,StandardFonts}=await import('pdf-lib'),{getDocument,OPS}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const d=await PDFDocument.create(),p=d.addPage([240,120]),font=await d.embedFont(StandardFonts.Helvetica);p.drawText('Synthetic current source owner',{x:24,y:80,size:12,font});p.drawText('Protected adjacent source',{x:24,y:38,size:12,font});
 const source=new Uint8Array(await d.save()),edition=H(source),sections=[],open=data=>getDocument({data:new Uint8Array(data),disableFontFace:true,useSystemFonts:false}),direct=pdfDirectSourceSession({open:()=>open(source),sourceBytes:source,readEdition:()=>edition,openSource:open});
 let first,storedSection,sourcePage,rawReads=0;
 try{await direct.withDocument(async(pdf,lease)=>{sourcePage=await pdf.getPage(1);const read=sourcePage.getTextContent.bind(sourcePage);sourcePage.getTextContent=(...a)=>{rawReads++;return read(...a);};sourcePage.getAnnotations=async()=>{throw Error('optional independent annotation scene unavailable');};first=await readAdaptiveUploadSourcePage({directLease:lease,source,edition,page:1,sections,OPS});assert.ok(first);assert.equal(first.retained,false);sections.push(storedSection=first.extracted.section);assert.equal(rawReads,1);});
 await direct.withDocument(async(pdf,lease)=>{const args={directLease:lease,source,edition,page:await pdf.getPage(1),section:storedSection};assert.equal(args.page,sourcePage);const sceneReasons=[];assert.equal(readRetainedAdaptiveUploadPageScene({...args,onStage:x=>sceneReasons.push(x)}),null);assert.deepEqual(sceneReasons,['retained-physical-initial-scene-annotations-held']);const raw=readRetainedAdaptiveUploadPageRaw(args);assert.ok(raw?.current());assert.equal(raw.raw,first.raw);assert.equal(raw.sourceOnly,true);assert.equal(raw.paintAuthority,false);assert.equal(raw.saveAuthority,false);assert.equal(rawReads,1);assert.equal(readRetainedAdaptiveUploadPageRaw({...args,edition:'0'.repeat(64)}),null);{const stages=[];assert.equal(readRetainedAdaptiveUploadPageRaw({...args,section:{...storedSection},onStage:x=>stages.push(x)}),null);assert.deepEqual(stages,['retained-raw-cache-section-held']);}assert.equal(readRetainedAdaptiveUploadPageRaw({...args,page:{pageNumber:1}}),null);const old=first.raw.items[0].str;first.raw.items[0].str+='x';assert.equal(raw.current(),false);first.raw.items[0].str=old;assert.equal(raw.current(),false);{const stages=[];assert.equal(readRetainedAdaptiveUploadPageRaw({...args,onStage:x=>stages.push(x)}),null);assert.deepEqual(stages,['retained-raw-cache-source-seal-held']);}});
 }finally{await direct.close();}
 assert.equal(rawReads,1);
});

test('large ordinary source can take the normal owned copy route without requiring an existing borrowed preview',async()=>{
 const {PDFDocument}=await import('pdf-lib');
 const d=await PDFDocument.create();d.addPage([240,120]);const b=await d.save();
 const source=new Uint8Array(b.length+8*1024*1024);source.set(b);source.fill(32,b.length);
 const edition=H(source),doc={fileDigest:edition,sections:[{p:1,view:{rotation:0}}]};
 const open=()=>{throw Error('source lease admission must not parse');};
 const token=createAdaptivePreviewSourceSession({doc,source,page:1,edition,open,OPS:{},ordinaryVisual:true});
 assert.ok(token);assert.equal(readAdaptivePreviewSessionSource(token,{doc,page:1,edition}),source);
 source[15]^=1;assert.equal(readAdaptivePreviewSessionSource(token,{doc,page:1,edition}),null);
 await closeAdaptivePreviewSourceSession(token);
});
