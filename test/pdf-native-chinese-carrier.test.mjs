import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {PDFDocument,PDFName,StandardFonts,rgb} from 'pdf-lib';
import {stageNativeCjkCarrier} from '../src/pdf-native-chinese-carrier.mjs';
const N=PDFName.of,sha=b=>createHash('sha256').update(b).digest('hex');
const raw='BT /Courier 10 Tf 1 0 0 1 10 45 Tm (BEFORE) Tj [-1000] TJ ET\n31 43 10 .5 re n\nBT /Courier 10 Tf 1 0 0 1 10 23 Tm (AFTER) Tj ET\n';
const opts={pageNumber:1,underline:[31,43,41,43.5],box:[30,40,90,58],localized:'中文確認',placement:{x:42,y:45,size:10},measure:()=>1};
async function generate(extra=''){
 const doc=await PDFDocument.create(),p=doc.addPage([120,85]),f=await doc.embedFont(StandardFonts.Courier);
 p.node.setFontDictionary(N('Courier'),f.ref);
 const stream=doc.context.register(doc.context.flateStream(raw+extra));p.node.addContentStream(stream);
 p.drawRectangle({x:42,y:44,width:35,height:10,color:rgb(.25,.5,.6)});
 const visiblePdf=await doc.save({useObjectStreams:false});
 return {...opts,visiblePdf,visibleSha:sha(visiblePdf),omissionDecodedSha:sha(raw+extra)};
}
test('scoped Unicode is extracted in native order from reopened output while the visible rendition is unchanged',async t=>{
 const {getDocument}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 let canvas;try{canvas=await import('@napi-rs/canvas');}catch{t.skip('PDF.js installed without optional native canvas');return;}
 const {fileURLToPath}=await import('node:url');
 const input=await generate(),out=await stageNativeCjkCarrier(input);assert.ok(out);
 async function read(bytes){
  const doc=getDocument({data:bytes.slice(),standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url))});
  try{
   const p=await(await doc.promise).getPage(1),viewport=p.getViewport({scale:2}),c=canvas.createCanvas(viewport.width,viewport.height);
   await p.render({canvas:c,viewport,background:'white'}).promise;
   return {rgb:sha(c.getContext('2d').getImageData(0,0,c.width,c.height).data),
    text:(await p.getTextContent()).items.map(i=>i.str).filter(x=>x.trim()).join(' ')};
  }finally{await doc.destroy();}
 }
 const before=await read(input.visiblePdf),after=await read(out);
 assert.equal(before.rgb,after.rgb);assert.equal(before.text,'BEFORE AFTER');assert.equal(after.text,'BEFORE 中文確認 AFTER');
});
test('nonunique anchor, mismatched stream, displaced or unfit text are rejected',async()=>{
 const ok=await generate(),twice=await generate(raw);
 assert.ok(await stageNativeCjkCarrier(ok));
 assert.equal(await stageNativeCjkCarrier(twice),null);
 assert.equal(await stageNativeCjkCarrier({...ok,omissionDecodedSha:'0'.repeat(64)}),null);
 assert.equal(await stageNativeCjkCarrier({...ok,placement:{x:85,y:45,size:17}}),null);
 assert.equal(await stageNativeCjkCarrier({...ok,measure:()=>0}),null);
});

test('fresh local canvas paints based on typed text, with no extra or irrelevant marked segments',async t=>{
 const {paintNativeCjkCandidate}=await import('../src/pdf-native-chinese-carrier.mjs');
 let canvas;try{canvas=await import('@napi-rs/canvas');}catch{t.skip('PDF.js installed without optional native canvas');return;}
 const input=await generate(),createCanvas=(w,h)=>{
  const c=canvas.createCanvas(w,h);c.toBlob=f=>void c.encode('png').then(x=>f(new Blob([x],{type:'image/png'})));return c;
 };
 const args={omissionPdf:input.visiblePdf,omissionSha:input.visibleSha,pageNumber:1,box:input.box,localized:input.localized,
  placement:input.placement,segments:[{text:input.localized,role:'body'}],createCanvas};
 const drawn=await paintNativeCjkCandidate(args);assert.ok(drawn);assert.notEqual(sha(drawn.visiblePdf),input.visibleSha);
 assert.equal(await paintNativeCjkCandidate({...args,segments:[{text:input.localized+' HIDDEN',role:'body'}]}),null);
 assert.equal(await paintNativeCjkCandidate({...args,segments:[{text:input.localized,role:'markedSku'}]}),null);
 assert.equal(await paintNativeCjkCandidate({...args,box:[42,42,44,48]}),null);
});

