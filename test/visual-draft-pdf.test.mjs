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

test('sparse current visual replaces exactly one native page, retaining other actual native page pixels and selectable text',async()=>{
 const {composeCurrentVisualDraftPdf}=await import('../src/visual-draft-pdf.mjs'),{StandardFonts,rgb,degrees,PDFName}=await import('pdf-lib');
 const original=await PDFDocument.create(),font=await original.embedFont(StandardFonts.Helvetica),labels=['KEEP NATIVE FIRST','OLD REPLACED ENGLISH','KEEP NATIVE THIRD'];
 for(let i=0;i<3;i++){const p=original.addPage([300,400]);p.setRotation(degrees(i===1?90:0));p.drawRectangle({x:20,y:20,width:40,height:20,color:rgb(.2,.5,.7)});p.drawText(labels[i],{x:40,y:300,size:20,font});}
 const bytes=await original.save(),sourceSHA='a'.repeat(64),nativeBase={bytes,sha:H(bytes),sourceSHA,pageCount:3,current:()=>true},f={...frame(90),page:2},args={frames:[f],sourceSHA,current:()=>true,nativeBase};
 const r=await composeCurrentVisualDraftPdf(args);assert.ok(r);assert.equal(r.mixedVisualDraft,true);assert.equal(r.saveVerified,false);assert.equal(r.pageCount,3);assert.deepEqual(r.nativePages,[1,3]);assert.deepEqual(r.visualPages,[2]);
 const inspect=async data=>{const task=getDocument({data:new Uint8Array(data),verbosity:VerbosityLevel.ERRORS}),d=await task.promise;try{const out=[];for(let i=1;i<=d.numPages;i++){const p=await d.getPage(i),view=p.getViewport({scale:1}),c=createCanvas(view.width,view.height);await p.render({canvas:c,viewport:view,background:'white'}).promise;out.push({text:(await p.getTextContent()).items.map(q=>q.str).join(''),pixels:H(c.getContext('2d').getImageData(0,0,c.width,c.height).data),view:[view.width,view.height,p.rotate]});}return out;}finally{await task.destroy();}};
 const a=await inspect(bytes),b=await inspect(r.bytes);assert.equal(b.length,3);assert.deepEqual(b[0],a[0]);assert.deepEqual(b[2],a[2]);assert.deepEqual(b[1].view,a[1].view);assert.match(b[1].text,/耐酸手套 25片/u);assert.doesNotMatch(b[1].text,/OLD REPLACED ENGLISH/u);
 const v=await inspect((await composeCurrentVisualDraftPdf({frames:[{...f,page:1}],sourceSHA,current:()=>true})).bytes);assert.deepEqual(b[1],v[0]);
 for(const change of [{sha:'f'.repeat(64)},{pageCount:2},{sourceSHA:'b'.repeat(64)},{current:()=>false}])assert.equal(await composeCurrentVisualDraftPdf({...args,nativeBase:{...nativeBase,...change}}),null);
 for(const frames of [[f,f],[{...f,page:4}],[{...f,width:301}],[{...f,rotation:0}]])assert.equal(await composeCurrentVisualDraftPdf({...args,frames}),null);
 // Inter-page annotation would carry a reference to the replaced native page.
 const p=original.getPage(0),annotation=original.context.register(original.context.obj({Type:'Annot',Subtype:'Link',Rect:[1,1,2,2],Dest:[original.getPage(1).ref,PDFName.of('Fit')]}));p.node.set(PDFName.of('Annots'),original.context.obj([annotation]));const linked=await original.save();assert.equal(await composeCurrentVisualDraftPdf({...args,nativeBase:{...nativeBase,bytes:linked,sha:H(linked)}}),null);
});
test('explicit visual draft on actual last page of more than 2048 pages retains every other original page and no false Save proof',async()=>{
 const {composeCurrentVisualDraftPdf}=await import('../src/visual-draft-pdf.mjs'),count=2049,base=await PDFDocument.create();
 for(let n=1;n<=count;n++)base.addPage([300,400]);
 const bytes=await base.save(),sourceSHA=H(bytes),f={...frame(),page:count},nativeBase={bytes,sha:H(bytes),sourceSHA,pageCount:count,current:()=>true};
 const result=await composeCurrentVisualDraftPdf({frames:[f],sourceSHA,current:()=>true,nativeBase});assert.ok(result);assert.equal(result.pageCount,count);assert.equal(result.saveVerified,false);assert.equal(result.nativePages.length,count-1);assert.deepEqual(result.visualPages,[count]);
 const reopened=await PDFDocument.load(result.bytes);assert.equal(reopened.getPageCount(),count);
});
test('visual draft keeps long complete searchable translation with all original owner boxes beyond old 8000/64 gates',async()=>{
 const {composeCurrentVisualDraftPdf}=await import('../src/visual-draft-pdf.mjs'),f=frame(),row=f.rows[0],long='甲乙'.repeat(4001);
 f.rows=[{...row,translation:long,boxes:Array.from({length:65},()=>[25,35,170,56])}];
 const r=await composeCurrentVisualDraftPdf({frames:[f],sourceSHA:'a'.repeat(64),current:()=>true});assert.ok(r);assert.equal(r.selectableRows,1);assert.equal(r.saveVerified,false);
 const task=getDocument({data:new Uint8Array(r.bytes),verbosity:VerbosityLevel.ERRORS});try{const d=await task.promise,p=await d.getPage(1),text=(await p.getTextContent()).items.map(x=>x.str??'').join('');assert.equal(text.replace(/\s/gu,''),long);}finally{await task.destroy();}
});
