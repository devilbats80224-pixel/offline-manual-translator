import {openUtility,assertTestWorkflowState} from './open-advanced.mjs';

import {typedModelRequestObservation} from '../src/local-model-request-observation.mjs';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {readFile,stat,writeFile} from 'node:fs/promises';
import {once} from 'node:events';
import {chromium} from '@playwright/test';
import {getDocument} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {publisherDocumentsForShard} from './publisher-save-shards.mjs';
import {installPublisherInferenceWitness,installPublisherSelectedBodyWitness,publisherNeedsInferenceWitness} from './publisher-inference-witness.mjs';
import {publisherSourcePdf,publicAcquisitionFailure} from './publisher-source.mjs';
import {independentPublisherRaster as raster,publicPopplerFailure} from './publisher-poppler-raster.mjs';
import {publisherDomWitness,publisherSaveStageWitness,publisherLayoutWitness,matchPublisherLiteral,publisherBoxTextEvidence,findPublisherNativeReading,publisherScopedPDFText as scopedText} from './publisher-stage-witness.mjs';

// Official public catalog URLs and independent source-digest pins. The
// declarative scopes contain geometry and approved output keys, not excerpts.
const host='https://www.foamtecintlwcc.com';
const wipe='高纖無塵布', swab='超細纖維無塵清潔棉棒', soft='無塵泡棉清潔棉棒';
const bom=(y1,y2,term,tokens)=>({box:[.11,y1,.67,y2],terms:[term],tokens,english:['MiraWIPE Wipers','MiraSWAB Swabs','with angle']});
const cap=(box,terms,tokens,roles)=>({box,terms,tokens,roles,english:['Dampened','Diamond ScrubPAD','DI water']});
const documents=[
 ['dps','2022/10/amat-dps-200mm-chamber.pdf','4431086f75505db82509604209c2d959cff6cc6fc897aa3b67170e91cb85fc61',8,1,[
  bom(.884,.901,wipe,['(2)','HT5790S-5','(10pc)']),bom(.901,.918,swab,['(2)','HT1501FC-5','(10pc)'])]],
 ['xgen','2022/10/amat-xgen-300-chamber-wet-scrub-pm.pdf','009de74c2d94476e98ae357461c258600b53cdc404b2430caf2502e713240f73',8,1,[
  bom(.865,.885,wipe,['(3)','HT5790S-5','(15pc)'])]],
 ['exelan','2023/09/lam-2300-flex-oxide-etch.pdf','e39aad0ef6b51cc4a807fc5705a3cc2367cd511fea639813693fff9104ed5ee3',9,1,[
  bom(.855,.875,swab,['(4)','HT1511FC-5','(20pc)']),bom(.875,.894,wipe,['(1)','HT5790S-25','(25pc)'])]],
 ['lam9400','2023/09/lam-9400-poly-etch-wet-scrub-pm.pdf','91eb5db343ef5edb6a86c3f819850d2d954cc346af6355730a68e53f92c68cb4',10,1,[
  bom(.879,.897,swab,['(2)','HT1511FC-5','4”','(10pc)']),bom(.897,.916,wipe,['(1)','HT5790S-25','(25pc)'])]],
 ['lam9600vat','2023/09/lam-9600-vat-valve.pdf','59d42b5af1b75860e635233d988bef6182cba92b07302a07b9a68f3d7009244a',13,1,[
  bom(.795,.814,soft,['(1)','HT1712-10','12"']),{...bom(.814,.831,soft,['(1)','HT1790-5','5.5”']),terms:[soft,'斜角型']}]],
 ['wxp-buffer','2022/10/amat-wxp-buffer.pdf','8fa2fec27191a146a9feb853a75358577f2d98c53d8b8761e81326b3e7785869',7,2,[
  {...cap([.215,.774,.51,.836],['沾濕','鑽石研磨墊'],['800','Diamond ScrubPAD'],['grit']),english:['Dampened']},
  cap([.54,.337,.82,.414],['1 公升去離子水','鑽石研磨墊','海綿'],['1'],['liters'])]],
 ['wxp-wxz','2023/02/amat-wxp-wxz-chamber-pm.pdf','c3282c495a90aff9f9ef0e6d472a6d5ef61a4e5c272e3e3e30b8fd5284609fb3',7,2,[
  cap([.575,.281,.875,.367],['1 公升去離子水','鑽石研磨墊','無塵清潔海綿'],['360','1'],['grade','liters'])]],
];
const scheduled=publisherDocumentsForShard(documents,process.argv[2]);
const layout='維修手冊_離線翻譯.html';
const hash=x=>createHash('sha256').update(x).digest('hex');
const norm=s=>s.replace(/\s/gu,'').normalize('NFC');
const boundary=(v,code)=>{if(!v)throw new Error(code);};
const [,assetSha]=(await readFile('dist/SHA256SUMS','utf8')).split(/\r?\n/u)
 .find(x=>x.endsWith('  '+layout))?.match(/^([a-f0-9]{64})  /u)??[];
