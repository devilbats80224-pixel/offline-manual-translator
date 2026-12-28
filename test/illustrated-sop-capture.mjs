import assert from 'node:assert/strict';
import {createReadStream} from 'node:fs';
import {readFile,mkdir,readdir,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {PDFDocument} from 'pdf-lib';
import {chromium,webkit,devices,expect} from '@playwright/test';
import {openAdvanced} from './open-advanced.mjs';
import {join} from 'node:path';
const html=process.env.PAPERFLOW_TEST_HTML,out=process.env.SOP_CAPTURE_DIR,expected=process.env.PAPERFLOW_TEST_SHA;
if(!html||!out||!/^[0-9a-f]{64}$/.test(expected??'')||process.env.PAPERFLOW_DEPLOYED_COMMIT!=='2825aec2c9759ccf69d166d71d4aee7fa498c3f1'||expected!=='bafadaf04463ee70d6ba20a974c1c35899a1e488b309efb72c268d149821e729')throw Error('Require exact current deployed package SHA and hosted capture directory');
const H=b=>createHash('sha256').update(b).digest('hex'),hash=createHash('sha256');
for await(const b of createReadStream(html))hash.update(b);assert.equal(hash.digest('hex'),expected);
await mkdir(out,{recursive:true});assert.deepEqual(await readdir(out),[]);
const original=Buffer.from(await readFile(process.env.SOP_PUBLIC_MANUAL)),captures=[],actual=[];
assert.equal(original.length,2892117);assert.equal(H(original),'4431086f75505db82509604209c2d959cff6cc6fc897aa3b67170e91cb85fc61');
const doc=await PDFDocument.load(original);assert.equal(doc.getPageCount(),8);
const server=createServer((q,s)=>{if(q.method!=='GET'||q.url!=='/')return s.writeHead(404).end();s.writeHead(200,{'content-type':'text/html; charset=utf-8'});createReadStream(html).pipe(s);});
server.listen(0,'127.0.0.1');await once(server,'listening');const origin='http://127.0.0.1:'+server.address().port+'/';
try{for(const mobile of [false,true]){
 const mode=mobile?'mobile':'desktop',browser=await(mobile?webkit:chromium).launch();let context;
 try{context=await browser.newContext({...mobile?devices['iPhone 13']:{viewport:{width:1280,height:840}},deviceScaleFactor:mobile?3:2,serviceWorkers:'block',acceptDownloads:true});
 let outward=0;const errors=[];await context.route(/^https?:/,r=>{if(r.request().url()===origin&&r.request().isNavigationRequest())return r.continue();outward++;return r.abort();});await context.routeWebSocket('**/*',ws=>{outward++;ws.close({code:1008,reason:'Offline guide capture'});});
 const page=await context.newPage();page.on('pageerror',e=>errors.push(e.name));await page.goto(origin,{timeout:90000});
 async function shot(file,targets){
  const ids=targets.map(x=>x.id);const first=page.locator(ids[0]);await first.scrollIntoViewIfNeeded();
  const captureGeometry=async()=>page.evaluate(targets=>{
    const viewport={width:innerWidth,height:innerHeight},rect=r=>({x:r.x,y:r.y,width:r.width,height:r.height}),union=items=>{const l=Math.min(...items.map(r=>r.left)),t=Math.min(...items.map(r=>r.top));return{x:l,y:t,width:Math.max(...items.map(r=>r.right))-l,height:Math.max(...items.map(r=>r.bottom))-t};};
    const labels=el=>{const q=el.closest('label')??document.querySelector('label[for="'+el.id+'"]');return q?[q]:[];};
    const exactText=el=>{const r=[];const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);for(let n=w.nextNode();n;n=w.nextNode()){if(!n.textContent.trim())continue;const a=document.createRange();a.selectNodeContents(n);r.push(...a.getClientRects());}return r.filter(b=>b.width>0&&b.height>0);};
    const roles=targets.map(q=>{const el=document.querySelector(q.id);if(!el)throw Error('Missing actual control '+q.id);let parts=[el.getBoundingClientRect()];if(q.label)for(const l of labels(el))parts.push(...exactText(l));if(q.note){const note=el.closest('p')?.querySelector('small');if(!note)throw Error('Missing actual related control help '+q.id);parts.push(...exactText(note));}if(q.others)for(const selector of q.others){const o=document.querySelector(selector);if(!o)throw Error('Missing independent visible progress '+selector);parts.push(o.getBoundingClientRect());}const b=union(parts),hit=el.getBoundingClientRect(),h=document.elementFromPoint(hit.x+hit.width/2,hit.y+hit.height/2),actualHit=!!h&&(h===el||el.contains(h));return{id:q.id,n:q.n??null,control:b,actualHit};});
    return{roles,viewport};
  },targets);
  let g=await captureGeometry(),top=Math.min(...g.roles.map(x=>x.control.y)),bottom=Math.max(...g.roles.map(x=>x.control.y+x.control.height));if(top<35||bottom>g.viewport.height-20){await page.evaluate(y=>window.scrollBy(0,y),(top+bottom-g.viewport.height)/2);await page.waitForTimeout(100);g=await captureGeometry();}
  const annotation=await page.evaluate(g=>{
    const v=g.viewport,over=(a,b)=>a.x<b.x+b.width&&b.x<a.x+a.width&&a.y<b.y+b.height&&b.y<a.y+a.height,inside=r=>r.x>=0&&r.y>=0&&r.x+r.width<=v.width&&r.y+r.height<=v.height;
    const protectedRects=[],closedOmissions=[];const isUnpaintedClosedBranch=(el,r)=>{let hidden=null;for(let d=el.closest('details');d;d=d.parentElement?.closest('details')){if(d.open)continue;const summary=[...d.children].find(n=>n.tagName==='SUMMARY');if(summary?.contains(el))continue;hidden=d;break;}if(!hidden)return false;const points=[];for(const x of [.1,.5,.9])for(const y of [.25,.75]){const px=r.left+r.width*x,py=r.top+r.height*y;if(px>=0&&px<v.width&&py>=0&&py<v.height)points.push(document.elementFromPoint(px,py));}if(!points.length||points.some(h=>!h||h===el||el.contains(h)))return false;closedOmissions.push({detailsId:hidden.id||null,actualHits:points.length});return true;};
    for(const el of document.querySelectorAll('button,input,select,textarea,a,canvas,summary')){const r=el.getBoundingClientRect();if(r.width>0&&r.height>0&&r.bottom>0&&r.right>0&&r.top<v.height&&r.left<v.width&&!isUnpaintedClosedBranch(el,r))protectedRects.push({x:r.x,y:r.y,width:r.width,height:r.height});}
    const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);for(let n=w.nextNode();n;n=w.nextNode()){if(!n.textContent.trim()||['SCRIPT','STYLE'].includes(n.parentElement?.tagName))continue;const a=document.createRange();a.selectNodeContents(n);for(const r of a.getClientRects())if(r.width>0&&r.height>0&&r.bottom>0&&r.right>0&&r.top<v.height&&r.left<v.width&&!isUnpaintedClosedBranch(n.parentElement,r))protectedRects.push({x:r.x,y:r.y,width:r.width,height:r.height});}
    const strips=f=>[{x:f.x,y:f.y,width:f.width,height:2},{x:f.x,y:f.y+f.height-2,width:f.width,height:2},{x:f.x,y:f.y,width:2,height:f.height},{x:f.x+f.width-2,y:f.y,width:2,height:f.height}];const collisions=f=>protectedRects.filter(r=>strips(f).some(s=>over(r,s)));
    const geometry=[],frames=g.roles.map(q=>{const b=q.control,candidates=[3,2].map(p=>({x:b.x-p,y:b.y-p,width:b.width+2*p,height:b.height+2*p}));const f=candidates.find(f=>inside(f)&&collisions(f).length===0);if(!f)throw Error('No collision-free complete border '+q.id+JSON.stringify({b,v,collisions:candidates.map(c=>collisions(c).slice(0,4))}));return f;});
    for(const [i,q] of g.roles.entries()){const f=frames[i],b=q.control;if(!q.actualHit||!inside(f))throw Error('Actual guide control obscured or clipped '+q.id+JSON.stringify({b,f,v}));let badge=null,leader=null;
     if(q.n!==null){const cy=b.y+b.height/2;const sizes=q.id==='#workspace-open'&&v.width===390?[[22,8],[20,7]]:[[22,8]];const opts=sizes.flatMap(([size,gap])=>[{badge:{x:f.x-gap-size,y:cy-size/2,width:size,height:size},leader:{x:f.x-gap,y:cy,width:gap,height:2}},{badge:{x:f.x+f.width+gap,y:cy-size/2,width:size,height:size},leader:{x:f.x+f.width,y:cy,width:gap,height:2}}]);const picked=opts.find(o=>inside(o.badge)&&inside(o.leader)&&!protectedRects.some(r=>over(r,o.badge)||over(r,o.leader))&&!frames.some(r=>over(r,o.badge))&&!geometry.some(r=>r.badge&&over(r.badge,o.badge)));if(!picked)throw Error('No actual whitespace for external numbered marker '+q.id+JSON.stringify({f,v}));({badge,leader}=picked);}
     if(collisions(f).length!==0)throw Error('Actual border overlaps visible source '+q.id);
     geometry.push({...q,frame:f,badge,leader,protectedClear:true});
    }return{geometry,viewport:v,closedDetailsOmitted:closedOmissions.length};
  },g);
  await page.evaluate(({geometry})=>{const l=document.createElement('div');l.id='guide-callout';Object.assign(l.style,{position:'fixed',inset:'0',zIndex:'2147483647',pointerEvents:'none'});for(const q of geometry){const f=document.createElement('div');Object.assign(f.style,{position:'absolute',left:q.frame.x+'px',top:q.frame.y+'px',width:q.frame.width+'px',height:q.frame.height+'px',border:'2px solid #c92026',borderRadius:'4px',boxSizing:'border-box'});l.append(f);if(q.badge){const a=document.createElement('div'),b=document.createElement('div');Object.assign(a.style,{position:'absolute',left:q.leader.x+'px',top:q.leader.y+'px',width:q.leader.width+'px',height:'2px',background:'#c92026'});b.textContent=String(q.n);Object.assign(b.style,{position:'absolute',left:q.badge.x+'px',top:q.badge.y+'px',width:q.badge.width+'px',height:q.badge.height+'px',background:'#c92026',color:'white',borderRadius:'50%',textAlign:'center',font:'700 '+(q.badge.width===20?13:14)+'px/'+q.badge.height+'px sans-serif'});l.append(a,b);}}document.body.append(l);},annotation);
  const name=file+'-'+mode+'.png',png=await page.screenshot({scale:'device',animations:'disabled'});await page.evaluate(()=>document.getElementById('guide-callout')?.remove());assert.ok(png.length>9000);const dimensions=[png.readUInt32BE(16),png.readUInt32BE(20)];const dpr=mobile?3:2;assert.deepEqual(dimensions,[annotation.viewport.width*dpr,annotation.viewport.height*dpr]);await writeFile(join(out,name),png,{flag:'wx'});captures.push({name,sha256:H(png),bytes:png.length,dimensions,mode,dpr,...annotation});await writeFile(join(out,'partial.json'),JSON.stringify({schema:'translator-partial-approved-public-manual-guide-v1',commit:process.env.GITHUB_SHA,htmlSHA:expected,originalSHA:H(original),publicPublisherSource:true,partialOnly:true,captures},null,2)+'\n');
 }
 await shot('01-chooser',[{id:'#drop'}]);
 await openAdvanced(page,'public-auto');await shot('06-public',[{id:'#public-auto',label:true}]);await page.locator('#public-auto').uncheck();
 await openAdvanced(page,'memory-enabled');await shot('06-memory',[{id:'#memory-enabled',label:true}]);
 await openAdvanced(page,'auto-start');await shot('05-auto-start',[{id:'#auto-start',label:true}]);await page.locator('#auto-start').uncheck();
 await openAdvanced(page,'page-step');await shot('05-page-step',[{id:'#page-step',label:true,note:true}]);await page.locator('#page-step').uncheck();assert.equal(await page.locator('#page-step').isChecked(),false);
 await page.locator('#file').setInputFiles({name:'amat-dps-200mm-chamber.pdf',mimeType:'application/pdf',buffer:original});
 await expect(page.locator('#queue')).toContainText('amat-dps-200mm-chamber.pdf',{timeout:30000});await shot('01-input',[{id:'#queue .doc-tab'}]);await expect(page.locator('#go')).toBeEnabled({timeout:30000});await shot('01-start',[{id:'#go'}]);await page.locator('#go').click();
 await expect(page.locator('#count')).toContainText(/\/ 8/u,{timeout:45000});await expect(page.locator('#results pre[data-side=translation]').first()).toBeVisible({timeout:90000});
 const firstBodyChinese=await page.locator('#results pre[data-side=translation]').first().evaluate(e=>/\p{Script=Han}/u.test(e.textContent));assert.equal(firstBodyChinese,true,'Actual first page has some Chinese, not a complete-translation assertion');
 let reachedWhole=false;try{await expect(page.locator('#count')).toHaveText('正文 8 / 8',{timeout:150000});reachedWhole=true;}catch(e){if(!/timeout|Timed out/i.test(String(e.message)))throw e;}
 await page.locator('#ocr-count').waitFor({state:'visible',timeout:30000});const body=await page.locator('#count').innerText(),image=await page.locator('#ocr-count').innerText();assert.match(body,/正文 [0-8] \/ 8/u);assert.equal(await page.locator('#page-step').isChecked(),false);await shot('05-completion',[{id:'#count',others:['#progress','#ocr-count','#ocr-progress']}]);await page.locator('#pdf-compare-open').click();const stage=page.locator('#pdf-compare-stage[data-ready="true"][data-page="1"]');await expect(stage).toBeVisible({timeout:45000});
 const renderPath=await stage.getAttribute('data-render-path'),slider=page.locator('#pdf-compare-range');
 await slider.scrollIntoViewIfNeeded();const sr=await slider.boundingBox();await page.mouse.click(sr.x+sr.width*.70,sr.y+sr.height/2);
 await shot('05-page',[{id:'#pdf-compare-page',label:true,n:1},{id:'#pdf-compare-range',label:true,n:2}]);
 // Choose a genuinely changed, text-density region in the actual comparison pair.
 // No replacement text or canvas mutation: only genuine slider/region gestures.
 const region=await stage.evaluate(el=>{
  const a=el.querySelector('#pdf-compare-before'),b=el.querySelector('#pdf-compare-after');
  if(!a.width||a.width!==b.width||a.height!==b.height||a.width*a.height>12000000)return null;
  const w=a.width,h=a.height,x=a.getContext('2d').getImageData(0,0,w,h).data,y=b.getContext('2d').getImageData(0,0,w,h).data;
  // Select a complete visible text band using common blank gutters instead
  // of arbitrary grid boundaries that can draw a red border across letters.
  const pad=Math.max(7,Math.ceil(w/a.getBoundingClientRect().width*3)),minX=Math.ceil(w*.015),maxX=Math.floor(w*.985);
  const ink=(pixels,k)=>pixels[k+3]>32&&Math.min(pixels[k],pixels[k+1],pixels[k+2])<235;
  const extents=[];
  for(let py=0;py<h;py++){
   let l=w,r=-1;
   for(let px=minX;px<maxX;px++){const k=(py*w+px)*4;if(ink(x,k)||ink(y,k)){l=Math.min(l,px);r=Math.max(r,px);}}
   extents.push({l,r});
  }
  const gutters=[];
  for(let t=0;t<h;){if(extents[t].r>=0){t++;continue;}let end=t+1;while(end<h&&extents[end].r<0)end++;if(end-t>=2*pad+1)gutters.push(Math.floor((t+end)/2));t=end;}
  const best=[];
  for(let a=0;a<gutters.length;a++)for(let b=a+1;b<gutters.length;b++){
   const t=gutters[a],d=gutters[b];if(d-t<h*.07)continue;if(d-t>h*.23)break;
   if(t<=pad||d>=h-pad)continue;
   let l=w,r=-1;for(let py=t;py<d;py++){l=Math.min(l,extents[py].l);r=Math.max(r,extents[py].r);}
   l-=pad;r+=pad+1;if(l<minX||r>maxX||r-l<w*.25)continue;
   let diff=0,inkA=0,inkB=0,total=0;
   for(let py=t;py<d;py+=2)for(let px=l;px<r;px+=2){const k=(py*w+px)*4;total++;if(Math.max(x[k],x[k+1],x[k+2])<185)inkA++;if(Math.max(y[k],y[k+1],y[k+2])<185)inkB++;if(Math.max(Math.abs(x[k]-y[k]),Math.abs(x[k+1]-y[k+1]),Math.abs(x[k+2]-y[k+2]))>=32)diff++;}
   if(diff>=100&&diff/total>=.015&&inkA/total>=.01&&inkB/total>=.01&&inkA/total<.45&&inkB/total<.45)best.push({x:l/w,y:t/h,w:(r-l)/w,h:(d-t)/h,diff,inkA,inkB,total,commonGutterPixels:2*pad+1,sidePaddingPixels:pad});
  }
  best.sort((p,q)=>q.diff-p.diff);return best.length?{...best[0],canvasWidth:w,canvasHeight:h,originalCanvasCSSWidth:a.getBoundingClientRect().width}:null;
 });assert.ok(region,'Current real public manual has no independently perceptible before/after candidate on the selected actual page; do not fabricate.');
 async function showRegion(){
  await stage.evaluate(e=>e.scrollIntoView({block:'center'}));let b=await stage.boundingBox();
  await page.evaluate(v=>window.scrollBy(0,v-innerHeight*.55),b.y+(region.y+region.h/2)*b.height);
  b=await stage.boundingBox();const v=await page.evaluate(()=>({width:innerWidth,height:innerHeight,dpr:devicePixelRatio}));
  const roi={x:b.x+region.x*b.width,y:b.y+region.y*b.height,w:region.w*b.width,h:region.h*b.height};
  assert.ok(roi.x>2&&roi.y>18&&roi.x+roi.w<v.width-2&&roi.y+roi.h<v.height-18,'Actual comparison ROI not visible in viewport');
  return {roi,stage:b,viewport:v};
 }
 async function scene(file,position,{annotate=true,save=true,kind='comparison'}={}){
  if(annotate)await page.evaluate(r=>{const n=document.createElement('div');n.id='guide-callout';Object.assign(n.style,{position:'fixed',left:r.x+'px',top:r.y+'px',width:r.w+'px',height:r.h+'px',border:'2px solid #c92026',boxSizing:'border-box',pointerEvents:'none',zIndex:'2147483647'});document.body.append(n);},position.roi);
  const png=await page.screenshot({scale:'device',animations:'disabled'});await page.evaluate(()=>document.getElementById('guide-callout')?.remove());
  const dpr=mobile?3:2,dimensions=[png.readUInt32BE(16),png.readUInt32BE(20)];assert.deepEqual(dimensions,[position.viewport.width*dpr,position.viewport.height*dpr]);
  if(save){const name=file+'-'+mode+'.png';await writeFile(join(out,name),png,{flag:'wx'});captures.push({name,sha256:H(png),bytes:png.length,dimensions,mode,dpr,scene:{kind,viewport:{width:position.viewport.width,height:position.viewport.height},roi:position.roi,stage:position.stage,selection:region}});await writeFile(join(out,'partial.json'),JSON.stringify({schema:'translator-partial-retina-public-guide-v2',commit:process.env.GITHUB_SHA,htmlSHA:expected,originalSHA:H(original),publicPublisherSource:true,partialOnly:true,captures},null,2)+'\n');}
  return png;
 }
 async function endpoint(value){
  await slider.scrollIntoViewIfNeeded();const b=await slider.boundingBox(),y=b.y+b.height/2;
  await page.mouse.move(b.x+b.width*.5,y);await page.mouse.down();await page.mouse.move(value===100?b.x+b.width+3:b.x-3,y,{steps:8});await page.mouse.up();
  await expect.poll(()=>slider.inputValue()).toBe(String(value));
  assert.equal(await stage.evaluate(e=>e.style.getPropertyValue('--split')),value+'%');
 }
 async function screenDifference(one,two,p,q,{strictOutside=false}={}){
  const res=await page.evaluate(async({one,two,p,q,strictOutside})=>{
   const decode=async data=>{const im=new Image();im.src='data:image/png;base64,'+data;await im.decode();const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);return{data:g.getImageData(0,0,c.width,c.height).data,w:c.width,h:c.height};};
   const a=await decode(one),b=await decode(two),dpr=devicePixelRatio;
   const ra=p.roi,rb=q.roi,sa=p.stage,sb=q.stage;
   if(Math.abs(ra.w-rb.w)>.2||Math.abs(ra.h-rb.h)>.2||Math.abs(sa.width-sb.width)>.2||Math.abs(sa.height-sb.height)>.2)return null;
   let changed=0,total=0,outsideChanged=0,outsideTotal=0,outsideMaxChannelDelta=0;
   const delta=(ax,ay,bx,by)=>{const i=(Math.round(ay*dpr)*a.w+Math.round(ax*dpr))*4,j=(Math.round(by*dpr)*b.w+Math.round(bx*dpr))*4;return Math.max(Math.abs(a.data[i]-b.data[j]),Math.abs(a.data[i+1]-b.data[j+1]),Math.abs(a.data[i+2]-b.data[j+2]));};
   for(let y=4;y<ra.h-4;y+=1)for(let x=4;x<ra.w-4;x+=1){total++;if(delta(ra.x+x,ra.y+y,rb.x+x,rb.y+y)>30)changed++;}
   if(strictOutside){
    // Compare every visible native device pixel outside the exact selected
    // region and its red annotation border. No perceptual sampling here.
    const ax0=Math.round(sa.x*dpr),ay0=Math.round(sa.y*dpr),bx0=Math.round(sb.x*dpr),by0=Math.round(sb.y*dpr);
    if(Math.abs(sa.x*dpr-ax0-(sb.x*dpr-bx0))>.01||Math.abs(sa.y*dpr-ay0-(sb.y*dpr-by0))>.01)return {changed,total,outsideChanged:null,outsideTotal:0,outsideMaxChannelDelta:null,outsideAllVisibleDevicePixels:false,outsidePixelStatus:'held-stage-alignment'};
    const margin=Math.ceil(6*dpr),rx0=Math.floor((ra.x-sa.x-4)*dpr),ry0=Math.floor((ra.y-sa.y-4)*dpr),rx1=Math.ceil((ra.x+ra.w-sa.x+4)*dpr),ry1=Math.ceil((ra.y+ra.h-sa.y+4)*dpr);
    const x0=Math.max(margin,-ax0,-bx0),x1=Math.min(Math.floor(sa.width*dpr)-margin,a.w-ax0,b.w-bx0);
    const y0=Math.max(margin,-ay0,-by0),y1=Math.min(Math.floor(sa.height*dpr)-margin,a.h-ay0,b.h-by0);
    for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
     if(x>=rx0&&x<rx1&&y>=ry0&&y<ry1)continue;
     const i=((ay0+y)*a.w+ax0+x)*4,j=((by0+y)*b.w+bx0+x)*4;outsideTotal++;
     const m=Math.max(...[0,1,2,3].map(k=>Math.abs(a.data[i+k]-b.data[j+k])));if(m){outsideChanged++;outsideMaxChannelDelta=Math.max(outsideMaxChannelDelta,m);}
    }
   }
   return{changed,total,outsideChanged,outsideTotal,outsideMaxChannelDelta,outsideAllVisibleDevicePixels:strictOutside};
  },{one:one.toString('base64'),two:two.toString('base64'),p,q,strictOutside});
  assert.ok(res&&res.changed>=100&&res.changed/res.total>=.01,'Actual visible screenshot does not demonstrate a translated region');
  if(strictOutside&&res.outsidePixelStatus!=='held-stage-alignment'){assert.ok(res.outsideTotal>100,'No common aligned visible exterior');res.outsidePixelStatus=res.outsideChanged===0?'exact':'held-visible-exterior-delta';}
  return res;
 }
 await endpoint(100);let before=await showRegion();const beforePng=await scene('05-page-original',before,{kind:'slider-original'});
 await endpoint(0);let after=await showRegion();const afterPng=await scene('05-page-translated',after,{kind:'slider-translated'});
 const sliderEvidence=await screenDifference(beforePng,afterPng,before,after);
 await page.locator('#preview-more > summary').click();await shot('03-region',[{id:'#region-mode'}]);await page.locator('#region-mode').click();
 const canvasIdentity=()=>stage.evaluate(async e=>{
   const results=[];
   for(const id of ['#pdf-compare-before','#pdf-compare-after']){
    const c=e.querySelector(id);if(!c.width||!c.height||c.width*c.height>12000000)throw Error('Invalid actual canvas identity bound');
    const bytes=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
    const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
    results.push({id,width:c.width,height:c.height,sha256:sha});
   }
   return results;
  });
 const originalPair=await canvasIdentity();
 const selected=await showRegion(),baseline=await scene('03-region-baseline',selected,{kind:'region-baseline'}),r=selected.roi;
 await page.mouse.move(r.x,r.y);await page.mouse.down();await page.mouse.move(r.x+r.w,r.y+r.h,{steps:6});await expect(page.locator('#region-box')).toBeVisible();
 const drag=await page.locator('#region-box').boundingBox();assert.ok(drag&&Math.abs(drag.x-r.x)<2&&Math.abs(drag.y-r.y)<2&&Math.abs(drag.width-r.w)<3&&Math.abs(drag.height-r.h)<3);
 await scene('03-region-drag',selected,{annotate:false,kind:'native-green-drag'});await page.mouse.up();
 await expect(stage).toHaveAttribute('data-region-mask','true');await expect(page.locator('#region-status')).toContainText('框內顯示整份譯稿的同一畫面');
 const masked=await stage.evaluate(e=>({clip:getComputedStyle(e.querySelector('#pdf-compare-after')).clipPath,mask:e.dataset.regionMask,visible:getComputedStyle(e.querySelector('#pdf-compare-after')).visibility,roi:['top','right','bottom','left'].map(k=>parseFloat(e.style.getPropertyValue('--roi-'+k)))}));assert.equal(masked.mask,'true');assert.equal(masked.visible,'visible');assert.match(masked.clip,/^inset/);
 const want=[region.y,1-region.x-region.w,1-region.y-region.h,region.x].map(n=>n*100);
 assert.ok(masked.roi.every((n,i)=>Number.isFinite(n)&&Math.abs(n-want[i])<100*3/Math.min(selected.stage.width,selected.stage.height)),'Actual clip geometry not the selected ROI');
 const finalPair=await canvasIdentity();assert.deepEqual(finalPair,originalPair,'Original/translated raw canvas bytes changed during canonical region preview');
 // Keep the identical real selected region in view, not the remote undo button.
 const resultPosition=await showRegion(),regionPng=await scene('03-region-result',resultPosition,{kind:'region-after'});
 const regionEvidence=await screenDifference(baseline,regionPng,selected,resultPosition,{strictOutside:true});
 await shot('03-region-undo',[{id:'#region-undo'}]);await page.locator('#region-undo').click();await expect(stage).not.toHaveAttribute('data-region-mask','true');
 await page.locator('#pdf-compare-close').click();
 await shot('04-export',[{id:'#save'}]);await page.locator('#history-options > summary').click();await shot('04-history',[{id:'#history-enabled',label:true}]);await openAdvanced(page,'reading');await shot('06-reading',[{id:'#reading',n:1},{id:'#workspace-save',n:2},{id:'#workspace-open',label:true,n:3}]);
 actual.push({mode,wholeMode:true,sourcePages:8,body,image,reachedWhole,firstBodyChinese,renderPath,sliderMoved:true,regionPreview:true,sliderEvidence,regionEvidence,regionCanvasWitness:{before:originalPair,after:finalPair,clip:masked.clip,roiPercent:masked.roi,rawPairUnchanged:true},downloadNotClaimed:true});
 assert.equal(outward,0);assert.deepEqual(errors,[]);
 }finally{await context?.close();await browser.close();}
}}finally{await new Promise(r=>server.close(r));}
assert.equal(captures.length,38);assert.equal(actual.length,2);await writeFile(join(out,'capture.json'),JSON.stringify({schema:'translator-actual-retina-public-manual-guide-v2',commit:process.env.GITHUB_SHA,visibilityDiagnosticSHA:'5d88784fe7c7c4e3e52128f28a41100fcf2c665a34d4e97b2911fea0c495c037',htmlSHA:expected,originalSHA:H(original),sourcePages:8,sourceName:'amat-dps-200mm-chamber.pdf',publicPublisherSource:true,deployedCommit:process.env.PAPERFLOW_DEPLOYED_COMMIT,nativeDevicePixels:true,physicalPhone:false,outwardRequests:0,errors:0,verifiedWholeTranslation:false,regionPreviewOnly:true,downloadNotClaimed:true,actual,captures},null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify({captures:captures.length,htmlSHA:expected,publicPublisherSource:true,actual}));
