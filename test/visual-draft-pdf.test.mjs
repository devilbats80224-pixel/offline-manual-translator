import test from 'node:test';import assert from 'node:assert/strict';
import {createCanvas} from '@napi-rs/canvas';import {createHash} from 'node:crypto';import {PDFDocument} from 'pdf-lib';
import {getDocument,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
function frame(rotation=0){const w=300,h=400,pw=rotation%180?h:w,ph=rotation%180?w:h,c=createCanvas(pw,ph),ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,pw,ph);ctx.fillStyle='#c22222';ctx.fillRect(5,10,20,21);const png=new Uint8Array(c.toBuffer('image/png'));return {page:1,width:w,height:h,rotation,canvasWidth:pw,canvasHeight:ph,png,pngSHA:H(png),rows:[{rowId:0,source:'OLD REPLACED ENGLISH',translation:'耐酸手套 25片',boxes:[[25,35,170,56]]},{rowId:1,source:'RETAINED 12V',translation:'RETAINED 12V',boxes:[[25,75,150,92]]}],current:()=>true};}
test('draft PDF carries the actual page image and searchable visible target, never replaced source text or certified Save authority',async()=>{
 const {composeCurrentVisualDraftPdf}=await import('../src/visual-draft-pdf.mjs');
 for(const rotation of [0,90,180,270]){const f=frame(rotation),r=await composeCurrentVisualDraftPdf({frames:[f],sourceSHA:'a'.repeat(64),current:()=>true});assert.ok(r);assert.equal(r.saveVerified,false);assert.equal(r.visualDraft,true);assert.equal(r.selectableRows,2);
 const pdf=await PDFDocument.load(r.bytes);assert.equal(pdf.getPageCount(),1);assert.deepEqual(pdf.getPage(0).getSize(),{width:300,height:400});assert.equal(pdf.getPage(0).getRotation().angle,rotation);
 const task=getDocument({data:new Uint8Array(r.bytes),verbosity:VerbosityLevel.ERRORS}),doc=await task.promise;try{const p=await doc.getPage(1),raw=await p.getTextContent(),text=raw.items.map(x=>x.str).join('');assert.ok(text.includes('耐酸手套 25片'),text);assert.ok(text.includes('RETAINED 12V'),text);assert.ok(!text.includes('OLD REPLACED ENGLISH'));const viewport=p.getViewport({scale:1}),c=createCanvas(viewport.width,viewport.height);await p.render({canvas:c,viewport,background:'white'}).promise;const z=c.getContext('2d');assert.deepEqual([...z.getImageData(10,15,1,1).data],[194,34,34,255]);assert.deepEqual([...z.getImageData(30,40,1,1).data],[255,255,255,255]);}finally{await task.destroy();}
 }
});
test('stale, malformed, repeated page or mutated exact raster is never exported as a valid visual draft',async()=>{
 const {composeCurrentVisualDraftPdf}=await import('../src/visual-draft-pdf.mjs'),f=frame(),args={frames:[f],sourceSHA:'a'.repeat(64),current:()=>true};
 assert.equal(await composeCurrentVisualDraftPdf({...args,current:()=>false}),null);assert.equal(await composeCurrentVisualDraftPdf({...args,frames:[{...f,current:()=>false}]}),null);
 assert.equal(await composeCurrentVisualDraftPdf({...args,frames:[f,f]}),null);assert.equal(await composeCurrentVisualDraftPdf({...args,frames:[{...f,pngSHA:'f'.repeat(64)}]}),null);assert.equal(await composeCurrentVisualDraftPdf({...args,frames:[{...f,rotation:45}]}),null);
 const mutated={...f,png:f.png.slice()};mutated.png[20]^=1;assert.equal(await composeCurrentVisualDraftPdf({...args,frames:[mutated]}),null);
});
