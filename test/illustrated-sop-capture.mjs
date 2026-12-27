import assert from 'node:assert/strict';
import {createReadStream} from 'node:fs';
import {readFile,mkdir,readdir,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {PDFDocument,StandardFonts,rgb} from 'pdf-lib';
import {chromium,webkit,devices,expect} from '@playwright/test';
import {openAdvanced} from './open-advanced.mjs';
import {join} from 'node:path';
const html=process.env.PAPERFLOW_TEST_HTML,out=process.env.SOP_CAPTURE_DIR,expected=process.env.PAPERFLOW_TEST_SHA;
if(!html||!out||expected!=='ba19c9dd01085b9e20101f9a156c09f75d9f502ff303bc5e9bfb042d7c31a554')throw Error('Require exact current deployed package SHA and hosted capture directory');
const H=b=>createHash('sha256').update(b).digest('hex'),hash=createHash('sha256');
for await(const b of createReadStream(html))hash.update(b);assert.equal(hash.digest('hex'),expected);
await mkdir(out,{recursive:true});assert.deepEqual(await readdir(out),[]);
const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.HelveticaBold);
const p=doc.addPage([612,792]),color=rgb(.17,.30,.52),draw=(text,x,y,size)=>p.drawText(text,{x,y,size,font,color});
draw('VACUUM CHAMBER PM TECHNIQUE',155,566,18);draw('AMAT ENDURA PVD DEGAS',187,545,18);
const left='CHAMBER 3',start=165,ordinal=start+font.widthOfTextAtSize(left,18)+.15;
draw(left,start,525,18);draw('RD',ordinal,533,11);draw('GENERATION HEATER',ordinal+font.widthOfTextAtSize('RD',11)+4,525,18);
draw('OBJECTIVE:',270,493,12);p.drawRectangle({x:154,y:507,width:270,height:2,color});
const original=Buffer.from(await doc.save()),captures=[];
const server=createServer((q,s)=>{if(q.method!=='GET'||q.url!=='/')return s.writeHead(404).end();s.writeHead(200,{'content-type':'text/html; charset=utf-8'});createReadStream(html).pipe(s);});
server.listen(0,'127.0.0.1');await once(server,'listening');const origin='http://127.0.0.1:'+server.address().port+'/';
try{for(const mobile of [false,true]){
 const mode=mobile?'mobile':'desktop',browser=await(mobile?webkit:chromium).launch();let context;
 try{context=await browser.newContext({...mobile?devices['iPhone 13']:{viewport:{width:1280,height:840}},serviceWorkers:'block',acceptDownloads:true});
 let outward=0;const errors=[];await context.route(/^https?:/,r=>{if(r.request().url()===origin&&r.request().isNavigationRequest())return r.continue();outward++;return r.abort();});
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
  const name=file+'-'+mode+'.png',png=await page.screenshot({scale:'css',animations:'disabled'});await page.evaluate(()=>document.getElementById('guide-callout')?.remove());assert.ok(png.length>9000);const dimensions=[png.readUInt32BE(16),png.readUInt32BE(20)];assert.deepEqual(dimensions,[annotation.viewport.width,annotation.viewport.height]);await writeFile(join(out,name),png,{flag:'wx'});captures.push({name,sha256:H(png),bytes:png.length,dimensions,mode,...annotation});await writeFile(join(out,'partial.json'),JSON.stringify({schema:'translator-partial-unobscured-capture-v1',commit:process.env.GITHUB_SHA,htmlSHA:expected,syntheticOnly:true,partialOnly:true,captures},null,2)+'\n');
 }
 await shot('01-input',[{id:'#drop'}]);await page.locator('#public-auto').evaluate(x=>{x.checked=false;x.dispatchEvent(new Event('change'));});await (await openAdvanced(page,'page-step')).check();
 await shot('05-page-step',[{id:'#page-step',label:true,note:true}]);await openAdvanced(page,'auto-start');await shot('05-auto-start',[{id:'#auto-start',label:true}]);await openAdvanced(page,'memory-enabled');await shot('06-memory',[{id:'#memory-enabled',label:true}]);await openAdvanced(page,'public-auto');await shot('06-public',[{id:'#public-auto',label:true}]);
 await page.locator('#file').setInputFiles({name:'synthetic-guide.pdf',mimeType:'application/pdf',buffer:original});await shot('01-start',[{id:'#go'}]);await page.locator('#go').click();await expect(page.locator('#count')).toHaveText('正文 1 / 1',{timeout:45000});
 await expect(page.locator('#results pre[data-side=translation]').first()).toContainText(/第 3 代加熱器/u);await page.locator('#ocr-count').waitFor({state:'visible'});await shot('05-completion',[{id:'#count',others:['#progress','#ocr-count','#ocr-progress']}]);await page.locator('#pdf-compare-open').click();const stage=page.locator('#pdf-compare-stage[data-ready="true"][data-page="1"][data-render-path="direct"]');await expect(stage).toBeVisible({timeout:25000});
 await shot('05-page',[{id:'#pdf-compare-page',label:true,n:1},{id:'#pdf-compare-range',label:true,n:2}]);await page.locator('#preview-more > summary').click();await shot('03-region',[{id:'#region-mode'}]);await page.locator('#region-mode').click();
 await stage.evaluate(e=>e.scrollIntoView({block:'center'}));let b=await stage.boundingBox();let l=b.x+.20*b.width,t=b.y+.27*b.height,r=b.x+.80*b.width,d=b.y+.42*b.height;
 if(t<0||d>=await page.evaluate(()=>innerHeight)){await page.evaluate(v=>window.scrollBy(0,v-innerHeight*.5),(t+d)/2);b=await stage.boundingBox();l=b.x+.2*b.width;t=b.y+.27*b.height;r=b.x+.8*b.width;d=b.y+.42*b.height;}
 await page.mouse.move(l,t);await page.mouse.down();await page.mouse.move(r,d,{steps:4});await page.mouse.up();await expect(stage).toHaveAttribute('data-region-mask','true');await expect(page.locator('#region-status')).toContainText('框內顯示整份譯稿的同一畫面');
 await shot('03-region-result',[{id:'#region-undo'}]);await page.locator('#region-undo').click();await page.locator('#pdf-compare-close').click();
 await shot('04-export',[{id:'#save'}]);await page.locator('#history-options > summary').click();await shot('04-history',[{id:'#history-enabled',label:true}]);await openAdvanced(page,'reading');await shot('06-reading',[{id:'#reading',n:1},{id:'#workspace-save',n:2},{id:'#workspace-open',label:true,n:3}]);
 assert.equal(outward,0);assert.deepEqual(errors,[]);
 }finally{await context?.close();await browser.close();}
}}finally{await new Promise(r=>server.close(r));}
assert.equal(captures.length,26);await writeFile(join(out,'capture.json'),JSON.stringify({schema:'translator-actual-unobscured-guide-v1',commit:process.env.GITHUB_SHA,visibilityDiagnosticSHA:'5d88784fe7c7c4e3e52128f28a41100fcf2c665a34d4e97b2911fea0c495c037',htmlSHA:expected,originalSHA:H(original),syntheticOnly:true,physicalPhone:false,outwardRequests:0,errors:0,verifiedTranslation:true,regionPreviewOnly:true,downloadNotClaimed:true,captures},null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify({captures:captures.length,htmlSHA:expected,syntheticOnly:true}));
