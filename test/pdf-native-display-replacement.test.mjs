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
async function sourceFixture(duplicate=false,size=18){
 const doc=await PDFDocument.create(),page=doc.addPage([180,300]),f=await doc.embedFont(StandardFonts.Courier);
 page.setCropBox(10,15,160,260);page.setRotation(degrees(90));page.node.setFontDictionary(N('Courier'),f.ref);
 const raw='BT /Courier '+size+' Tf 0 1 -1 0 90 30 Tm (ScrubPAD) Tj ET\nBT /Courier 12 Tf 0 1 -1 0 65 145 Tm ('+(duplicate?'ScrubPAD':'ScrubPADs')+') Tj ET\n';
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
test('shorter oriented source fits complete readable target without a fixed display floor',async()=>{
 const source=await sourceFixture(false,12),before=await read(source),item=before.items.find(x=>x.str==='ScrubPAD');assert.ok(item);
 const phases=[];const result=await prepareDisplayNativePageReplacement({source,sourceSha:sha(source),pageNumber:1,displayRotation:90,targets:[{original:item.str,localized:'清潔研磨墊（ScrubPAD）',box:{x:item.transform[4],y:item.transform[5],w:item.width,h:item.height}}],open,OPS,createCanvas,onStage:x=>phases.push(x)});
 assert.ok(result,'actual visible and searchable replacement: '+phases.at(-1));
 const after=await read(result.bytes),translated=after.items.find(x=>x.str==='清潔研磨墊（ScrubPAD）');
 assert.ok(translated);assert.equal(after.items.some(x=>x.str==='ScrubPAD'),false);
 assert.deepEqual(after.items.find(x=>x.str==='ScrubPADs').transform,before.items.find(x=>x.str==='ScrubPADs').transform);
 assert.deepEqual(after.page,before.page);assert.equal(after.rotation,90);
 assert.ok(result.binding.changes.every(x=>x.removed[0]>0&&x.written[0]>0&&x.finalDelta[0]>0));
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
  {kind:'display',original:item.str,localized:'狹縫閥',box:{x:item.transform[4],y:item.transform[5],w:item.width,h:item.height}}],open,OPS,createCanvas,onStage:x=>phases.push(x)});
 assert.ok(proof,'first failed mixed stage '+phases.at(-1));
 const after=await read(proof.bytes);assert.equal(after.items.some(x=>x.str===caption||x.str==='Slit valve'),false);
 assert.ok(after.items.some(x=>x.str===localized));assert.ok(after.items.some(x=>x.str==='狹縫閥'));
 assert.deepEqual(after.items.find(x=>x.str==='UNCHANGED').transform,before.items.find(x=>x.str==='UNCHANGED').transform);
 assert.ok(proof.binding.changes.every(q=>q.removed.length===2&&q.written.every(n=>n>=20)&&q.finalDelta.every(n=>n>=20)));
});

// Current ordinary glossary targets are concise Chinese; historical explanatory English aliases are not canonical.
const fixtureLabels=[["sputtering","濺鍍"],["target","靶材"],["shield","遮罩"],["preclean","預清洗"],["photoresist","光阻"],["plasma","電漿"],["wafer","晶圓"],["wafers","晶圓"],["chamber","腔室"],["loadlock","真空裝載室"],["foreline","前級管路"],["pumpdown","抽真空"],["viewport","觀察窗"],["chuck","夾盤"],["grounding","接地"],["coolant","冷卻液"],["chiller","冷卻機"],["electroplating","電鍍"],["electrolyte","電解液"],["anode","陽極"],["cathode","陰極"],["anolyte","陽極電解液"],["catholyte","陰極電解液"],["troubleshooting","故障排查"],["sandblasting","噴砂"],["bakeout","烘烤除氣"],["interlock","安全連鎖"],["lockout","能源隔離上鎖"],["fastener","緊固件"],["cleanroom","無塵室"],["revision","版次"],["calibration","校正"],["verification","驗證"]];
for(const count of [5,9,33])test(`all ${count} distinct display rows cross the four-row work-unit boundary without skipping`,async()=>{
 const labels=fixtureLabels.slice(0,count);
 const doc=await PDFDocument.create(),page=doc.addPage([340,count*42+60]),font=await doc.embedFont(StandardFonts.Courier);
 page.node.setFontDictionary(N('Courier'),font.ref);
 const raw=labels.map(([s],i)=>'BT /Courier 27 Tf 1 0 0 1 15 '+(35+i*42)+' Tm ('+s+') Tj ET\n').join('');
 page.node.set(N('Contents'),doc.context.register(doc.context.flateStream(raw)));
 const source=await doc.save({useObjectStreams:false}),before=await read(source),phases=[];
 const targets=labels.map(([original,localized])=>{const matches=before.items.filter(x=>x.str===original);assert.equal(matches.length,1,'exact distinct native source row before writer');const [item]=matches;return {original,localized,box:{x:item.transform[4],y:item.transform[5],w:item.width,h:item.height}};});
 const proof=await prepareDisplayNativePageReplacement({source,sourceSha:sha(source),pageNumber:1,displayRotation:0,targets,open,OPS,createCanvas,onStage:x=>phases.push(x)});
 assert.ok(proof,'first failed multibatch phase '+phases.at(-1));const after=await read(proof.bytes);
 assert.ok(labels.every(([original,localized])=>after.items.some(x=>x.str===localized)&&!after.items.some(x=>x.str===original)));
 const targetCounts=new Map();for(const [,localized] of labels)targetCounts.set(localized,(targetCounts.get(localized)??0)+1);
 for(const [localized,count] of targetCounts)assert.equal(after.items.filter(x=>x.str===localized).length,count,'each canonical target occurrence is independently searchable, including identical wafer/wafers translations');
 assert.ok(proof.binding.changes.every(q=>q.removed.length===count&&q.written.every(n=>n>=20)&&q.finalDelta.every(n=>n>=20)));
 const output=await PDFDocument.load(proof.bytes);assert.ok(output.getPage(0).node.get(N('Contents')).asArray().length<=16);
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
 assert.ok(second);
 const physical=r=>r.items.map(({str,dir,width,height,transform,hasEOL})=>({str,dir,width,height,transform,hasEOL}));
 assert.deepEqual(physical(await readNumber(second.bytes,1)),physical(saved));
 const pixels=async bytes=>{const task=open(bytes.slice());let canvas;try{const p=await(await task.promise).getPage(1),v=p.getViewport({scale:1});canvas=createCanvas(Math.ceil(v.width),Math.ceil(v.height));await p.render({canvas,viewport:v,background:'white'}).promise;return sha(canvas.getContext('2d',{willReadFrequently:true}).getImageData(0,0,canvas.width,canvas.height).data);}finally{if(canvas)canvas.width=canvas.height=1;await task.destroy();}};
 assert.equal(await pixels(second.bytes),await pixels(first.bytes),'earlier proved page pixels unchanged after next page');
 const secondRead=await readNumber(second.bytes,2);assert.ok(secondRead.items.some(x=>x.str==='清潔研磨墊（ScrubPAD）'));assert.ok(!secondRead.items.some(x=>x.str==='ScrubPAD'));
});

