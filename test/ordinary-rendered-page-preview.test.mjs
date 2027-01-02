import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import {PDFDocument,PDFName} from 'pdf-lib';import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';import {createCanvas,ImageData} from '@napi-rs/canvas';
import {readFile} from 'node:fs/promises';import {fileURLToPath} from 'node:url';import {extractNativePdfPageText} from '../src/native-page-text.mjs';import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';import {captureOrdinaryDraftNativeOwner,captureOrdinarySingleLineDraftNativeOwner} from '../src/ordinary-native-draft-owner.mjs';
import {createAdaptivePreviewSourceSession,closeAdaptivePreviewSourceSession} from '../src/adaptive-preview-source-session.mjs';import {renderOrdinaryDisjointOwnerPage,renderOrdinaryOwnedWhiteLabelPreview,reconcileOrdinaryWhiteLabelSourceInk,reconcileOrdinaryLocalOwnerInk,mergeOrdinaryLocalOwnerHost,readOrdinaryFastPagePlacementObservation,countOrdinaryChangedRegionPixels,verifyDetachedOrdinaryLabelDelta,composeDetachedOrdinaryNativeLabels} from '../src/ordinary-rendered-page-preview.mjs';
import {pdfDirectSourceSession} from '../src/pdf-preview-session.mjs';
import {beginAdaptiveRecordedRender,finishAdaptiveRecordedOriginalFrame,readAdaptiveRecordedOriginalFrame,readRecordedOrdinarySelectedShowRanges,currentRecordedOrdinarySelectedShowRanges} from '../src/native-recovered-display-binding.mjs';
import {reviewedSingletonSelectedRawSHAs} from '../src/pdf-native-scoped-omission.mjs';
const open=(data,extra={})=>getDocument({data:new Uint8Array(data),disableFontFace:false,fontExtraProperties:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),...extra});
const canvas=(w,h)=>{const c=createCanvas(w,h),g=c.getContext('2d',{alpha:true,colorSpace:'srgb'});if(!g.getContextAttributes)g.getContextAttributes=()=>({alpha:true,colorSpace:'srgb',willReadFrequently:true});return c;};
const pix=c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data;
const sha=s=>createHash('sha256').update(s).digest('hex');
async function fixture(labelMode=null,displayScale=1){
 const N=PDFName.of;
 const d=await PDFDocument.create({updateMetadata:false}),p=d.addPage(labelMode==='recorded-white'?[1100,1100]:[600,450]),ctx=d.context;
 const makeFont=async(style)=>{const fontBytes=await readFile(new URL('../node_modules/pdfjs-dist/standard_fonts/LiberationSans-'+style+'.ttf',import.meta.url));
 const u=o=>fontBytes.readUInt16BE(o),i=o=>fontBytes.readInt16BE(o),U=o=>fontBytes.readUInt32BE(o);
 const tables=Object.fromEntries(Array.from({length:u(4)},(_,k)=>[fontBytes.toString('ascii',12+k*16,16+k*16),U(20+k*16)]));
 const head=tables.head,hhea=tables.hhea,hmtx=tables.hmtx,cmap=tables.cmap,units=u(head+18),metrics=u(hhea+34),fontScale=n=>Math.round(1000*n/units);
 const record=Array.from({length:u(cmap+2)},(_,k)=>cmap+4+k*8).find(k=>u(k)===3&&u(k+2)===1&&u(cmap+U(k+4))===4);assert.ok(record&&units&&metrics);
 const map=cmap+U(record+4),segments=u(map+6)/2,end=map+14,start=end+segments*2+2,delta=start+segments*2,range=delta+segments*2;
 const glyph=code=>{let k=0;while(k<segments&&code>u(end+k*2))k++;assert.ok(k<segments&&code>=u(start+k*2));const x=u(range+k*2);if(!x)return (code+i(delta+k*2))&65535;const g=u(range+k*2+x+2*(code-u(start+k*2)));return g?(g+i(delta+k*2))&65535:0;};
 const widths=Array.from({length:95},(_,k)=>fontScale(u(hmtx+4*Math.min(glyph(k+32),metrics-1))));
 const name=style==='Bold'?'LiberationSans-Bold':'LiberationSans';
 const descriptor=ctx.register(ctx.obj({Type:'FontDescriptor',FontName:name,Flags:32,FontBBox:[36,38,40,42].map(k=>fontScale(i(head+k))),ItalicAngle:0,Ascent:fontScale(i(hhea+4)),Descent:fontScale(i(hhea+6)),CapHeight:fontScale(i(hhea+4)),StemV:style==='Bold'?120:80,FontFile2:ctx.register(ctx.flateStream(fontBytes,{Length1:fontBytes.length}))}));
 return ctx.register(ctx.obj({Type:'Font',Subtype:'TrueType',BaseFont:name,FirstChar:32,LastChar:126,Widths:widths,Encoding:'WinAnsiEncoding',FontDescriptor:descriptor}));};
 const font=await makeFont('Regular'),literal=labelMode==='authored-literal',bold=literal||labelMode==='style-held'?await makeFont('Bold'):null;
 p.node.set(N('Resources'),ctx.obj({Font:{F1:font,...(bold?{F2:bold}:{})}}));
 p.node.set(N('Contents'),ctx.register(ctx.flateStream([
  'BT /F1 12 Tf 50 400 Td (Verify that the cover is) Tj ET',
  'BT /F1 12 Tf 50 385 Td (closed before operating the tool.) Tj ET',
  ...(literal?['0 0.4392156863 0.7529411765 rg BT /F1 12 Tf 100 250 Td (Inspect ABC) Tj /F2 12 Tf (123) Tj /F1 12 Tf (.) Tj ET','0 0 0 rg']:labelMode==='style-held'?['BT /F1 12 Tf 100 250 Td (Inspect ) Tj /F2 12 Tf (special) Tj /F1 12 Tf ( fixture.) Tj ET']:labelMode?[(labelMode==='nonwhite'?'q 0.8 0.8 0.8 rg 48 245 32 18 re f Q':'q 1 1 1 rg 48 245 32 18 re f Q'),'1 0 0 rg BT /F1 10 Tf 50 250 Td (Edge) Tj ET','0 0 0 rg','q 1 0 0 RG 1 w 81 250 m 98 250 l S Q']:['BT /F1 12 Tf 50 250 Td (Inspect the cover.) Tj ET']),
  'BT /F1 12 Tf 50 110 Td (Retain this independent English label.) Tj ET',
  'q 0.1 0.5 0.8 rg 350 120 100 80 re f Q',
 ].join('\n'))));
 const source=new Uint8Array(await d.save({useObjectStreams:false})),edition=sha(source),task=open(source),pdf=await task.promise,pg=await pdf.getPage(1),viewport=pg.getViewport({scale:1}),raw=await pg.getTextContent(),{section}=await extractNativePdfPageText({pg,raw,view:viewport,p:1,OPS});
 const sections=[section],doc={sections,fileDigest:edition,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,edition)},terms=new Map(),body={lines:section.units.map(u=>u.orig),result:section.units.map(u=>u.orig)},rows=[];
 let active=true;
 for(const [s,target] of (literal?[['Inspect ABC123.','檢查 ABC123。']]:labelMode==='style-held'?[['Inspect special fixture.','檢查特殊治具。']]:labelMode?[['Edge','邊緣']]:[['Verify that the cover is closed before operating the tool.','操作設備前，確認外蓋已關閉。'],['Inspect the cover.','檢查外蓋。']])){
  const u=section.units.find(x=>x.orig===s);assert.ok(u);const ordinal=section.units.indexOf(u),context=Object.freeze({nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:section.units,nativePageView:viewport,nativePageRotation:0,sourcePage:1,sourceOrdinal:ordinal,nativePageLines:section.units.map(u=>u.text),maintenanceContext:true,documentDigest:edition});
  u.tr=target;body.result[ordinal]=target;const make=u.boxes.length===1?captureOrdinarySingleLineDraftNativeOwner:captureOrdinaryDraftNativeOwner;
  const owner=make({doc,section,body,ordinal,terms,context,current:()=>active});assert.ok(owner);rows.push({unit:u,ordinal,target,context,ordinaryDraftOwner:owner});
 }
 const display=displayScale===1?viewport:pg.getViewport({scale:displayScale}),before=canvas(Math.ceil(display.width),Math.ceil(display.height)),after=canvas(before.width,before.height);await pg.render({canvas:before,viewport:display,background:'white'}).promise;after.getContext('2d').putImageData(before.getContext('2d').getImageData(0,0,before.width,before.height),0,0);
 const sourceSession=createAdaptivePreviewSourceSession({doc,source,page:1,edition,open,OPS}),stages=[],input={doc,section,rows,terms,sourceSession,before,after,viewport:display,protectedBoxes:[],createCanvas:canvas,OPS,current:()=>active,postCommit:()=>active,onStage:s=>stages.push(s)};
 return {input,stages,body,source,edition,stop:()=>active=false,close:async()=>{await closeAdaptivePreviewSourceSession(sourceSession);await task.destroy();}};
}
test('real ordinary two-owner page uses one selected SHOW clean plane and one final target render, preserves other labels/vector, no Save',async()=>{
 const old=globalThis.ImageData;globalThis.ImageData=ImageData;const f=await fixture();try{
 const a=pix(f.input.before);let fullReads=0,beginReceipt=-1,endReceipt=-1;
 for(const c of [f.input.before,f.input.after]){
  const g=c.getContext('2d'),read=g.getImageData.bind(g);
  g.getImageData=(x,y,w,h,...args)=>{if(x===0&&y===0&&w===c.width&&h===c.height)fullReads++;return read(x,y,w,h,...args);};
 }
 const stage=f.input.onStage;f.input.onStage=s=>{stage(s);if(s==='ordinary-fast-target-ready')beginReceipt=fullReads;if(s==='ordinary-fast-committed')endReceipt=fullReads;};
 const r=await renderOrdinaryDisjointOwnerPage(f.input);assert.ok(r,'first actual refusal: '+f.stages.join(','));assert.ok(r.current());assert.equal(r.placements.length,2);assert.equal(r.sourceCount,2);assert.equal(r.saveVerified,false);
 assert.ok(beginReceipt>=0&&endReceipt>=beginReceipt);assert.equal(endReceipt-beginReceipt,8,'one exact source/host read pair before and after immutable owner-region digest batch');
 const evidence={before:f.input.before,after:f.input.after,edition:f.input.doc.fileDigest,page:1},receipt=readOrdinaryFastPagePlacementObservation(evidence);assert.equal(receipt?.rows.length,2);assert.ok(receipt.rows.every(q=>q.beforeRegionSha!==q.afterRegionSha&&q.changedPixels>0&&q.previewOnly&&!q.saveVerified&&q.semanticApproved===false));
 assert.equal(readOrdinaryFastPagePlacementObservation({...evidence,page:2}),null);assert.equal(readOrdinaryFastPagePlacementObservation({...evidence,after:canvas(600,450)}),null);
 assert.equal(f.stages.filter(s=>s==='ordinary-fast-source-ready').length,1);assert.equal(f.stages.filter(s=>s==='ordinary-fast-target-ready').length,1);
 const v=pix(f.input.after);let changed=0;for(let y=0;y<450;y++)for(let x=0;x<600;x++){const k=(y*600+x)*4;if(y>265||x>330)assert.deepEqual(v.subarray(k,k+4),a.subarray(k,k+4));else if(v[k]!==a[k])changed++;}
 assert.ok(changed>50);const current=r.current();assert.equal(current,true);f.body.result[r.placements[0].rowId]='不同譯文';assert.equal(r.current(),false);assert.equal(readOrdinaryFastPagePlacementObservation(evidence),null);f.body.result[r.placements[0].rowId]=r.placements[0].translation;assert.equal(r.current(),false);
 }finally{await f.close();globalThis.ImageData=old;}
});
test('ordinary current native owner draws each target only once; another render may have different antialias',async()=>{
 const old=globalThis.ImageData;globalThis.ImageData=ImageData;const f=await fixture();try{
 const nativeCreate=f.input.createCanvas,draws=new Map(),targets=f.input.rows.map(r=>r.target);let replayed=0;
 f.input.createCanvas=(w,h)=>{const c=nativeCreate(w,h),g=c.getContext('2d'),draw=g.fillText.bind(g),read=g.getImageData.bind(g);let repeated=false;
  g.fillText=(text,...args)=>{if(/\p{Script=Han}/u.test(text)&&targets.some(t=>t.includes(text))){const count=(draws.get(text)??0)+1;draws.set(text,count);if(count>1){repeated=true;replayed++;}}return draw(text,...args);};
  g.getImageData=(...args)=>{const im=read(...args);if(repeated){const alpha=im.data.findIndex((v,i)=>i%4===3&&v>10&&v<245);if(alpha>=0)im.data[alpha]+=1;}return im;};return c;};
 const r=await renderOrdinaryDisjointOwnerPage(f.input);
 assert.ok(r,'valid first target draw held by another rasterization: '+f.stages.join(','));assert.equal(r.placements.length,2);assert.ok(r.current());assert.ok(draws.size>0);assert.equal(replayed,0);assert.equal(r.saveVerified,false);
 const a=pix(f.input.before),b=pix(f.input.after);for(let y=0;y<450;y++)for(let x=0;x<600;x++)if(y>265||x>330){const k=(y*600+x)*4;assert.deepEqual(b.subarray(k,k+4),a.subarray(k,k+4));}
 }finally{await f.close();globalThis.ImageData=old;}
});
test('ordinary single paint never accepts missing actual current target ink',async()=>{
 const old=globalThis.ImageData;globalThis.ImageData=ImageData;const f=await fixture();try{
 const create=f.input.createCanvas,targets=f.input.rows.map(r=>r.target),base=sha(pix(f.input.after));
 f.input.createCanvas=(w,h)=>{const c=create(w,h),g=c.getContext('2d'),draw=g.fillText.bind(g);g.fillText=(text,...args)=>{if(/\p{Script=Han}/u.test(text)&&targets.some(t=>t.includes(text)))return;return draw(text,...args);};return c;};
 assert.equal(await renderOrdinaryDisjointOwnerPage(f.input),null);assert.ok(f.stages.includes('ordinary-fast-target-raster-held'));assert.equal(sha(pix(f.input.after)),base);
 }finally{await f.close();globalThis.ImageData=old;}
});
test('independently rendered protected foreign label AA does not veto a genuine selected owner transaction',async()=>{
 const old=globalThis.ImageData;globalThis.ImageData=ImageData;const f=await fixture();try{
 const real=pix(f.input.before),create=f.input.createCanvas;let pixel=-1,full=0,changed=false;
 // Actual foreign native label, not an invented coordinate or selected
 // text: select a genuine opaque grayscale AA pixel of the original label.
 for(let y=330;y<345&&pixel<0;y++)for(let x=52;x<220;x++){const k=(y*600+x)*4;if(real[k]>20&&real[k]<235&&real[k]===real[k+1]&&real[k]===real[k+2]&&real[k+3]===255){pixel=k;break;}}
 assert.ok(pixel>=0);
 f.input.createCanvas=(w,h)=>{const c=create(w,h);if(w===600&&h===450&&++full===2){const g=c.getContext('2d'),read=g.getImageData.bind(g);g.getImageData=(...args)=>{const im=read(...args);if(im.width===600&&im.height===450){for(let j=0;j<3;j++)im.data[pixel+j]+=1;changed=true;}return im;};}return c;};
 const r=await renderOrdinaryDisjointOwnerPage(f.input);assert.equal(changed,true);assert.ok(r,'known foreign clean-plane AA must not veto selected source: '+f.stages.join(','));assert.equal(r.placements.length,2);assert.ok(r.current());assert.equal(r.saveVerified,false);assert.ok(f.stages.includes('ordinary-fast-source-foreign-backing-retained'));
 const got=pix(f.input.after);for(let y=266;y<450;y++)for(let x=0;x<600;x++){const k=(y*600+x)*4;assert.deepEqual(got.subarray(k,k+4),real.subarray(k,k+4));}
 }finally{await f.close();globalThis.ImageData=old;}
});
test('ordinary selected clean still refuses unknown exterior or real selected protected overlap',async()=>{
 const old=globalThis.ImageData;globalThis.ImageData=ImageData;try{
 for(const kind of ['unknown-exterior','selected-overlap']){const f=await fixture();try{
 const create=f.input.createCanvas,base=sha(pix(f.input.after));let full=0;
 if(kind==='selected-overlap')f.input.protectedBoxes=[[49,35,300,70]];
 else f.input.createCanvas=(w,h)=>{const c=create(w,h);if(w===600&&h===450&&++full===2){const g=c.getContext('2d'),read=g.getImageData.bind(g);g.getImageData=(...args)=>{const im=read(...args);if(im.width===600&&im.height===450)im.data.set([0,0,0,255],0);return im;};}return c;};
 assert.equal(await renderOrdinaryDisjointOwnerPage(f.input),null,kind);assert.equal(sha(pix(f.input.after)),base);assert.equal(f.stages.includes('ordinary-fast-source-foreign-backing-retained'),false);
 assert.equal(f.stages.at(-1),kind==='selected-overlap'?'ordinary-fast-source-pixel-scope-held':'ordinary-fast-source-exterior-held');
 }finally{await f.close();}}
 }finally{globalThis.ImageData=old;}
});
test('ordinary local receipt counts the exact half-open region union, not overlapping rectangles twice',()=>{
 const width=12,height=9,original=new Uint8ClampedArray(width*height*4).fill(255),rendered=original.slice();
 for(let i=0;i<width*height;i++)if(i%3!==0)rendered[i*4]=i;
 const regions=[[0,0,5,5],[2,1,8,6],[5,4,12,9],[1,7,3,9]],expected=Array.from({length:width*height},(_,i)=>i).filter(i=>original[i*4]!==rendered[i*4]&&regions.some(([l,t,r,b])=>i%width>=l&&i%width<r&&Math.floor(i/width)>=t&&Math.floor(i/width)<b)).length;
 assert.equal(countOrdinaryChangedRegionPixels({original,rendered,regions,width,height}),expected);
 assert.equal(countOrdinaryChangedRegionPixels({original,rendered,regions:[[-1,0,5,5]],width,height}),null);
 assert.equal(countOrdinaryChangedRegionPixels({original,rendered,regions:[[1.5,0,5,5]],width,height}),null);
});
test('a real source/target revision change during private region digests rejects the complete batch and rolls back',async()=>{
 const oldImage=globalThis.ImageData;globalThis.ImageData=ImageData;const f=await fixture();
 const subtle=crypto.subtle,originalDigest=subtle.digest;
 try{
  const base=sha(pix(f.input.after)),stage=f.input.onStage;let ready=false,changed=false;
  f.input.onStage=s=>{stage(s);if(s==='ordinary-fast-target-ready')ready=true;};
  subtle.digest=async function(...args){
   const result=await originalDigest.apply(this,args);
   if(ready&&!changed){changed=true;f.body.result[f.input.rows[0].ordinal]='不同譯文';}
   return result;
  };
  assert.equal(await renderOrdinaryDisjointOwnerPage(f.input),null);
  assert.equal(changed,true);assert.equal(sha(pix(f.input.after)),base);
  assert.equal(readOrdinaryFastPagePlacementObservation({before:f.input.before,after:f.input.after,edition:f.edition,page:1}),null);
 }finally{subtle.digest=originalDigest;await f.close();globalThis.ImageData=oldImage;}
});
test('forged owner, protected overlap, changed actual host and post-commit refusal are not accepted or silently painted',async()=>{
 const old=globalThis.ImageData;globalThis.ImageData=ImageData;try{
 for(const kind of ['forged','overlap','host','commit']){const f=await fixture();try{
  if(kind==='forged')f.input.rows[0]={...f.input.rows[0],ordinaryDraftOwner:{}};
  if(kind==='overlap')f.input.protectedBoxes=[[49,35,300,70]];
  if(kind==='host'){const c=f.input.after.getContext('2d');c.fillStyle='red';c.fillRect(50,45,15,15);}
  if(kind==='commit')f.input.postCommit=()=>false;
  const base=sha(pix(f.input.after));assert.equal(await renderOrdinaryDisjointOwnerPage(f.input),null,kind);assert.equal(sha(pix(f.input.after)),base,kind+' must retain exact pre-existing host');
  const stage=f.stages.at(-1);if(kind==='forged')assert.equal(stage,'ordinary-fast-owner-held');else if(kind==='overlap')assert.equal(stage,'ordinary-fast-source-pixel-scope-held');else if(kind==='host')assert.equal(stage,'ordinary-fast-host-conflict-held');else assert.equal(stage,'ordinary-fast-host-protection-held');
 }finally{await f.close();}}
 }finally{globalThis.ImageData=old;}
});


