// Locked real Canvas regression before actual novel Preview. No source upload,
// original manual, provider, screenshots or raw pixel output.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {build} from 'esbuild';
import {chromium} from '@playwright/test';
const source=String.raw`
import {beginProtectedOwnerCanvas} from './src/pdf-native-scoped-layout.mjs';
import {ocrFlatLabelBackdrop,proveOwnedTightGraphicMask,proveOwnedVariedGraphicMask,composeOwnedTightGraphicTarget} from './src/ocr-flat-label-layout.mjs';
import {captureVectorGraphicOwner,sealVectorGraphicOwners,readVectorGraphicOwner} from "./src/graphic-vector-ocr-owner.mjs";
import {graphicSourceBinding} from "./src/source-graphic-inventory.mjs";
import {prepareGraphicDraftPreview,bindGraphicDraftPreview,readGraphicDraftPreview,graphicDraftExteriorScopes,exactGraphicDraftDelta,graphicDraftInwardHostFrame} from './src/graphic-draft-preview.mjs';
globalThis.runGraphicDraftPreview=()=>{
 const make=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
 const canvas=make(64,32),g=canvas.getContext('2d',{alpha:true,colorSpace:'srgb',willReadFrequently:true});
 g.fillStyle='white';g.fillRect(0,0,64,32);g.fillStyle='black';g.font='12px sans-serif';g.fillText('Roller',12,22);
 const read=()=>g.getImageData(0,0,64,32).data;
 const before=read(),view={scale:1,rotation:0,convertToViewportPoint:(x,y)=>[x,32-y],convertToPdfPoint:(x,y)=>[x,32-y]},tight=graphicDraftInwardHostFrame([7.2,3.2,56.8,28.8],[9,5,55,27],view);
 if(!tight||tight.pixel.join(',')!=='8,4,56,28'||graphicDraftInwardHostFrame([7.2,3.2,56.8,28.8],[7.3,5,55,27],view)!==null)return {ok:false,stage:'tight-actual-host-frame'};
 const region=tight.pixel,exterior=graphicDraftExteriorScopes(64,32,region);
 const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
 let valid=true;const current=()=>valid;
 const open=extra=>beginProtectedOwnerCanvas({target:g,createCanvas:make,footprints:[...exterior,...extra],current,verify:current});
 const src=open([]);if(!src)return {ok:false,stage:'actual-owner-open'};
 const c=src.context;c.fillStyle='white';c.fillRect(8,4,48,24);c.fillStyle='black';c.font='12px "Noto Sans CJK TC",sans-serif';c.fillText('滾輪',14,22);
 const good=src.finish({onCommit:(a,b)=>exactGraphicDraftDelta(a,b,64,32,region)});
 const after=read();if(good!=='committed'||!exactGraphicDraftDelta(before,after,64,32,region))return {ok:false,stage:'exact-source-target-delta'};
 const bad=open([]);if(!bad)return {ok:false,stage:'outside-open'};bad.context.fillStyle='black';bad.context.fillRect(0,0,1,1);
 if(bad.finish({onCommit:(a,b)=>exactGraphicDraftDelta(a,b,64,32,region)})!=='held'||!same(read(),after))return {ok:false,stage:'outside-not-held'};
 const protectedOwner=open([[10,6,12,8]]);if(!protectedOwner)return {ok:false,stage:'protected-open'};protectedOwner.context.fillStyle='black';protectedOwner.context.fillRect(10,6,2,2);
 if(protectedOwner.finish()!=='held'||!same(read(),after))return {ok:false,stage:'protected-not-held'};
 const stale=open([]);if(!stale)return {ok:false,stage:'stale-open'};stale.context.fillStyle='black';stale.context.fillRect(10,6,2,2);valid=false;
 if(stale.finish()!=='stale'||!same(read(),after))return {ok:false,stage:'stale-not-held'};
 const tightCanvas=make(96,36),tg=tightCanvas.getContext('2d',{alpha:true,colorSpace:'srgb',willReadFrequently:true});
 tg.fillStyle='rgb(238,244,246)';tg.fillRect(0,0,96,36);tg.fillStyle='rgb(40,65,80)';tg.font='16px sans-serif';tg.fillText('Roller',10,26);
 const sourcePixels=tg.getImageData(0,0,96,36).data,ink=[];for(let yy=0;yy<36;yy++)for(let xx=0;xx<96;xx++){const i=(yy*96+xx)*4;if(sourcePixels[i]!==238||sourcePixels[i+1]!==244||sourcePixels[i+2]!==246)ink.push([xx,yy]);}
 const sourceBox=[Math.min(...ink.map(q=>q[0])),Math.min(...ink.map(q=>q[1])),Math.max(...ink.map(q=>q[0]))+1,Math.max(...ink.map(q=>q[1]))+1],tightFrame=[sourceBox[0]-1,sourceBox[1]-1,sourceBox[2],sourceBox[3]+1],tw=tightFrame[2]-tightFrame[0],th=tightFrame[3]-tightFrame[1];
 let old='';if(ocrFlatLabelBackdrop(tg.getImageData(tightFrame[0],tightFrame[1],tw,th).data,tw,th,r=>{old=r;})!==null||old!=='edge')return {ok:false,stage:'actual-old-fixed-edge-red',old};
 const mask=proveOwnedTightGraphicMask({pixels:sourcePixels,width:96,height:36,frame:tightFrame,source:sourceBox,words:[sourceBox]});if(!mask)return {ok:false,stage:'actual-owned-tight-mask'};
 const badPixels=sourcePixels.slice(),edge=ink.find(q=>q[0]===sourceBox[2]-1);badPixels.set([40,65,80,255],(edge[1]*96+sourceBox[2])*4);let badReason='';
 if(proveOwnedTightGraphicMask({pixels:badPixels,width:96,height:36,frame:tightFrame,source:sourceBox,words:[sourceBox],note:r=>{badReason=r;}})!==null||badReason!=='connected-foreign')return {ok:false,stage:'actual-connected-foreign'};
 const ownView={rotation:0,scale:1,viewBox:[0,0,96,36],transform:[1,0,0,-1,0,36],convertToPdfPoint:(x,y)=>[x,36-y]},inventory={vector:true,unboundRaster:false},sourceSection={p:1,units:[],view:ownView},sourceDoc={sections:[sourceSection]},binding=graphicSourceBinding(sourceSection,inventory),geometry={inventory};
 const vectorEntry={kind:"label",text:"Roller",confidence:96,rect:{x:sourceBox[0],y:sourceBox[1],w:sourceBox[2]-sourceBox[0],h:sourceBox[3]-sourceBox[1]},box:[sourceBox[0],36-sourceBox[3],sourceBox[2],36-sourceBox[1]],sourceWordRects:[sourceBox]},vectorLabels=[vectorEntry];
 const vectorArgs={doc:sourceDoc,page:1,section:sourceSection,binding,inventory,geometry,view:ownView,textRegions:[],imageRegions:[],current:()=>true};
 if(!captureVectorGraphicOwner(vectorEntry,vectorArgs)||!sealVectorGraphicOwners(sourceDoc,1,vectorLabels)||!readVectorGraphicOwner(vectorEntry,{doc:sourceDoc,page:1,labels:vectorLabels}))return {ok:false,stage:"vector-actual-word-owner"};
 const vectorToken=prepareGraphicDraftPreview({entry:vectorEntry,draft:{text:"清潔滾輪",review:false},labels:vectorLabels,ordinal:0,maintenance:true,current:()=>true}),vectorNote={lines:["Roller"],result:["清潔滾輪"],unresolved:[false],labelBoxes:[]};
 if(!vectorToken||!bindGraphicDraftPreview(vectorNote,[vectorToken])||readGraphicDraftPreview(vectorNote)?.rows[0]?.sourceKind!=="vector"||vectorNote.labelBoxes.length||vectorEntry.figure!==undefined)return {ok:false,stage:"vector-exact-preview-only"};
 if(captureVectorGraphicOwner({...vectorEntry},{...vectorArgs,imageRegions:[vectorEntry.rect]})!==null)return {ok:false,stage:"vector-foreign-raster-negative"};
 const localized=composeOwnedTightGraphicTarget({host:mask,translation:'清潔滾輪',createCanvas:make,current:()=>true});
 if(!localized||localized.lines.join('')!=='清潔滾輪'||localized.targetInk<=0||localized.paintAuthority!==false)return {ok:false,stage:'actual-tight-glyph-composition'};
 const tightTx=beginProtectedOwnerCanvas({target:tg,createCanvas:make,footprints:graphicDraftExteriorScopes(96,36,tightFrame),current:()=>true,verify:()=>true});if(!tightTx)return {ok:false,stage:'actual-tight-transaction'};
 tightTx.context.putImageData(new ImageData(localized.pixels,tw,th),tightFrame[0],tightFrame[1]);
 if(tightTx.finish({onCommit:(a,b)=>exactGraphicDraftDelta(a,b,96,36,tightFrame)})!=='committed'||!exactGraphicDraftDelta(sourcePixels,tg.getImageData(0,0,96,36).data,96,36,tightFrame))return {ok:false,stage:'actual-tight-exterior'};
 const v=make(130,42),vg=v.getContext('2d',{willReadFrequently:true});
 const background=vg.createImageData(130,42);for(let y=0;y<42;y++)for(let x=0;x<130;x++){const i=(y*130+x)*4;background.data.set([237+(x+y)%19,246+(x*2+y)%10,250+(x+y)%6,255],i);}vg.putImageData(background,0,0);vg.fillStyle='rgb(0,68,101)';vg.font='19px sans-serif';vg.fillText('Roller',8,29);
 const raw=vg.getImageData(0,0,130,42).data,varFrame=[2,2,126,40],varSource=[5,5,79,32],varWords=[varSource];let variedOld='';
 if(proveOwnedTightGraphicMask({pixels:raw,width:130,height:42,frame:varFrame,source:varSource,words:varWords,note:r=>variedOld=r})!==null||variedOld!=='foreign-background')return {ok:false,stage:'actual-varied-old-red',variedOld};
 const varied=proveOwnedVariedGraphicMask({pixels:raw,width:130,height:42,frame:varFrame,source:varSource,words:varWords});if(!varied||varied.count<1)return {ok:false,stage:'actual-varied-source-mask'};
 const varTarget=composeOwnedTightGraphicTarget({host:varied,translation:'清潔滾輪',createCanvas:make,current:()=>true});if(!varTarget||varTarget.targetInk<=0||varTarget.lines.join('')!=='清潔滾輪')return {ok:false,stage:'actual-varied-target'};
 const varTx=beginProtectedOwnerCanvas({target:vg,createCanvas:make,footprints:graphicDraftExteriorScopes(130,42,varFrame),current:()=>true,verify:()=>true});if(!varTx)return {ok:false,stage:'actual-varied-transaction'};
 varTx.context.putImageData(new ImageData(varTarget.pixels,varied.w,varied.h),varFrame[0],varFrame[1]);if(varTx.finish({onCommit:(a,b)=>exactGraphicDraftDelta(a,b,130,42,varFrame)})!=='committed'||!exactGraphicDraftDelta(raw,vg.getImageData(0,0,130,42).data,130,42,varFrame))return {ok:false,stage:'actual-varied-exterior'};
 return {ok:true,actualCanvas:true,vectorWordSourcePreviewOnly:true,exactExterior:true,protectedNegative:true,staleNegative:true,tightOldEdgeRed:true,tightActualTargetInk:localized.targetInk,connectedForeignHeld:true,variedOldRed:true,variedActualTargetInk:varTarget.targetInk,variedSourceMask:varied.count,saveVerified:false};
};
`;
const bundle=await build({stdin:{contents:source,resolveDir:process.cwd(),sourcefile:'graphic-draft-preview-entry.mjs'},bundle:true,platform:'browser',format:'iife',target:'chrome138',write:false,logLevel:'silent'});
const files=new Map([['/',['text/html; charset=utf-8','<!doctype html><script defer src="/probe.js"></script>']],['/probe.js',['text/javascript; charset=utf-8',bundle.outputFiles[0].contents]]]);
const server=createServer((q,s)=>{const f=q.method==='GET'&&files.get(q.url);if(!f)return s.writeHead(404).end();s.writeHead(200,{'Content-Type':f[0],'Cache-Control':'no-store'});s.end(f[1]);});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
let browser,context,outward=0,errors=0;
try{
 browser=await chromium.launch({headless:true,args:['--disable-background-networking'],timeout:20000});context=await browser.newContext({serviceWorkers:'block'});
 await context.route(/^https?:/u,route=>{const u=new URL(route.request().url());if(u.origin===url&&files.has(u.pathname)&&!u.search)return route.continue();outward++;return route.abort();});
 await context.routeWebSocket('**/*',async socket=>{outward++;await socket.close();});
 const page=await context.newPage();page.on('pageerror',()=>errors++);await page.goto(url+'/',{waitUntil:'load',timeout:30000});await page.waitForFunction(()=>typeof globalThis.runGraphicDraftPreview==='function',null,{timeout:10000});
 const result=await page.evaluate(()=>globalThis.runGraphicDraftPreview());console.log(JSON.stringify({result,outward,errors}));assert.equal(result.ok,true);assert.equal(outward+errors,0);
}finally{await context?.close();await browser?.close();await new Promise(r=>server.close(r));}