test('a different render font fits the same guarded source box by measured geometry without a source-relative floor',async()=>{
 const {fitNativeCjkRow}=await import('../src/pdf-native-chinese-carrier.mjs');
 const c={font:'',measureText(s){const size=Number(this.font.split('px')[0]);return {width:s.length*size*.96,
  actualBoundingBoxLeft:0,actualBoundingBoxRight:s.length*size*.96,actualBoundingBoxAscent:size*.7,actualBoundingBoxDescent:size*.1};}};
 const input={context:c,width:176,height:80,left:4,baseline:48,size:11.2,localized:'內容短句',
  parts:[{role:'body',text:'內容短句'}]};
 const fit=fitNativeCjkRow(input);
 assert.ok(fit?.size<11.2);
 assert.equal(fit.line[0].left,4);
 assert.ok(fit.line[0].left+fit.line[0].width<=175);
 const narrower=fitNativeCjkRow({...input,width:140});assert.ok(narrower?.size<9.856);assert.ok(narrower.line[0].left+narrower.line[0].width<=139);
 const short=fitNativeCjkRow({...input,baseline:8});assert.ok(short?.size<8);assert.equal(fitNativeCjkRow({...input,baseline:0}),null);
 const large=fitNativeCjkRow({...input,size:22,width:400,height:120,baseline:80});assert.ok(large?.size>18);
});

test('opaque patch opt-in refuses when backing proof fails and never opens the ordinary PNG route',async t=>{
 const {paintNativeCjkCandidate}=await import('../src/pdf-native-chinese-carrier.mjs');
 let canvas;try{canvas=await import('@napi-rs/canvas');}catch{t.skip('PDF.js installed without optional native canvas');return;}
 const input=await generate();let checked=0,pngCalls=0;
 const output=await paintNativeCjkCandidate({omissionPdf:input.visiblePdf,omissionSha:input.visibleSha,
  pageNumber:1,box:input.box,localized:input.localized,placement:input.placement,segments:[{text:input.localized,role:'body'}],
  createCanvas(w,h){const c=canvas.createCanvas(w,h);c.toBlob=()=>{pngCalls++;throw Error('opaque proof decline may not fall back');};return c;},
  async writeOpaque(foreground){assert.ok(foreground.rgba.some(v=>v>0));checked++;return null;}});
 assert.equal(output,null);assert.equal(checked,1);assert.equal(pngCalls,0);
});

test('display-oriented carrier native text is extracted at the rotated source origin only',async()=>{
 const {appendDisplayScopedPageCarriers}=await import('../src/pdf-native-chinese-carrier.mjs');
 const {getDocument}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const {degrees}=await import('pdf-lib');
 const pdf=await PDFDocument.create(),p=pdf.addPage([180,300]),font=await pdf.embedFont(StandardFonts.Courier);
 p.setRotation(degrees(90));p.node.setFontDictionary(N('Courier'),font.ref);
 p.node.set(N('Contents'),pdf.context.register(pdf.context.flateStream('BT /Courier 12 Tf 0 1 -1 0 90 110 Tm (KEEP) Tj ET')));
 const visiblePdf=await pdf.save({useObjectStreams:false}),rows=[{box:[78,19,94,107],localized:'中文確認',placement:{x:90,y:20,size:10},measure:()=>1}];
 const args={visiblePdf,visibleSha:sha(visiblePdf),pageNumber:1,displayRotation:90,rows};
 const out=await appendDisplayScopedPageCarriers(args);assert.ok(out);
 assert.equal(await appendDisplayScopedPageCarriers({...args,displayRotation:180}),null);
 assert.equal(await appendDisplayScopedPageCarriers({...args,rows:[{...rows[0],placement:{x:97,y:20,size:10}}]}),null);
 const task=getDocument({data:out});try{
  const page=await(await task.promise).getPage(1),items=(await page.getTextContent()).items;
  const c=items.find(v=>v.str==='中文確認');assert.ok(c);assert.deepEqual(c.transform.map(x=>Math.round(x)),[0,10,-10,0,90,20]);
  const keep=items.find(v=>v.str==='KEEP');assert.ok(keep);assert.equal(keep.transform[4],90);assert.equal(keep.transform[5],110);
 }finally{await task.destroy();}
});