test('the actual direct recorded original is the same frame: no repeated original render, exact prior pixels and protected remainder',async()=>{
 const old=globalThis.ImageData;globalThis.ImageData=ImageData;const f=await fixture();
 const direct=pdfDirectSourceSession({open:()=>open(f.source),sourceBytes:f.source,readEdition:()=>f.edition,openSource:open});
 try{await direct.withDocument(async(pdf,lease)=>{
  assert.ok(lease);const pg=await pdf.getPage(1),viewport=pg.getViewport({scale:1}),before=f.input.before,after=f.input.after;
  const start=beginAdaptiveRecordedRender({page:pg,canvas:before,viewport});assert.ok(start);
  const render=pg.render({canvas:before,viewport,background:'white',recordOperations:true});await render.promise;
  assert.ok(finishAdaptiveRecordedOriginalFrame(start,render));assert.ok(readAdaptiveRecordedOriginalFrame({page:pg,canvas:before,viewport}));

  assert.equal(readAdaptiveRecordedOriginalFrame({page:pg,canvas:canvas(600,450),viewport}),null);assert.equal(readAdaptiveRecordedOriginalFrame({page:pg,canvas:before,viewport:pg.getViewport({scale:1.1})}),null);
  const sourceImage=before.getContext('2d').getImageData(0,0,600,450);after.getContext('2d').putImageData(sourceImage,0,0);
  const session=createAdaptivePreviewSourceSession({doc:f.input.doc,source:f.source,page:1,edition:f.edition,open,OPS,directLease:lease,borrowedPage:pg});assert.ok(session);
  try{const r=await renderOrdinaryDisjointOwnerPage({...f.input,sourceSession:session,viewport});assert.ok(r,f.stages.join(','));assert.ok(f.stages.includes('ordinary-fast-original-frame-current'));assert.equal(r.placements.length,2);assert.ok(r.current());
   const g=before.getContext('2d');g.fillStyle='red';g.fillRect(0,0,5,5);assert.equal(readAdaptiveRecordedOriginalFrame({page:pg,canvas:before,viewport}),null);g.putImageData(sourceImage,0,0);assert.equal(readAdaptiveRecordedOriginalFrame({page:pg,canvas:before,viewport}),null,'observed mutation stays invalid after restoration');
  }finally{await closeAdaptivePreviewSourceSession(session);}
 });}finally{await direct.close();await f.close();globalThis.ImageData=old;}
});

