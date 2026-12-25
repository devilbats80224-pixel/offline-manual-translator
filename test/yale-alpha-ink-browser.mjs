// Hosted Chromium diagnostic on three already observed exact source rows.
// Renders stay in the isolated page; emit only finite typed counts/status.
// No app state, output PDF, translation model, paint or owner authority.
import assert from 'node:assert/strict';
import {readFile,lstat,realpath} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {build} from 'esbuild';
import {chromium} from '@playwright/test';
import {requireYaleSourcePageCount} from './yale-alpha-ink-probe.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const edition='74d40a3588a7d5680a89357920155c187bb904dede174113593b8ba2abbe0a7c';
const cases=[
 {page:3,ordinal:30,op:535,source:'017adcb58439cd600c0feefa22d331b0ddaab24b25d2f2c38dd7453349e9acd4',native:'3818bb5cba7078a7efac8cfb8ec17fe0f1541eff7b9aea46e6d65a82e5c82961',anchor:'b5b4606de95432a8e2b2ff572ebb14f0a856c3fa8ccfcc9ff08f0330b4dfc857',probe:[437,1900,558,35],owned:[437,1900,556,35]},
 {page:4,ordinal:21,op:406,source:'5ef2df64d54f2e9e464061cb82ae3e7b1d82df713c0eeac5bdc82e310361a8c9',native:'2495af38abf7d536ed66c256126eb0fa0ac96d04d93a0a32505bae9b74c3d79e',anchor:'70a614a04eb9d5321e6de53f2caad5ee1050b5d63f1d2de49d18e5710a841281',probe:[340,703,630,34],owned:[340,702,629,35]},
 {page:7,ordinal:25,op:465,source:'05dbebd874df092d6bca462943641c94d14ebfaf8d5effb1502a3ae1f788a3cc',native:'dad8e8291bf0cac21217a7509f4855f951c4d851cb1cbe1df8a0824e17a0a982',anchor:'7dd420fde71994ff4db2a4ea78cc0eabd490aa8421845048c53f6ddf47abda1f',probe:[340,803,677,35],owned:[340,803,675,35]},
];
const geometry='55630935be0587d2d56311968320628f7c071f53fe4243c0735e9f9a362946a9';
const root=await realpath(process.argv[2]??''),manifest=await readFile(path.join(root,'manifest.json'));
assert.equal(H(manifest),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5','fixed manifest');
const meta=JSON.parse(manifest).rows.find(x=>x.id==='yale-kla-p7');
const file=path.join(root,'fixtures','yale-kla-p7.pdf'),st=await lstat(file);
assert.ok(st.isFile()&&!st.isSymbolicLink()&&await realpath(file)===file);
assert.equal(meta.sha256,edition);requireYaleSourcePageCount(meta.pages);assert.ok(st.size===meta.bytes&&st.size<=8*1024*1024);
const bytes=await readFile(file);assert.equal(H(bytes),edition);
const code=`
import {pdfjs} from './src/read.mjs';
import {pipePDF} from './src/layout.mjs';
import {WorkerMessageHandler} from 'pdfjs-dist/legacy/build/pdf.worker.mjs';
import {sourceInkFont} from './src/native-artwork-source.mjs';
import {planNeutralNativeInk,recoverNeutralNativeInk} from './src/pdf-native-neutral-ink.mjs';
import {indexPdfPageFonts} from './src/pdf-preview-fonts.mjs';
import {pdfFontTraits} from './src/pdf-style.mjs';
import {boundedSourceSHA256 as H} from './src/bounded-source-sha.mjs';
import {prepareTrailingUrlRasterContext} from './src/pdf-native-display-replacement.mjs';
import {cropRGBA,opaqueRGBA,selectedOmissionDelta,diagnoseYaleAlphaInk,requireYaleSelectedSource,requireYaleSourcePageCount} from './test/yale-alpha-ink-probe.mjs';
globalThis.pdfjsWorker={WorkerMessageHandler};
const need=(x,stage)=>{if(!x)throw Error(stage);};
const J=x=>H(JSON.stringify(x)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),OPS=pdfjs.OPS;
const extent=(v,x,y,w,h)=>{
 const pts=[[x,y],[x+w,y],[x,y+h],[x+w,y+h]].map(([a,b])=>v.convertToViewportPoint(a,b));
 return [Math.min(...pts.map(a=>a[0])),Math.min(...pts.map(a=>a[1])),Math.max(...pts.map(a=>a[0])),Math.max(...pts.map(a=>a[1]))];
};
const glyph=(list,i)=>list?.fnArray?.[i]===OPS.showText&&Array.isArray(list.argsArray?.[i]?.[0])?list.argsArray[i][0].map(v=>v?.unicode??'').join(''):null;
const textOps=new Set([OPS.showText,OPS.showSpacedText,OPS.nextLineShowText,OPS.nextLineSetSpacingShowText]);
window.yaleAlphaProbe=async(input,rows,geometry)=>{
 const task=pdfjs.getDocument({...pipePDF(),data:new Uint8Array(input)}),results=[];
 try{
  const doc=await task.promise;requireYaleSourcePageCount(doc.numPages);
  for(const r of rows){
   const page=await doc.getPage(r.page);
   try{
    const raw=await page.getTextContent(),view2=page.getViewport({scale:2}),v=page.getViewport({scale:2.7}),w=Math.ceil(v.width),h=Math.ceil(v.height);
    need(page.rotate===0&&J([page.view,page.rotate])===geometry&&w*h<=4_000_000,'source-geometry');
    const items=raw.items.filter(i=>typeof i.str==='string'&&i.str.trim()).map(i=>{const x=i.transform[4],y=i.transform[5],w=i.width,h=i.height;return {text:i.str,x,y,w,h,pixelBox:extent(view2,x,y,w,h),upright:Math.abs(i.transform[1])<.02&&Math.abs(i.transform[2])<.02&&i.transform[0]>0&&i.transform[3]>0};});
    need(J(items)===r.native,'native-transcript');
    const matches=items.map((i,index)=>({i,index})).filter(v=>H(v.i.text)===r.source);
    need(matches.length===1&&matches[0].i.upright,'native-source-unique');
    const {i,index}=matches[0];need(J({start:index,end:index,itemsSha:J([i]),boxes:[[i.x,i.y,i.w,i.h]]})===r.anchor,'native-source-anchor');
    const low=i.y-i.h*.22,high=low+Math.ceil(i.h*1.12*2.7)/2.7,[left,top]=v.convertToViewportPoint(i.x,high),[right,bottom]=v.convertToViewportPoint(i.x+i.w,low);
    const owned=[Math.floor(left),Math.floor(top),Math.ceil(right)-Math.floor(left),Math.ceil(bottom)-Math.floor(top)];
    need(same(owned,r.owned),'native-owned-pixel-extent');
    const other=items.filter((_,n)=>n!==index).map(q=>extent(v,q.x,q.y-q.h*.25,q.w,q.h*1.25));
    const [cx,cy,cw,ch]=r.probe;
    need(!other.some(b=>Math.min(b[2],cx+cw)>Math.max(b[0],cx)&&Math.min(b[3],cy+ch)>Math.max(b[1],cy)),'native-protected-neighbor');
    const list=await page.getOperatorList();const ids=list.fnArray.flatMap((_,j)=>H(glyph(list,j))===r.source?[j]:[]);
    need(ids.length===1&&ids[0]===r.op&&sourceInkFont(list,ids,OPS)?.ink==='#000000','unique-black-source-show');
    const selected=r.op,showDigest=J(list.argsArray[selected]);
    need(typeof showDigest==='string','source-show-operand');
    const runtimePlan=planNeutralNativeInk({source:i.text,box:i,items:raw.items,list,ops:OPS,viewport:v,probe:r.probe,top,bottom,width:w,height:h});
    need(runtimePlan&&same(runtimePlan.owned,owned),'generic-source-style-plan');
    const font=indexPdfPageFonts(raw.items)({text:i.text,x:i.x,y:i.y,w:i.w});
    need(font===runtimePlan.font,'generic-source-style-font');
    let calls=0,wrong=false;
    const omit=(i,op)=>{
     if(i!==selected)return true;
     calls++;
     if(op.fnArray[i]!==OPS.showText||H(glyph(op,i))!==r.source||J(op.argsArray[i])!==showDigest){wrong=true;return true;}
     return false;
    };
    async function raster(alpha,filter,whole){
     const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
     try{
      const ctx=alpha?prepareTrailingUrlRasterContext(canvas):null;
      need(!alpha||ctx,'alpha-context');
      await page.render({canvas,viewport:v,background:'white',...(filter?{operationsFilter:filter}:{})}).promise;
      const actual=canvas.getContext('2d',{willReadFrequently:true});
      need(!alpha||actual===ctx&&actual.getContextAttributes()?.alpha===true&&actual.getContextAttributes()?.colorSpace==='srgb','alpha-context-drift');
      const data=actual.getImageData(0,0,w,h).data;
      need(opaqueRGBA(data,w,h),'opaque-rgba');
      return whole?data:cropRGBA(data,w,h,r.probe);
     }finally{canvas.width=canvas.height=0;}
    }
    const free=(i,op)=>!textOps.has(op.fnArray[i]);
    const defaultOriginal=await raster(false,null,false),defaultFree=await raster(false,free,false);
    const alphaWhole=await raster(true,null,true),alphaFreeWhole=await raster(true,free,true),alphaFree=cropRGBA(alphaFreeWhole,w,h,r.probe),alphaOmitted=await raster(true,(n,op)=>{const legacy=omit(n,op),runtime=runtimePlan.filter(n,op);need(legacy===runtime,'generic-source-style-selection');return runtime;},true);
    const traits=pdfFontTraits(page.commonObjs.get(font));need(traits.bold===false&&traits.italic===false,'generic-source-style-font');
    const recoveredInk=recoverNeutralNativeInk({plan:runtimePlan,width:w,height:h,probe:r.probe,defaultOriginal,defaultFree,alphaOriginal:alphaWhole,alphaFree:alphaFreeWhole,alphaSelected:alphaOmitted});
    need(typeof recoveredInk==='string','generic-source-style-recovery');
    const selectedSourceBound=requireYaleSelectedSource(calls,wrong);
    const selectedDelta=selectedOmissionDelta(alphaWhole,alphaOmitted,w,h,owned);
    const evidence=diagnoseYaleAlphaInk({defaultOriginal,defaultFree,alphaOriginal:cropRGBA(alphaWhole,w,h,r.probe),alphaFree,alphaSelected:cropRGBA(alphaOmitted,w,h,r.probe),selectedDelta,width:w,height:h,probeWidth:cw,probeHeight:ch,sourceSelected:selectedSourceBound});
    results.push({page:r.page,ordinal:r.ordinal,sourceSHA:r.source,sourceShowCount:calls,sourceBound:true,selectedSourceBound,genericStyleInkRecovered:true,...evidence});
   }finally{page.cleanup();}
  }
  return results;
 }finally{await task.destroy();}
};
`;
let browser;
try{
 const out=await build({stdin:{contents:code,resolveDir:path.resolve('.')},bundle:true,write:false,format:'iife',platform:'browser',loader:{'.wasm':'binary'},define:{'import.meta.url':'location.href'},target:'chrome138'});
 browser=await chromium.launch();const context=await browser.newContext({serviceWorkers:'block'});let external=0;
 await context.route(/^https?:/u,r=>{external++;return r.abort();});
 const page=await context.newPage();await page.addScriptTag({content:out.outputFiles[0].text});
 const result=await page.evaluate(({input,rows,geometry})=>window.yaleAlphaProbe(input,rows,geometry),{input:Array.from(bytes),rows:cases,geometry});
 assert.equal(result.length,3);assert.equal(external,0);
 assert.ok(result.every(r=>r.sourceBound&&r.selectedSourceBound===true&&r.genericStyleInkRecovered===true&&r.sourceShowCount===1&&r.sourceOnly&&r.paintAuthority===false&&r.hostAdmitted===false&&r.acceptance===false));
 // A physically held diagnostic is an honest result, not placement success.
 // Source identity failures throw and remain required CI failures.
 console.log(JSON.stringify({yaleAlphaInkDiagnostic:{edition,expected:3,observed:result.length,externalRequests:external,rows:result,paintAuthority:false,acceptance:false}}));
}catch(e){
 const reasons=['source-page-count','source-geometry','native-transcript','native-source-unique','native-source-anchor','native-owned-pixel-extent','native-protected-neighbor','unique-black-source-show','source-show-operand','selected-source-identity','alpha-context','alpha-context-drift','opaque-rgba','generic-source-style-plan','generic-source-style-font','generic-source-style-selection','generic-source-style-recovery'];
 const stage=reasons.find(reason=>String(e?.message??'').split('\n')[0].endsWith('Error: '+reason))??'yale-alpha-ink-diagnostic';
 console.error(JSON.stringify({stage,expected:'exact original/native/operator/geometry and three completed diagnostic outcomes',actual:'held',paintAuthority:false,acceptance:false}));process.exitCode=1;}
finally{await browser?.close();}
