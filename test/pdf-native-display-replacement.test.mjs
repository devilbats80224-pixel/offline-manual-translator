import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {PDFDocument,PDFName,StandardFonts,degrees} from 'pdf-lib';
import {createCanvas as canvas} from '@napi-rs/canvas';
import {getDocument,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {prepareDisplayNativePageReplacement} from '../src/pdf-native-display-replacement.mjs';
const N=PDFName.of,sha=b=>createHash('sha256').update(b).digest('hex');
const open=data=>getDocument({data,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),disableFontFace:true,useSystemFonts:false,isEvalSupported:false});
function createCanvas(w,h){const c=canvas(w,h);c.toBlob=f=>void c.encode('png').then(b=>f(new Blob([b],{type:'image/png'})));return c;}
async function sourceFixture(duplicate=false){
 const doc=await PDFDocument.create(),page=doc.addPage([180,300]),f=await doc.embedFont(StandardFonts.Courier);
 page.setCropBox(10,15,160,260);page.setRotation(degrees(90));page.node.setFontDictionary(N('Courier'),f.ref);
 const raw='BT /Courier 12 Tf 0 1 -1 0 90 30 Tm (ScrubPAD) Tj ET\nBT /Courier 12 Tf 0 1 -1 0 65 145 Tm ('+(duplicate?'ScrubPAD':'ScrubPADs')+') Tj ET\n';
 page.node.set(N('Contents'),doc.context.register(doc.context.flateStream(raw)));
 return await doc.save({useObjectStreams:false});
}
async function read(bytes){const task=open(bytes.slice());try{const page=await(await task.promise).getPage(1);return {page:page.view,rotation:page.rotate,items:(await page.getTextContent()).items.filter(x=>x.str?.trim()),viewport:page.getViewport({scale:1})};}finally{await task.destroy();}}
test('actual display replacement with offset CropBox is searchable, visually guarded and correctly directed',async()=>{
 const source=await sourceFixture(),before=await read(source),item=before.items.find(x=>x.str==='ScrubPAD');
 assert.ok(item,'exact separate source native item required');
 const box={x:item.transform[4],y:item.transform[5],w:item.width,h:item.height},target='清潔研磨墊（ScrubPAD）';
 const phases=[];
 const proof=await prepareDisplayNativePageReplacement({source,sourceSha:sha(source),pageNumber:1,displayRotation:90,targets:[{original:item.str,localized:target,box}],open,OPS,createCanvas,onStage:stage=>phases.push(stage)});
 assert.ok(proof,'first failed native display phase: '+phases.at(-1));
 const after=await read(proof.bytes),translated=after.items.find(x=>x.str===target),neighbor=after.items.find(x=>x.str==='ScrubPADs');
 assert.ok(translated);assert.equal(after.items.some(x=>x.str==='ScrubPAD'),false);
 assert.deepEqual(after.page,before.page);assert.equal(after.rotation,90);
 assert.deepEqual(neighbor.transform,before.items.find(x=>x.str==='ScrubPADs').transform);
 const t=translated.transform,start=after.viewport.convertToViewportPoint(t[4],t[5]);
 const end=after.viewport.convertToViewportPoint(t[4]+t[0]/translated.height*translated.width,t[5]+t[1]/translated.height*translated.width);
 assert.ok(end[0]>start[0]);assert.ok(Math.abs(end[1]-start[1])<.1);
 assert.ok(proof.binding.changes.every(x=>x.removed[0]>=20&&x.written[0]>=20&&x.finalDelta[0]>=20));
});
test('ambiguous duplicate source or invented target has no visible/native replacement',async()=>{
 const source=await sourceFixture(true),before=await read(source),item=before.items.find(x=>x.str==='ScrubPAD'),box={x:item.transform[4],y:item.transform[5],w:item.width,h:item.height};
 const args={source,sourceSha:sha(source),pageNumber:1,displayRotation:90,targets:[{original:item.str,localized:'清潔研磨墊（ScrubPAD）',box}],open,OPS,createCanvas};
 assert.equal(await prepareDisplayNativePageReplacement(args),null);
 const unique=await sourceFixture();assert.equal(await prepareDisplayNativePageReplacement({...args,source:unique,sourceSha:sha(unique),targets:[{...args.targets[0],localized:'控制閥'}]}),null);
});