test('real red singleton native label on white protected vector envelope uses only exact local glyph transaction, with strict hold on nonwhite backing and host conflicts',async()=>{
 const old=globalThis.ImageData;globalThis.ImageData=ImageData;
 try{const f=await fixture('white');try{
  const original=pix(f.input.before),base=sha(pix(f.input.after));
  assert.equal(await renderOrdinaryDisjointOwnerPage(f.input),null,'old ordinary route truly held the colored protected owner');
  assert.equal(sha(pix(f.input.after)),base);
  const result=await renderOrdinaryOwnedWhiteLabelPreview(f.input);
  assert.ok(result,'actual local label refusal: '+f.stages.join(','));assert.ok(result.current());assert.equal(result.placements[0].translation,'邊緣');assert.equal(result.saveVerified,false);
  const got=pix(f.input.after);let changed=0;
  for(let y=0;y<450;y++)for(let x=0;x<600;x++){const k=(y*600+x)*4;if(got.subarray(k,k+4).some((v,i)=>v!==original[k+i])){assert.ok(result.deltaBoxes.some(([l,t,r,b])=>x>=l&&x<r&&y>=t&&y<b));if(original.subarray(k,k+3).some(v=>v!==255))assert.ok(x>=48&&x<=82&&y>=185&&y<=205,'original foreign ink unchanged');changed++;}}
  assert.ok(changed>8);const evidence={before:f.input.before,after:f.input.after,edition:f.edition,page:1};assert.equal(readOrdinaryFastPagePlacementObservation(evidence)?.rows[0].saveVerified,false);
  f.body.result[result.placements[0].rowId]='不同';assert.equal(result.current(),false);
 }finally{await f.close();}
 for(const mode of ['nonwhite','protected','host','commit','forged']){const f=await fixture(mode==='nonwhite'?'nonwhite':'white');try{
  if(mode==='protected')f.input.protectedBoxes=[[49,188,82,207]];
  if(mode==='host'){const g=f.input.after.getContext('2d');g.fillStyle='blue';g.fillRect(50,193,2,2);}
  if(mode==='commit')f.input.postCommit=()=>false;
  if(mode==='forged')f.input.rows[0]={...f.input.rows[0],ordinaryDraftOwner:{}};
  const before=sha(pix(f.input.after));assert.equal(await renderOrdinaryOwnedWhiteLabelPreview(f.input),null,mode+' '+f.stages.join(','));assert.equal(sha(pix(f.input.after)),before);
 }finally{await f.close();}}
 }finally{globalThis.ImageData=old;}
});