test('display-native transparent foreground and carrier share exact content, font metrics, anchor and rotation',async t=>{
 const {paintDisplayNativeCjkCandidate,appendDisplayScopedPageCarriers}=await import('../src/pdf-native-chinese-carrier.mjs');
 let canvas;try{canvas=await import('@napi-rs/canvas');}catch{t.skip('PDF.js installed without optional native canvas');return;}
 const {degrees}=await import('pdf-lib'),pdf=await PDFDocument.create(),p=pdf.addPage([180,300]),font=await pdf.embedFont(StandardFonts.Courier);
 p.setRotation(degrees(90));p.node.setFontDictionary(N('Courier'),font.ref);
 p.node.set(N('Contents'),pdf.context.register(pdf.context.flateStream('BT /Courier 12 Tf 0 1 -1 0 90 110 Tm (KEEP) Tj ET')));
 const omissionPdf=await pdf.save({useObjectStreams:false}),localized='中文確認',placement={x:90,y:20,size:12},box=[76,18,95,107];
 const createCanvas=(w,h)=>{const c=canvas.createCanvas(w,h);c.toBlob=f=>void c.encode('png').then(x=>f(new Blob([x],{type:'image/png'})));return c;};
 const args={omissionPdf,omissionSha:sha(omissionPdf),pageNumber:1,displayRotation:90,rows:[{box,localized,placement,ink:'#000000',traits:{bold:false,italic:false},createCanvas}]};
 const proof=await paintDisplayNativeCjkCandidate(args);assert.ok(proof);assert.notEqual(sha(proof.visiblePdf),sha(omissionPdf));
 assert.equal(proof.rows[0].localized,localized);assert.equal(proof.rows[0].placement.x,placement.x);assert.equal(proof.rows[0].placement.y,placement.y);
 assert.ok(proof.rows[0].placement.size>=6&&proof.rows[0].placement.size<=12);
 const final=await appendDisplayScopedPageCarriers({visiblePdf:proof.visiblePdf,visibleSha:sha(proof.visiblePdf),pageNumber:1,displayRotation:90,rows:proof.rows});
 assert.ok(final);assert.equal(await paintDisplayNativeCjkCandidate({...args,displayRotation:270}),null);
});

