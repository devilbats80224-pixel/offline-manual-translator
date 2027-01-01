import assert from 'node:assert/strict';
import {createServer} from 'node:http';import {createReadStream} from 'node:fs';import {readFile} from 'node:fs/promises';import {once} from 'node:events';
import {createHash} from 'node:crypto';import {chromium,webkit,devices,expect} from '@playwright/test';
import {createCanvas,loadImage} from '@napi-rs/canvas';
import {zipSync,unzipSync,strToU8,strFromU8} from 'fflate';
import {encodeBmp,encodeGif,encodeTiff} from '../src/local-image-encode.mjs';
import {decodeBaselineTiff} from '../src/local-tiff-image.mjs';
import {imageDocumentMime} from '../src/image-document-layout.mjs';
import {syntheticEpubArchive} from './epub-document-fixture.mjs';

const profile=process.argv[2]??'desktop',ios=profile==='ios-webkit',sha=x=>createHash('sha256').update(x).digest('hex');
const swatch=(p,w)=>Array.from(p.subarray(((w===640?210:0)*w+608)*4,((w===640?210:0)*w+608)*4+4));
const ownCanvas=()=>{const tiny=createCanvas(80,30),g=tiny.getContext('2d');g.fillStyle='white';g.fillRect(0,0,80,30);g.font='bold 22px Arial';g.fillStyle='black';g.fillText('Wafer',2,23);
 // Authored source in an 8x upsample of a normal glyph shape. This makes
 // JPEG blocks genuinely uniform rather than giving a synthetic opaque red
 // box blanket ownership over unrelated labels.
 const c=createCanvas(640,240),x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(tiny,0,0,640,240);x.fillStyle='#0040c0';x.fillRect(600,200,32,32);return c;};
