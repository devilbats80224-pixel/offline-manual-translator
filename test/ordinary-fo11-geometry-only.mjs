import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {pdfDirectSourceSession,beginPdfUploadIdentity} from '../src/pdf-preview-session.mjs';
import {readAdaptiveUploadSourcePage,createAdaptivePreviewSourceSession,acquireAdaptivePreviewSourcePage,closeAdaptivePreviewSourceSession,currentOrdinaryVisualOperatorScene} from '../src/adaptive-preview-source-session.mjs';
import {captureOrdinaryVisualLogicalSourceTranscript} from '../src/pdf-native-scoped-omission.mjs';
import * as ink from '../src/native-adaptive-authored-font.mjs';
const [path]=process.argv.slice(2),source=new Uint8Array(await readFile(path)),edition=createHash('sha256').update(source).digest('hex');
assert.equal(edition,'055856c92056b76851d49f2ca0d54e52104967bdfb3f41f4062098bb4cd91e39');
const identity=beginPdfUploadIdentity(source);assert.equal(await identity.digest,edition);
const counts={opens:0,raw:0,ops:0,paint:0,closes:0},seen=new WeakSet();
const open=(data,extra={})=>{counts.opens++;const t=getDocument({data:new Uint8Array(data),disableFontFace:false,fontExtraProperties:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),...extra});return {promise:t.promise.then(p=>{const get=p.getPage.bind(p);p.getPage=async n=>{const q=await get(n);if(!seen.has(q)){seen.add(q);for(const [method,key] of [['getTextContent','raw'],['getOperatorList','ops'],['render','paint']]){const f=q[method].bind(q);q[method]=(...a)=>{counts[key]++;return f(...a);};}}return q;};return p;}),destroy:async()=>{counts.closes++;await t.destroy();}}};
const direct=pdfDirectSourceSession({open:()=>open(source),sourceBytes:source,readEdition:()=>edition,uploadIdentity:identity.token,openSource:open});let doc,initialPdf;
try{
 await direct.withDocument(async(pdf,lease)=>{initialPdf=pdf;assert.equal(pdf.numPages,1);const sections=[{p:1}];doc={fileDigest:edition,sections};const initial=await readAdaptiveUploadSourcePage({directLease:lease,source,edition,page:1,sections,OPS});assert.ok(initial?.retained);sections[0]=initial.extracted.section;const page=await pdf.getPage(1),token=createAdaptivePreviewSourceSession({doc,source,page:1,edition,open,OPS,directLease:lease,borrowedPage:page,ordinaryVisual:true});assert.ok(token);
  try{const a=await acquireAdaptivePreviewSourcePage(token,{doc,source,page:1,edition});assert.ok(a?.current());assert.equal(currentOrdinaryVisualOperatorScene(a,{page,list:a.list}),a);const trace=captureOrdinaryVisualLogicalSourceTranscript(page,a.list,OPS,a);assert.ok(trace);
   const {matchOwnedShiftedNativeLineShows}=await import('../src/native-recovered-line-matching.mjs');
   const shapes=[];
   for(const ordinal of [16,19,22,27,30]){const unit=doc.sections[0].units[ordinal],b=unit.boxes[0],indices=a.proofRows[ordinal].indices;
    assert.equal(unit.boxes.length,1);const q=[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88],shifted=matchOwnedShiftedNativeLineShows(trace.out,q,b,a.raw.items,indices);assert.ok(shifted);
    const g=shifted.matches[0].map(i=>trace.out[i].bounds),extent=[Math.min(...g.map(q=>q[0])),Math.min(...g.map(q=>q[1])),Math.max(...g.map(q=>q[2])),Math.max(...g.map(q=>q[3]))];shapes.push({ordinal,q,shifted:shifted.scope,extent});}
   console.log(JSON.stringify({shapes}));

   const {atomicSourceProtectedGeometry}=await import('../src/pdf-native-atomic-removal-proof.mjs'),{rasterBounds}=await import('../src/pdf-image-bounds.mjs'),{readNativeRunInCelsiusPhysicalGroup}=await import('../src/native-run-in-celsius-source.mjs');
   const native=atomicSourceProtectedGeometry(a.raw,new Set(),a.list,a.view.viewBox,OPS,{fillGeometry:true,records:true,retainOrthogonalVectorText:true}),rasters=rasterBounds(a.list,OPS),vp=a.page.getViewport({scale:1200/a.view.height});
   const overlap=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3],project=q=>{const [l,t]=vp.convertToViewportPoint(q[0],q[3]),[r,b]=vp.convertToViewportPoint(q[2],q[1]);return [Math.floor(l),Math.floor(t),Math.ceil(r),Math.ceil(b)];};
   const owned=shapes.map(o=>({ordinal:o.ordinal,indices:a.proofRows[o.ordinal].indices,rows:[o.shifted]}));
   const recovered=readNativeRunInCelsiusPhysicalGroup(a.independent,9);owned.push({ordinal:9,indices:recovered.indices,rows:recovered.rows.map(r=>r.scope)});
   for(const o of owned){const row=o.rows,area=[Math.min(...row.map(q=>q[0])),Math.min(...row.map(q=>q[1])),Math.max(...row.map(q=>q[2])),Math.max(...row.map(q=>q[3]))],q=project(area);console.log(JSON.stringify({ordinal:o.ordinal,area,projected:q,foreign:native.filter(r=>r.kind!=='vector'&&!o.indices.includes(r.index)&&overlap(project(r.scope),q)).map(r=>({index:r.index,kind:r.kind,scope:r.scope,pixel:project(r.scope),exact:overlap(r.scope,area)})),rasters:rasters.filter(r=>overlap(project(r),q))}));}
   const {createCanvas,loadImage,ImageData}=await import('@napi-rs/canvas');globalThis.ImageData=ImageData;console.log('CANVAS_IMPORTED');
   const {prepareOrdinarySelectedCleanCrop,readOrdinarySelectedCleanCrop}=await import('../src/ordinary-selected-clean-crop.mjs');
   const section=doc.sections[0],pack=JSON.parse(await readFile(new URL('../src/public-draft-result-pack.json',import.meta.url),'utf8')).find(q=>q.rawSHA===edition).body[0],ordinals=[16,19,22,27,30];
   for(const n of ordinals)section.units[n].put(pack.result[n]);
   const image=await loadImage(await readFile(new URL('../../actual-fo11-shared-natural-local/before.png',import.meta.url))),before=createCanvas(image.width,image.height);before.getContext('2d').drawImage(image,0,0);
   console.log('BEFORE_LOADED');const proof=await prepareOrdinarySelectedCleanCrop({doc,section,source,edition,sourceSession:token,OPS,ordinals,viewport:vp,before,createCanvas,current:()=>true,onStage:x=>console.log('CROP_STAGE',x)});
   assert.ok(proof?.current());assert.equal(proof.rows.length,5);assert.equal(readOrdinarySelectedCleanCrop(proof.token),proof);
   assert.deepEqual(proof.rect,[538,820,716,934]);assert.equal(proof.changed,5009);assert.equal(proof.selectedShows.length,15);assert.equal(proof.selectedRawIndices.length,15);assert.equal(proof.paintAuthority,false);assert.equal(proof.saveAuthority,false);
   assert.deepEqual(counts,{opens:1,raw:1,ops:1,paint:1,closes:0});assert.equal(readOrdinarySelectedCleanCrop({...proof.token}),null);
   assert.equal(await prepareOrdinarySelectedCleanCrop({doc,section,source,edition,sourceSession:token,OPS,ordinals:[16,16],viewport:vp,before,createCanvas,current:()=>true}),null);
   const savedTarget=section.units[16].tr;section.units[16].put(savedTarget+'!');assert.equal(proof.current(),false);section.units[16].put(savedTarget);assert.equal(proof.current(),false);assert.equal(readOrdinarySelectedCleanCrop(proof.token),null);
   assert.equal(counts.paint,1);
   console.log('CROP_RESULT',JSON.stringify({rect:proof.rect,changed:proof.changed,rows:proof.rows,counts}));
  }finally{await closeAdaptivePreviewSourceSession(token);}
 });
}finally{await direct.close();}
