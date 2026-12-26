import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,realpath} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {dirname,join} from 'node:path';
import {build} from 'esbuild';
import {chromium} from '@playwright/test';
import {proveReviewedSingletonRenderScale} from '../src/native-paragraph-physical-runtime.mjs';
import {verifyRetainedNativeLiteralFo17} from './native-retained-literal-physical-fixture.mjs';
const req=createRequire(import.meta.url),pdfRoot=dirname(dirname(dirname(req.resolve('pdfjs-dist/legacy/build/pdf.mjs'))));
export async function verifyVectorBrowserPreview(root,{executablePath}={}){
 const previewSource=[
  'import {readReviewedSingletonPageAtScale,readReviewedSingletonHostPageAtScale} from "./src/pdf-native-display-replacement.mjs";',
  'import {planAuthenticatedNativeRetainedTextOutline,alignAuthenticatedRetainedPreviewRow} from "./src/pdf-native-chinese-carrier.mjs";',
  'import {prepareRetainedNativePreview} from "./src/native-retained-preview.mjs";',
  'import {extractNativePdfPageText} from "./src/native-page-text.mjs";',
  'import {nativeItemOwnershipForPage} from "./src/native-item-ownership.mjs";',
  'import {readRetainedNativeUltraSolvBom} from "./src/supply-labels.mjs";',
  'import * as pdf from "/legacy/build/pdf.mjs";',
  'pdf.GlobalWorkerOptions.workerSrc="/legacy/build/pdf.worker.mjs";',
  'export async function render(data,outline,rows,align=false){const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0)),open=b=>pdf.getDocument({data:b,disableFontFace:outline,useSystemFonts:true,isEvalSupported:false,useWorkerFetch:false,standardFontDataUrl:"/standard_fonts/",wasmUrl:"/wasm/",verbosity:pdf.VerbosityLevel.ERRORS});const createCanvas=(w,h)=>{const c=document.createElement("canvas");c.width=w;c.height=h;return c;};const fn=outline?readReviewedSingletonPageAtScale:readReviewedSingletonHostPageAtScale,actual=await fn(open,bytes,1,createCanvas,null,1);if(!actual)return null;const r=actual.renders[0],points=[[0,0],[1,0],[0,1]].map(q=>r.point(...q));let pixels=r.pixels;if(rows){const c=createCanvas(r.w,r.h),g=c.getContext("2d",{alpha:true,colorSpace:"srgb"});g.putImageData(new ImageData(new Uint8ClampedArray(pixels),r.w,r.h),0,0);const [o,u,v]=points;for(const row of rows){let aligned=row;if(align){aligned=alignAuthenticatedRetainedPreviewRow(row,[u[0]-o[0],u[1]-o[1],v[0]-o[0],v[1]-o[1],o[0],o[1]]);if(!aligned)return null;}const plan=planAuthenticatedNativeRetainedTextOutline(aligned);if(!plan)return null;for(const p of plan.outlines){g.save();g.setTransform(u[0]-o[0],u[1]-o[1],v[0]-o[0],v[1]-o[1],o[0],o[1]);g.translate(p.x,p.y);g.scale(p.scale,-p.scale);g.fillStyle="#000000";g.fill(new Path2D(p.path));g.restore();}}pixels=g.getImageData(0,0,r.w,r.h).data;}let binary="";for(let i=0;i<pixels.length;i+=32768)binary+=String.fromCharCode(...pixels.subarray(i,i+32768));return {w:r.w,h:r.h,pixels:btoa(binary),points,view:actual.view,rotation:actual.rotation,pages:actual.pages};}'
,
  'export async function appPreview(data,sourceSha){const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0)),open=b=>pdf.getDocument({data:b,disableFontFace:false,useSystemFonts:true,isEvalSupported:false,useWorkerFetch:false,standardFontDataUrl:"/standard_fonts/",wasmUrl:"/wasm/",verbosity:pdf.VerbosityLevel.ERRORS});const task=open(bytes.slice()),createCanvas=(w,h)=>{const c=document.createElement("canvas");c.width=w;c.height=h;return c;};try{const p=await(await task.promise).getPage(1),viewport=p.getViewport({scale:1}),raw=await p.getTextContent(),{section}=await extractNativePdfPageText({pg:p,raw,view:viewport,p:1,OPS:pdf.OPS});const found=section.units.flatMap((u,i)=>readRetainedNativeUltraSolvBom(u.orig)?[{u,i}]:[]);if(found.length!==1)return {count:found.length};const {u,i}=found[0],owner=nativeItemOwnershipForPage(section).rows[i];u.tr=readRetainedNativeUltraSolvBom(u.orig);const before=createCanvas(Math.ceil(viewport.width),Math.ceil(viewport.height)),after=createCanvas(before.width,before.height);await p.render({canvas:before,viewport,background:"white"}).promise;after.getContext("2d").drawImage(before,0,0);let stage;const result=await prepareRetainedNativePreview({source:bytes,sourceSha,pageNumber:1,ordinal:i,unit:u,ownerGeometrySHA:owner.geometrySHA,open,OPS:pdf.OPS,viewport,before,after,createCanvas,current:()=>true,onStage:s=>stage=s});let protectedBlank=null;if(result){const ctx=before.getContext("2d"),pixels=ctx.getImageData(0,0,before.width,before.height).data,q=result.boxes[0];let blank=null;for(let y=q[1];y<q[3]&&!blank;y++)for(let x=q[0];x<q[2];x++){const k=(y*before.width+x)*4;if([0,1,2,3].every(j=>pixels[k+j]===255)){blank=[x,y,x+1,y+1];break;}}if(blank){after.getContext("2d").drawImage(before,0,0);let held;const denied=await prepareRetainedNativePreview({source:bytes,sourceSha,pageNumber:1,ordinal:i,unit:u,ownerGeometrySHA:owner.geometrySHA,open,OPS:pdf.OPS,viewport,before,after,createCanvas,current:()=>true,protectedPixelBoxes:[blank],onStage:s=>held=s});const a=after.getContext("2d").getImageData(0,0,after.width,after.height).data;protectedBlank={held:!denied,stage:held,unchanged:a.every((n,i)=>n===pixels[i])};}}return {count:1,row:i,stage,proof:result?.pixels??null,previewOnly:result?.previewOnly??false,protectedBlank};}finally{await task.destroy();}}'
 ].join('\n');
 const bundled=await build({stdin:{contents:previewSource,resolveDir:process.cwd(),loader:'js'},bundle:true,write:false,format:'esm',platform:'browser',external:['/legacy/build/pdf.mjs'],target:'chrome138'}),previewModule=bundled.outputFiles[0].text;
 const server=createServer(async(req,res)=>{try{
  const p=new URL(req.url,'http://127.0.0.1').pathname;
  if(p==='/preview.mjs'){res.setHeader('Content-Type','text/javascript');res.end(previewModule);return;}
  if(p==='/'){res.setHeader('Content-Type','text/html');res.end('<!doctype html><html><body></body></html>');return;}
  if(!/^\/(?:legacy\/build\/pdf(?:\.worker)?\.mjs|standard_fonts\/[A-Za-z0-9_.-]+|wasm\/[A-Za-z0-9_.-]+)$/u.test(p)){res.statusCode=404;res.end();return;}
  const f=join(pdfRoot,p);if(!((await realpath(f)).startsWith(pdfRoot+'/'))){res.statusCode=403;res.end();return;}
  res.setHeader('Content-Type',p.endsWith('.mjs')?'text/javascript':p.endsWith('.wasm')?'application/wasm':'application/octet-stream');res.end(await readFile(f));
 }catch{res.statusCode=404;res.end();}});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const origin='http://127.0.0.1:'+server.address().port;
 let browser;
 try{
  browser=await chromium.launch({headless:true,...(executablePath?{executablePath}:{}),args:['--disable-background-networking']});const context=await browser.newContext();let outside=0;
  await context.route('**/*',route=>{if(route.request().url().startsWith(origin+'/'))return route.continue();outside++;return route.abort();});
  const page=await context.newPage();await page.goto(origin);await page.evaluate(async()=>{const m=await import('/preview.mjs');window.renderNativePreview=m.render;window.appPreview=m.appPreview;});
  const checks=[];let appPreview=null;
  const local=await verifyRetainedNativeLiteralFo17(root,{modes:[true,false],scales:[1],useAuthenticatedVector:true,onCandidate:async p=>{
   appPreview=await page.evaluate(async ({data,sourceSha})=>window.appPreview(data,sourceSha),{data:Buffer.from(p.source).toString('base64'),sourceSha:p.sourceSha});
   const render=async(bytes,outline,rows,align=false)=>{
    const r=await page.evaluate(async ({data,outline,rows,align})=>window.renderNativePreview(data,outline,rows,align),{data:Buffer.from(bytes).toString('base64'),outline,rows,align});assert.ok(r);
    const [o,u,v]=r.points,pixels=Uint8ClampedArray.from(Buffer.from(r.pixels,'base64'));return {w:r.w,h:r.h,pixels,point:(x,y)=>[o[0]+(u[0]-o[0])*x+(v[0]-o[0])*y,o[1]+(u[1]-o[1])*x+(v[1]-o[1])*y],view:r.view,rotation:r.rotation,pages:r.pages};
   };
   for(const outline of [true,false]){
    const original=await render(p.source,outline),repeat=await render(p.source,outline),sameSource=Buffer.from(original.pixels).equals(Buffer.from(repeat.pixels)),clean=await render(p.clean,outline),expected=await render(p.visible,outline),candidate=await render(p.final,outline);
    assert.equal(original.rotation,0);for(const f of [clean,expected,candidate]){assert.deepEqual(f.view,original.view);assert.equal(f.rotation,original.rotation);assert.equal(f.pages,original.pages);}
    let hold;const proof=proveReviewedSingletonRenderScale({original,clean,expected,candidate,scopes:p.scopes,used:p.scopes.map(()=>true),protectedSource:p.protectedSource},1,(reason,detail)=>hold={reason,detail});
    const boxes=p.scopes.map(q=>{const [a,b]=[sourcePoint(q[0],q[1]),sourcePoint(q[2],q[3])];return [Math.floor(Math.min(a[0],b[0])),Math.floor(Math.min(a[1],b[1])),Math.ceil(Math.max(a[0],b[0])),Math.ceil(Math.max(a[1],b[1]))];});function sourcePoint(x,y){return original.point(x,y)}let near=0,far=0,max=0,minX=original.w,minY=original.h,maxX=0,maxY=0;const samples=[];for(let i=0;i<clean.pixels.length;i+=4){const x=i/4%original.w,y=Math.floor(i/4/original.w);if(boxes.some(q=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3]))continue;const delta=Math.max(...[0,1,2,3].map(k=>Math.abs(clean.pixels[i+k]-expected.pixels[i+k])));if(!delta)continue;if(delta<=1)near++;else far++;max=Math.max(max,delta);minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);if(samples.length<5)samples.push([x,y,delta]);}const preview=await render(p.clean,outline,p.rows),expectedPreview=await render(p.clean,outline,p.rows);let previewHold;const previewProof=proveReviewedSingletonRenderScale({original,clean,expected:expectedPreview,candidate:preview,scopes:p.scopes,used:p.scopes.map(()=>true),protectedSource:p.protectedSource},1,(reason,detail)=>previewHold={reason,detail});const countDark=frame=>frame?boxes.map(q=>{let n=0,m=255;for(let y=q[1];y<q[3];y++)for(let x=q[0];x<q[2];x++){const i=(y*original.w+x)*4;if(clean.pixels[i]!==frame.pixels[i]){m=Math.min(m,frame.pixels[i]);if(frame.pixels[i]<=63)n++;}}return {n,m};}):null;const aligned=await render(p.clean,outline,p.rows,true);let alignedHold,alignedProof=null;if(aligned){const alignedExpected=await render(p.clean,outline,p.rows,true);alignedProof=proveReviewedSingletonRenderScale({original,clean,expected:alignedExpected,candidate:aligned,scopes:p.scopes,used:p.scopes.map(()=>true),protectedSource:p.protectedSource},1,(reason,detail)=>alignedHold={reason,detail});}checks.push({outline,sameSource,...(proof??{hold,delta:{near,far,max,bounds:[minX,minY,maxX,maxY],samples}}),directPathPreview:previewProof??{hold:previewHold,dark:countDark(preview)},deviceAlignedPreview:alignedProof??{hold:alignedHold??{reason:"geometry-refused"},dark:countDark(aligned)}});
   }
  }});
  await context.close();return {sourceSha:local.sourceSha,targetSHA:local.targetSHA,browser:browser.version(),checks,appPreview,outside,hostPreview:false,isolatedBrowserPreview:true,paintAuthority:false};
 }finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
}
