// Locked real Canvas regression before actual novel Preview. No source upload,
// original manual, provider, screenshots or raw pixel output.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {build} from 'esbuild';
import {chromium} from '@playwright/test';
const source=String.raw`
import {beginProtectedOwnerCanvas} from './src/pdf-native-scoped-layout.mjs';
import {graphicDraftExteriorScopes,exactGraphicDraftDelta,graphicDraftInwardHostFrame} from './src/graphic-draft-preview.mjs';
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
 return {ok:true,actualCanvas:true,exactExterior:true,protectedNegative:true,staleNegative:true,saveVerified:false};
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
