import test from 'node:test';
import assert from 'node:assert/strict';
import {PDFDocument,PDFName,StandardFonts} from 'pdf-lib';
import {openNativePageSource,reopenNativeProbeBytes} from '../src/pdf-native-reopen-bridge.mjs';
const N=PDFName.of,region=[10,65,120,100];
async function fixture(shared=false){
 const doc=await PDFDocument.create(),page=doc.addPage([200,140]),other=doc.addPage([200,140]);
 const font=await doc.embedFont(StandardFonts.Courier);
 const text='BT /Courier 12 Tf 1 0 0 1 20 80 Tm (KEEP) Tj ET';
 const ref=doc.context.register(doc.context.flateStream(text));
 page.node.setFontDictionary(N('Courier'),font.ref);page.node.addContentStream(ref);
 if(shared)other.node.addContentStream(ref);
 const source=await doc.save({useObjectStreams:false});
 return {source,text};
}
test('local reopen derives first witness from actual bytes and independently reopens an exact marker stream',async()=>{
 const {source,text}=await fixture(),witness=await openNativePageSource(source,1);
 assert.ok(witness); assert.equal(witness.rawText,text);
 const replacement=text.replace('(KEEP)',' 3 Tr 0 Tr (KEEP)');
 const check=await reopenNativeProbeBytes({source,pageNumber:1,sourceSha:witness.sourceSha,streamRef:witness.streamRef,
  decodedSha:witness.decodedSha,region,replacement});
 assert.ok(check); assert.notEqual(check.draftSha,witness.sourceSha);
 assert.equal((await openNativePageSource(check.bytes,1)).rawText,replacement);
 assert.equal((await openNativePageSource(source,1)).rawText,text);
});
test('wrong hash, copied page, tainted source and a shared PDF Contents ref fail closed',async()=>{
 const {source,text}=await fixture(),old=await openNativePageSource(source,1);
 const params={source,pageNumber:1,sourceSha:old.sourceSha,streamRef:old.streamRef,decodedSha:old.decodedSha,region,replacement:text.replace('(KEEP)',' 3 Tr 0 Tr (KEEP)')};
 assert.equal(await reopenNativeProbeBytes({...params,replacement:text.replace('KEEP','INJECT')}),null);
 assert.equal(await reopenNativeProbeBytes({...params,pageNumber:2}),null);
 assert.equal(await reopenNativeProbeBytes({...params,decodedSha:'0'.repeat(64)}),null);
 assert.equal(await reopenNativeProbeBytes({...params,streamRef:'9999 0 R'}),null);
 assert.equal(await reopenNativeProbeBytes({...params,source:new Uint8Array(32)}),null);
 const copy=await fixture(true);
 assert.equal(await openNativePageSource(copy.source,1),null);
});

test('separate PDF.js loads see one marker pair and identical native text, order and origin',async()=>{
 const {getDocument,OPS}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const {fileURLToPath}=await import('node:url');
 const {source,text}=await fixture(),w=await openNativePageSource(source,1);
 const probe=await reopenNativeProbeBytes({...w,source,region,replacement:text.replace('(KEEP)',' 3 Tr 0 Tr (KEEP)')});
 async function observe(bytes){
  const task=getDocument({data:bytes.slice(),standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url))});
  try{
   const doc=await task.promise,page=await doc.getPage(1),ops=await page.getOperatorList();
   return {pages:doc.numPages,view:page.view,rotate:page.rotate,
    markers:ops.fnArray.flatMap((op,i)=>op===OPS.setTextRenderingMode?ops.argsArray[i]:[]),
    text:(await page.getTextContent()).items.map(({str,transform,width,height})=>({str,transform,width,height}))};
  }finally{await task.destroy();}
 }
 const o=await observe(source),d=await observe(probe.bytes);
 assert.equal(o.text[0].str,'KEEP');
 assert.deepEqual(o.markers,[]);assert.deepEqual(d.markers,[3,0]);
 assert.deepEqual({...d,markers:[]},o);
});

