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
try{for(const mobile of [false]){
 const mode=mobile?'mobile':'desktop',browser=await(mobile?webkit:chromium).launch();let context;
 try{context=await browser.newContext({...mobile?devices['iPhone 13']:{viewport:{width:1280,height:840}},serviceWorkers:'block',acceptDownloads:true});
 let outward=0;const errors=[];await context.route(/^https?:/,r=>{if(r.request().url()===origin&&r.request().isNavigationRequest())return r.continue();outward++;return r.abort();});
 const page=await context.newPage();page.on('pageerror',e=>errors.push(e.name));await page.goto(origin,{timeout:90000});
 await page.locator('#public-auto').evaluate(x=>{x.checked=false;x.dispatchEvent(new Event('change'));});await (await openAdvanced(page,'page-step')).check();await page.locator('#page-step').scrollIntoViewIfNeeded();
 const evidence=await page.evaluate(()=>{const el=document.querySelector('#page-step'),note=el.closest('p').querySelector('small'),lab=el.closest('label'),ranges=q=>{const a=[];const w=document.createTreeWalker(q,NodeFilter.SHOW_TEXT);for(let n=w.nextNode();n;n=w.nextNode()){if(!n.textContent.trim())continue;const r=document.createRange();r.selectNodeContents(n);a.push(...r.getClientRects());}return a.filter(x=>x.width>0&&x.height>0);};const rs=[el.getBoundingClientRect(),...ranges(lab),...ranges(note)],x=Math.min(...rs.map(r=>r.left)),y=Math.min(...rs.map(r=>r.top)),right=Math.max(...rs.map(r=>r.right)),bottom=Math.max(...rs.map(r=>r.bottom)),b={x,y,width:right-x,height:bottom-y},f={x:x-2,y:y-2,width:right-x+4,height:bottom-y+4};const strips=[{x:f.x,y:f.y,width:f.width,height:2},{x:f.x,y:f.y+f.height-2,width:f.width,height:2},{x:f.x,y:f.y,width:2,height:f.height},{x:f.x+f.width-2,y:f.y,width:2,height:f.height}],over=(a,b)=>a.x<b.x+b.width&&b.x<a.x+a.width&&a.y<b.y+b.height&&b.y<a.y+a.height;const desc=q=>q?{tag:q.tagName,id:q.id||null,className:typeof q.className==='string'?q.className.slice(0,100):null}:null,collisions=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);for(let n=w.nextNode();n;n=w.nextNode()){if(!n.textContent.trim()||['SCRIPT','STYLE'].includes(n.parentElement?.tagName))continue;const r=document.createRange();r.selectNodeContents(n);for(const rect of r.getClientRects()){const q={x:rect.x,y:rect.y,width:rect.width,height:rect.height};if(!strips.some(s=>over(q,s)))continue;const ancestors=[];for(let a=n.parentElement;a&&ancestors.length<8;a=a.parentElement){const st=getComputedStyle(a);ancestors.push({...desc(a),display:st.display,visibility:st.visibility,opacity:st.opacity,pointerEvents:st.pointerEvents,position:st.position,hidden:a.hidden??null,ariaHidden:a.getAttribute('aria-hidden')});}collisions.push({rect:q,ancestors,hit:[.1,.5,.9].map(f=>desc(document.elementFromPoint(q.x+q.width*f,q.y+q.height/2))),textLength:n.textContent.length});}}return{b,f,viewport:{width:innerWidth,height:innerHeight},collisions};});
 const name='page-step-unannotated-desktop.png',png=await page.screenshot({scale:'css',animations:'disabled'});await writeFile(join(out,name),png,{flag:'wx'});captures.push({name,sha256:H(png),bytes:png.length,dimensions:[png.readUInt32BE(16),png.readUInt32BE(20)],evidence});
 assert.equal(outward,0);assert.deepEqual(errors,[]);
 }finally{await context?.close();await browser.close();}
}}finally{await new Promise(r=>server.close(r));}
assert.equal(captures.length,1);await writeFile(join(out,'capture.json'),JSON.stringify({schema:'translator-actual-control-visibility-diagnostic-v1',commit:process.env.GITHUB_SHA,htmlSHA:expected,originalSHA:H(original),syntheticOnly:true,physicalPhone:false,outwardRequests:0,errors:0,verifiedTranslation:false,regionPreviewOnly:false,downloadNotClaimed:true,captures},null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify({captures:captures.length,htmlSHA:expected,syntheticOnly:true}));