test('real recorded byte-quantized native show bounds enlarge only its exact bounded local crop',async()=>{
 const old=globalThis.ImageData;globalThis.ImageData=ImageData;const f=await fixture('recorded-white'),direct=pdfDirectSourceSession({open:()=>open(f.source),sourceBytes:f.source,readEdition:()=>f.edition,openSource:open});
 try{await direct.withDocument(async(pdf,lease)=>{
  const pg=await pdf.getPage(1),viewport=pg.getViewport({scale:1}),before=f.input.before,after=f.input.after;
  const start=beginAdaptiveRecordedRender({page:pg,canvas:before,viewport});assert.ok(start);
  const render=pg.render({canvas:before,viewport,background:'white',recordOperations:true});await render.promise;
  assert.ok(finishAdaptiveRecordedOriginalFrame(start,render));const recorded=readAdaptiveRecordedOriginalFrame({page:pg,canvas:before,viewport});assert.ok(recorded);
  after.getContext('2d').putImageData(before.getContext('2d').getImageData(0,0,before.width,before.height),0,0);
  const session=createAdaptivePreviewSourceSession({doc:f.input.doc,source:f.source,page:1,edition:f.edition,open,OPS,directLease:lease,borrowedPage:pg});assert.ok(session);
  try{
   const result=await renderOrdinaryOwnedWhiteLabelPreview({...f.input,sourceSession:session,viewport});
   assert.ok(result,'actual byte-quantized recorded owner: '+f.stages.join(','));assert.ok(result.current());assert.equal(result.placements[0].translation,'邊緣');assert.equal(result.saveVerified,false);
  }finally{await closeAdaptivePreviewSourceSession(session);}
 });}finally{await direct.close();await f.close();globalThis.ImageData=old;}
});