test('same-page mixed caption and independent display-native label are atomically omitted, painted and searched',async()=>{
 const doc=await PDFDocument.create(),page=doc.addPage([440,260]),font=await doc.embedFont(StandardFonts.Courier);
 page.node.setFontDictionary(N('Courier'),font.ref);
 const caption='Fig 6: Dampened 280 grit diamond ScrubPAD',localized='圖 6：已沾濕的 280 grit 鑽石研磨墊（diamond ScrubPAD）。';
 page.node.set(N('Contents'),doc.context.register(doc.context.flateStream('BT /Courier 10 Tf 1 0 0 1 20 180 Tm ('+caption+') Tj ET\nBT /Courier 20 Tf 1 0 0 1 20 90 Tm (Slit valve) Tj ET\nBT /Courier 10 Tf 1 0 0 1 20 30 Tm (UNCHANGED) Tj ET\n')));
 const source=await doc.save({useObjectStreams:false}),before=await read(source),item=before.items.find(x=>x.str==='Slit valve'),phases=[];
 const proof=await prepareDisplayNativePageReplacement({source,sourceSha:sha(source),pageNumber:1,displayRotation:0,targets:[
  {kind:'caption',original:caption,localized,scope:[19,176,297,193],placement:{x:20,y:180,size:10}},
  {kind:'display',original:item.str,localized:'狹縫閥（Slit valve）',box:{x:item.transform[4],y:item.transform[5],w:item.width,h:item.height}}],open,OPS,createCanvas,onStage:x=>phases.push(x)});
 assert.ok(proof,'first failed mixed stage '+phases.at(-1));
 const after=await read(proof.bytes);assert.equal(after.items.some(x=>x.str===caption||x.str==='Slit valve'),false);
 assert.ok(after.items.some(x=>x.str===localized));assert.ok(after.items.some(x=>x.str==='狹縫閥（Slit valve）'));
 assert.deepEqual(after.items.find(x=>x.str==='UNCHANGED').transform,before.items.find(x=>x.str==='UNCHANGED').transform);
 assert.ok(proof.binding.changes.every(q=>q.removed.length===2&&q.written.every(n=>n>=20)&&q.finalDelta.every(n=>n>=20)));
});

for(const count of [5,9])test(`all ${count} distinct display rows cross the four-row work-unit boundary without skipping`,async()=>{
 const labels=[['Slit valve','狹縫閥（Slit valve）'],['ScrubPAD','清潔研磨墊（ScrubPAD）'],['MiraWIPE','高纖無塵布（MiraWIPE）'],['MiraSWAB','超細纖維無塵清潔棉棒（MiraSWAB）'],['Wet clean','濕式清潔（Wet clean）'],['O-ring','O 型環（O-ring）'],['DI water','去離子水（DI water）'],['Lift ring','升降環（Lift ring）'],['Gas line','氣體管路（Gas line）']].slice(0,count);
 const doc=await PDFDocument.create(),page=doc.addPage([340,count*42+60]),font=await doc.embedFont(StandardFonts.Courier);
 page.node.setFontDictionary(N('Courier'),font.ref);
 const raw=labels.map(([s],i)=>'BT /Courier 27 Tf 1 0 0 1 15 '+(35+i*42)+' Tm ('+s+') Tj ET\n').join('');
 page.node.set(N('Contents'),doc.context.register(doc.context.flateStream(raw)));
 const source=await doc.save({useObjectStreams:false}),before=await read(source),phases=[];
 const targets=labels.map(([original,localized])=>{const item=before.items.find(x=>x.str===original);return {original,localized,box:{x:item.transform[4],y:item.transform[5],w:item.width,h:item.height}};});
 const proof=await prepareDisplayNativePageReplacement({source,sourceSha:sha(source),pageNumber:1,displayRotation:0,targets,open,OPS,createCanvas,onStage:x=>phases.push(x)});
 assert.ok(proof,'first failed multibatch phase '+phases.at(-1));const after=await read(proof.bytes);
 assert.ok(labels.every(([original,localized])=>after.items.some(x=>x.str===localized)&&!after.items.some(x=>x.str===original)));
 assert.ok(proof.binding.changes.every(q=>q.removed.length===count&&q.written.every(n=>n>=20)&&q.finalDelta.every(n=>n>=20)));
});