test('tiny marker byte preparation starts before baseline work, retains actual exact reopened source and is single-use',async()=>{
 const {prepareTinyNativeMarkerProbe}=await import('../src/pdf-native-browser-transcript.mjs');
 const {inspectNativeRawShowScope}=await import('../src/pdf-native-row-span-pilot.mjs');
 const {readFile}=await import('node:fs/promises');
 const {source,text}=await fixture(),w=await openNativePageSource(source,1);
 const request={source,sourceSha:w.sourceSha,pageNumber:1,streamRef:w.streamRef,decodedSha:w.decodedSha,
  rawText:w.rawText,spans:inspectNativeRawShowScope(w.rawText,w.graphics,region),scope:region};
 const probeText=text.replace('(KEEP)',' 3 Tr 0 Tr (KEEP)');
 const actual={pdfBytes:source.slice(),sourceSha:w.sourceSha,pageNumber:1,streamRef:w.streamRef,decodedSha:w.decodedSha,probeText,scope:region};
 let starts=0,unblock;
 const blocked=new Promise(r=>{unblock=r;});
 const lease=prepareTinyNativeMarkerProbe({...request,write:async args=>{starts++;await blocked;return reopenNativeProbeBytes(args);}});
 assert.ok(lease);await Promise.resolve();assert.equal(starts,1,'raw marker byte work begins before independent baseline is awaited');
 const pending=lease.take(actual);unblock();const prepared=await pending;assert.ok(prepared);
 const direct=await reopenNativeProbeBytes({source,pageNumber:1,sourceSha:w.sourceSha,streamRef:w.streamRef,decodedSha:w.decodedSha,region,replacement:probeText});
 assert.deepEqual(prepared,direct);assert.equal((await openNativePageSource(prepared.bytes,1)).rawText,probeText);assert.equal((await openNativePageSource(source,1)).rawText,text);
 assert.equal(await lease.take(actual),null);await lease.settle();assert.equal(starts,1);
 const code=await readFile(new URL('../src/pdf-native-browser-transcript.mjs',import.meta.url),'utf8');
 const start=code.indexOf('markerAhead=prepareTinyNativeMarkerProbe'),baseline=code.indexOf('const baseline=await observe');assert.ok(start>=0&&baseline>start);
 const take=code.indexOf('markerAhead.take('),staged=code.indexOf('const staged=await observe');assert.ok(take>=0&&staged>take);
 assert.match(code,/staged\.ink!==baseline\.ink[\s\S]*?equal\(staged\.items,baseline\.items\)/u);
});

