import test from 'node:test';import assert from 'node:assert/strict';
import {fitMixedNativeMember} from '../src/pdf-native-mixed-member-fit.mjs';
const metric=(text,{bold},size)=>({width:size*(/[A-Za-z]/u.test(text)?bold?.63:.48:.8),left:0,right:size*.65,ascent:size*.7,descent:size*.1});
const target='選取「Menu A」再按「Control B」完成設定。',spans=[{start:3,end:9,bold:true,italic:false},{start:13,end:22,bold:true,italic:false}];
const input={target,spans,scopes:[[20,60,160,74],[20,44,160,58]],placements:[{x:20,y:63,size:12},{x:20,y:47,size:12}],measure:metric};
test('typed mixed member preserves every ordered target character and bold occurrence within exact two scopes',()=>{
 const r=fitMixedNativeMember(input);assert.ok(r);assert.equal(r.lines.length,2);assert.equal(r.lines.map(x=>x.localized).join(''),target);
 assert.deepEqual(r.lines.map(x=>x.box),input.scopes);assert.ok(r.size>0&&r.size<=12);assert.equal(r.paintAuthority,false);
 const flags=r.lines.flatMap(q=>q.glyphs.map(g=>[g.text,g.bold]));assert.deepEqual(flags,[...target].map((c,i)=>[c,spans.some(s=>i>=s.start&&i<s.end)]));
 assert.ok(r.lines.every(q=>q.glyphs.every(g=>g.x>=q.box[0]&&g.x+g.advance*r.size/1000<=q.box[2])));
 assert.ok(r.lines.every(q=>!q.localized.includes('Menu')||q.localized.includes('Menu A')));
 assert.ok(r.lines.every(q=>!q.localized.includes('Control')||q.localized.includes('Control B')));
});
test('protected literal spans and complete target cannot be fitted by scope expansion, row swap, or nonpositive size',()=>{
 for(const patch of [{scopes:[[20,60,20,74],[20,44,20,58]]},{spans:[{start:9,end:3,bold:true,italic:false}]},{scopes:input.scopes.toReversed(),placements:input.placements.toReversed()},{placements:input.placements.map(p=>({...p,size:0}))},{measure:()=>({width:100,left:0,right:100,ascent:10,descent:5})},{target:'選取😀'}])assert.equal(fitMixedNativeMember({...input,...patch}),null);
});

import {readFile} from 'node:fs/promises';
import {exactMixedCarrierReadback,mixedCarrierLineReceipt} from '../src/pdf-native-mixed-member-fit.mjs';
test('real legacy owner predicate misses internal spacing and contained wrong width; mixed carrier demands exact ordered advances',async()=>{
 const src=await readFile(new URL('../src/pdf-native-display-replacement.mjs',import.meta.url),'utf8');
 const start=src.indexOf('function carrierOwner('),end=src.indexOf('// Painter exclusions',start);
 const legacy=new Function('flat','number','matrix','range','inside','positivePaintedSize',src.slice(start,end)+'return carrierOwner;')(
  x=>String(x??'').normalize('NFC').replace(/\s+/gu,''),x=>Number.isFinite(x)&&Math.abs(x)<16384,
  ()=>[1,0,0,1],p=>[Math.min(...p.map(x=>x[0])),Math.min(...p.map(x=>x[1])),Math.max(...p.map(x=>x[0])),Math.max(...p.map(x=>x[1]))],
  (a,b,e=0)=>a[0]>=b[0]-e&&a[1]>=b[1]-e&&a[2]<=b[2]+e&&a[3]<=b[3]+e,
  row=>Number.isFinite(row?.placement?.size)&&row.placement.size>0);
 const text='A A 中文A',line={localized:text,placement:{x:20,y:50,size:10},box:[19,47,100,60],glyphs:[]};
 let cursor=20;for(const [i,c] of [...text].entries()){const bold=i===2,advance=c==='A'?(bold?640:480):c===' '?250:900;line.glyphs.push({text:c,bold,italic:false,advance,x:cursor});cursor+=advance*.01;}
 const expected=mixedCarrierLineReceipt(line),tr=[10,0,0,10,20,50];
 assert.ok(expected);assert.equal(expected.width,39);
 const good=[text,tr,expected.width,10];assert.equal(exactMixedCarrierReadback(good,line),true);
 for(const wrong of [['AA 中文A',tr,expected.width,10],['A  A 中文A',tr,expected.width,10],[text,tr,expected.width+1.2,10],[text,tr,expected.width-1.2,10]]){
  assert.equal(legacy(wrong,[line],0),0);assert.equal(exactMixedCarrierReadback(wrong,line),false);
 }
 const bad=structuredClone(line);bad.glyphs[2].advance=480;assert.equal(mixedCarrierLineReceipt(bad),null,'same char in another style cannot reuse width');
 assert.equal(exactMixedCarrierReadback([text,tr,expected.width+.04,10],line),true);
 assert.equal(exactMixedCarrierReadback([text,tr,expected.width+.09,10],line),false);
});