// More than the old arbitrary 32-row ceiling, but still substantially
// below the original raw 192-showText ownership limit. Single source probe,
// one page-owned foreground stream and one carrier stream, no dropped row.
test('33 distinct native rows all survive the old total-row ceiling in one owned page transaction',async()=>{
 const labels=Array.from({length:33},(_,i)=>[`Fig ${i+1}: Dampened 280 grit diamond ScrubPAD`,`圖 ${i+1}：已沾濕的 280 grit 鑽石研磨墊（diamond ScrubPAD）。`]);
 const doc=await PDFDocument.create(),page=doc.addPage([440,720]),font=await doc.embedFont(StandardFonts.Courier);
 page.node.setFontDictionary(N('Courier'),font.ref);
 page.node.set(N('Contents'),doc.context.register(doc.context.flateStream(labels.map(([s],i)=>`BT /Courier 14 Tf 1 0 0 1 20 ${25+i*20} Tm (${s}) Tj ET\n`).join(''))));
 const source=await doc.save({useObjectStreams:false}),before=await read(source),phases=[];
 const targets=labels.map(([original,localized])=>{const item=before.items.find(x=>x.str===original);assert.ok(item);return {original,localized,box:{x:item.transform[4],y:item.transform[5],w:item.width,h:item.height}};});
 const proof=await prepareDisplayNativePageReplacement({source,sourceSha:sha(source),pageNumber:1,displayRotation:0,targets,open,OPS,createCanvas,onStage:x=>phases.push(x)});
 assert.ok(proof,'first failed 33-row phase '+phases.at(-1));const after=await read(proof.bytes);
 assert.ok(labels.every(([original,localized])=>after.items.some(x=>x.str===localized)&&!after.items.some(x=>x.str===original)));
 assert.ok(proof.binding.changes.every(q=>q.removed.length===33&&q.written.length===33&&q.finalDelta.length===33));
 const output=await PDFDocument.load(proof.bytes);const contents=output.getPage(0).node.get(N('Contents'));
 assert.ok(contents.asArray().length<=16,'same-page stream ownership limit is retained');
});

test('upright scoped plus rotated display pages chain without losing earlier native evidence',async()=>{
 const doc=await PDFDocument.create(),upright=doc.addPage([440,260]),rotated=doc.addPage([220,320]),font=await doc.embedFont(StandardFonts.Courier);
 for(const p of [upright,rotated])p.node.setFontDictionary(N('Courier'),font.ref);
 const original='Fig 6: Dampened 280 grit diamond ScrubPAD',localized='圖 6：已沾濕的 280 grit 鑽石研磨墊（diamond ScrubPAD）。';
 upright.node.set(N('Contents'),doc.context.register(doc.context.flateStream(`BT /Courier 10 Tf 1 0 0 1 20 180 Tm (${original}) Tj ET\n`)));
 rotated.setRotation(degrees(90));rotated.node.set(N('Contents'),doc.context.register(doc.context.flateStream('BT /Courier 18 Tf 0 1 -1 0 120 70 Tm (ScrubPAD) Tj ET\n')));
 const source=await doc.save({useObjectStreams:false});
 const readNumber=async(bytes,n)=>{const task=open(bytes.slice());try{const p=await(await task.promise).getPage(n);return {rotation:p.rotate,items:(await p.getTextContent()).items.filter(x=>x.str?.trim())};}finally{await task.destroy();}};
 const first=await prepareDisplayNativePageReplacement({source,sourceSha:sha(source),pageNumber:1,displayRotation:0,targets:[{kind:'caption',original,localized,scope:[19,176,297,193],placement:{x:20,y:180,size:10}}],open,OPS,createCanvas});
 assert.ok(first);const saved=await readNumber(first.bytes,1),secondSource=await readNumber(first.bytes,2),item=secondSource.items.find(x=>x.str==='ScrubPAD');assert.ok(item);
 const second=await prepareDisplayNativePageReplacement({source:first.bytes,sourceSha:sha(first.bytes),pageNumber:2,displayRotation:90,targets:[{original:item.str,localized:'清潔研磨墊（ScrubPAD）',box:{x:item.transform[4],y:item.transform[5],w:item.width,h:item.height}}],open,OPS,createCanvas});
 assert.ok(second);assert.deepEqual((await readNumber(second.bytes,1)).items,saved.items);
 const secondRead=await readNumber(second.bytes,2);assert.ok(secondRead.items.some(x=>x.str==='清潔研磨墊（ScrubPAD）'));assert.ok(!secondRead.items.some(x=>x.str==='ScrubPAD'));
});