test('tiny marker byte staging refuses oversized or malformed shapes without invoking accessors; later custody mismatch consumes lease',async()=>{
 const {prepareTinyNativeMarkerProbe}=await import('../src/pdf-native-browser-transcript.mjs');
 const {inspectNativeRawShowScope}=await import('../src/pdf-native-row-span-pilot.mjs');
 const {source,text}=await fixture(),w=await openNativePageSource(source,1),spans=inspectNativeRawShowScope(w.rawText,w.graphics,region);
 const req={source,sourceSha:w.sourceSha,pageNumber:1,streamRef:w.streamRef,decodedSha:w.decodedSha,rawText:w.rawText,spans,scope:region};
 const actual={pdfBytes:source.slice(),sourceSha:w.sourceSha,pageNumber:1,streamRef:w.streamRef,decodedSha:w.decodedSha,probeText:text.replace('(KEEP)',' 3 Tr 0 Tr (KEEP)'),scope:region};
 let calls=0,gets=0;
 const write=async a=>{calls++;return reopenNativeProbeBytes(a);};
 const badScope=region.slice();Object.defineProperty(badScope,0,{get(){gets++;return region[0];}});
 const badSpan=spans.map(x=>({...x}));Object.defineProperty(badSpan[0],'from',{get(){gets++;return spans[0].from;}});
 for(const bad of [{source:new Uint8Array(65537)},{rawText:'x'.repeat(4097)},{scope:badScope},{spans:badSpan},{spans:[{from:String(spans[0].from)}]},{scope:[10,'65',120,100]},{pageNumber:25}]){
  assert.equal(prepareTinyNativeMarkerProbe({...req,...bad,write}),null);
 }
 await Promise.resolve();assert.equal(gets,0);assert.equal(calls,0);
 for(const altered of [{sourceSha:'0'.repeat(64)},{pageNumber:2},{streamRef:'999 0 R'},{decodedSha:'0'.repeat(64)},{probeText:'wrong'},{scope:[10,65,121,100]},{pdfBytes:Uint8Array.from(actual.pdfBytes,(v,i)=>i===15?v^1:v)}]){
  const lease=prepareTinyNativeMarkerProbe({...req,write});assert.ok(lease);
  assert.equal(await lease.take({...actual,...altered}),null);assert.equal(await lease.take(actual),null);await lease.settle();
 }
 assert.equal(calls,7);
 const mutable=source.slice(),lease=prepareTinyNativeMarkerProbe({...req,source:mutable,write});mutable[15]^=1;
 const proof=await lease.take(actual);assert.ok(proof,'approved original copy is independent of later caller mutation');await lease.settle();
 const abort=new AbortController();let started=0,unblock;const blocked=new Promise(r=>{unblock=r;});
 const canceled=prepareTinyNativeMarkerProbe({...req,signal:abort.signal,write:async args=>{started++;await blocked;return reopenNativeProbeBytes(args);}});
 await Promise.resolve();assert.equal(started,1);const waiting=canceled.take(actual);abort.abort();unblock();assert.equal(await waiting,null);await canceled.settle();
 assert.equal(prepareTinyNativeMarkerProbe({...req,signal:abort.signal,write}),null);
});

test('pending real marker byte write cannot return a lease after source, scope or request identity drifts',async()=>{
 const {prepareTinyNativeMarkerProbe}=await import('../src/pdf-native-browser-transcript.mjs');
 const {inspectNativeRawShowScope}=await import('../src/pdf-native-row-span-pilot.mjs');
 const {source,text}=await fixture(),w=await openNativePageSource(source,1),spans=inspectNativeRawShowScope(w.rawText,w.graphics,region);
 const req={source,sourceSha:w.sourceSha,pageNumber:1,streamRef:w.streamRef,decodedSha:w.decodedSha,rawText:w.rawText,spans,scope:region};
 let getterCalls=0;
 for(const mutation of ['none','byte','scope','identity','bytes-replaced','scope-replaced','scope-accessor','identity-accessor']){
  const args={pdfBytes:source.slice(),sourceSha:w.sourceSha,pageNumber:1,streamRef:w.streamRef,decodedSha:w.decodedSha,probeText:text.replace('(KEEP)',' 3 Tr 0 Tr (KEEP)'),scope:region.slice()};
  let release;const deferred=new Promise(r=>{release=r;});
  const lease=prepareTinyNativeMarkerProbe({...req,write:async options=>{await deferred;return reopenNativeProbeBytes(options);}});
  const pending=lease.take(args);
  if(mutation==='byte')args.pdfBytes[0]^=1;
  if(mutation==='scope')args.scope[2]+=1;
  if(mutation==='identity')args.pageNumber=2;
  if(mutation==='bytes-replaced')args.pdfBytes=args.pdfBytes.slice();
  if(mutation==='scope-replaced')args.scope=args.scope.slice();
  if(mutation==='scope-accessor'){const n=args.scope[2];Object.defineProperty(args.scope,2,{get(){getterCalls++;return n;}});}
  if(mutation==='identity-accessor')Object.defineProperty(args,'pageNumber',{get(){getterCalls++;return 1;}});
  release();
  const proof=await pending;assert.equal(Boolean(proof),mutation==='none',mutation);
  assert.equal(await lease.take(args),null,'single-use regardless of custody');
  await lease.settle();
 }
 assert.equal(getterCalls,0);
});