test('source-protected display proves actual boundary ink without clipping, retries only target paint and rejects protected collision',async t=>{
 const {paintDisplayNativeCjkCandidate,appendDisplayScopedPageCarriers}=await import('../src/pdf-native-chinese-carrier.mjs');
 let canvas;try{canvas=await import('@napi-rs/canvas');}catch{t.skip('PDF.js installed without optional native canvas');return;}
 const pdf=await PDFDocument.create();pdf.addPage([180,100]);const omissionPdf=await pdf.save(),localized='中文確認',box=[10,10,90,30],width=320,height=80,placement={x:12,y:17,size:11};
 // Synthetic antialias seam: actual ink differs from the measured nominal
 // box. The first optical cell is still genuinely inside the source owner.
 // A padded proof must reject an escaped or protected pixel rather than
 // clip it away. All ordinary glyphs and PNG encoding remain actual canvas.
 const actual=async(mode,inkExclusion=[])=>{
  let targetPaints=0;const stages=[],createCanvas=(w,h)=>{const c=canvas.createCanvas(w,h),g=c.getContext('2d'),fill=g.fillText.bind(g);g.fillText=(text,x,y,...rest)=>{
   fill(text,x,y,...rest);if(text!==localized)return;targetPaints++;
   const gx=(w-width)/2,gy=(h-height)/2;
   const px=mode==='outside'?-1:mode==='retry'&&targetPaints===1?-1:1;
   g.fillRect(gx+px,gy+Math.floor(height/2),1,1);
  };c.toBlob=f=>void c.encode('png').then(x=>f(new Blob([x],{type:'image/png'})));return c;};
  const result=await paintDisplayNativeCjkCandidate({omissionPdf,omissionSha:sha(omissionPdf),pageNumber:1,displayRotation:0,rows:[{box,localized,placement,ink:'#000000',traits:{bold:false,italic:false},createCanvas,inkExclusion}],onStage:s=>stages.push(s)});
  return {result,stages,targetPaints};
 };
 const edge=await actual('inside');assert.ok(edge.result,'fully proven actual interior ink is not a refusal solely for an old 2-cell margin');
 assert.equal(edge.targetPaints,1);assert.deepEqual(edge.result.rows[0].box,box);
 const retry=await actual('retry');assert.ok(retry.result,'a refused realized target fit must try another geometrically valid candidate');assert.ok(retry.targetPaints>1);
 assert.ok(await appendDisplayScopedPageCarriers({visiblePdf:retry.result.visiblePdf,visibleSha:sha(retry.result.visiblePdf),pageNumber:1,displayRotation:0,rows:retry.result.rows}));
 const outside=await actual('outside');assert.equal(outside.result,null);assert.ok(outside.stages.includes('visible-ink-boundary'));
 const protectedInk=await actual('inside',[[10,19.5,10.5,20.5]]);assert.equal(protectedInk.result,null);assert.ok(protectedInk.stages.includes('visible-ink-boundary'));
});