boundary(assetSha,'manifest pin absent');
boundary(spawnSync('pdftoppm',['-v'],{stdio:'ignore',timeout:5000}).status===0,'Poppler renderer unavailable');

async function reopen(bytes,p){
 const task=getDocument({data:Uint8Array.from(bytes),verbosity:0,isEvalSupported:false,disableFontFace:true,
  useSystemFonts:false,useWasm:false});
 try{
  const doc=await task.promise,page=await doc.getPage(p),box=page.getViewport({scale:1}),items=[];
  for(const it of (await page.getTextContent()).items){
   if(!it.str?.trim())continue;
   const [x,y]=box.convertToViewportPoint(it.transform[4],it.transform[5]);
   const [a,b,c,d,px,py]=it.transform,n=Math.hypot(a,b),h=Math.hypot(c,d),points=n>0&&h>0&&it.width>0&&it.height>0?[[px,py],[px+a/n*it.width,py+b/n*it.width],[px+c/h*it.height,py+d/h*it.height],[px+a/n*it.width+c/h*it.height,py+b/n*it.width+d/h*it.height]].map(z=>box.convertToViewportPoint(...z)):null;
   const bounds=points?[Math.min(...points.map(q=>q[0]))/box.width,Math.min(...points.map(q=>q[1]))/box.height,Math.max(...points.map(q=>q[0]))/box.width,Math.max(...points.map(q=>q[1]))/box.height]:null;
   items.push({x:x/box.width,y:y/box.height,text:it.str,box:bounds});
  }
  return {count:doc.numPages,w:box.width,h:box.height,items};
 }finally{await task.destroy();}
}
function metrics(a,b,box){
 const x0=Math.max(0,Math.floor(box[0]*a.w)),x1=Math.min(a.w,Math.ceil(box[2]*a.w));
 const y0=Math.max(0,Math.floor(box[1]*a.h)),y1=Math.min(a.h,Math.ceil(box[3]*a.h));
 let changed=0,addedInk=0,removedInk=0;
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
  const k=(y*a.w+x)*3;const c=Math.max(a.pix[k],a.pix[k+1],a.pix[k+2]),d=Math.max(b.pix[k],b.pix[k+1],b.pix[k+2]);
  if(Math.max(...[0,1,2].map(j=>Math.abs(a.pix[k+j]-b.pix[k+j])))>=32)changed++;
  if(c>210&&d<150)addedInk++;
  if(c<150&&d>210)removedInk++;
 }
 return {changed,addedInk,removedInk};
}
function stableSiblings(source,target,boxes){
 // Existing plain page number/footer, or other unmodified numeric literal
 // from outside every target. Geometry is independently read back.
 const siblings=source.items.filter(i=>/^\d{1,3}$/u.test(i.text.trim())&&i.y>.88&&i.y<.99&&
  !boxes.some(r=>i.x>=r[0]-.03&&i.x<=r[2]+.03&&i.y>=r[1]-.012&&i.y<=r[3]+.012));
 return siblings.filter(i=>target.items.some(o=>norm(o.text)===norm(i.text)&&Math.abs(i.x-o.x)<.02&&Math.abs(i.y-o.y)<.015));
}
let lastServedSha;
const knownFailures=known();
const server=createServer((q,s)=>{
 if(q.method!=='GET'||q.url!=='/')return s.writeHead(404).end();
 s.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
 const stream=createReadStream('dist/'+layout),digest=createHash('sha256');
 stream.on('data',part=>digest.update(part));stream.on('error',()=>s.destroy());
 s.on('finish',()=>{lastServedSha=digest.digest('hex');});
 stream.pipe(s);
});
let browser;
try{
 server.listen(0,'127.0.0.1');await once(server,'listening');
 const url='http://127.0.0.1:'+server.address().port+'/';
 browser=await chromium.launch();
 let failed=0;
 for(const [id,path,digest,count,p,targets] of scheduled){
  const context=await browser.newContext({acceptDownloads:true,serviceWorkers:'block',viewport:{width:1120,height:780}});
  let stage='publisher';
  try{
   const input=await publisherSourcePdf(path,digest);
   // The PR guide reuses the exact already-validated public DPS source only on
   // this native runner; no original file is uploaded to artifacts.
   if(id==='dps'&&process.env.SOP_CAPTURE_SOURCE_FILE)await writeFile(process.env.SOP_CAPTURE_SOURCE_FILE,input,{flag:'wx',mode:0o600});
   stage='source geometry';
   const baseline=await reopen(input,p);
   boundary(baseline.count===count,'source page count differs');
   for(const t of targets){
    const raw=scopedText(baseline,t.box);
    boundary(raw.length>=8&&t.tokens.every((q,i)=>matchPublisherLiteral(raw,q,t.roles?.[i]&&'source-'+t.roles[i])),'source region literal missing');
   }
   const rasterObserve=proof=>console.log(JSON.stringify({id,stage:'independent raster attempt',...proof}));
   const inputRaster=raster(input,p,{phase:'source',observe:rasterObserve});
   stage='isolated package';
   let outward=0;let documentRequests=0;
   await context.route(/^https?:/u,r=>{
    const req=r.request();
    if(req.method()==='GET'&&req.url()===url&&req.isNavigationRequest()){documentRequests++;return r.continue();}
    outward++;return r.abort();
   });
   await context.routeWebSocket('**/*',async socket=>{outward++;await socket.close();});
   if(publisherNeedsInferenceWitness(id))await context.addInitScript(installPublisherInferenceWitness);
   if(publisherNeedsInferenceWitness(id))await context.addInitScript(installPublisherSelectedBodyWitness,p);
   const page=await context.newPage();
   const r=await page.goto(url,{waitUntil:'domcontentloaded',timeout:45000});
   boundary(r?.ok()&&documentRequests===1&&page.url()===url&&
    await page.locator('script[data-native-pdf-worker]').count()===1,'candidate exact HTML or worker absent');
   boundary(assetSha===lastServedSha,'served candidate SHA differs');
   stage='configure local-only source';
   await assertTestWorkflowState(page,'public-auto',true);
   stage='normal file chooser';
   await page.locator('#file').setInputFiles({name:'Public-publisher-fixture.pdf',mimeType:'application/pdf',buffer:input});
   // Compare and Save are independent acceptance gates. Run Save first so a
   // broken preview control cannot suppress independent export evidence.
   const failures=[];
   const check=async (name,fn)=>{
    try{return await fn();}
    catch(error){
     failures.push(name);
     report(id,name,error);
     return null;
    }
   };
   const saveReady=await check('translation and Save enabled',async()=>{
    await page.waitForFunction(()=>document.getElementById('save')?.disabled===false,null,{timeout:125000});
    return true;
   });
   const witnesses=targets.map(t=>({sourceKey:scopedText(baseline,t.box),
    strongKeys:t.tokens.some(x=>/^[A-Z]{2,}\d/u.test(x))?t.tokens:[],translatedTokens:[...t.terms,...t.tokens]}));
   let app=null,currentNativeRegions=[];try{
    app=await page.evaluate(publisherDomWitness,{pageNumber:p,targets:witnesses});
    const inference=publisherNeedsInferenceWitness(id)?await page.evaluate(()=>window.__publisherInferenceWitness?.()??[]):undefined;
    const selectedBody=publisherNeedsInferenceWitness(id)?await page.evaluate(()=>window.__publisherSelectedBodyWitness?.()??null):undefined;
    const modelProvenance=publisherNeedsInferenceWitness(id)?typedModelRequestObservation(await page.evaluate(()=>window.__readLocalModelRequests?.()??null)):undefined;
    console.log(JSON.stringify({id,stage:'application reading and readiness',...app,inference,selectedBody,modelProvenance}));
   }catch{console.log(JSON.stringify({id,stage:'application reading and readiness',available:false}));}
   let output=null;
   if(saveReady){
    output=await check('ordinary Save download',async()=>{
     let download;
     try{[download]=await Promise.all([page.waitForEvent('download',{timeout:50000}),page.locator('#save').click({timeout:10000})]);}
     catch(error){
      const witness=await page.evaluate(publisherSaveStageWitness).catch(()=>({available:false}));
      console.log(JSON.stringify({id,stage:'ordinary Save first action refusal',...witness}));
      throw error;
     }
     try{
      const data=await readFile(await download.path());
      boundary(data.length>5&&data.subarray(0,5).toString()==='%PDF-'&&hash(data)!==digest,'output not a distinct PDF');
      return data;
     }finally{await download.delete();}
    });
   }
   if(output){
    // Existing ordinary UI exposes the actual already-produced render report.
    // Only its allowlisted placement states are retained, not row/reason text.
    try{
     const feature=page.locator('#layout-download-option');
     if(await feature.getAttribute('hidden')===null){
      await openUtility(page,'tools');
      const [reportFile]=await Promise.all([page.waitForEvent('download',{timeout:4000}),page.locator('#layout-report').click({timeout:4000})]);
      try{
       const path=await reportFile.path();
       const report=(await stat(path)).size<=2*1024*1024?JSON.parse(await readFile(path,'utf8')):null;
       const reported=report?publisherLayoutWitness(report,p,witnesses):null;
       const stages=new Set(['layout-admission','legacy-selected','scope-aborted','no-producer','source-size','no-source-digest',
        'section-count','section-domain','row-cap','page-cap','worker-dispatch','request-admission','worker-request','worker-timeout',
        'worker-reply-admission','source-page','source-layout-bind','typed-reading','source-omission','omission-source-seal','omission-source-resource','omission-native-transcript','omission-native-transcript-unavailable','omission-preexisting-render-mode','omission-scope-outside-page','omission-raw-native-slot-count','omission-source-glyph-group','omission-source-neighbor-in-scope','omission-search-source-offset','omission-raw-slot-probe','omission-raw-slot-probe-unbound','omission-numeric-omission','omission-native-readback-drift','omission-native-omission-proved','omission-raster',
        'visible-paint','search-layer','independent-reopen','native-readback','pixel-proof','worker-verified','host-neighbor-pixels','verified']);
       const neighborReasons=new Set(['proof-input','aborted','page-count','page-geometry','native-text-drift',
        'viewport-bounds','scope-bounds','raster-size','scope-body-pixel','native-halo-pixel','insufficient-native-pixels','render-or-reopen']);
       const hostWitness=w=>{
        if(!neighborReasons.has(w?.reason))return {};
        const hostNeighbor={reason:w.reason};
        if(w.scale===1||w.scale===1.5)hostNeighbor.scale=w.scale;
        if(['one-neighbor-glyph-or-backdrop','none-or-shared'].includes(w.owner))hostNeighbor.owner=w.owner;
        for(const [key,max] of [['scope',3],['row',2000],['col',2000],['count',19]]){
         if(Number.isSafeInteger(w[key])&&w[key]>=0&&w[key]<=max)hostNeighbor[key]=w[key];
        }
        return {hostNeighbor};
       };
       const retryWitness=r=>{
        if(!['proved','rejected'].includes(r.neighborRetry))return {};
        const out={neighborRetry:r.neighborRetry};
        if(['before-fit','fit-unavailable','fit-selected','reproof'].includes(r.neighborRetryPhase))out.neighborRetryPhase=r.neighborRetryPhase;
        if([r.retryTile?.width,r.retryTile?.height].every(n=>Number.isSafeInteger(n)&&n>0&&n<=6500))
         out.retryTile={width:r.retryTile.width,height:r.retryTile.height};
        return out;
       };
       const native=(Array.isArray(report)?report:[]).filter(r=>r?.kind==='native-scoped-boundary'&&stages.has(r.stage)&&
        [r.approved,r.matched].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=250)).map(r=>({stage:r.stage,approved:r.approved,matched:r.matched,
         ...(Number.isSafeInteger(r.planPages)&&r.planPages>=0&&r.planPages<=4?{planPages:r.planPages}:{}),
         ...(Number.isSafeInteger(r.geometryRejected)&&r.geometryRejected>=0&&r.geometryRejected<=6000?{geometryRejected:r.geometryRejected}:{}),
         ...(Number.isSafeInteger(r.approvedGeometryRejected)&&r.approvedGeometryRejected>=0&&r.approvedGeometryRejected<=6000?{approvedGeometryRejected:r.approvedGeometryRejected}:{}),
         ...(r.stage==='host-neighbor-pixels'?hostWitness(r.hostNeighbor):{}),
         ...retryWitness(r)}));
       console.log(JSON.stringify({id,stage:'ordinary layout report',available:reported!==null,placedState:reported,native}));
      }finally{await reportFile.delete();}
     }else console.log(JSON.stringify({id,stage:'ordinary layout report',available:false}));
    }catch{console.log(JSON.stringify({id,stage:'ordinary layout report',available:false}));}
    const after=await check('independent PDF geometry',async()=>{
     const after=await reopen(output,p);
     boundary(after.count===count&&after.w===baseline.w&&after.h===baseline.h,'page count or dimensions changed');
     return after;
    });
    if(after)await check('independent native/search text',async()=>{
     boundary(stableSiblings(baseline,after,targets.map(x=>x.box)).length>0,'no unchanged independent numeric sibling');
     const checks=targets.map((t,i)=>{
      const r=app?.rows?.[i],old=r&&findPublisherNativeReading(baseline.items,r.sourceHash,r.sourceLength,hash),current=r&&findPublisherNativeReading(after.items,r.targetHash,r.targetLength,hash),remaining=r&&findPublisherNativeReading(after.items,r.sourceHash,r.sourceLength,hash);
      if(!r?.inReading||old?.length!==1||current?.length!==1||remaining?.length!==0)return false;
      const {withoutEnglish:noOriginal,approved:translated,literals}=publisherBoxTextEvidence(old[0].text,current[0].text,t);
      currentNativeRegions[i]={source:old[0].box,target:current[0].box};
      console.log(JSON.stringify({id,stage:'native region',region:i+1,noOriginal,translated,literals}));
      return noOriginal&&translated&&literals;
     });
     const firstMiss=checks.indexOf(false);
     boundary(firstMiss===-1,'native searchable Chinese, removed original or preserved literal missing at region '+(firstMiss+1));
    });
    await check('independent Poppler original-position pixels',async()=>{
     const result=raster(output,p,{phase:'saved',observe:rasterObserve});
     boundary(result.w===inputRaster.w&&result.h===inputRaster.h,'original plate dimensions changed');
     const rows=currentNativeRegions.map(r=>({source:metrics(inputRaster,result,r.source),target:metrics(inputRaster,result,r.target)}));
     boundary(rows.length===targets.length&&targets.every((_,i)=>currentNativeRegions[i]),'actual current native source/target regions absent');
     console.log(JSON.stringify({id,stage:'independent raster',rows}));
     for(const [i,px] of rows.entries()){
      boundary(px.source.changed>0&&px.source.removedInk>0&&px.target.changed>0&&px.target.addedInk>0,'independent renderer lacks replacement ink at region '+(i+1));
     }
     const siblings=stableSiblings(baseline,after??baseline,targets.map(x=>x.box));
     boundary(siblings.some(i=>metrics(inputRaster,result,[i.x-.002,i.y-.009,i.x+.013,i.y+.003]).changed<=3),
      'displayed numeric sibling changed');
    });
   }
   if(await check('open preview',async()=>{
    if(!await page.locator('#pdf-compare').isVisible())await page.locator('#pdf-compare-open').click({timeout:15000});
    return true;
   })&&await check('choose exact preview page',async()=>{
    const select=page.locator('#pdf-compare-page');
    if(await select.inputValue()!==String(p))await select.selectOption(String(p),{timeout:15000});
    return true;
   })&&await check('stable preview including graphic text',async()=>{
    await page.waitForFunction((expected)=>{
     const state=document.getElementById('pdf-compare-stage')?.dataset;
     return document.getElementById('pdf-compare-page')?.value===expected&&state?.page===expected&&state.ready==='true'&&
      state.imagesReady==='true'&&state.updating!=='true';
    },String(p),{timeout:30000});
    return true;
   })){
    await check('original-position preview pixels',async()=>{
     const preview=await page.evaluate(boxes=>{
      const a=document.getElementById('pdf-compare-before'),b=document.getElementById('pdf-compare-after');
      const ds=document.getElementById('pdf-compare-stage').dataset;
      const frame={w:a?.width??0,h:a?.height??0,afterW:b?.width??0,afterH:b?.height??0,
       mode:['direct','pdf','reviewed-atlas'].includes(ds.renderPath)?ds.renderPath:'other',rects:[]};
      if(!frame.w||!frame.h||frame.w!==frame.afterW||frame.h!==frame.afterH)return frame;
      frame.rects=boxes.map(([x,y,r,t])=>{
       const x0=Math.floor(x*a.width),y0=Math.floor(y*a.height);
       const w=Math.ceil(r*a.width)-x0,h=Math.ceil(t*a.height)-y0;
       const before=a.getContext('2d').getImageData(x0,y0,w,h).data,after=b.getContext('2d').getImageData(x0,y0,w,h).data;
       let changed=0;for(let i=0;i<before.length;i+=4){
        if(Math.max(Math.abs(before[i]-after[i]),Math.abs(before[i+1]-after[i+1]),Math.abs(before[i+2]-after[i+2]))>=32)changed++;
       }return changed;
      });
      return frame;
     },currentNativeRegions.map(r=>r.target));
     console.log(JSON.stringify({id,stage:'preview frame',...preview}));
     boundary(preview.rects.length===targets.length,'preview plate missing or wrong dimensions');
     boundary(preview.rects.every(n=>n>0),'original-position preview pixels unchanged');
    });
   }
   boundary(outward===0,'candidate attempted unexpected document egress');
   if(failures.length){failed++;continue;}
   boundary(output,'ordinary Save did not produce an independently verified PDF');
   console.log(JSON.stringify({id,inputSha:digest,assetSha,exportSha:hash(output),page:p,regions:targets.length,
    preview:true,nativeText:true,independentRaster:true,sibling:true}));
  }catch(error){
   failed++;report(id,stage,error);
  }finally{await context.close();}
 }
 boundary(failed===0,failed+' publisher documents failed required acceptance');
}finally{if(browser)await browser.close();if(server.listening)await new Promise(resolve=>server.close(resolve));}

function report(id,stage,error){
 // Never serialize Playwright assertions, contents, screenshots or PDF bytes.
 const code=knownFailures.test(error.message)?error.message:error.name==='TimeoutError'?'bounded-timeout':'bounded-step-rejection';
 const source=publicAcquisitionFailure(error),raster=publicPopplerFailure(error);
 console.error(JSON.stringify({id,stage,expected:'verified',actual:source?'publisher source acquisition rejected':code,...source,...raster}));
}
function known(){return /^(?:source page count differs|source region literal missing|page count or dimensions changed|no unchanged independent numeric sibling|native searchable Chinese, removed original or preserved literal missing at region \d+|preview plate missing or wrong dimensions|original-position preview pixels unchanged|original plate dimensions changed|independent renderer lacks replacement ink at region \d+|displayed numeric sibling changed|candidate attempted unexpected document egress|output not a distinct PDF|publisher fetch status\/type|publisher source digest differs|served candidate SHA differs|independent Poppler reopen or render failed)$/u;}
