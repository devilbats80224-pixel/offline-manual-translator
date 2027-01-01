import test from 'node:test';
import assert from 'node:assert/strict';
import {pdfSeparatedFooterNumberPlan} from '../src/pdf-separated-footer-preview.mjs';
const item=(str,x,w,h)=>({str,width:w,height:h,transform:[h,0,0,h,x,38.52],fontName:'f1'});
const n=item('2',307.2,6.672,12),t=item('*Producer® is a registered trademark of Applied Materials, Inc.',331.2,195.292896,9.96);
const run=(i)=>({text:i.str,x:i.transform[4],y:i.transform[5],w:i.width});
const args={page:2,source:n.str+' '+t.str,target:'2 *Producer® 為應用材料公司的註冊商標。',runs:[run(n),run(t)],items:[n,t]};
test('separately binds original page number and original smaller trademark size without moving either',()=>{
 const p=pdfSeparatedFooterNumberPlan(args);assert.equal(p.number,n);assert.equal(p.raw,t);assert.equal(p.box.x,331.2);assert.equal(p.box.h,9.96);assert.equal(p.target,'*Producer® 為應用材料公司的註冊商標。');
});
test('does not infer page label or erase business data; ambiguous geometry or altered brand stays held',()=>{
 for(const change of [{page:3},{target:'3 *Producer® 為應用材料公司的註冊商標。'},{target:'2 其他品牌的註冊商標。'},{items:[n,t,{...t}]},{runs:[run(n),{...run(t),x:307.5}]}])assert.equal(pdfSeparatedFooterNumberPlan({...args,...change}),null);
});

// Direct preview actually records its ordinary source before the row loop.
// The local page ledger must already be initialized, or the real browser
// throws ReferenceError and drops every owner into the legacy PDF fallback.
test('per-page separated footer ledger exists before the first direct recording stage',async()=>{
 const {readFile}=await import('node:fs/promises');const layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');const declaration=layout.indexOf('const separatedFooterRows=new Set();'),use=layout.indexOf('!separatedFooterRows.has(r.ordinal)');assert.ok(declaration>=0&&declaration<use);assert.ok(layout.indexOf('for(const s of pdfPreviewSections(sections,previewPage))')<declaration);
});

test('selected source pixels preserve adjacent caption and require identical host ink',async()=>{
 const {mergeSeparatedFooterSourcePixels}=await import('../src/pdf-separated-footer-preview.mjs');
 const white=[255,255,255,255],black=[0,0,0,255],red=[255,0,0,255],blue=[0,0,255,255];
 const old=new Uint8ClampedArray([...white,...black,...red,...white]),clean=new Uint8ClampedArray([...white,...white,...red,...white]),host=new Uint8ClampedArray([...blue,...black,...red,...white]);
 const q=mergeSeparatedFooterSourcePixels({source:old,clean,host,width:4,height:1,scope:[1,0,2,1]});
 assert.equal(q.changed,1);assert.deepEqual([...q.pixels],[...blue,...white,...red,...white]);
 assert.equal(mergeSeparatedFooterSourcePixels({source:old,clean,host:new Uint8ClampedArray([...white,...blue,...red,...white]),width:4,height:1,scope:[1,0,2,1]}),null);
 assert.equal(mergeSeparatedFooterSourcePixels({source:old,clean:new Uint8ClampedArray([...white,...white,...white,...white]),host,width:4,height:1,scope:[1,0,2,1]}),null);
});

test('nearest below-source vacant slot ignores occupied red-caption band and preserves page bottom',async()=>{
 const {findSeparatedFooterBlankSlot}=await import('../src/pdf-separated-footer-preview.mjs');
 const w=8,h=8,a=new Uint8ClampedArray(w*h*4).fill(255),b=a.slice();
 for(let y=1;y<4;y++)for(let x=2;x<6;x++){let i=(y*w+x)*4;b.set([255,0,0,255],i)}
 assert.deepEqual(findSeparatedFooterBlankSlot({source:a,host:b,width:w,height:h,left:2,right:6,start:1,bottom:8,boxHeight:2}),[2,4,6,6]);
 assert.equal(findSeparatedFooterBlankSlot({source:a,host:b,width:w,height:h,left:2,right:6,start:1,bottom:5,boxHeight:2}),null);
});