const source=ownCanvas(),w=source.width,h=source.height,sourcePixels=source.getContext('2d').getImageData(0,0,w,h).data,frame={width:w,height:h,rgba:sourcePixels};
const images=[
 ['png','image/png',source.toBuffer('image/png')],
 ['jpeg','image/jpeg',source.toBuffer('image/jpeg',100)],
 ['webp','image/webp',source.toBuffer('image/webp',100)],
 ['bmp','image/bmp',encodeBmp(frame)],
 ['gif','image/gif',encodeGif([frame])],
 ['tiff','image/tiff',encodeTiff([frame])]
].map(([type,mime,bytes])=>({type,mime,bytes:Buffer.from(bytes)}));
for(const f of images)assert.equal(imageDocumentMime(f.bytes,f.type),f.mime);
const epubOriginal=syntheticEpubArchive();
// Same structural EPUB source fixture/local asset as standalone actual EPUB
// regression, using independently existing approved words only. No fake
// translation target, no remote lookup or model target injection.
epubOriginal['OPS/Text/b.xhtml']=strToU8('<html xmlns="http://www.w3.org/1999/xhtml"><body><p>Wafer</p></body></html>');
epubOriginal['OPS/Text/a.xhtml']=strToU8('<html xmlns="http://www.w3.org/1999/xhtml"><head><link rel="stylesheet" href="../style.css"/></head><body><h1>Wafer</h1><p><strong>Chamber</strong></p><img src="../Images/pic.png" alt="原圖"/><img src="https://blocked.invalid/external.png"/><script>globalThis.epubBadScript=true</script></body></html>');
const epub={type:'epub',mime:'application/epub+zip',bytes:Buffer.from(zipSync(epubOriginal))},fixtures=[...images,epub];
async function reopenImage(bytes,type){
 if(type==='tiff'){const pages=decodeBaselineTiff(bytes);assert.equal(pages.length,1);return pages[0];}
 const f=await loadImage(Buffer.from(bytes)),c=createCanvas(f.width,f.height),g=c.getContext('2d');g.drawImage(f,0,0);return {width:f.width,height:f.height,rgba:g.getImageData(0,0,f.width,f.height).data};
}
const serve=createServer((q,r)=>{if(q.url!=='/'||q.method!=='GET')return r.writeHead(404).end();r.writeHead(200,{'content-type':'text/html;charset=utf-8'});createReadStream(process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html').pipe(r);});
serve.listen(0,'127.0.0.1');await once(serve,'listening');const origin='http://127.0.0.1:'+serve.address().port+'/';
let browser,context,stage='start',which='all';
try{
 browser=await (ios?webkit:chromium).launch(ios?{}:{executablePath:process.env.CHROME_PATH});
 context=await browser.newContext({...ios?devices['iPhone 13']:profile==='android-chromium'?devices['Pixel 7']:{},acceptDownloads:true,serviceWorkers:'block'});
 const outward=[],errors=[];await context.route(/^https?:/u,r=>r.request().isNavigationRequest()&&r.request().url()===origin?r.continue():(outward.push(new URL(r.request().url()).origin),r.abort()));
 await context.addInitScript(()=>{
  Object.defineProperty(navigator,'onLine',{get:()=>false,configurable:true});
  const state=window.__imageDocumentWork={sourceReads:0,epubParses:0,ocr:0,ocrReplies:0,translation:0,targetPaint:0,draw:0,sourceDecode:0};
  const ab=Blob.prototype.arrayBuffer;Blob.prototype.arrayBuffer=function(...args){if(this instanceof File&&this.name.startsWith('synthetic-format.'))state.sourceReads++;return ab.apply(this,args);};
  const parse=DOMParser.prototype.parseFromString;DOMParser.prototype.parseFromString=function(s,type){if(type==='application/xml'&&typeof s==='string'&&(/urn:oasis:names:tc:opendocument:xmlns:container|http:\/\/www\.idpf\.org\/2007\/opf|http:\/\/www\.w3\.org\/1999\/xhtml/u.test(s)))state.epubParses++;return parse.call(this,s,type);};
  const bitmap=globalThis.createImageBitmap;if(typeof bitmap==='function')globalThis.createImageBitmap=function(...args){state.sourceDecode++;return bitmap.apply(this,args);};
  const proto=CanvasRenderingContext2D.prototype;for(const [method,key] of [['fillText','targetPaint'],['drawImage','draw']]){const fn=proto[method];proto[method]=function(...args){state[key]++;return fn.apply(this,args);};}
  const Native=globalThis.Worker;
  // Existing packed known-source test boot isolates model allocation only.
  // OCR worker messages are unmodified; every actual recognition must
  // complete. A real model translation request would be a hard failure.
  globalThis.Worker=new Proxy(Native,{construct(target,args,newTarget){
   const worker=Reflect.construct(target,args,newTarget),post=worker.postMessage;
   worker.postMessage=function(m,...rest){
    if(m?.type==='prepare'){queueMicrotask(()=>worker.dispatchEvent(new MessageEvent('message',{data:{type:'result',id:m.id,value:true}})));return;}
    if(m?.type==='translate'){state.translation++;queueMicrotask(()=>worker.dispatchEvent(new MessageEvent('message',{data:{type:'result',id:m.id,error:'Known source unexpectedly entered model inference'}})));return;}
    if(m?.action==='recognize')state.ocr++;return post.call(this,m,...rest);
   };
   worker.addEventListener('message',({data})=>{if(data?.action==='recognize'&&data?.status==='resolve')state.ocrReplies++;});return worker;
  }});
 });
 const p=await context.newPage();p.on('pageerror',e=>errors.push(e.name));await p.goto(origin,{timeout:60000});
 const input=p.locator('#file'),compare=p.locator('#office-compare-open'),panel=p.locator('#office-compare'),before=p.locator('#office-compare-before'),after=p.locator('#office-compare-after');
 await p.evaluate(()=>{for(const id of ['public-auto','public-sentence-enable']){const el=document.getElementById(id);if(el?.checked){el.checked=false;el.dispatchEvent(new Event('change'));}}});
 const accept=await input.getAttribute('accept');for(const f of fixtures)assert.ok(accept.split(',').includes('.'+f.type));for(const a of ['.jpg','.tif'])assert.ok(accept.split(',').includes(a));
 const names=fixtures.map(f=>'synthetic-format.'+f.type);
 stage='batch-intake-real-local-ocr';await input.setInputFiles(fixtures.map((f,i)=>({name:names[i],mimeType:f.mime,buffer:f.bytes})));
 await p.waitForFunction(n=>document.querySelectorAll('#queue .doc-tab').length===n&&[...document.querySelectorAll('#queue .doc-tab')].every(x=>x.dataset.stage==='ready'&&x.dataset.processing==='ready')&&document.querySelector('#stop').disabled,fixtures.length,{timeout:180000});
 const work=await p.evaluate(()=>({...window.__imageDocumentWork}));assert.equal(work.ocr,images.length,'one actual OCR of each genuine input image');assert.equal(work.ocrReplies,images.length,'each actual local OCR completed');assert.equal(work.sourceReads,fixtures.length,'one actual File byte read per source');assert.equal(work.translation,0);
 for(const [i,f]of fixtures.entries()){
  which=f.type;stage='current-original-and-translated-view';await p.locator('.doc-tab').filter({hasText:names[i]}).click();await compare.click();await panel.waitFor({state:'visible'});
  const receipt=JSON.parse(await panel.getAttribute('data-receipt'));assert.ok(receipt.translatedVisible>0,'actual translated preview must be visibly placed');
  if(profile!=='desktop'){await p.locator('#office-compare-source').click();await expect(before).toBeVisible();await p.locator('#office-compare-target').click();await expect(after).toBeVisible();}
  const targetText=await after.textContent();assert.match(targetText,/晶圓/u);
  let currentFrame;
  if(f.type==='epub'){assert.match(await before.textContent(),/Wafer/u);assert.equal(await after.locator('strong').textContent(),'腔室');assert.equal(await after.locator('img').count(),1);assert.equal(await p.evaluate(()=>Boolean(globalThis.epubBadScript)),false);}
  else{
   assert.equal(receipt.sourcePreserved,true);assert.equal(receipt.completeFrames,true);assert.equal(receipt.frames,1);assert.equal(receipt.translatedUnits,receipt.translatedVisible);
   currentFrame=await panel.evaluate(async e=>{
    const first=e.querySelector('#office-compare-before canvas'),target=e.querySelector('#office-compare-after canvas');if(!first||!target)throw Error('image preview canvases missing');
    const read=c=>{const rgba=c.getContext('2d').getImageData(0,0,c.width,c.height).data;return {width:c.width,height:c.height,rgba};};
    const a=read(first),b=read(target),hash=async x=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',x)),v=>v.toString(16).padStart(2,'0')).join('');
    const swatch=x=>Array.from(x.rgba.subarray((210*x.width+608)*4,(210*x.width+608)*4+4));
    return {w:b.width,h:b.height,sourceSHA:await hash(a.rgba),targetSHA:await hash(b.rgba),sourceSwatch:swatch(a),targetSwatch:swatch(b)};
   });
   assert.equal(currentFrame.w,w);assert.equal(currentFrame.h,h);assert.notEqual(currentFrame.sourceSHA,currentFrame.targetSHA);assert.deepEqual(currentFrame.sourceSwatch,currentFrame.targetSwatch,'unrelated artwork on current target canvas unchanged');
  }
  stage='save-existing-current-preview';const prior=await p.evaluate(()=>({...window.__imageDocumentWork}));await expect(p.locator('#save')).toBeEnabled();
  const downloadPromise=p.waitForEvent('download',{timeout:30000});await p.locator('#save').click();const download=await downloadPromise;
  try{
   assert.equal(download.suggestedFilename().split('.').at(-1).toLowerCase(),f.type);const bytes=await readFile(await download.path());
   if(f.type==='epub'){
    const a=unzipSync(bytes),original=unzipSync(f.bytes);assert.equal(strFromU8(a.mimetype),f.mime);assert.deepEqual(Object.keys(a).sort(),Object.keys(original).sort());for(const name of Object.keys(a).filter(n=>!n.endsWith('.xhtml')))assert.equal(sha(a[name]),sha(original[name]),name);
    assert.match(strFromU8(a['OPS/Text/b.xhtml']),/晶圓/u);assert.match(strFromU8(a['OPS/Text/a.xhtml']),/<strong>腔室<\/strong>/u);
   }else{
    assert.equal(imageDocumentMime(bytes,f.type),f.mime,'genuine same format reopen');const output=await reopenImage(bytes,f.type);assert.equal(output.width,w);assert.equal(output.height,h);
    if(['png','bmp','gif','tiff'].includes(f.type))assert.equal(sha(output.rgba),currentFrame.targetSHA,'lossless output is current visible preview exactly');
    else{const p=swatch(output.rgba,output.width);assert.ok(p[2]>p[1]&&p[2]>p[0],'independent lossy codec reopen preserves blue original artwork');}
   }
   const now=await p.evaluate(()=>({...window.__imageDocumentWork}));for(const key of ['sourceReads','epubParses','ocr','ocrReplies','translation','targetPaint'])assert.equal(now[key],prior[key],key+' repeated during Save');
   assert.equal(await after.textContent(),targetText,'current translated preview remains stable');
  }finally{await download.delete();}
  await p.locator('#office-compare-close').click();console.log(JSON.stringify({profile,format:f.type,realOcr:f.type!=='epub',originalPreview:true,translatedPreview:true,sameFormatOutput:true,actualReopen:true,sourceRereadsAtSave:0,sourceReparseAtSave:0,ocrAtSave:0,targetPaintAtSave:0}));
 }
 assert.deepEqual(outward,[]);assert.deepEqual(errors,[]);console.log(JSON.stringify({profile,formats:fixtures.length,actualReopen:fixtures.length,actualOcr:work.ocr,modelTranslation:0,outward:0,pageErrors:0}));
}catch(error){console.error(JSON.stringify({profile,format:which,stage,expected:'real current source/translation preview, same native codec reopened without duplicate processing',actual:error.name,firstFailure:error.message}));throw error;}
finally{await context?.close();await browser?.close();serve.closeAllConnections();await new Promise(r=>serve.close(r));}