// Exactly the same two long reviewed paragraphs as the actual packaged
// standalone/SOP acceptance. This isolates the full source/worker path from
// the UI without replacing its mandatory actual browser ordinary Save test.
for(const useSystemFonts of [false,true])test('two long contextual Helvetica paragraphs independently omit, visibly paint and reopen as searchable native Chinese (system fonts '+useSystemFonts+')',async()=>{
 const open=data=>getDocument({data,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),disableFontFace:true,useSystemFonts,isEvalSupported:false});
 const {bytes,edition,pack,examples,literal}=await import('./contextual-pack-synthetic-fixture.mjs');
 const {admitContextualReviewPack}=await import('../src/private-contextual-reviewed-batch.mjs');
 const {extractNativePdfPageText}=await import('../src/native-page-text.mjs');
 const {verifyNativeContextualWorkerTargets}=await import('../src/native-contextual-worker-proof.mjs');
 const source=new Uint8Array(bytes),entries=await admitContextualReviewPack({raw:JSON.stringify(pack),existing:[],confirm:()=>true});
 assert.equal(entries?.length,2);
 let task=open(source.slice()),section;
 try{const pdf=await task.promise,page=await pdf.getPage(1);section=(await extractNativePdfPageText({pg:page,raw:await page.getTextContent(),view:page.getViewport({scale:1}),p:1,OPS})).section;page.cleanup();}finally{await task.destroy();}
 const rows=entries.map(entry=>{const rowIndex=section.units.findIndex(u=>u.text===entry.source),unit=section.units[rowIndex];assert.ok(unit);return {kind:'contextual',rowIndex,original:entry.source,localized:entry.translation,current:entry.translation,boxes:unit.boxes.map(({x,y,w,h})=>({x,y,w,h})),contextualEntry:entry};});
 const targets=await verifyNativeContextualWorkerTargets({source,sourceSha:edition,edition,pageNumber:1,rows,open,OPS});assert.equal(targets?.length,2);
 const phases=[],proved=await prepareDisplayNativePageReplacement({source,sourceSha:edition,pageNumber:1,displayRotation:0,targets,open,OPS,createCanvas,onStage:s=>phases.push(s)});
 assert.ok(proved,'exact contextual native final proof stage: '+phases.at(-1));
 const decode=async b=>{const t=open(b.slice());try{const d=await t.promise,p=await d.getPage(1);return {items:(await p.getTextContent()).items,view:p.view,rotation:p.rotate,pages:d.numPages};}finally{await t.destroy();}};
 const before=await decode(source),after=await decode(proved.bytes),text=after.items.map(i=>i.str).join('').replace(/\s+/gu,'');
 assert.equal(after.pages,before.pages);assert.deepEqual(after.view,before.view);assert.equal(after.rotation,before.rotation);
 for(const [english,chinese] of examples){assert.ok(text.includes(chinese.replace(/\s+/gu,'')));assert.ok(!text.includes(english.replace(/\s+/gu,'')));}
 const neighbor=q=>q.items.filter(i=>i.str===literal).map(({transform,width,height})=>({transform,width,height}));assert.equal(neighbor(before).length,1);assert.deepEqual(neighbor(after),neighbor(before));
 assert.deepEqual(proved.binding.changes.map(x=>x.scale),[1,1.5]);assert.ok(proved.binding.changes.every(x=>['removed','written','finalDelta'].every(k=>x[k].length===2&&x[k].every(n=>n>=20))));
});
