// One exact public source page, actual Chromium, no model/application/OCR.
// All raw bytes/pixels are held only in process and never logged/uploaded.
import assert from 'node:assert/strict';
import {readFile,realpath,lstat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {build} from 'esbuild';
import {chromium} from '@playwright/test';
const H=x=>createHash('sha256').update(x).digest('hex');
assert.equal(process.env.GITHUB_ACTIONS,'true','hosted-only diagnostic');
const root=await realpath(process.argv[2]??''),manifest=await readFile(path.join(root,'manifest.json'));
assert.equal(H(manifest),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
const meta=JSON.parse(manifest).rows.find(r=>r.id==='rit-asml'),file=path.join(root,'fixtures','rit-asml.pdf'),st=await lstat(file),bytes=await readFile(file);
assert.ok(st.isFile()&&!st.isSymbolicLink()&&await realpath(file)===file&&bytes.length===meta.bytes&&H(bytes)===meta.sha256&&meta.sha256==='311eb23235d25c57912cfc20ee2da7ae811d9ce074e8abdb2bb16e2fa25973d9'&&meta.pages===11);
const code=`
import {pdfjs} from './src/read.mjs';
import {pipePDF} from './src/layout.mjs';
import {WorkerMessageHandler} from 'pdfjs-dist/legacy/build/pdf.worker.mjs';
import {PDFDocument,PDFName} from 'pdf-lib';
import {extractNativePdfPageText} from './src/native-page-text.mjs';
import {nativeItemOwnershipForPage} from './src/native-item-ownership.mjs';
import {prepareAtomicPrimaryNativeSource} from './src/pdf-native-primary-group-source.mjs';
import {readNativePageResourceWitness,sameAtomicPrimaryNonselectedPages} from './src/pdf-native-resource-witness.mjs';
import {quotedShowOps,tokenize} from './src/pdf-native-row-span-pilot.mjs';
import {pdfVectorMarks} from './src/pdf-style.mjs';
import {boundedSourceSHA256 as H} from './src/bounded-source-sha.mjs';
import {attributeAtomicSourceFringe} from './test/atomic-primary-source-fringe-proof.mjs';
import catalog from './src/public-reconstructed-body-catalog.json' with {type:'json'};
globalThis.pdfjsWorker={WorkerMessageHandler};
const OPS=pdfjs.OPS,N=PDFName.of,same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),need=(v,s)=>{if(!v)throw Error(s);};
const open=(data,extra={})=>pdfjs.getDocument({...pipePDF(),...extra,data:new Uint8Array(data)});
const raw=b=>Array.from(b,c=>String.fromCharCode(c)).join('');
const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const transcript=raw=>raw.items.filter(i=>typeof i.str==='string').map(i=>[i.str,i.dir,i.transform,i.width,i.height,i.hasEOL]);
const glyphs=a=>a?.[0]?.map(g=>typeof g==='number'?g:[g.unicode,g.fontChar,g.width,g.isSpace]);
const scope=b=>[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88];
const showIndices=l=>l.fnArray.flatMap((op,i)=>op===OPS.showText?[i]:[]);
const noMode=l=>!l.fnArray.includes(OPS.setTextRenderingMode);
const dimensions=(q,v)=>{const pts=[[q[0],q[1]],[q[0],q[3]],[q[2],q[1]],[q[2],q[3]]].map(p=>v.convertToViewportPoint(...p));return [Math.floor(Math.min(...pts.map(p=>p[0]))),Math.floor(Math.min(...pts.map(p=>p[1]))),Math.ceil(Math.max(...pts.map(p=>p[0]))),Math.ceil(Math.max(...pts.map(p=>p[1])))];};
function vectorProtection(list,view){
 // Exact source contains no raster/form. Every actual constructPath is
 // conservatively bounded, except independently recognized full-page
 // white backdrop. Unknown raw path shape is held, never ignored.
 const marks=pdfVectorMarks(list,OPS),white=new Set(marks.filter(m=>m.ink==='#ffffff'&&same(m.box,view)).map(m=>m.pathIndex));
 const stack=[],out=[];let m=[1,0,0,1,0,0],width=1,miter=10;
 for(const [i,k] of list.fnArray.entries()){
  const a=list.argsArray[i];
  if(k===OPS.save){stack.push({m:m.slice(),width,miter});continue;}
  if(k===OPS.restore){const q=stack.pop();need(q,'vector-state');m=q.m;width=q.width;miter=q.miter;continue;}
  if(k===OPS.transform){need(Array.isArray(a)&&a.length===6&&a.every(Number.isFinite),'vector-transform');const [s,b,c,d,e,f]=m,[g,h,j,l,x,y]=a;m=[s*g+c*h,b*g+d*h,s*j+c*l,b*j+d*l,s*x+c*y+e,b*x+d*y+f];continue;}
  if(k===OPS.setLineWidth){need(Number.isFinite(a?.[0])&&a[0]>=0,'vector-width');width=a[0];continue;}
  if(k===OPS.setMiterLimit){need(Number.isFinite(a?.[0])&&a[0]>=1&&a[0]<=100,'vector-width');miter=a[0];continue;}
  if(k!==OPS.constructPath||white.has(i))continue;
  const bounds=a?.[2];need(bounds?.length===4&&Array.from(bounds).every(Number.isFinite),'vector-bounds');
  const [L,B,R,T]=bounds,pts=[[L,B],[L,T],[R,B],[R,T]].map(([x,y])=>[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]]);
  // Conservatively pad even fill marks; no unobserved path may certify a
  // fringe. Actual exact pixel preservation is additionally mandatory.
  const pad=Math.max(Math.hypot(m[0],m[1]),Math.hypot(m[2],m[3]))*width*Math.max(2,miter)+1;
  const q=[Math.min(...pts.map(p=>p[0]))-pad,Math.min(...pts.map(p=>p[1]))-pad,Math.max(...pts.map(p=>p[0]))+pad,Math.max(...pts.map(p=>p[1]))+pad];
  if(q[0]<q[2]&&q[1]<q[3])out.push(q);
 }
 need(stack.length===0,'vector-state');return out;
}
window.atomicSourceFringe=async input=>{
 let phase='source-admission';
 try{
 need(globalThis.isSecureContext===true&&!!globalThis.crypto?.subtle,'browser-secure-context');
 const source=new Uint8Array(input),edition='311eb23235d25c57912cfc20ee2da7ae811d9ce074e8abdb2bb16e2fa25973d9';
 need(await hash(source)===edition,'source-sha');phase='original-native';const originalTask=open(source,{fontExtraProperties:true});let request,plan,rawOriginal,originalList,section,originalView;
 try{
  const doc=await originalTask.promise,p=await doc.getPage(7);need(doc.numPages===11&&p.rotate===0&&same(p.view,[0,0,612,792])&&same(await p.getAnnotations({intent:'any'}),[]),'source-page');
  originalView=p.view;rawOriginal=await p.getTextContent();originalList=await p.getOperatorList();need(noMode(originalList),'source-original-render-mode');
  section=(await extractNativePdfPageText({pg:p,raw:rawOriginal,view:p.getViewport({scale:1}),p:7,OPS})).section;
  const e=catalog.find(v=>v.edition===edition&&v.page===7&&v.semanticRole==='reticle-unload-ui-pair-v1');
  request={pageNumber:7,view:p.view.slice(),rows:e.primaryGroups[0].rows.map(r=>({rowIndex:r.index,original:section.units[r.index].orig,localized:r.target,boxes:section.units[r.index].boxes.map(({x,y,w,h})=>({x,y,w,h}))}))};
  phase='atomic-plan';plan=await prepareAtomicPrimaryNativeSource({source,sourceSha:edition,request,open,OPS});need(plan?.omitted.binding.operators===11&&plan.omitted.binding.scopes.length===3,'atomic-source-plan');
 }finally{await originalTask.destroy();}
 phase='raw-resource';const sourceDoc=await PDFDocument.load(source,{updateMetadata:false,throwOnInvalidObject:true}),witness=await readNativePageResourceWitness({document:sourceDoc,pageNumber:7,ordered:true,soleOverprintModeResources:true});
 need(witness?.streams.length===1&&witness.soleOverprintModeResourceClosure?.digest==='eab1dec4551afc01e6ee9cea4e187fa3d8112b3decabd07319965909b23b7a83','source-resource');
 phase='raw-slots';const text=raw(witness.decodedBytes),tokens=tokenize(text),slots=quotedShowOps(tokens);
 need(Array.isArray(slots),'source-slots');
 for(const [i,t] of tokens.entries())if(t.word==="'"){const prev=tokens[i-1];need(prev?.kind==='literal'&&text.slice(prev.from,prev.to)==='( )','source-blank-slot');slots.push({from:prev.from,to:t.to,k:'blank-next-line'});}
 slots.sort((a,b)=>a.from-b.from);const shows=showIndices(originalList);
 need(slots.length===shows.length&&shows.length===109,'source-slot-order');
 const groups=plan.omitted.binding.sourceStyles;
 need(same(groups.map(g=>g.map(r=>r.operatorIndex)),[[170,172,175,178,181],[186,189,192,195],[200,202]]),'source-selected-operators');
 const variants=[];
 for(const group of groups){
  const ids=group.map(r=>shows.indexOf(r.operatorIndex));need(ids.every(i=>i>=0&&slots[i].k!=='blank-next-line')&&new Set(ids).size===ids.length,'source-selected-slot');
  for(const r of group){const g=originalList.argsArray[r.operatorIndex]?.[0];need(Array.isArray(g)&&H(g.map(v=>typeof v==='number'?'':v.unicode??'').join('').trim())===r.sourceSHA,'source-selected-glyph');}
  phase='variant-write';let next=text;for(const i of ids.slice().sort((a,b)=>b-a)){const q=slots[i];next=next.slice(0,q.from)+'3 Tr '+text.slice(q.from,q.to)+' 0 Tr'+next.slice(q.to);}
  const v=await PDFDocument.load(source,{updateMetadata:false,throwOnInvalidObject:true}),p=v.getPage(6);p.node.set(N('Contents'),v.context.register(v.context.flateStream(Uint8Array.from(next,c=>c.charCodeAt(0)))));
  phase='variant-resource';const out=await v.save({useObjectStreams:false}),check=await PDFDocument.load(out,{updateMetadata:false,throwOnInvalidObject:true}),rw=await readNativePageResourceWitness({document:check,pageNumber:7,ordered:true,soleOverprintModeResources:true});
  need(rw&&raw(rw.decodedBytes)===next&&same(rw.soleOverprintModeResourceClosure,witness.soleOverprintModeResourceClosure)&&await sameAtomicPrimaryNonselectedPages(sourceDoc,check,7),'variant-raw-resource');
  phase='variant-operator';const task=open(out,{fontExtraProperties:true});
  try{const d=await task.promise,p=await d.getPage(7),list=await p.getOperatorList(),s=showIndices(list),modes=list.fnArray.flatMap((op,i)=>op===OPS.setTextRenderingMode?[[i,list.argsArray[i][0]]]:[]);
   need(same(list.fnArray.filter(op=>op!==OPS.setTextRenderingMode),originalList.fnArray)&&s.length===shows.length&&same(s.map(i=>glyphs(list.argsArray[i])),shows.map(i=>glyphs(originalList.argsArray[i])))&&same(modes,ids.flatMap(i=>[[s[i]-1,3],[s[i]+1,0]])),'variant-only-selected-visibility');
   phase='variant-transcript';need(same(transcript(await p.getTextContent()),transcript(rawOriginal)),'variant-native-advances');
  }finally{await task.destroy();}
  variants.push(out);
 }
 phase='protected-geometry';const own=nativeItemOwnershipForPage(section);need(own,'native-protected-geometry');const selected=new Set(request.rows.flatMap(r=>own.rows[r.rowIndex].indices));
 need(rawOriginal.items.every(i=>!i.str?.trim()||Array.isArray(i.transform)&&i.transform[0]>0&&i.transform[3]>0&&Math.abs(i.transform[1])<=1e-6&&Math.abs(i.transform[2])<=1e-6),'native-protected-geometry');
 const nativeProtected=rawOriginal.items.flatMap((i,k)=>selected.has(k)||typeof i.str!=='string'||!i.str.trim()?[]:[scope({x:i.transform[4],y:i.transform[5],w:i.width,h:i.height})]);
 need(nativeProtected.every(q=>q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3]),'native-protected-geometry');
 const vectorProtected=vectorProtection(originalList,originalView),screens=[];
 for(const scale of [1,1.5]){
  const render=async b=>{const t=open(b);try{const d=await t.promise,p=await d.getPage(7),v=p.getViewport({scale}),w=Math.ceil(v.width),h=Math.ceil(v.height),c=document.createElement('canvas');c.width=w;c.height=h;
   try{await p.render({canvas:c,viewport:v,background:'white'}).promise;return {v,w,h,pixels:c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data};}finally{c.width=c.height=1;}
  }finally{await t.destroy();}};
  phase='default-original-raster';const original=await render(source);
  phase='default-omission-raster';const omitted=await render(plan.omitted.bytes),isolated=[];
  phase='default-isolated-raster';for(const v of variants)isolated.push(await render(v));
  need([omitted,...isolated].every(r=>r.w===original.w&&r.h===original.h&&same(r.v.transform,original.v.transform)),'raster-parity');
  const project=q=>dimensions(q,original.v).map((x,i)=>Math.max(0,Math.min(i%2?original.h:original.w,x)));
  phase='pixel-attribution';const result=attributeAtomicSourceFringe({original:original.pixels,omitted:omitted.pixels,isolated:isolated.map(r=>r.pixels),width:original.w,height:original.h,scopes:plan.omitted.binding.scopes.map(project),nativeProtected:nativeProtected.map(project).filter(q=>q[0]<q[2]&&q[1]<q[3]),vectorProtected:vectorProtected.map(project).filter(q=>q[0]<q[2]&&q[1]<q[3])});
  need(result,'raster-ownership');screens.push({scale,...result});
 }
 return {sourceOnly:true,paintAuthority:false,sourceGroups:groups.length,selectedOperators:11,priorReproduced:screens[0].outside===6&&screens[1].outside===0,screens};
 }catch(e){
  const reasons=['browser-secure-context','source-sha','source-page','source-original-render-mode','atomic-source-plan','source-resource','source-slots','source-blank-slot','source-slot-order','source-selected-operators','source-selected-slot','source-selected-glyph','variant-raw-resource','variant-only-selected-visibility','variant-native-advances','native-protected-geometry','vector-state','vector-transform','vector-width','vector-bounds','raster-parity','raster-ownership'];
  return {held:true,phase,reason:reasons.includes(e?.message)?e.message:'unexpected',errorClass:['Error','TypeError','RangeError','DOMException','SecurityError'].includes(e?.name)?e.name:'unknown',sourceOnly:true,paintAuthority:false};
 }
};
`;
// An opaque about:blank is not a trustworthy WebCrypto context. Serve only
// an empty HTML page on the isolated loopback origin; original PDF bytes
// still travel exclusively through the local Playwright protocol.
let browser,phase='compile';
try{
 const out=await build({stdin:{contents:code,resolveDir:path.resolve('.')},bundle:true,write:false,format:'iife',platform:'browser',loader:{'.wasm':'binary'},define:{'import.meta.url':'location.href'},target:'chrome138'});
 const base='http://127.0.0.1:41737';
 phase='chromium-launch';browser=await chromium.launch();const context=await browser.newContext({serviceWorkers:'block'});let outward=0,served=0;
 await context.route(/^https?:/u,r=>{const q=r.request();if(!served&&q.method()==='GET'&&q.isNavigationRequest()&&q.url()===base+'/'){served++;return r.fulfill({status:200,contentType:'text/html',headers:{'Cache-Control':'no-store'},body:'<!doctype html><html><body></body></html>'});}outward++;return r.abort();});
 await context.routeWebSocket('**/*',async socket=>{outward++;await socket.close();});
 phase='browser-navigation';const page=await context.newPage();await page.goto(base+'/',{waitUntil:'load'});
 phase='browser-secure-context';assert.equal(await page.evaluate(expected=>location.origin===expected&&globalThis.isSecureContext===true&&!!globalThis.crypto?.subtle,base),true);assert.equal(served,1);
 phase='browser-injection';await page.addScriptTag({content:out.outputFiles[0].text});
 phase='browser-evaluate';const result=await page.evaluate(input=>window.atomicSourceFringe(input),Array.from(bytes));
 phase='receipt';assert.equal(served,1);assert.equal(outward,0);assert.equal(result.sourceOnly,true);assert.equal(result.paintAuthority,false);
 if(result.held){
  const phases=['source-admission','original-native','atomic-plan','raw-resource','raw-slots','variant-write','variant-resource','variant-operator','variant-transcript','protected-geometry','default-original-raster','default-omission-raster','default-isolated-raster','pixel-attribution'];
  const reasons=['browser-secure-context','source-sha','source-page','source-original-render-mode','atomic-source-plan','source-resource','source-slots','source-blank-slot','source-slot-order','source-selected-operators','source-selected-slot','source-selected-glyph','variant-raw-resource','variant-only-selected-visibility','variant-native-advances','native-protected-geometry','vector-state','vector-transform','vector-width','vector-bounds','raster-parity','raster-ownership','unexpected'];
  console.error(JSON.stringify({stage:phases.includes(result.phase)?result.phase:'unknown',reason:reasons.includes(result.reason)?result.reason:'unknown',errorClass:['Error','TypeError','RangeError','DOMException','SecurityError'].includes(result.errorClass)?result.errorClass:'unknown',actual:'held',sourceOnly:true,paintAuthority:false,outward}));process.exitCode=1;
 }else{
  assert.equal(result.sourceGroups,3);assert.equal(result.selectedOperators,11);
  console.log(JSON.stringify({stage:'atomic-source-fringe-attribution',outward,...result}));
 }
}catch(e){
 console.error(JSON.stringify({stage:phase,errorClass:['Error','TypeError','RangeError','DOMException','SecurityError','AssertionError','TimeoutError'].includes(e?.name)?e.name:'unknown',expected:'exact original raw source slots and independent visibility-only pixel attribution',actual:'held',sourceOnly:true,paintAuthority:false}));process.exitCode=1;
}finally{await browser?.close();}