test('exact approved Fo13 p5 two target rows use genuine protected-aware geometry and searchable carriers',async t=>{
 const {paintDisplayNativeCjkCandidate,appendDisplayScopedPageCarriers}=await import('../src/pdf-native-chinese-carrier.mjs');
 const {fo13CanonicalTarget,fo13TargetParts,fo13NativeScopes,fo13RasterBounds,fo13NativeEdition,fo13LineHashes,bindFo13ProtectedTileGeometry,fo13ProtectedTileGeometryCurrent}=await import('../src/public-fo13-native-binding.mjs');
 const {roundedFo13InkExclusions}=await import('../src/pdf-native-display-replacement.mjs');
 const {default:pack}=await import('../src/reviewed-accepted-page-associations.json',{with:{type:'json'}});
 let canvas;try{canvas=await import('@napi-rs/canvas');}catch{t.skip('PDF.js installed without optional native canvas');return;}
 const pdf=await PDFDocument.create();for(let i=0;i<6;i++)pdf.addPage([612,792]);const omissionPdf=await pdf.save(),target=pack.pairs.find(p=>p.targetSHA===fo13CanonicalTarget).translation,parts=fo13TargetParts(target),orig=[[117.02351999999982,488.8704],[117.03455999999971,475.90944]];
 const view=k=>({scale:k,rotation:0,viewBox:[0,0,612,792],transform:[k,0,0,-k,0,792*k],width:612*k,height:792*k});
 const createCanvas=(w,h)=>{const c=canvas.createCanvas(w,h);c.toBlob=f=>void c.encode('png').then(x=>f(new Blob([x],{type:'image/png'})));return c;};
 const sourceLines=['Finally Utilize an N2 gun to blow into the inlet and outlet of the RPS unit for','approximately 3-5 minutes to ensure comprehensive drying.'];assert.deepEqual(sourceLines.map(sha),fo13LineHashes);
 const rows=parts.map((localized,i)=>{const box=fo13NativeScopes[i].slice(),row={box,original:sourceLines[i],localized,placement:{x:orig[i][0]+.75,y:orig[i][1],size:11.04},ink:'#000000',traits:{bold:false,italic:false},createCanvas,inkExclusion:roundedFo13InkExclusions(fo13RasterBounds,box,[view(1),view(1.5)])};const token=bindFo13ProtectedTileGeometry(row,{edition:fo13NativeEdition,page:5});assert.ok(token);assert.equal(bindFo13ProtectedTileGeometry(row,{edition:'0'.repeat(64),page:5}),null);assert.equal(bindFo13ProtectedTileGeometry({...row,original:'unrelated'},{edition:fo13NativeEdition,page:5}),null);return {...row,fo13ProtectedTileGeometry:token};});
 const args={omissionPdf,omissionSha:sha(omissionPdf),pageNumber:5,displayRotation:0,rows},proof=await paintDisplayNativeCjkCandidate(args);assert.ok(proof);assert.equal(proof.rows.length,2);
 assert.equal(sha(proof.rows.map(r=>r.localized).join(' ')),fo13CanonicalTarget);assert.deepEqual(proof.rows.map(r=>r.box),fo13NativeScopes);assert.equal(proof.rows[1].placement.x,rows[1].placement.x);
 // The source baseline is a preference rather than an artificial movement
 // limit. The nearby image's proven border still cannot receive any ink.
 const second=proof.rows[1].placement;assert.ok(second.y>=fo13NativeScopes[1][1]&&second.y<=fo13NativeScopes[1][3]);
 const final=await appendDisplayScopedPageCarriers({visiblePdf:proof.visiblePdf,visibleSha:sha(proof.visiblePdf),pageNumber:5,displayRotation:0,rows:proof.rows});assert.ok(final);
 const {getDocument}=await import('pdfjs-dist/legacy/build/pdf.mjs');const task=getDocument({data:final.slice(),disableFontFace:true,useSystemFonts:false,isEvalSupported:false});try{const p=await(await task.promise).getPage(5),text=await p.getTextContent();assert.deepEqual(text.items.map(r=>r.str).filter(Boolean),parts);}finally{await task.destroy();}
 assert.ok(fo13ProtectedTileGeometryCurrent(rows[1]));
 for(const bad of [{...rows[1],inkExclusion:[rows[1].box.slice()]},{...rows[1],inkExclusion:[],placement:{...rows[1].placement,y:rows[1].box[1]+.1}},{...rows[1],fo13ProtectedTileGeometry:rows[0].fo13ProtectedTileGeometry}]){assert.equal(fo13ProtectedTileGeometryCurrent(bad),false);assert.equal(await paintDisplayNativeCjkCandidate({...args,rows:[rows[0],bad]}),null);}
});

test('native searchable carrier keeps complete long current rows and actual Type3 code inventory beyond old 96 limit',async()=>{
 const {appendDisplayScopedPageCarriers}=await import('../src/pdf-native-chinese-carrier.mjs'),{getDocument}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const d=await PDFDocument.create(),p=d.addPage([1000,150]);p.node.set(N('Resources'),d.context.obj({Font:{}}));
 p.node.set(N('Contents'),d.context.obj([d.context.register(d.context.flateStream('q Q'))]));
 const visiblePdf=await d.save(),localized=Array.from({length:120},(_,i)=>String.fromCharCode(0x4e00+i)).join(''),box=[20,20,950,120];
 const out=await appendDisplayScopedPageCarriers({visiblePdf,visibleSha:sha(visiblePdf),pageNumber:1,displayRotation:0,rows:[{box,localized,placement:{x:25,y:60,size:6},measure:()=>1}]});
 assert.ok(out);
 const job=getDocument({data:out.slice(),disableFontFace:true,useSystemFonts:false});try{const page=await(await job.promise).getPage(1);const text=(await page.getTextContent()).items.map(v=>v.str).join('');assert.equal(text,localized);}finally{await job.destroy();}
});