test('real path-font renderer conservative full-page BBox cannot hide an independently authenticated short local red glyph',async()=>{
 const old=globalThis.ImageData;globalThis.ImageData=ImageData;const f=await fixture('recorded-white');
 const pathOpen=(data,extra={})=>open(data,{...extra,disableFontFace:true}),direct=pdfDirectSourceSession({open:()=>pathOpen(f.source),sourceBytes:f.source,readEdition:()=>f.edition,openSource:pathOpen});
 try{await direct.withDocument(async(pdf,lease)=>{
  const pg=await pdf.getPage(1),viewport=pg.getViewport({scale:1}),before=f.input.before,after=f.input.after;
  const start=beginAdaptiveRecordedRender({page:pg,canvas:before,viewport});assert.ok(start);
  const render=pg.render({canvas:before,viewport,background:'white',recordOperations:true});await render.promise;
  assert.ok(finishAdaptiveRecordedOriginalFrame(start,render));const recorded=readAdaptiveRecordedOriginalFrame({page:pg,canvas:before,viewport});assert.ok(recorded);
  const original=pix(before);after.getContext('2d').putImageData(before.getContext('2d').getImageData(0,0,before.width,before.height),0,0);
  const session=createAdaptivePreviewSourceSession({doc:f.input.doc,source:f.source,page:1,edition:f.edition,open:pathOpen,OPS,directLease:lease,borrowedPage:pg});assert.ok(session);
  try{
   const result=await renderOrdinaryOwnedWhiteLabelPreview({...f.input,sourceSession:session,viewport});
   assert.ok(result,'actual embedded font path conservative record: '+f.stages.join(','));assert.ok(result.current());assert.equal(result.placements[0].translation,'邊緣');assert.equal(result.saveVerified,false);
   const got=pix(after);let changed=0;for(let k=0;k<original.length;k+=4)if(got.subarray(k,k+4).some((v,i)=>v!==original[k+i])){const x=k/4%before.width,y=Math.floor(k/4/before.width);assert.ok(result.deltaBoxes.some(([l,t,r,b])=>x>=l&&x<r&&y>=t&&y<b),'all deltas within actual measured owner/target');if(original.subarray(k,k+3).some(v=>v!==255))assert.ok(x>=47&&x<=81&&y>=837&&y<=855,'original foreign ink unchanged');changed++;}
   assert.ok(changed>8);
  }finally{await closeAdaptivePreviewSourceSession(session);}
 });}finally{await direct.close();await f.close();globalThis.ImageData=old;}
});

test('mounted local source antialias reconciliation is selected red/white kernel only, never a neighboring arrow or distant crop change',()=>{
 const w=18,h=12,blank=()=>new Uint8ClampedArray(w*h*4).fill(255),set=(a,x,y,r,g,b)=>a.set([r,g,b,255],(y*w+x)*4),local=blank(),clean=blank(),host=blank();
 // Exact local glyph source support and the same mounted glyph with its
 // different AA, including one kernel pixel immediately alongside it.
 for(let y=4;y<7;y++)for(let x=4;x<8;x++){set(local,x,y,255,70,70);set(host,x,y,255,200,200);}
 set(host,8,5,255,100,100);
 // Unselected red arrow remains in both local clean and mounted host.
 for(const a of [local,clean,host])set(a,13,5,255,0,0);
 const args={localOriginal:local,localClean:clean,mounted:host,w,h,sourceAllowed:(x,y)=>x>=2&&x<11&&y>=2&&y<10,extraAllowed:(x,y)=>x>=3&&x<=8&&y>=3&&y<=7};
 assert.equal(reconcileOrdinaryWhiteLabelSourceInk(args),null,'prior strict mode refuses mounted AA');
 const result=reconcileOrdinaryWhiteLabelSourceInk({...args,allowMismatch:true});assert.ok(result);assert.equal(result.hostCount,13);assert.equal(result.extraCount,1);assert.equal(result.paintAuthority,false);
 assert.deepEqual(Array.from(result.pixels.subarray((5*w+13)*4,(5*w+13)*4+4)),[255,0,0,255]);
 for(const kind of ['distant','nonred','foreign','protected']){const l=local.slice(),c=clean.slice(),m=host.slice();let sourceAllowed=args.sourceAllowed;
  if(kind==='distant')set(m,10,5,255,120,120);
  if(kind==='nonred')set(m,5,5,0,0,0);
  if(kind==='foreign'){for(const a of [l,c,m])set(a,9,5,255,0,0);}
  if(kind==='protected')sourceAllowed=(x,y)=>args.sourceAllowed(x,y)&&x!==8;
  assert.equal(reconcileOrdinaryWhiteLabelSourceInk({...args,localOriginal:l,localClean:c,mounted:m,sourceAllowed,allowMismatch:true}),null,kind);
 }
});


test('mixed authored palette and exact nonwhite local backing support only selected source pixels, not arbitrary rectangles or foreign paint',()=>{
 const w=22,h=12,white=()=>new Uint8ClampedArray(w*h*4).fill(255),clean=white(),set=(a,x,y,r,g,b)=>a.set([r,g,b,255],(y*w+x)*4);
 set(clean,5,5,195,180,160);set(clean,19,10,0,0,0);const local=clean.slice();
 for(let y=4;y<=6;y++)for(let x=4;x<=11;x++)set(local,x,y,x<8?0:0,x<8?0:102,x<8?0:204);const mounted=local.slice(),args={localOriginal:local,localClean:clean,mounted,w,h,palette:['#000000','#0066cc'],sourceAllowed:(x,y)=>x>2&&x<16&&y>2&&y<9,extraAllowed:()=>true,allowMismatch:true};
 assert.equal(reconcileOrdinaryWhiteLabelSourceInk(args),null);const q=reconcileOrdinaryLocalOwnerInk(args);assert.ok(q);assert.equal(q.hostCount,24);assert.deepEqual(q.pixels,clean);assert.equal(q.paintAuthority,false);
 const invalid=mounted.slice();set(invalid,18,4,0,102,204);assert.equal(reconcileOrdinaryLocalOwnerInk({...args,mounted:invalid}),null);
 const foreign=mounted.slice();set(foreign,8,5,255,0,0);assert.equal(reconcileOrdinaryLocalOwnerInk({...args,mounted:foreign}),null);
 assert.equal(reconcileOrdinaryLocalOwnerInk({...args,sourceAllowed:(x,y)=>x!==5}),null);
});

test('authenticated selected source ink may be sparse or dense without a fixed pixel count or coverage ratio',()=>{
 const w=5,h=5,blank=()=>new Uint8ClampedArray(w*h*4).fill(255);
 for(const count of [1,20])for(const [color,read,palette] of [[[255,0,0,255],reconcileOrdinaryWhiteLabelSourceInk,undefined],[[0,102,204,255],reconcileOrdinaryLocalOwnerInk,['#0066cc']]]){
  const clean=blank(),local=clean.slice();for(let k=0;k<count;k++)local.set(color,k*4);
  const args={localOriginal:local,localClean:clean,mounted:local.slice(),w,h,palette,sourceAllowed:(x,y)=>y*w+x<count,extraAllowed:()=>false};
  const result=read(args);assert.ok(result,`exact source count ${count}`);assert.equal(result.localCount,count);assert.equal(result.hostCount,count);assert.deepEqual(result.pixels,clean);assert.equal(result.paintAuthority,false);
  assert.equal(read({...args,sourceAllowed:(x,y)=>y*w+x<count-1}),null,'foreign ownership still rejects even one pixel');
  assert.equal(read({...args,localOriginal:clean,mounted:clean}),null,'no demonstrated source change');
 }
});