test('real PDF.js local source omission retains red outline and moves footer only to adjacent vacancy',async()=>{
 const {PDFDocument,PDFName}=await import('pdf-lib');
 const {createCanvas,DOMMatrix,ImageData,Path2D,GlobalFonts}=await import('@napi-rs/canvas');
 for(const [k,v] of Object.entries({DOMMatrix,ImageData,Path2D}))if(!globalThis[k])globalThis[k]=v;
 const {getDocument,OPS}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const {prepareSeparatedFooterLocalPreview}=await import('../src/pdf-separated-footer-preview.mjs');
 const {readFile}=await import('node:fs/promises'),{fileURLToPath}=await import('node:url');
 assert.ok(GlobalFonts.registerFromPath(fileURLToPath(new URL('../assets/native-reviewed-serif-regular.otf',import.meta.url)),'Noto Sans CJK TC'));
 const fontBytes=await readFile(new URL('../node_modules/pdfjs-dist/standard_fonts/LiberationSans-Regular.ttf',import.meta.url));
 const u=o=>fontBytes.readUInt16BE(o),i=o=>fontBytes.readInt16BE(o),U=o=>fontBytes.readUInt32BE(o);
 const tables=Object.fromEntries(Array.from({length:u(4)},(_,k)=>[fontBytes.toString('ascii',12+k*16,16+k*16),U(20+k*16)]));
 const {head,hhea,hmtx,cmap}=tables,units=u(head+18),metrics=u(hhea+34),fs=n=>Math.round(1000*n/units);
 const cmapRecord=Array.from({length:u(cmap+2)},(_,k)=>cmap+4+k*8).find(k=>u(k)===3&&u(k+2)===1&&u(cmap+U(k+4))===4);
 const map=cmap+U(cmapRecord+4),segments=u(map+6)/2,end=map+14,start=end+segments*2+2,delta=start+segments*2,range=delta+segments*2;
 const glyph=code=>{let k=0;while(k<segments&&code>u(end+k*2))k++;if(k>=segments||code<u(start+k*2))return 0;const x=u(range+k*2),g=x?u(range+k*2+x+2*(code-u(start+k*2))):code;return g?(g+i(delta+k*2))&65535:0;};
 const widths=Array.from({length:143},(_,k)=>fs(u(hmtx+4*Math.min(glyph(k+32),metrics-1))));
 const pdf=await PDFDocument.create(),p=pdf.addPage([612,792]),ctx=pdf.context,N=PDFName.of;
 const descriptor=ctx.register(ctx.obj({Type:'FontDescriptor',FontName:'LiberationSans',Flags:32,FontBBox:[36,38,40,42].map(k=>fs(i(head+k))),ItalicAngle:0,Ascent:fs(i(hhea+4)),Descent:fs(i(hhea+6)),CapHeight:fs(i(hhea+4)),StemV:80,FontFile2:ctx.register(ctx.flateStream(fontBytes,{Length1:fontBytes.length}))}));
 const f=ctx.register(ctx.obj({Type:'Font',Subtype:'TrueType',BaseFont:'LiberationSans',FirstChar:32,LastChar:174,Widths:widths,Encoding:'WinAnsiEncoding',FontDescriptor:descriptor}));
 p.node.set(N('Resources'),ctx.obj({Font:{F1:f}}));
 p.node.set(N('Contents'),ctx.register(ctx.flateStream('BT /F1 12 Tf 1 0 0 1 307.2 38.52 Tm (1) Tj ET\nBT /F1 9.96 Tf 1 0 0 1 331.2 38.52 Tm (*Producer\\256 is a registered trademark of Applied Materials, Inc.) Tj ET\n1 0 0 RG 1 w 180 28 260 29 re S\n0 0 0 rg BT /F1 10 Tf 1 0 0 1 188 47 Tm (Fig 3: adjacent figure caption) Tj ET')));
 const task=getDocument({data:await pdf.save(),disableFontFace:true,useSystemFonts:true});
 try{
  const doc=await task.promise,page=await doc.getPage(1),list=await page.getOperatorList(),items=(await page.getTextContent()).items;
  const n=items.find(i=>i.str==='1'),tail=items.find(i=>i.str===t.str),plan=pdfSeparatedFooterNumberPlan({page:1,source:'1 '+tail.str,target:'1 *Producer® 為應用材料公司的註冊商標。',runs:[run(n),run(tail)],items});
  assert.ok(plan);
  for(const scale of [1.5,2.2]){
  const vp=page.getViewport({scale}),b=plan.box,[x,y]=vp.convertToViewportPoint(b.x,b.y+b.h*.88),[X]=vp.convertToViewportPoint(b.x+b.w,b.y-b.h*.22);
  const l=Math.floor(x)-2,t0=Math.floor(y)-2,r=Math.ceil(X)+2,bottom=Math.ceil(vp.height)-3,w=r-l,h=bottom-t0;
  const tile=createCanvas(w,h),g=tile.getContext('2d',{alpha:true,colorSpace:'srgb',willReadFrequently:true});
  await page.render({canvas:tile,canvasContext:g,viewport:vp,transform:[1,0,0,1,-l,-t0],background:'white'}).promise;
  const before=createCanvas(Math.ceil(vp.width),Math.ceil(vp.height)),after=createCanvas(before.width,before.height),bc=before.getContext('2d');
  bc.fillStyle='#fff';bc.fillRect(0,0,before.width,before.height);const original=g.getImageData(0,0,w,h);bc.putImageData(original,l,t0);
  const target=after.getContext('2d');target.drawImage(before,0,0);
  const result=await prepareSeparatedFooterLocalPreview({plan,page,list,OPS,before,target,viewport:vp,current:()=>true,createCanvas});assert.ok(result);
  assert.equal(result.boxes.length,2);assert.ok(result.bounds[1][3]<28);
  // Independent authored reference: this fixture's one trademark SHOW ends
  // its own BT/ET, so skipping it cannot alter a subsequent text advance.
  const selected=list.fnArray.flatMap((op,i)=>op===OPS.showText&&list.argsArray[i][0].map(g=>typeof g==='number'?'':g.unicode).join('')===tail.str?[i]:[]);assert.equal(selected.length,1);
  const cleanTile=createCanvas(w,h),cleanContext=cleanTile.getContext('2d',{alpha:true,colorSpace:'srgb',willReadFrequently:true});
  await page.render({canvas:cleanTile,canvasContext:cleanContext,viewport:vp,transform:[1,0,0,1,-l,-t0],background:'white',operationsFilter:index=>index!==selected[0]}).promise;
  const out=result.imageData.data,clean=cleanContext.getImageData(0,0,w,h).data;let red=0,diff=0;
  const [a,b0,c,e]=result.boxes[1];
  for(let i=0;i<out.length;i+=4){const x=l+(i/4)%w,y=t0+Math.floor(i/4/w);if(clean[i]>180&&clean[i+1]<100&&clean[i+2]<100){red++;assert.deepEqual([...out.subarray(i,i+4)],[...clean.subarray(i,i+4)]);}
   if(x<a||x>=c||y<b0||y>=e)assert.deepEqual([...out.subarray(i,i+4)],[...clean.subarray(i,i+4)]);
   if(out.subarray(i,i+4).some((v,j)=>v!==original.data[i+j]))diff++;}
  assert.ok(red>0&&diff>50,JSON.stringify({red,diff}));
  assert.equal(await prepareSeparatedFooterLocalPreview({plan,page,list,OPS,before,target,viewport:vp,current:()=>false,createCanvas}),null);
  }
 }finally{await task.destroy();}
});
