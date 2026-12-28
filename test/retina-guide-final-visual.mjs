import assert from 'node:assert/strict';import{chromium,webkit}from'@playwright/test';import{createServer}from'node:http';import{readFile,readdir,mkdir,writeFile}from'node:fs/promises';import{resolve,join}from'node:path';import{createHash}from'node:crypto';
const root=resolve(process.env.SOP_PKG??''),out=process.env.SOP_VISUAL_OUT;assert.ok(process.env.SOP_PKG&&out);await mkdir(out);const allowed=['index.html','style.css',...(await readdir(join(root,'images'))).map(x=>'images/'+x)],captures=[];
const server=createServer(async(q,s)=>{const n=new URL(q.url,'http://127.0.0.1').pathname.slice(1);if(q.method!=='GET'||!allowed.includes(n)){s.writeHead(404).end();return;}const b=await readFile(join(root,n));s.writeHead(200,{'content-type':n.endsWith('.png')?'image/png':n.endsWith('.css')?'text/css; charset=utf-8':'text/html; charset=utf-8'});s.end(b);});await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
try{for(const [mode,engine,width,dpr] of [['mobile',webkit,390,3]]){
 const b=await engine.launch();let ctx;try{ctx=await b.newContext({viewport:{width,height:844},deviceScaleFactor:dpr,isMobile:mode==='mobile',hasTouch:mode==='mobile',serviceWorkers:'block'});
 let external=0;await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():(external++,r.abort()));await ctx.routeWebSocket('**/*',ws=>{external++;ws.close({code:1008,reason:'Offline static guide visual'});});const p=await ctx.newPage();await p.goto(origin+'/index.html');
 async function shot(name,locator){await locator.scrollIntoViewIfNeeded();const png=await p.screenshot({scale:'device',animations:'disabled'});const file=name+'-'+mode+'.png';await writeFile(join(out,file),png,{flag:'wx'});captures.push({file,sha256:createHash('sha256').update(png).digest('hex'),dimensions:[png.readUInt32BE(16),png.readUInt32BE(20)]});}
 const receipt=JSON.parse(await readFile('illustrated-sop/capture.json','utf8')).capture;
 for(const stem of ['05-page-original','05-page-translated','03-region-result']){
  const name=stem+'-mobile.png',r=receipt.captures.find(x=>x.name===name);assert.ok(r?.scene?.roi);
  const image=p.locator('img[src="images/'+name+'"]'),fig=image.locator('..').locator('..'),ctl=fig.locator('input.context-zoom');await ctl.check();
  for(const side of ['left','right']){
   const visible=await image.evaluate((i,{r,side})=>{
    const c=i.parentElement,ratio=i.getBoundingClientRect().width/r.scene.viewport.width,roi=r.scene.roi;
    const x=side==='left'?roi.x*ratio-8:(roi.x+roi.w)*ratio-c.clientWidth+8;
    c.scrollLeft=Math.max(0,x);window.scrollBy(0,i.getBoundingClientRect().top+roi.y*ratio-90);
    const b=i.getBoundingClientRect(),q={x:b.x+roi.x*ratio,y:b.y+roi.y*ratio,w:roi.w*ratio,h:roi.h*ratio};
    return{ratio,scrollLeft:c.scrollLeft,visibleWidth:Math.min(q.x+q.w,innerWidth)-Math.max(q.x,0),top:q.y,bottom:q.y+q.h,page:document.documentElement.scrollWidth};
   },{r,side});
   assert.ok(visible.ratio>=1.9&&visible.visibleWidth>=250&&visible.top>=70&&visible.bottom<=845&&visible.page===width,'Actual readable selected region not in zoom viewport');
   const png=await p.screenshot({scale:'device',animations:'disabled'}),file=stem+'-zoom-roi-'+side+'.png';await writeFile(join(out,file),png,{flag:'wx'});captures.push({file,sha256:createHash('sha256').update(png).digest('hex'),dimensions:[png.readUInt32BE(16),png.readUInt32BE(20)],visible});
  }
  await ctl.uncheck();
 }
 assert.equal(external,0);
 }finally{await ctx?.close();await b.close();}
}}finally{await new Promise(r=>server.close(r));}
assert.equal(captures.length,6);await writeFile(join(out,'visual.json'),JSON.stringify({commit:process.env.GITHUB_SHA,actualStaticOnly:true,captures},null,2)+'\n',{flag:'wx'});console.log('Final exact guide inline zoom and context',captures.length);