test('authenticated local owner host merges only selected pixel delta while preserving earlier neighbor exactly',()=>{
 const original=new Uint8ClampedArray(24).fill(255),rendered=original.slice(),host=original.slice();
 rendered.set([0,51,204,255],4);host.set([51,50,49,255],16);
 const r=mergeOrdinaryLocalOwnerHost({original,rendered,host});
 assert.ok(r);assert.equal(r.changedPixels,1);assert.equal(r.priorPixels,1);assert.deepEqual([...r.pixels.slice(4,8)],[0,51,204,255]);assert.deepEqual([...r.pixels.slice(16,20)],[51,50,49,255]);
 host.set([77,77,77,255],4);assert.equal(mergeOrdinaryLocalOwnerHost({original,rendered,host}),null,'even one competing intended owner pixel must hold');
 assert.equal(mergeOrdinaryLocalOwnerHost({original,rendered:original,host}),null);
});

test('detached visual label changes only genuine glyphs while strict carrier and exterior remain byte exact',async()=>{
 const old=globalThis.ImageData;globalThis.ImageData=ImageData;
 try{const f=await fixture('white');try{
  const strict=f.input.after,g=strict.getContext('2d');g.fillStyle='#aa3311';g.fillRect(300,50,12,9);
  const original=sha(pix(f.input.before)),base=sha(pix(strict));
  let valid=true;const result=await composeDetachedOrdinaryNativeLabels({...f.input,strictAfter:strict,protectedBoxes:[[300,50,312,59]],strictCurrent:()=>valid});
  assert.ok(result,f.stages.join(','));assert.notEqual(result.canvas,strict);assert.ok(result.current());assert.equal(sha(pix(f.input.before)),original);assert.equal(sha(pix(strict)),base);
  assert.equal(result.placements.length,1);assert.equal(result.placements[0].translation,'邊緣');assert.equal(result.saveVerified,false);assert.equal(result.paintAuthority,false);
  const receipt=readOrdinaryFastPagePlacementObservation({before:f.input.before,after:result.canvas,edition:f.edition,page:1});assert.equal(receipt?.rows.length,1);
  assert.equal(readOrdinaryFastPagePlacementObservation({before:f.input.before,after:strict,edition:f.edition,page:1}),null);
  const dst=pix(result.canvas),src=pix(strict),W=strict.width,H=strict.height;
  assert.ok(verifyDetachedOrdinaryLabelDelta({previous:src,next:dst,width:W,height:H,regions:result.deltaBoxes,protectedBoxes:[[300,50,312,59]]}));
  for(let k=0;k<src.length;k+=4)if(dst.subarray(k,k+4).some((v,i)=>v!==src[k+i])&&src.subarray(k,k+3).some(v=>v!==255)){const x=k/4%W,y=Math.floor(k/4/W);assert.ok(x>=48&&x<=82&&y>=185&&y<=205,'strict foreign ink unchanged');}
  const ctx=result.canvas.getContext('2d'),snapshot=ctx.getImageData(0,0,W,H);ctx.fillRect(0,0,2,2);assert.equal(result.current(),false);ctx.putImageData(snapshot,0,0);assert.equal(result.current(),false,'observed mutation must be sticky');
 }finally{await f.close();}}
 finally{globalThis.ImageData=old;}
});
test('detached visual proof refuses foreign pixels, protected selected ink, forged source and stale strict host',async()=>{
 const w=8,h=8,a=new Uint8ClampedArray(w*h*4).fill(255),b=a.slice(),r=[[2,2,4,4]],hard=[[4,4,6,6]];
 b[(2*w+2)*4]=0;assert.equal(verifyDetachedOrdinaryLabelDelta({previous:a,next:b,width:w,height:h,regions:r,protectedBoxes:hard}),true);
 assert.equal(verifyDetachedOrdinaryLabelDelta({previous:a,next:b,width:w,height:h,regions:r,protectedBoxes:[[2,2,3,3]]}),false);
 b[0]=0;assert.equal(verifyDetachedOrdinaryLabelDelta({previous:a,next:b,width:w,height:h,regions:r,protectedBoxes:hard}),false);
 const old=globalThis.ImageData;globalThis.ImageData=ImageData;
 try{for(const mode of ['protected','forged','stale','nonwhite']){const f=await fixture(mode==='nonwhite'?'nonwhite':'white');try{
  const input={...f.input,strictAfter:f.input.after,strictCurrent:()=>mode!=='stale'};if(mode==='protected')input.protectedBoxes=[[49,188,82,207]];if(mode==='forged')input.rows=[{...input.rows[0],ordinaryDraftOwner:{}}];
  const base=sha(pix(input.strictAfter));assert.equal(await composeDetachedOrdinaryNativeLabels(input),null,mode);assert.equal(sha(pix(input.strictAfter)),base);
 }finally{await f.close();}}}finally{globalThis.ImageData=old;}
});

// Actual embedded regular/bold source fonts. A source renderer whose
// transparent alpha does not exactly reconstruct its white original is held,
// even though the lexical literal and authored style are privately valid.
test('exact authored literal refuses incompatible transparent source replay and forged or changed owners',async()=>{
 const old=globalThis.ImageData;globalThis.ImageData=ImageData;const f=await fixture('authored-literal'),direct=pdfDirectSourceSession({open:()=>open(f.source),sourceBytes:f.source,readEdition:()=>f.edition,openSource:open});
 try{await direct.withDocument(async(pdf,lease)=>{const pg=await pdf.getPage(1),viewport=pg.getViewport({scale:1}),before=f.input.before,after=f.input.after,start=beginAdaptiveRecordedRender({page:pg,canvas:before,viewport});assert.ok(start);const render=pg.render({canvas:before,viewport,background:'white',recordOperations:true});await render.promise;assert.ok(finishAdaptiveRecordedOriginalFrame(start,render));
   const original=pix(before);after.getContext('2d').putImageData(before.getContext('2d').getImageData(0,0,before.width,before.height),0,0);const session=createAdaptivePreviewSourceSession({doc:f.input.doc,source:f.source,page:1,edition:f.edition,open,OPS,directLease:lease,borrowedPage:pg});assert.ok(session);
   try{const input={...f.input,sourceSession:session,viewport,allowExactAuthoredLiteral:true},row=input.rows[0];
    assert.equal(await renderOrdinaryOwnedWhiteLabelPreview({...input,rows:[{...row,ordinaryDraftOwner:{}}]}),null);assert.equal(sha(pix(after)),sha(original));
    assert.equal(await renderOrdinaryOwnedWhiteLabelPreview({...input,protectedBoxes:[[80,170,240,220]]}),null);assert.equal(sha(pix(after)),sha(original));
    assert.equal(await renderOrdinaryOwnedWhiteLabelPreview(input),null,f.stages.join(','));assert.ok(f.stages.includes('ordinary-white-label-source-literal-alpha-replay-held'),f.stages.join(','));assert.equal(sha(pix(after)),sha(original));
    f.body.result[row.ordinal]='其他';assert.equal(await renderOrdinaryOwnedWhiteLabelPreview(input),null);f.body.result[row.ordinal]=row.target;assert.equal(await renderOrdinaryOwnedWhiteLabelPreview(input),null);assert.equal(sha(pix(after)),sha(original));
   }finally{await closeAdaptivePreviewSourceSession(session);}
  });
 }finally{await direct.close();await f.close();globalThis.ImageData=old;}
});


