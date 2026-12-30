import {SOP_CSP} from '../scripts/static-sop-policy.mjs';import {inspectSopOnlyPackage} from './sop-only-package.mjs';
// Actual package-only view, both engines, all viewports; no external page requests.
import assert from 'node:assert/strict';import {chromium,webkit} from '@playwright/test';
import {createServer} from 'node:http';import {readFile,readdir,lstat} from 'node:fs/promises';import {resolve,join} from 'node:path';
const root=resolve(process.env.SOP_PACKAGE_ROOT??'');assert.ok(process.env.SOP_PACKAGE_ROOT);
const project=process.env.SOP_PROJECT,expected=project==='translator'?'https://devilbats80224-pixel.github.io/offline-manual-translator/':project==='logbook'?'https://machine-logbook-beta.vercel.app/':null;assert.ok(expected);
const top=await readdir(root),directory=await lstat(join(root,'images'));assert.ok(directory.isDirectory()&&!directory.isSymbolicLink());
const names=[...top.filter(n=>n!=='images'),...(await readdir(join(root,'images'))).map(x=>'images/'+x)];const files=new Map();for(const n of names){assert.ok(!n.includes('..')&&!n.includes('\\'));const info=await lstat(join(root,n));assert.ok(info.isFile()&&!info.isSymbolicLink());files.set(n,await readFile(join(root,n)));}
const manifest=project==='translator'?JSON.parse(await readFile(join(root,'..','build.json'),'utf8')).illustrated_sop:null;const proof=inspectSopOnlyPackage(files,project,expected,manifest);
const server=createServer(async(req,res)=>{const n=new URL(req.url,'http://127.0.0.1').pathname.slice(1);if(!names.includes(n)){res.writeHead(404).end();return;}const b=await readFile(join(root,n));res.writeHead(200,{'content-type':n.endsWith('.png')?'image/png':n.endsWith('.css')?'text/css; charset=utf-8':'text/html; charset=utf-8'});res.end(b);});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
try{for(const [name,engine] of [['chromium',chromium],['webkit',webkit]]){const browser=await engine.launch();try{for(const width of [320,375,390,430,1280]){
 const page=await browser.newPage({viewport:{width,height:844},isMobile:width<900&&name==='webkit',hasTouch:width<900,deviceScaleFactor:1});let rejected=0;
 await page.route('**/*',route=>{if(route.request().url().startsWith(origin+'/'))return route.continue();rejected++;return route.abort();});
 try{for(const guide of proof.pages){await page.goto(origin+'/'+guide);assert.equal(await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content'),SOP_CSP);const count=await page.locator('img').count();assert.equal(count,proof.refs.get(guide).length);assert.ok(count>0);
 const images=await page.locator('img').evaluateAll(xs=>xs.map(i=>({complete:i.complete,width:i.naturalWidth,height:i.naturalHeight,rendered:i.getBoundingClientRect().width})));
 assert.ok(images.every(x=>x.complete&&x.width>0&&x.height>0&&x.rendered>100));
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
 if(project==='translator'&&guide==='index.html'&&await page.locator('.guide-figure').count()){
  const captures=JSON.parse(await readFile('illustrated-sop/current-ui-capture.json','utf8')).capture.captures;
  const observations=await page.evaluate(caps=>{const failures=[];for(const c of caps){const f=[...document.querySelectorAll('figure.guide-figure')].find(q=>q.querySelector('img')?.getAttribute('src')==='images/'+c.name);if(!f){failures.push(c.name+':missing figure');continue;}const im=f.querySelector('img').getBoundingClientRect(),marks=[...f.querySelectorAll('.guide-mark')],key=f.querySelector('.guide-key');if(marks.length!==c.geometry.length||key?.querySelectorAll('.guide-key-item').length!==marks.length||!f.querySelector('.guide-note')){failures.push(c.name+':annotation coverage');continue;}for(const [j,m] of [...marks,...(c.scene==='entry'?[key]:[])].entries()){const a=m.getBoundingClientRect();for(const [k,g] of c.geometry.entries()){const x=im.x+g.x*im.width/c.viewport.width,y=im.y+g.y*im.height/c.viewport.height,r=x+g.width*im.width/c.viewport.width,b=y+g.height*im.height/c.viewport.height;if(Math.min(a.right,r)-Math.max(a.left,x)>.2&&Math.min(a.bottom,b)-Math.max(a.top,y)>.2)failures.push(c.name+':marker '+(j+1)+' obscures control '+(k+1));}}}return failures;},captures);
  assert.deepEqual(observations,[],'actual guide annotations cover controls or lack adjacent explanation');
 }
 assert.ok(await page.locator('figcaption').filter({hasText:'手機操作：'}).count()>0);
 const links=await page.locator('a[href]').evaluateAll(xs=>xs.map(x=>({raw:x.getAttribute('href'),target:x.getAttribute('target'),exists:x.hash?!!document.getElementById(x.hash.slice(1)):false})));
 assert.ok(links.some(x=>x.raw===expected));assert.ok(links.every(x=>x.raw===expected||(x.raw.startsWith('#')&&x.exists)||(proof.history&&guide==='index.html'&&x.raw==='history.html')));
 for(const link of links.filter(x=>x.raw.startsWith('#'))){const a=page.locator('a[href="'+link.raw+'"]').first();await a.click();assert.equal(new URL(page.url()).hash,link.raw);}
 if(proof.history&&guide==='index.html'){await page.locator('a[href="history.html"]').first().click();assert.equal(new URL(page.url()).pathname,'/history.html');}
 assert.equal(rejected,0);console.log('Actual packaged guide',project,name,width,guide,'images',count,'overflow 0, anchors verified');}
 }finally{await page.close();}}}finally{await browser.close();}}}finally{await new Promise(r=>server.close(r));}
