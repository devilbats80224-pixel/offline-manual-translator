import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {build} from 'esbuild';
import {createServer} from 'node:http';
import {readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import catalogue from '../src/known-recovered-retained-reading-catalog.json' with {type:'json'};
const [planFile,receiptFile]=process.argv.slice(2),plan=JSON.parse(await readFile(planFile)),receipt=JSON.parse(await readFile(receiptFile)),baseDir=path.dirname(receiptFile),H=x=>createHash('sha256').update(x).digest('hex'),root=path.resolve('node_modules/pdfjs-dist'),files=new Map(),onlyHeld=process.env.HELD_ONLY==='1';
const held={
 'foamtec-14:4':{ordinals:[9,12],sha:'7d3e2d2633494455ddb8b7a6e7c62d3a22ff068c07bbbdef8e073f79fdbc8964'},
 'foamtec-14:6':{ordinals:[6],sha:'4d3728a82bb3b1cd16ed9b8818c9053dc549c3667f8669f25112f66a0fcf3498'},
 'foamtec-14:7':{ordinals:[13],sha:'3e54d24cc463dc46c6850fec2cb40f882bfd640c1b6c666c6a14cfc5683b170e'},
 'tel-oxs-appnote:3':{ordinals:[5],sha:'c21aa7e9ed4c2df0abe42e7fcc64d3df65d62b0d86162a655d9a9b13567a796f'},
 'tel-oxs-appnote:5':{ordinals:[3,4],sha:'6aa6c2e0c40c198bd6e957c0aa8e1c6029b33cdf66bbf91c5c7aea58b5ba21b6'},
 'tel-oxs-appnote:7':{ordinals:[7],sha:'6f5fd67aaa47b0d3cd5164d2cfb86e8442c87b6bf15dc190a282237296dfe534'}
};
for(const doc of plan){const b=await readFile(doc.path);assert.equal(H(b),doc.sha);files.set('/source/'+doc.id,b);}
for(const [key,e]of Object.entries(receipt.evidence)){
 if(!plan.some(p=>key.startsWith(p.id+':'))||onlyHeld&&!held[key])continue;
 const original=await readFile(path.join(baseDir,'frames',e.originalPNGSHA+'.png'));assert.equal(H(original),e.originalPNGSHA);files.set('/frame/'+e.originalPNGSHA,original);
 if(onlyHeld){const [id,page]=key.split(':'),b=await readFile(path.join(baseDir,id+'-p'+page+'-recovered-known-actual.png'));assert.equal(H(b),held[key].sha);e.pngSHA=held[key].sha;files.set('/frame/'+e.pngSHA,b);}
 else{const b=await readFile(path.join(baseDir,'frames',e.pngSHA+'.png'));assert.equal(H(b),e.pngSHA);files.set('/frame/'+e.pngSHA,b);}
}
const helper=(await build({stdin:{contents:"export {extractNativePdfPageText} from './src/native-page-text.mjs';export {captureSplitClipNativePage,bindSplitClipNativePage,prepareSplitClipNativeInputs,readSplitClipNativeInput} from './src/native-split-clip-runtime.mjs';export {prepareOrdinaryExactRecoveredVisual} from './src/ordinary-exact-recovered-visual.mjs';export {parseGlossary} from './src/core.mjs';export {defaultTerms} from './src/glossary.mjs';",resolveDir:process.cwd()},bundle:true,write:false,format:'esm',platform:'browser',logLevel:'silent'})).outputFiles[0].contents;
const server=createServer(async(q,r)=>{try{const u=new URL(q.url,'http://localhost').pathname;if(u==='/')return r.end('<!doctype html>');if(files.has(u))return r.end(files.get(u));if(u==='/helper.mjs'){r.setHeader('Content-Type','text/javascript');return r.end(helper);}const f=path.resolve(root,u.slice(1));if(!f.startsWith(root+path.sep))return r.writeHead(403).end();r.setHeader('Content-Type',f.endsWith('.mjs')?'text/javascript':'application/octet-stream');r.end(await readFile(f));}catch{r.writeHead(404).end();}});await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
const outcomes=[];
try{
 const browserPage=await browser.newPage();await browserPage.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());await browserPage.goto(origin);
 for(const p of plan){
  const pack=packs.find(x=>x.rawSHA===p.sha),selected=p.pages.filter(n=>!onlyHeld||held[p.id+':'+n]).map(n=>({page:n,ordinals:onlyHeld?held[p.id+':'+n].ordinals:catalogue.records.filter(x=>x[0]===p.sha&&x[1]===n).map(x=>x[2]),e:receipt.evidence[p.id+':'+n]})).filter(x=>x.ordinals.length);
  await browserPage.exposeBinding('__actualSelectedRecovered'+outcomes.length,async(_ctx,result,png)=>{
   if(png){const b=Buffer.from(png.split(',')[1],'base64');result.correctedSHA=H(b);await writeFile(path.join(baseDir,p.id+'-p'+result.page+(onlyHeld?'-recovered-known-held-actual.png':'-recovered-known-actual.png')),b,{flag:'wx'});}
   outcomes.push(result);console.log(JSON.stringify(result));
  });
  const binding='__actualSelectedRecovered'+outcomes.length;
  await browserPage.evaluate(async({id,edition,selected,skeleton,binding})=>{
   const {getDocument,OPS,GlobalWorkerOptions}=await import('/legacy/build/pdf.mjs'),m=await import('/helper.mjs');GlobalWorkerOptions.workerSrc='/legacy/build/pdf.worker.mjs';
   const bytes=new Uint8Array(await(await fetch('/source/'+id)).arrayBuffer()),open=(data,extra={})=>getDocument({data:new Uint8Array(data),disableFontFace:false,fontExtraProperties:true,useSystemFonts:true,standardFontDataUrl:location.origin+'/standard_fonts/',...extra});
   const task=open(bytes),sections=skeleton.map((s,i)=>({...s,p:i+1,units:s.units.map(u=>({...u,boxes:u.boxes.map(b=>({...b})),tr:null}))})),sources=new Map();
   try{
    const pdf=await task.promise;for(const spec of selected){const p=await pdf.getPage(spec.page),raw=await p.getTextContent(),{section}=await m.extractNativePdfPageText({pg:p,raw,view:p.getViewport({scale:1}),p:spec.page,OPS}),list=await p.getOperatorList();if(!section.units.every((u,i)=>u.orig===sections[spec.page-1].units[i]?.orig))throw Error('source mismatch');sections[spec.page-1]=section;sources.set(spec.page,{p,raw,section,list,candidate:m.captureSplitClipNativePage({section,items:raw.items,list,OPS})});}
    const doc={fileDigest:edition,sections},revision=['exact'],terms=m.parseGlossary(m.defaultTerms('fab'));
    for(const spec of selected){const start=performance.now(),{p,raw,section,list,candidate}=sources.get(spec.page);if(!candidate||!m.bindSplitClipNativePage(candidate,doc,edition)){await window[binding]({id,page:spec.page,hold:'bind',requested:spec.ordinals});continue;}
     const tokens=await m.prepareSplitClipNativeInputs({candidate,doc,section,edition,source:bytes,OPS,revision,readRevision:()=>revision,current:()=>true,open}),byUnit=new Map(section.units.flatMap(u=>{const t=tokens.find(t=>m.readSplitClipNativeInput(t,doc,spec.page,u));return t?[[u,t]]:[];}));
     const view=p.getViewport({scale:1}),viewport=p.getViewport({scale:Math.min(1.8,1200/Math.max(view.width,view.height))}),make=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d',{alpha:true,colorSpace:'srgb',willReadFrequently:true});return c;},before=make(Math.ceil(viewport.width),Math.ceil(viewport.height)),host=make(before.width,before.height);
     for(const [sha,c]of [[spec.e.originalPNGSHA,before],[spec.e.pngSHA,host]]){const bitmap=await createImageBitmap(await(await fetch('/frame/'+sha)).blob());if(bitmap.width!==c.width||bitmap.height!==c.height)throw Error('dimensions');c.getContext('2d').drawImage(bitmap,0,0);bitmap.close();}
     const ctx=host.getContext('2d'),prior=ctx.getImageData(0,0,host.width,host.height).data,stages=[];let paints=0;const old=p.render.bind(p);p.render=(...a)=>{paints++;return old(...a);};const t=await m.prepareOrdinaryExactRecoveredVisual({doc,section,page:p,raw,list,OPS,byUnit,terms,selectedOrdinals:spec.ordinals,viewport,before,host:ctx,createCanvas:make,annotations:await p.getAnnotations(),blocked:()=>false,current:()=>true,onStage:s=>stages.push(s)});
     if(!t||!t.current()||!t.commit()||!t.current()){await window[binding]({id,page:spec.page,requested:spec.ordinals,tokens:byUnit.size,hold:'prepare',stages,paints,elapsedMs:Math.round(performance.now()-start)});p.cleanup();continue;}
     const final=ctx.getImageData(0,0,host.width,host.height).data;let changed=0,outside=0;for(let k=0;k<final.length;k+=4){if(final.subarray(k,k+4).every((v,j)=>v===prior[k+j]))continue;changed++;const x=k/4%host.width,y=Math.floor(k/4/host.width);if(!t.placements.some(r=>[...r.sourceSupports,...r.boxes].some(q=>q[0]<=x&&x<q[2]&&q[1]<=y&&y<q[3])))outside++;}
     await window[binding]({id,page:spec.page,requested:spec.ordinals,placements:t.placements,held:t.held,stages,paints,outside,changed,saveAuthority:t.saveAuthority,elapsedMs:Math.round(performance.now()-start)},host.toDataURL('image/png'));p.cleanup();before.width=host.width=0;
    }
   }finally{await task.destroy();}
  },{id:p.id,edition:p.sha,selected,skeleton:pack.nativeSkeleton,binding});
 }
}finally{await browser.close();await new Promise(r=>server.close(r));}
console.log(JSON.stringify({requested:onlyHeld?8:45,placed:outcomes.reduce((n,r)=>n+(r.placements?.length??0),0),pages:outcomes.length,sourceRenders:0,allExteriorZero:outcomes.every(r=>r.outside===undefined||r.outside===0)}));