test('actual generated mixed Type3 searchable bytes reopen exact spaces and distinct same-character advances',async()=>{
 const {PDFDocument,PDFName,PDFDict}=await import('pdf-lib'),{getDocument,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const {verifyMixedCarrierOccurrenceReadback}=await import('../src/pdf-native-mixed-primary-carrier.mjs');
 const source=await readFile(new URL('../src/pdf-native-mixed-primary-carrier.mjs',import.meta.url),'utf8'),start=source.indexOf('function attachMixedOccurrenceCarrier('),end=source.indexOf('// Raw independently reopened proof',start);
 assert.ok(start>=0&&end>start);
 const {nativeType3LastCode,nativeType3CodeSpace}=await import('../src/pdf-native-type3-code-range.mjs');
 const attach=new Function('PDFDict','N','hex','nativeType3LastCode','nativeType3CodeSpace',source.slice(start,end)+'return attachMixedOccurrenceCarrier;')(PDFDict,PDFName.of,(v,n)=>v.toString(16).toUpperCase().padStart(n,'0'),nativeType3LastCode,nativeType3CodeSpace);
 const make=(localized,wrongWidth=false)=>{let x=20;return {localized,placement:{x:20,y:50,size:10},box:[19,47,100,60],glyphs:[...localized].map((c,i)=>{
  const bold=i===2,advance=c==='A'?(bold?(wrongWidth?480:640):480):c===' '?250:900,r={text:c,bold,italic:false,advance,x};x+=advance*.01;return r;
 })};};
 const reopen=async line=>{
  const d=await PDFDocument.create(),p=d.addPage([200,100]);p.node.set(PDFName.of('Resources'),d.context.obj({Font:{},ExtGState:{}}));
  const code=attach(d,p,line,0);assert.ok(code);p.node.addContentStream(d.context.register(d.context.flateStream(code)));
  const bytes=await d.save({useObjectStreams:false}),task=getDocument({data:bytes.slice(),isEvalSupported:false,disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS});
  try{const page=await(await task.promise).getPage(1),items=(await page.getTextContent()).items.filter(i=>i.str?.trim());assert.equal(items.length,1);const i=items[0];return {bytes,item:[i.str,i.transform,i.width,i.height]};}finally{await task.destroy();}
 };
 const expected=make('A A 中文A'),good=await reopen(expected),spacing=await reopen(make('AA 中文A')),width=await reopen(make(expected.localized,true));
 assert.equal(mixedCarrierLineReceipt(expected).width,39);assert.equal(good.item[2],39);assert.equal(exactMixedCarrierReadback(good.item,expected),true);
 assert.notEqual(spacing.item[0],good.item[0]);assert.equal(exactMixedCarrierReadback(spacing.item,expected),false);
 assert.equal(width.item[0],good.item[0]);assert.ok(Math.abs(width.item[2]-37.4)<1e-6);assert.equal(exactMixedCarrierReadback(width.item,expected),false);
 assert.equal(await verifyMixedCarrierOccurrenceReadback(good.bytes,1,[expected]),true);
 assert.equal(await verifyMixedCarrierOccurrenceReadback(spacing.bytes,1,[expected]),false);
 assert.equal(await verifyMixedCarrierOccurrenceReadback(width.bytes,1,[expected]),false);
 for(const size of [5,24]){
  const line=structuredClone(expected);line.placement.size=size;line.box=[19,43,190,78];
  let cursor=line.placement.x;for(const glyph of line.glyphs){glyph.x=cursor;cursor+=glyph.advance*size/1000;}
  const actual=await reopen(line);assert.ok(mixedCarrierLineReceipt(line));assert.equal(exactMixedCarrierReadback(actual.item,line),true);assert.equal(await verifyMixedCarrierOccurrenceReadback(actual.bytes,1,[line]),true);
 }

 // Compensating wrong widths are actual carrier codes, not mock readings.
 // Move 160 units from bold A to the regular A; total remains39pt.
 const compensated=structuredClone(expected);compensated.glyphs[0].advance=640;compensated.glyphs[2].advance=480;
 let x=20;for(const g of compensated.glyphs){g.x=x;x+=g.advance*.01;}
 const altered=await reopen(compensated);assert.equal(altered.item[0],good.item[0]);assert.equal(altered.item[2],good.item[2]);
 assert.equal(exactMixedCarrierReadback(altered.item,expected),true,'previous aggregate gate accepted compensated widths');
 assert.equal(await verifyMixedCarrierOccurrenceReadback(altered.bytes,1,[expected]),false,'raw actual code and Widths must match each occurrence');
});

import {proveAtomicPrimaryForegroundPixels,paintAtomicPrimaryForegroundLine} from '../src/pdf-native-mixed-primary-carrier.mjs';
test('exact atomic foreground accepts real interior edge ink without clipping or foreign foreground',()=>{
 // Actual RIT page 7 OffscreenCanvas second row current crop is 1612x52,
 // with eight black pixels at y=50 (old two-pixel interior gate rejected).
 const w=1612,h=52,p=40,W=w+2*p,H=h+2*p;
 const create=()=>new Uint8ClampedArray(W*H*4);
 const ink=(pixels,x,y,r=0,g=0,b=0,a=255)=>pixels.set([r,g,b,a],((y+p)*W+x+p)*4);
 const actual=create();
 for(let x=30;x<38;x++)ink(actual,x,50,0,0,0,40);
 for(let x=30;x<1579;x++)ink(actual,x,8);
 assert.equal(proveAtomicPrimaryForegroundPixels(actual,w,h,p),true,'all actual ink is inside source owner including legitimate near-edge pixels');
 const clipped=actual.slice();ink(clipped,35,h);assert.equal(proveAtomicPrimaryForegroundPixels(clipped,w,h,p),false,'actual out-of-scope ink is never discarded to claim fit');
 const foreign=actual.slice();ink(foreign,100,10,1,0,0);assert.equal(proveAtomicPrimaryForegroundPixels(foreign,w,h,p),false);
 assert.equal(proveAtomicPrimaryForegroundPixels(create(),w,h,p),false,'blank candidate never passes');
 const sparse=create();ink(sparse,0,0);assert.equal(proveAtomicPrimaryForegroundPixels(sparse,w,h,p),true,'foreground geometry uses actual presence, not ink quota');
 const dense=create();for(let y=0;y<h;y++)for(let x=0;x<w;x++)ink(dense,x,y);assert.equal(proveAtomicPrimaryForegroundPixels(dense,w,h,p),true,'geometry does not impose arbitrary ink density');
 assert.equal(proveAtomicPrimaryForegroundPixels(actual,w,h,p+1),false,'malformed raster dimensions rejected');
});
test('atomic foreground helper copies exact crop and does not redraw or scale glyphs',()=>{
 const line={localized:'中',box:[0,0,10,10],glyphs:[{text:'中',bold:false,italic:false,x:1,advance:1000}],placement:{x:1,y:2,size:6}};
 const creates=[];let paints=0,reads=0,copied,foreign=false,outside=false;
 const factory=(w,h)=>{const canvas={width:w,height:h};creates.push(canvas);let guard=Math.ceil(line.placement.size*4);
  const get=(x,y,W,H)=>{reads++;const data=new Uint8ClampedArray(W*H*4);if(x===0&&y===0){const gx=outside?guard-1:guard,gy=guard+39;data[(gy*W+gx)*4+3]=255;if(foreign)data[(gy*W+gx)*4]=1;}else data[(39*W)*4+3]=255;return{data,width:W,height:H};};
  canvas.getContext=()=>({clearRect(){},fillText(){paints++;},getImageData:get,putImageData(v,x,y,dx,dy,dw,dh){copied={v,x,y,dx,dy,dw,dh};}});return canvas;};
 const actual=paintAtomicPrimaryForegroundLine(line,factory);assert.ok(actual);assert.equal(paints,1);assert.equal(reads,1);assert.equal(creates.length,2);assert.deepEqual([actual.width,actual.height,copied.x,copied.y,copied.dx,copied.dy,copied.dw,copied.dh,copied.v.width,copied.v.height],[40,40,-24,-24,24,24,40,40,88,88]);assert.equal(copied.v.data[((24+39)*88+24)*4+3],255);
 outside=true;assert.equal(paintAtomicPrimaryForegroundLine(line,factory),null);outside=false;foreign=true;assert.equal(paintAtomicPrimaryForegroundLine(line,factory),null);
});

test('mixed current owner measures a nearby anchor and each of four source scopes without fixed original coordinate or arbitrary box limit',()=>{
 const a={...input,scopes:[[20,70,160,84],[20,54,160,68],[20,38,160,52],[20,22,160,36]],placements:[{x:19,y:90,size:12},{x:21,y:57,size:12},{x:20,y:41,size:12},{x:21,y:24,size:12}]};
 const r=fitMixedNativeMember(a);assert.ok(r);assert.equal(r.lines.map(q=>q.localized).join(''),a.target);assert.equal(r.paintAuthority,false);assert.equal(r.lines.length,4);
 assert.ok(r.lines[0].placement.y<a.placements[0].y);assert.ok(r.lines.every(q=>q.placement.x>=q.box[0]&&q.placement.y>=q.box[1]&&q.placement.y<=q.box[3]));
});