test('ordinary page original/clean occupancy is measured once and exact for every candidate rectangle',async()=>{
 const {ordinaryPreviewVacancyIndex}=await import('../src/ordinary-rendered-page-preview.mjs');
 const w=29,h=37,a=new Uint8ClampedArray(w*h*4).fill(255),b=a.slice();for(const [x,y,plane,ch,value] of [[12,11,a,0,0],[21,18,b,2,230],[0,0,b,3,0],[28,36,a,1,254]])plane[(y*w+x)*4+ch]=value;
 const indexed=ordinaryPreviewVacancyIndex(a,b,w,h);assert.ok(indexed);const exact=([l,t,r,z])=>{for(let y=t;y<z;y++)for(let x=l;x<r;x++){let k=(y*w+x)*4;for(let c=0;c<4;c++)if(a[k+c]!==255||b[k+c]!==255)return false;}return true;};
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)for(const [r,z] of [[x+1,y+1],[w,h],[Math.min(w,x+5),Math.min(h,y+8)]])assert.equal(indexed([x,y,r,z]),exact([x,y,r,z]));
 assert.equal(indexed([-1,0,2,2]),false);assert.equal(indexed([0,0,w+1,1]),false);assert.equal(indexed([0,0,.1,2]),false);assert.equal(ordinaryPreviewVacancyIndex(a,b,w+1,h),null);
});

test('ordinary bounded cohorts preserve both actual disjoint source/target receipts across separate shared cleans',async()=>{
 const old=globalThis.ImageData;globalThis.ImageData=ImageData;const f=await fixture();
 try{
  const args={...f.input,allowExactAuthoredLiteral:true};
  const a=await renderOrdinaryDisjointOwnerPage({...args,rows:[args.rows[0]]});assert.ok(a,f.stages.join(','));
  const b=await renderOrdinaryDisjointOwnerPage({...args,rows:[args.rows[1]],protectedBoxes:a.placements.flatMap(p=>p.boxes)});assert.ok(b,f.stages.join(','));
  assert.ok(a.current());assert.ok(b.current());
  const evidence={before:args.before,after:args.after,edition:f.edition,page:1};
  assert.deepEqual(readOrdinaryFastPagePlacementObservation(evidence)?.rows.map(r=>r.ordinal),args.rows.map(r=>r.ordinal));
  f.body.result[args.rows[0].ordinal]='不同譯文';assert.equal(readOrdinaryFastPagePlacementObservation(evidence),null);
 }finally{await f.close();globalThis.ImageData=old;}
});

test('ordinary local page reuses one true host-scale clean plane and one target draw per disjoint source owner',async()=>{
 const old=globalThis.ImageData;globalThis.ImageData=ImageData;const f=await fixture();
 try{
  const {captureCurrentLocalMultilineReadings,prepareOrdinaryWhiteParagraphPreview}=await import('../src/pdf-local-multiline-preview.mjs');
  const {readAdaptivePreviewSessionSource,acquireAdaptivePreviewSourcePage}=await import('../src/adaptive-preview-source-session.mjs');
  const {doc,section,sourceSession,before,after,viewport}=f.input,source=readAdaptivePreviewSessionSource(sourceSession,{doc,page:1,edition:f.edition}),shared=await acquireAdaptivePreviewSourcePage(sourceSession,{source,doc,page:1,edition:f.edition});assert.ok(shared?.current());
  const primary=f.input.rows[0],u=primary.unit;u.tr=null;
  const marker=Object.freeze({primaryOnly:true,nativeOnly:false,literal:false,sourceOnly:true,review:true,paintAuthority:false,ownerApproved:false,text:primary.target,sourceSHA:sha(u.orig),targetSHA:sha(primary.target)});
  const readings=captureCurrentLocalMultilineReadings({section,body:f.body,current:()=>true,readPrimary:q=>q===u?marker:null});assert.equal(readings.length,2);assert.equal(readings[0].primaryReading,marker);

  const clean=canvas(before.width,before.height),textOps=new Set([OPS.showText,OPS.showSpacedText,OPS.nextLineShowText,OPS.nextLineSetSpacingShowText]);
  const render=shared.page.render({canvas:clean,viewport,background:'white',operationsFilter:(i,l)=>!textOps.has(l.fnArray[i])});await render.promise;
  const proof={pv:viewport,clean:{canvas:clean,context:clean.getContext('2d')}},host=after.getContext('2d'),original=pix(before).slice(),protectedBoxes=[],receipts=[];
  const oldRoute=await prepareOrdinaryWhiteParagraphPreview({readings:[readings[0]],doc,section,sourceSession,page:shared.page,edition:f.edition,list:shared.list,OPS,before,host,viewport,cleanProof:proof,protectedBoxes:[],createCanvas:canvas,current:()=>true,onStage:f.input.onStage});assert.equal(oldRoute,null);assert.equal(f.stages.at(-1),'white-paragraph-reading-held');

  for(const reading of readings){const draws=[];const allocate=(w,h)=>{const c=canvas(w,h),g=c.getContext('2d'),fill=g.fillText.bind(g);g.fillText=(...a)=>{draws.push([w,h]);return fill(...a);};return c;};
   const p=await prepareOrdinaryWhiteParagraphPreview({readings:[reading],doc,section,sourceSession,page:shared.page,edition:f.edition,list:shared.list,OPS,before,host,viewport,cleanProof:proof,protectedBoxes:protectedBoxes.slice(),createCanvas:allocate,current:()=>true,onStage:f.input.onStage,ordinarySingleDraw:true});assert.ok(p,f.stages.join(','));assert.equal(draws.filter(([w,h])=>w===p.imageData.width&&h===p.imageData.height).length,p.placements[0].boxes.length,'one actual crop draw for every target line');host.putImageData(p.imageData,p.x,p.y);assert.ok(p.readbackCurrent());protectedBoxes.push(...p.placements.flatMap(x=>x.boxes));receipts.push(p);
  }
  assert.ok(receipts.every(r=>r.readbackCurrent()));const changed=pix(after);let n=0;for(let i=0;i<changed.length;i+=4){const x=i/4%before.width,y=Math.floor(i/4/before.width),inside=receipts.some(r=>x>=r.x&&y>=r.y&&x<r.x+r.imageData.width&&y<r.y+r.imageData.height);if(!inside)assert.deepEqual(changed.subarray(i,i+4),original.subarray(i,i+4));else if(changed[i]!==original[i])n++;}assert.ok(n>100);
 }finally{await f.close();globalThis.ImageData=old;}
});

