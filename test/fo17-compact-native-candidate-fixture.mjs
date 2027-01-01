// Actual fixed public original, one page only. Requires host CJK coverage.
// This is a worker-candidate test, not the independent browser/Poppler gate.
import assert from 'node:assert/strict';
import {readFile,realpath,lstat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {createCanvas} from '@napi-rs/canvas';
import {prepareFo17CompactNativeCandidate} from '../src/pdf-native-fo17-compact-candidate.mjs';
import {prepareFo17ProtectedAdjacentReading} from '../src/public-fo17-compact-descriptor.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import catalog from '../src/public-reconstructed-body-catalog.json' with {type:'json'};
const sha=b=>createHash('sha256').update(b).digest('hex');
const sourceSha='da6e0490784f56777ec6ae6275dee72acaa074d0554eeaffaf82fa67a25bb680';
const rows=()=>[{index:22,sourceSHA:'d92edc3df8c7038809fd922bcfc4a0cab2dc99a1494e1df8b8224048471d8305',targetSHA:'ba690112ba16d40b1255415fe2ce8f5f7e3845f38e6c3724484a2c9cd75b26a4'},{index:23,sourceSHA:'5698f4c336af4e3817bc7f133c3befdcfef3b5209997fcc0ee03cea4ac7bbf0a',targetSHA:'a7caa1855a99a2bd084e9fcc93ce35c43c9f8c6034af4f605460bc5c0fef25ae'}];
const open=data=>getDocument({data,isEvalSupported:false,disableFontFace:true,useSystemFonts:true,verbosity:VerbosityLevel.ERRORS});
const root=await realpath(process.argv[2]??'');
const manifest=await readFile(path.join(root,'manifest.json'));
assert.equal(sha(manifest),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
const original=JSON.parse(manifest).rows.find(r=>r.id==='foamtec-17');
assert.equal(original.sha256,sourceSha);
const file=path.join(root,'fixtures','foamtec-17.pdf');assert.equal(await realpath(file),file);const st=await lstat(file);assert.ok(st.isFile()&&!st.isSymbolicLink());
const source=new Uint8Array(await readFile(file));assert.equal(source.length,original.bytes);assert.equal(sha(source),sourceSha);
// Exact adjacent owner is not white margin: independently omit only its
// eight native shows and require changed original ink in the intersection.
const adjacentTask=open(source.slice());
try{
 const p=await (await adjacentTask.promise).getPage(1),section=(await extractNativePdfPageText({pg:p,p:1,view:p.getViewport({scale:1}),raw:await p.getTextContent(),OPS})).section;
 const row=section.units[24],pins=catalog.find(g=>g.edition===sourceSha&&g.page===1).primaryGroups[0].rows;
 const markers=new Map(pins.map(r=>[section.units[r.index],Object.freeze({group:'public-primary-'+sourceSha+':1:0',sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,text:r.target,literal:false,primaryOnly:true,sourceOnly:true,paintAuthority:false,ownerApproved:false})]));
 row.tr='本機測試：保持完整閱讀譯文';const args={edition:sourceSha,section,unit:row,read:u=>markers.get(u)};
 const held=await prepareFo17ProtectedAdjacentReading(args);assert.ok(held?.current());assert.equal(held.target,row.tr);
 assert.equal(await prepareFo17ProtectedAdjacentReading({...args,edition:'0'.repeat(64)}),null);
 assert.equal(await prepareFo17ProtectedAdjacentReading({...args,unit:section.units[25]}),null);
 const old=row.tr,pending=prepareFo17ProtectedAdjacentReading(args);row.tr='不同譯文';assert.equal(await pending,null);assert.equal(held.current(),false);row.tr=old;
 const originalBox=row.boxes[0];row.boxes[0]={...originalBox};assert.equal(held.current(),false);row.boxes[0]=originalBox;
 originalBox.x+=1;assert.equal(await prepareFo17ProtectedAdjacentReading(args),null);originalBox.x-=1;
 const text=row.text;row.text='foreign';assert.equal(await prepareFo17ProtectedAdjacentReading(args),null);row.text=text;
 const vp=p.getViewport({scale:1200/792}),r=[90,243.8,357.6,245.0901],a=vp.convertToViewportPoint(r[0],r[3]),z=vp.convertToViewportPoint(r[2],r[1]),x=Math.floor(a[0]),y=Math.floor(a[1]),w=Math.ceil(z[0])-x,h=Math.ceil(z[1])-y,shows=new Set([614,618,624,634,641,651,655,659]),omitted=[];
 const frame=async remove=>{const canvas=createCanvas(Math.ceil(vp.width),Math.ceil(vp.height)),context=canvas.getContext('2d');try{await p.render({canvas,canvasContext:context,viewport:vp,background:'white',...(remove?{operationsFilter:(i,list)=>{if(shows.has(i)&&list.fnArray[i]===OPS.showText){omitted.push(i);return false;}return true;}}:{})}).promise;return context.getImageData(x,y,w,h).data;}finally{canvas.width=canvas.height=1;}};
 const before=await frame(false),after=await frame(true);assert.deepEqual(omitted,[...shows]);let changed=0;
 for(let i=0;i<before.length;i+=4)if([0,1,2,3].some(j=>before[i+j]!==after[i+j]))changed++;
 assert.ok(changed>0,'exact adjacent source ink overlaps protected band');
 console.log(JSON.stringify({case:'Fo17 adjacent protected source ink',sourceSha,row:24,showCount:omitted.length,overlapChanged:changed,readingOnly:true}));
}finally{await adjacentTask.destroy();}
const run=(extra={})=>prepareFo17CompactNativeCandidate({source,sourceSha,pageNumber:1,targets:rows(),open,OPS,createCanvas,...extra});
const result=await run();assert.ok(result,'exact Fo17 compact visible worker candidate');
const b=result.binding;
assert.equal(sha(result.bytes),b.sha);assert.equal(b.compact,'鑽石研磨墊');assert.deepEqual(b.canonicalRows,rows());
assert.equal(b.measuredPoints.length,2);assert.ok(b.measuredPoints.every(x=>Number.isFinite(x)&&x>0));
assert.equal(b.changes.length,2);assert.ok(b.changes.every(x=>[x.removed,x.written,x.finalDelta].every(y=>y.length===2&&y.every(n=>n>=20))));
assert.equal(b.paintAuthority,false);assert.equal(b.saveAuthority,false);assert.equal(b.automaticStore,false);
// Actual host optical face differs from the nominal source points. Use the
// same real font for measurement and drawing in the two source-owned tiles;
// the source PDF, native text and independent reopened raster are unchanged.
let smallerTiles=0;
const enlargedRealFontCanvas=(w,h)=>{const c=createCanvas(w,h);c.toBlob=fn=>c.encode('png').then(x=>fn(new Blob([x],{type:'image/png'})));
 if(w>400&&w<420&&h===52){smallerTiles++;const g=c.getContext('2d'),d=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(g),'font');Object.defineProperty(g,'font',{configurable:true,get(){return d.get.call(this);},set(v){d.set.call(this,v.replace(/([0-9.]+)px/u,(_,n)=>Number(n)*2+'px'));}});}return c;};
const smaller=await run({createCanvas:enlargedRealFontCanvas});assert.ok(smaller,'actual sub-eight-point typed geometry must retain both complete visible and searchable rows');assert.equal(smallerTiles,2);assert.equal(smaller.binding.compact,b.compact);assert.deepEqual(smaller.binding.canonicalRows,b.canonicalRows);assert.ok(smaller.binding.measuredPoints.every(x=>Number.isFinite(x)&&x>0&&x<8));assert.ok(smaller.binding.changes.every(x=>[x.removed,x.written,x.finalDelta].every(y=>y.length===2&&y.every(n=>n>0))));assert.equal(smaller.binding.paintAuthority,false);assert.equal(smaller.binding.saveAuthority,false);assert.equal(sha(smaller.bytes),smaller.binding.sha);
const missing=rows();missing.pop();const duplicate=rows();duplicate[1]=duplicate[0];const wrong=rows();wrong[1].targetSHA='0'.repeat(64);
let getterCalls=0;const accessor=rows();Object.defineProperty(accessor[0],'index',{enumerable:true,get(){getterCalls++;return 22}});
const changed=source.slice();changed[0]^=1;
for(const bad of [{targets:missing},{targets:duplicate},{targets:wrong},{targets:rows().reverse()},{targets:accessor},{source:changed},{sourceSha:'0'.repeat(64)},{pageNumber:2},{signal:{aborted:true}}])assert.equal(await run(bad),null);
assert.equal(getterCalls,0);
const drift=rows();let called=false;assert.equal(await run({targets:drift,open:data=>{called=true;drift[0].targetSHA='0'.repeat(64);return open(data);}}),null);assert.equal(called,true);
// Exact candidate hash return fence: mutate live state during the last
// output digest, after all real visible/native comparisons completed.
for(const which of ['source','target','abort']){
 const input=source.slice(),targets=rows(),controller=new AbortController(),proto=Object.getPrototypeOf(crypto.subtle),d=Object.getOwnPropertyDescriptor(proto,'digest');let reached=false;
 Object.defineProperty(proto,'digest',{...d,value:async function(algorithm,data){
  const output=await d.value.call(this,algorithm,data);
  if(!reached&&Buffer.from(output).toString('hex')===b.sha){reached=true;if(which==='source')input[0]^=1;else if(which==='target')targets[0].targetSHA='0'.repeat(64);else controller.abort();}
  return output;
 }});
 try{assert.equal(await run({source:input,targets,signal:controller.signal}),null);assert.equal(reached,true);}
 finally{Object.defineProperty(proto,'digest',d);}
}
console.log(JSON.stringify({sourceSha,positive:1,negative:13,measuredPoints:b.measuredPoints,changes:b.changes,paintAuthority:false,saveAuthority:false}));
// Independent retained literal route: the source-only chunk graph must
// verify the actual protected adjacent row and all retained native colors.
// A low-scale physical hold is explicit, never a host/Save acceptance.
const {verifyRetainedNativeLiteralFo17}=await import('./native-retained-literal-physical-fixture.mjs');
const retained=await verifyRetainedNativeLiteralFo17(root,{modes:[true,false]});
assert.equal(retained.graphs.length,2);assert.equal(retained.hostPreview,false);assert.equal(retained.paintAuthority,false);
assert.equal(retained.checks.length+retained.holds.length,10);
assert.ok(retained.holds.every(h=>h.scale===1&&h.hold?.r==='target-dark-count'));
assert.equal(retained.physicalAcceptance,retained.holds.length?'held':'candidate-only');
console.log(JSON.stringify({retainedLiteralSourceAndPhysical:retained}));
// Same exact source/target, same retained literals, existing all-scale
// oracle. The hosted variant must obtain and attest the previously signed
// Noto face, rather than silently using a system font fallback.
const {verifyActualFo17VectorOutline}=await import('./native-han-vector-outline-fixture.mjs');
const vector=await verifyActualFo17VectorOutline(root,{signedFace:process.env.CI==='true'});
if(process.env.CI==='true')assert.ok(vector.signedFace?.sameTables===true||vector.signedFace?.exactStackPixels===true);
assert.equal(vector.checks.length,10,JSON.stringify({holds:vector.holds}));
assert.equal(vector.holds.length,0);
assert.equal(vector.paintAuthority,false);assert.equal(vector.hostPreview,false);
console.log(JSON.stringify({retainedLiteralVectorCandidate:vector}));
