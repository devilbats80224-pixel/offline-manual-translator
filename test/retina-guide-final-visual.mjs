import assert from 'node:assert/strict';import{chromium,webkit}from'@playwright/test';import{createServer}from'node:http';import{readFile,readdir,mkdir,writeFile}from'node:fs/promises';import{resolve,join}from'node:path';import{createHash}from'node:crypto';
const root=resolve(process.env.SOP_PKG??''),out=process.env.SOP_VISUAL_OUT;assert.ok(process.env.SOP_PKG&&out);await mkdir(out);const allowed=['index.html','style.css',...(await readdir(join(root,'images'))).map(x=>'images/'+x)],captures=[];
const server=createServer(async(q,s)=>{const n=new URL(q.url,'http://127.0.0.1').pathname.slice(1);if(q.method!=='GET'||!allowed.includes(n)){s.writeHead(404).end();return;}const b=await readFile(join(root,n));s.writeHead(200,{'content-type':n.endsWith('.png')?'image/png':n.endsWith('.css')?'text/css; charset=utf-8':'text/html; charset=utf-8'});s.end(b);});await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
try{for(const [mode,engine,width,dpr] of [['desktop',chromium,1280,2],['mobile',webkit,390,3]]){
 const b=await engine.launch();let ctx;try{ctx=await b.newContext({viewport:{width,height:844},deviceScaleFactor:dpr,isMobile:mode==='mobile',hasTouch:mode==='mobile',serviceWorkers:'block'});
 let external=0;await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():(external++,r.abort()));await ctx.routeWebSocket('**/*',ws=>{external++;ws.close({code:1008,reason:'Offline static guide visual'});});const p=await ctx.newPage();await p.goto(origin+'/index.html');
 async function shot(name,locator){await locator.scrollIntoViewIfNeeded();const png=await p.screenshot({scale:'device',animations:'disabled'});const file=name+'-'+mode+'.png';await writeFile(join(out,file),png,{flag:'wx'});captures.push({file,sha256:createHash('sha256').update(png).digest('hex'),dimensions:[png.readUInt32BE(16),png.readUInt32BE(20)]});}
 for(const stem of ['05-page-original','05-page-translated','03-region-baseline','03-region-drag','03-region-result']){
  const image=p.locator('img[src="images/'+stem+'-'+mode+'.png"]');const fig=image.locator('..').locator('..'),ctl=fig.locator('input.context-zoom');assert.equal(await ctl.count(),1);
  const initial=await image.evaluate(i=>({w:i.naturalWidth,h:i.naturalHeight,display:i.getBoundingClientRect().width}));assert.ok(initial.w===width*dpr&&initial.display<=width);
  await shot(stem,fig.locator('figcaption'));await ctl.check();const expanded=await image.evaluate(i=>({width:i.getBoundingClientRect().width,scroll:i.parentElement.scrollWidth,visible:i.parentElement.clientWidth,page:document.documentElement.scrollWidth}));assert.ok(expanded.width>initial.display&&expanded.scroll>expanded.visible&&expanded.page===width);
  if(stem==='05-page-translated'||stem==='03-region-result')await shot(stem+'-zoom',fig.locator('label.context-zoom-label'));
  await ctl.uncheck();assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
 }
 assert.equal(external,0);
 }finally{await ctx?.close();await b.close();}
}}finally{await new Promise(r=>server.close(r));}
assert.equal(captures.length,14);await writeFile(join(out,'visual.json'),JSON.stringify({commit:process.env.GITHUB_SHA,actualStaticOnly:true,captures},null,2)+'\n',{flag:'wx'});console.log('Final exact guide inline zoom and context',captures.length);