test('actual ordinary previews follow valid display geometry rather than fixed zoom or pixel limits',async()=>{
 const old=globalThis.ImageData;globalThis.ImageData=ImageData;
 try{for(const [mode,scale,render] of [[null,2.4,renderOrdinaryDisjointOwnerPage],['white',2.2,renderOrdinaryOwnedWhiteLabelPreview],['white',0.85,renderOrdinaryOwnedWhiteLabelPreview]]){
  const f=await fixture(mode,scale);try{
   const original=pix(f.input.before),target=f.input.after;
   const r=await render(f.input);assert.ok(r,scale+': '+f.stages.join(','));assert.ok(r.current());assert.equal(r.saveVerified,false);
   const actual=pix(target),W=target.width,H=target.height;let changed=0;
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=(y*W+x)*4;if(original[k]!==actual[k]||original[k+1]!==actual[k+1]||original[k+2]!==actual[k+2]){changed++;assert.ok(x<330*scale&&y<265*scale);}}
   assert.ok(changed>0);
  }finally{await f.close();}
 }}finally{globalThis.ImageData=old;}
});

test('exact same live neutral owner and SHOWs reuse only deterministic style refusal; fallback/stale source stays held',async()=>{
 const f=await fixture('style-held');try{
  const scopes=[],stage=f.input.onStage;f.input.onStage=(phase,detail)=>{stage(phase);if(detail)scopes.push({phase,detail});};
  const initial=sha(pix(f.input.after));assert.equal(await renderOrdinaryDisjointOwnerPage(f.input),null);assert.ok(f.stages.includes('ordinary-fast-source-style-held'),f.stages.join(','));
  assert.ok(f.stages.some(s=>/^ordinary-fast-source-style-p[467]$/u.test(s)),f.stages.join(','));
  f.stages.length=0;assert.equal(await renderOrdinaryDisjointOwnerPage(f.input),null);assert.ok(f.stages.includes('ordinary-fast-source-style-refusal-reused'),f.stages.join(','));assert.equal(sha(pix(f.input.after)),initial);
  assert.equal(scopes.length,2);assert.deepEqual(scopes[0].detail,scopes[1].detail);assert.deepEqual(Object.keys(scopes[0].detail),['ordinal','session','scope','selected']);assert.equal(scopes[0].detail.ordinal,f.input.rows[0].ordinal);assert.equal(scopes[0].detail.selected,1);
  f.input.section.units[f.input.rows[0].ordinal].tr+='改';f.stages.length=0;assert.equal(await renderOrdinaryDisjointOwnerPage(f.input),null);assert.ok(!f.stages.includes('ordinary-fast-source-style-refusal-reused'));assert.equal(sha(pix(f.input.after)),initial);
 }finally{await f.close();}
});


test('exact selected recorded native SHOW ranges reuse one current synthetic original and refuse stale or foreign mapping',async()=>{
 const old=globalThis.ImageData;globalThis.ImageData=ImageData;const f=await fixture();
 const direct=pdfDirectSourceSession({open:()=>open(f.source),sourceBytes:f.source,readEdition:()=>f.edition,openSource:open});
 try{await direct.withDocument(async(pdf,lease)=>{
  assert.ok(lease);const pg=await pdf.getPage(1),viewport=pg.getViewport({scale:1}),before=f.input.before,start=beginAdaptiveRecordedRender({page:pg,canvas:before,viewport});assert.ok(start);
  const render=pg.render({canvas:before,viewport,background:'white',recordOperations:true});await render.promise;assert.ok(finishAdaptiveRecordedOriginalFrame(start,render));
  const sourceList=await pg.getOperatorList(),ids=sourceList.fnArray.flatMap((op,i)=>op===OPS.showText?[i]:[]).slice(0,2),groups=ids.map(i=>[i]),hashes=reviewedSingletonSelectedRawSHAs(sourceList,OPS,groups);
  assert.ok(hashes);const ranges=readRecordedOrdinarySelectedShowRanges({page:pg,canvas:before,viewport,sourceList,OPS,groups,hashes});assert.ok(ranges?.current());assert.deepEqual(ranges.ranges.map(r=>r.show),ids);assert.ok(ranges.ranges.every(r=>r.box[2]>r.box[0]&&r.box[3]>r.box[1]));assert.equal(ranges.paintAuthority,false);assert.equal(ranges.saveAuthority,false);assert.ok(ranges.verifyOriginal());assert.equal(currentRecordedOrdinarySelectedShowRanges(ranges),true);assert.equal(currentRecordedOrdinarySelectedShowRanges({...ranges}),false,'caller clone cannot supply recorded source authority');
  assert.equal(readRecordedOrdinarySelectedShowRanges({page:pg,canvas:before,viewport,sourceList,OPS,groups,hashes:[]}),null);assert.equal(readRecordedOrdinarySelectedShowRanges({page:pg,canvas:before,viewport:pg.getViewport({scale:1.1}),sourceList,OPS,groups,hashes}),null);
  const ctx=before.getContext('2d');ctx.fillStyle='red';ctx.fillRect(0,0,1,1);assert.equal(ranges.verifyOriginal(),false);
 });}finally{await direct.close();await f.close();globalThis.ImageData=old;}
});

test('real red native label remains eligible at a larger actual viewport, with source and target measured independently',async()=>{
 const old=globalThis.ImageData;globalThis.ImageData=ImageData;const f=await fixture('white',3.5);try{
  const original=pix(f.input.before),result=await renderOrdinaryOwnedWhiteLabelPreview(f.input);assert.ok(result,f.stages.join(','));assert.ok(result.current());assert.equal(result.placements[0].translation,'邊緣');assert.ok(verifyDetachedOrdinaryLabelDelta({previous:original,next:pix(f.input.after),width:f.input.before.width,height:f.input.before.height,regions:result.deltaBoxes,protectedBoxes:[]}));
 }finally{await f.close();globalThis.ImageData=old;}
});
test('detached current owner delta has no arbitrary count of genuine regions or protected objects',()=>{
 const width=40,height=40,previous=new Uint8ClampedArray(width*height*4).fill(255),next=previous.slice(),regions=Array.from({length:30},(_,i)=>[i,0,i+1,1]);for(let i=0;i<regions.length;i++)next[i*4]=0;
 const protectedBoxes=Array.from({length:4100},()=>[0,2,1,3]);assert.ok(verifyDetachedOrdinaryLabelDelta({previous,next,width,height,regions,protectedBoxes}));assert.equal(verifyDetachedOrdinaryLabelDelta({previous,next,width,height,regions,protectedBoxes:[...protectedBoxes,[0,0,1,1]]}),false);
});
test('ordinary region receipt counts all genuine changed owner regions beyond old 25-rectangle gate',()=>{
 const width=40,height=40,original=new Uint8ClampedArray(width*height*4).fill(255),rendered=original.slice(),regions=[];
 for(let i=0;i<30;i++){regions.push([i,0,i+1,1]);rendered[i*4]=0;}
 assert.equal(countOrdinaryChangedRegionPixels({original,rendered,regions,width,height}),30);
 assert.equal(countOrdinaryChangedRegionPixels({original,rendered,regions:[...regions,[1,0,2,1]],width,height}),30);
 assert.equal(countOrdinaryChangedRegionPixels({original,rendered,regions:[...regions,[40,0,41,1]],width,height}),null);
});
