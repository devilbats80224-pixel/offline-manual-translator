import {makeHostedPhases} from './hosted-phase-observation.mjs';
import {readVetted} from './read-vetted-browser.mjs';
import {openAdvanced} from './open-advanced.mjs';
import assert from 'node:assert/strict';
import {createReadStream} from 'node:fs';
import {stat,readFile,mkdtemp,rm} from 'node:fs/promises';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {resolve,join} from 'node:path';
import {launchFiles,assertLaunchBytes} from '../scripts/pages-launch-icons.mjs';
import {stagedSharedPaths,serveStagedShared} from './hosted-shared-assets.mjs';
import {stagePages} from '../scripts/stage-pages.mjs';
import {chromium} from '@playwright/test';
import {PDFDocument,PDFName,PDFRawStream,StandardFonts} from 'pdf-lib';

const productSHA=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
assert.match(productSHA,/^[a-f0-9]{40}$/u);
const phase=makeHostedPhases();
const tmp=await phase.during('package-temp',()=>mkdtemp(resolve('dist/.hosted-')));
let server, ctx;
try{
const output=join(tmp,'pages');
const full=join(output,'index.html');let bytes,sharedPaths=new Map(),sharedRuntime=false;
const paths=[],launchPaths=new Set(launchFiles.map(n=>'/offline-manual-translator/'+n));
server=createServer((req,res)=>{
  paths.push({method:req.method,path:req.url});
  if(serveStagedShared(sharedPaths,output,req,res))return;
  if(req.method==='GET'&&launchPaths.has(req.url)){const n=req.url.split('/').at(-1);res.writeHead(200,{'Content-Type':n.endsWith('.png')?'image/png':'application/manifest+json'});createReadStream(join(output,n)).pipe(res);return;}
  if(req.method!=='GET'||req.url!=='/offline-manual-translator/'){
    res.writeHead(404).end();return;
  }
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Length':bytes,'Cache-Control':'no-store'});
  const stream=createReadStream(full);stream.on('error',()=>res.destroy());stream.pipe(res);
});
await phase.during('loopback-listen',()=>{
 const listening=once(server,'listening');
 server.listen(0,'127.0.0.1');
 return listening;
});
const url='http://127.0.0.1:'+server.address().port+'/offline-manual-translator/';
await phase.during('package-stage',()=>stagePages(resolve('dist/維修手冊_離線翻譯.html'),output,productSHA,{assetRoot:url+'assets/core-frames/'}));
bytes=(await stat(full)).size;const staged=JSON.parse(await readFile(join(output,'build.json'),'utf8'));sharedPaths=stagedSharedPaths(staged);sharedRuntime=!!staged.shared_runtime_assets;
for(const n of launchFiles)assertLaunchBytes(n,await readFile(join(output,n)));
const unexpected=[],errors=[],profile=join(tmp,'isolated-profile');
const reopen=async()=>{
 if(ctx)await phase.during('chrome-close-for-restart',()=>ctx.close());
 ctx=await phase.during('chrome-launch',()=>chromium.launchPersistentContext(profile,{executablePath:process.env.CHROME_PATH,headless:true,acceptDownloads:true,serviceWorkers:'block',
   args:['--disable-background-networking','--disable-component-update','--disable-sync']}));
 await ctx.route(/^https?:/u,r=>{
   const req=r.request();
   if(req.method()==='GET'&&req.url()===url&&req.isNavigationRequest())return r.continue();
   if(req.method()==='GET'&&(launchPaths.has(new URL(req.url()).pathname)||sharedPaths.has(new URL(req.url()).pathname))&&new URL(req.url()).origin===new URL(url).origin&&!new URL(req.url()).search)return r.continue();
   unexpected.push(req.method()+' '+new URL(req.url()).origin);return r.abort();
 });
 const page=ctx.pages()[0]??await ctx.newPage();
 page.on('pageerror',e=>errors.push(e.message));
 assert.ok((await phase.during('hosted-navigation',()=>page.goto(url,{timeout:90000}))).ok());
 return page;
};
const privateKeys=page=>page.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('paperflow.')&&!k.endsWith('.enabled')&&k!=='paperflow.private-repeat-cleared.v1'));
const readRepeatPayload=()=>{
 const epoch=localStorage.getItem('paperflow.private-repeat-cleared.v1');
 return localStorage.getItem(epoch?'paperflow.private-repeat.v1:'+epoch:'paperflow.private-repeat.v1');
};
const clearRepeat=async page=>{
 const previous=await page.evaluate(()=>localStorage.getItem('paperflow.private-repeat-cleared.v1'));
 await page.locator('#repeat-clear').dispatchEvent('click');
 await page.waitForFunction(prior=>{
  const current=localStorage.getItem('paperflow.private-repeat-cleared.v1');
  return current&&current!==prior&&localStorage.getItem('paperflow.private-repeat.v1:'+current)===null;
 },previous);
};
const select=async(page,name,input)=>{
 await ctx.setOffline(!sharedRuntime);
 await page.locator('#file').setInputFiles({name,mimeType:'application/pdf',buffer:Buffer.from(input)});
 await page.waitForFunction(()=>document.querySelector('.doc-tab')?.dataset.stage==='ready'||document.querySelector('#status').dataset.bad==='true',null,{timeout:90000});
 assert.equal(await page.locator('.doc-tab').getAttribute('data-stage'),'ready',await page.locator('#status').textContent());
};
 let page=await reopen();
 assert.equal(await page.evaluate(()=>isSecureContext),true,'Loopback test must run in a trustworthy web origin');
 // This fixture owns the legacy three-file optional cache. The exact packed
 // durable-history fixture independently tests the default-on history path.
 await page.locator('#history-enabled').evaluate(el=>{el.checked=false;el.dispatchEvent(new Event('change'));});
 assert.match(await page.locator('#reference-count').textContent(),/目前內嵌：.*完整料號.*組清潔句型/u);
 assert.match(await page.locator('#reference-parts').textContent(),/HT4536DW-1.*鑽石研磨帶/u);
 assert.match(await page.locator('#reference-parts').textContent(),/FTPEN-1.*筆身.*裝研磨帶/u);
 assert.match(await page.locator('#reference-parts').textContent(),/HT4754.*同一次保養.*不代表可留到下一次/u);
 const names=page.locator('#reference-names');
 assert.match(await names.textContent(),/Foamtec International Co\., Ltd\..*豐美泰克國際有限公司/u);
 assert.equal(await names.getByRole('link',{name:/00829274/u,includeHidden:true}).getAttribute('href'),
  'https://www.findcompany.com.tw/trademark/00829274_086064626');
 assert.match(await names.textContent(),/Wilshire 污染管制部.*職能翻譯/u);
 assert.match(await page.locator('#reference-procedures').textContent(),/先刷洗再擦拭/u);
 assert.match(await page.locator('#reference-procedures').textContent(),/清潔研磨墊或研磨帶.*不帶入別份手冊的料號或號數/u);
 assert.equal(await page.locator('#memory-enabled').isChecked(),true,'已校對的原句與譯文：全新瀏覽器預設應勾選，實際未勾選');
 for(const id of ['repeat-enabled','learning-collect']){
   assert.equal(await page.locator('#'+id).isChecked(),false,'Fresh hosted use must not save document text by default: '+id);
 }
 const bmp=await page.evaluate(()=>{
   const c=document.createElement('canvas');c.width=1000;c.height=180;
   const g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.fillStyle='black';g.font='64px sans-serif';g.fillText('DEGAS HEATER',45,104);
   return c.toDataURL('image/png').split(',')[1];
 });
 const pdf=await PDFDocument.create(),font=await pdf.embedFont(StandardFonts.Helvetica),image=await pdf.embedPng(Buffer.from(bmp,'base64'));
 const pg=pdf.addPage([500,360]);
 pg.drawText('Through-Glass Via',{x:50,y:340,size:10,font});
 pg.drawText('Flexible Copper Clad Laminate',{x:50,y:322,size:10,font});
 pg.drawText('Coil',{x:50,y:300,size:18,font});
 pg.drawText('Vacuum pressure gauge',{x:50,y:263,size:11,font});
 pg.drawText('Stylus XY Position',{x:50,y:267,size:12,font});
 pg.drawText('Concentrate on scrubbing only the top portion of chamber walls (the areas above heater)',{x:50,y:230,size:9,font});
 pg.drawText('Pull the ScrubPAD across the UltraSOLV Sponge in one direction to remove residue from the pad.',{x:50,y:202,size:8,font});
 pg.drawText('Plasma etch endpoint monitoring',{x:50,y:181,size:10,font});
 pg.drawText('Polishing pad conditioning',{x:50,y:36,size:10,font});
 pg.drawImage(image,{x:45,y:100,width:410,height:74});
 phase.checkpoint('first-source-translate');
 const input=await pdf.save();

 await select(page,'fresh-computer-private-marker.pdf',input);
 assert.match(await page.locator('#results').textContent(),/線圈/u);
 assert.match(await page.locator('#results').textContent(),/玻璃穿孔/u);
 assert.match(await page.locator('#results').textContent(),/軟性銅箔基板/u);
 assert.match(await page.locator('#results').textContent(),/真空壓力計/u,'Cold hosted/offline candidate must compose the vetted ITRI label');
 assert.match(await page.locator('#results').textContent(),/電漿蝕刻終點監測/u);
 assert.match(await page.locator('#results').textContent(),/拋光墊修整/u);
 assert.match(await page.locator('#results').textContent(),/觸針的 XY 位置（Stylus XY Position）/u);
 assert.match(await page.locator('#results').textContent(),/只刷洗腔室內壁位於加熱器上方的部分。/u);
 assert.match(await page.locator('#results').textContent(),/沿同一方向拉過 UltraSOLV 海綿墊.*去掉研磨墊上沾到的殘留物/u);
 assert.match(await page.locator('#ocr-results').textContent(),/DEGAS HEATER/iu,'OCR must have captured source data for this privacy test to count');
 // A preview now stays visible while the OCR overlay is drawn. Do not
 // sample the pixels from the valid earlier (translated-body only) canvas.
 await page.locator('#pdf-compare-stage[data-page="1"][data-ready="true"][data-images-ready="true"]').waitFor({timeout:12000});
 assert.ok(await page.locator('#pdf-compare').isVisible(),'The hosted entry must open the result preview without a click');
 assert.ok(await page.locator('#region-mode').isEnabled(),'The hosted preview must expose crop translation');
 const captionInk=await page.evaluate(()=>{
   const count=id=>{
     const c=document.getElementById(id),g=c.getContext('2d'),sx=c.width/500,sy=c.height/360;
     const p=g.getImageData(Math.round(45*sx),Math.round((360-100)*sy),Math.round(410*sx),Math.round(41*sy)).data;
     let n=0;for(let i=0;i<p.length;i+=4)if(p[i]<65&&p[i+1]>60&&p[i+1]<150&&p[i+2]>65&&p[i+2]<165)n++;
     return n;
   };return [count('pdf-compare-before'),count('pdf-compare-after')];
 });
 assert.equal(captionInk[0],0);

 const result=await page.evaluate(()=>{
  const stage=document.querySelector('#pdf-compare-stage'),before=document.getElementById('pdf-compare-before'),after=document.getElementById('pdf-compare-after');
  if(!stage||stage.dataset.page!=='1'||stage.dataset.ready!=='true'||stage.dataset.imagesReady!=='true'||before.width!==after.width||before.height!==after.height)throw Error('current exact preview pair missing');
  const w=before.width,h=before.height,sx=w/500,sy=h/360;
  const a=before.getContext('2d').getImageData(0,0,w,h).data,b=after.getContext('2d').getImageData(0,0,w,h).data;
  const changed=(x,y)=>{const i=(y*w+x)*4;return a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]||a[i+3]!==b[i+3];};
  const measure=(rect)=>{let pixels=0,removed=0,added=0,sourceInk=0,targetInk=0;
   for(let y=Math.ceil(rect[1]*sy);y<Math.floor(rect[3]*sy);y++)for(let x=Math.ceil(rect[0]*sx);x<Math.floor(rect[2]*sx);x++){
    const i=(y*w+x)*4,src=a[i]+a[i+1]+a[i+2]<510,dst=b[i]+b[i+1]+b[i+2]<510;
    pixels+=Number(changed(x,y));removed+=Number(src&&!dst);added+=Number(!src&&dst);sourceInk+=Number(src);targetInk+=Number(dst);
   }return {pixels,removed,added,sourceInk,targetInk};
  };
  const coverage=JSON.parse(document.querySelector('#count').dataset.sourceCoverage??'{}');
  const physical=JSON.parse(stage.dataset.graphicDraftPhysical??'null');
  const pairs=[...document.querySelectorAll('#ocr-results > section')].flatMap(s=>{const src=s.querySelector('pre[data-side=source]')?.textContent.split('\n')??[],dst=s.querySelector('pre[data-side=translation]')?.textContent.split('\n')??[];return src.length===dst.length?src.flatMap((v,i)=>/^DEGAS HEATER$/iu.test(v.trim())?[{targetHan:/\p{Script=Han}/u.test(dst[i]),targetDiff:dst[i]!==v}]:[]):[];});
  return {w,h,sourceMatched:pairs.length===1,targetHan:pairs.length===1&&pairs[0].targetHan,targetDiff:pairs.length===1&&pairs[0].targetDiff,roi:measure([45,186,455,260]),sourceWord:measure([55,205,300,238]),rasterRight:measure([370,187,454,259]),rasterTop:measure([46,187,454,197]),rasterBottom:measure([46,250,454,259]),adjacent:measure([45,260,455,301]),imageReasonRows:coverage.imageReasonRows??null,physical};
 });
 console.log(JSON.stringify({syntheticOriginalRasterProbe:result,captionInk}));
 const placed=r=>r.sourceMatched===true&&r.targetHan===true&&r.targetDiff===true&&r.roi.pixels>12&&r.roi.removed>12&&r.roi.added>12&&r.sourceWord.removed>12&&r.rasterRight.pixels===0&&r.rasterTop.pixels===0&&r.rasterBottom.pixels===0&&r.physical?.binding==='bound'&&r.physical.lease==='current'&&r.physical.attempts.some(a=>a.ordinal===1&&a.reason==='placed'&&a.sourceMask?.kind==='raster'&&a.sourceMask.pixels>0);
 assert.equal(placed({...result,roi:{...result.roi,pixels:0,removed:0,added:0}}),false,'unchanged original source pixels cannot be accepted');
 assert.equal(placed({...result,rasterRight:{...result.rasterRight,pixels:1}}),false,'foreign raster area cannot be overwritten');
 assert.equal(placed(result),true,'actual current mounted original-position OCR source and target pixels must be replaced');
 assert.equal(captionInk[1],0,'wide source label must use available original position, not adjacent caption');
 assert.deepEqual(unexpected,[]);
 assert.deepEqual(errors,[]);
}finally{
 await phase.during('parent-cleanup',async()=>{
  try{await ctx?.close();}finally{
   try{
    if(server?.listening){
     const closed=new Promise((resolve,reject)=>server.close(error=>error?reject(error):resolve()));
     server.closeAllConnections();
     await closed;
    }
   }finally{await rm(tmp,{recursive:true,force:true});}
  }
 });
}
