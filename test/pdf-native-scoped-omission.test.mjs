import test from 'node:test';
import assert from 'node:assert/strict';
import {PDFDocument,PDFName,StandardFonts} from 'pdf-lib';
import {getDocument,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {fileURLToPath} from 'node:url';
import {prepareSourceBoundTextOmission,nativeRawSlotProbeReason} from '../src/pdf-native-scoped-omission.mjs';
const N=PDFName.of;
const standardFontDataUrl=fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url));
const open=data=>getDocument({data,standardFontDataUrl,isEvalSupported:false,disableFontFace:true,useSystemFonts:false});
async function fixture(shared=false,cross=false){
 const doc=await PDFDocument.create(),p=doc.addPage([300,180]),s=doc.addPage([300,180]),f=await doc.embedFont(StandardFonts.Courier);
 p.node.setFontDictionary(N('Courier'),f.ref);s.node.setFontDictionary(N('Courier'),f.ref);
 const first='BT /Courier 12 Tf 1 0 0 1 20 115 Tm (UNCHANGED) Tj ET\nBT /Courier 12 Tf 1 0 0 1 20 80 Tm ';
 const second='(REPLACE THIS) Tj ( KEEP) Tj ET\n';
 const pieces=cross?[first+'(REPLACE THIS) ',second.slice('(REPLACE THIS) '.length)]:[first,second];
 const refs=pieces.map(v=>doc.context.register(doc.context.flateStream(v)));
 p.node.set(N('Contents'),doc.context.obj(refs));
 s.node.set(N('Contents'),shared?refs[1]:doc.context.register(doc.context.flateStream('BT /Courier 12 Tf 1 0 0 1 20 80 Tm (SIBLING) Tj ET')));
 return await doc.save({useObjectStreams:false});
}
test('an owned show on the second content stream can be removed without moving same-baseline or sibling text',async()=>{
 const source=await fixture();
 const result=await prepareSourceBoundTextOmission({source,open,OPS,pageNumber:1,scope:[19,76,106.5,94],original:'REPLACE THIS'});
 assert.ok(result);
 assert.equal(result.binding.operators,1);
 assert.equal(result.binding.changedStreams,1);
 const job=open(result.bytes);
 try{
  const doc=await job.promise;
  assert.equal(doc.numPages,2);
  const p=await (await doc.getPage(1)).getTextContent();
  assert.equal(p.items.some(x=>x.str.includes('REPLACE')),false);
  assert.ok(p.items.some(x=>x.str.trim()==='KEEP'&&x.transform[4]>106));
  assert.ok(p.items.some(x=>x.str==='UNCHANGED'));
  assert.equal((await (await doc.getPage(2)).getTextContent()).items[0].str,'SIBLING');
 }finally{await job.destroy();}
});
test('unrelated request, duplicate content owner, or scope over a neighbor is not an omission receipt',async()=>{
 for(const [source,original,scope] of [[await fixture(),'UNRELATED',[19,76,106.5,94]],[await fixture(true),'REPLACE THIS',[19,76,106.5,94]], [await fixture(),'REPLACE THIS',[19,76,146,94]]]){
  assert.equal(await prepareSourceBoundTextOmission({source,open,OPS,pageNumber:1,scope,original}),null);
 }
});

test('a single exact renderer-owned show can cross two source streams without touching adjacent bytes',async()=>{
 const source=await fixture(false,true);
 const proof=await prepareSourceBoundTextOmission({source,open,OPS,pageNumber:1,scope:[19,76,106.5,94],original:'REPLACE THIS'});
 assert.ok(Boolean(proof));
 assert.equal(proof.binding.operators,1);
 assert.equal(proof.binding.changedStreams,2);
});

test('display-bound rotated native row removal preserves next same-baseline glyph and other page',async()=>{
 const {prepareDisplayBoundPageOmission}=await import('../src/pdf-native-scoped-omission.mjs');
 const {degrees}=await import('pdf-lib');
 const doc=await PDFDocument.create(),p=doc.addPage([180,300]),s=doc.addPage([300,180]),font=await doc.embedFont(StandardFonts.Courier);
 p.setRotation(degrees(90));p.node.setFontDictionary(N('Courier'),font.ref);s.node.setFontDictionary(N('Courier'),font.ref);
 p.node.set(N('Contents'),doc.context.register(doc.context.flateStream('BT /Courier 12 Tf 0 1 -1 0 90 20 Tm (REPLACE THIS) Tj ( KEEP) Tj ET')));
 s.node.set(N('Contents'),doc.context.register(doc.context.flateStream('BT /Courier 12 Tf 1 0 0 1 20 80 Tm (SIBLING) Tj ET')));
 const source=await doc.save({useObjectStreams:false});
 assert.equal(await prepareSourceBoundTextOmission({source,open,OPS,pageNumber:1,scope:[78,19,94,107],original:'REPLACE THIS'}),null);
 const result=await prepareDisplayBoundPageOmission({source,open,OPS,pageNumber:1,displayRotation:90,targets:[{scope:[78,19,94,107],original:'REPLACE THIS'}]});
 assert.ok(result);assert.equal(result.binding.operators,1);assert.equal(result.binding.displayRotation,90);
 const job=open(result.bytes);try{
  const out=await job.promise,page=await out.getPage(1),txt=await page.getTextContent();
  assert.equal(page.rotate,90);assert.equal(txt.items.some(x=>x.str.includes('REPLACE')),false);
  assert.ok(txt.items.some(x=>x.str.trim()==='KEEP'&&x.transform[5]>106));
  assert.equal((await (await out.getPage(2)).getTextContent()).items[0].str,'SIBLING');
 }finally{await job.destroy();}
});
test('display row selection excludes trailing blank width but numeric omission keeps entire original advance',async()=>{
 const {prepareDisplayBoundPageOmission}=await import('../src/pdf-native-scoped-omission.mjs');
 const {degrees}=await import('pdf-lib');
 const doc=await PDFDocument.create(),p=doc.addPage([180,300]),font=await doc.embedFont(StandardFonts.Courier);
 p.setRotation(degrees(90));p.node.setFontDictionary(N('Courier'),font.ref);
 p.node.set(N('Contents'),doc.context.register(doc.context.flateStream('BT /Courier 12 Tf 0 1 -1 0 90 20 Tm (REPLACE THIS ) Tj (KEEP) Tj ET')));
 const source=await doc.save({useObjectStreams:false});
 const result=await prepareDisplayBoundPageOmission({source,open,OPS,pageNumber:1,displayRotation:90,targets:[{scope:[78,19,94,107],original:'REPLACE THIS'}]});
 assert.ok(result);const job=open(result.bytes);try{
  const txt=await (await(await job.promise).getPage(1)).getTextContent();
  assert.equal(txt.items.some(v=>v.str.includes('REPLACE')),false);
  assert.ok(txt.items.some(v=>v.str==='KEEP'&&v.transform[5]>113));
 }finally{await job.destroy();}
});

test('exact unselected fi presentation glyph permits only the correct duplicate searchable offset',async()=>{
 const {genericUnselectedFiSearchOffset}=await import('../src/pdf-native-scoped-omission.mjs');
 const glyph=unicode=>({unicode,originalCharCode:17,fontChar:'x',width:500,accent:null,isSpace:false,isInFont:true,isRotated:false});
 const parts=['ROW','\uFB01','ROW'],make=()=>({out:parts.map((text,i)=>({i,text})),rawOperatorList:{fnArray:parts.map(()=>OPS.showText),argsArray:parts.map(text=>[[glyph(text)]])}});
 const before=make(),search='ROWfiROW';
 assert.equal(genericUnselectedFiSearchOffset(before,OPS,[2],search,'ROW'),5);
 assert.equal(genericUnselectedFiSearchOffset(before,OPS,[0],search,'ROW'),0);
 assert.equal(genericUnselectedFiSearchOffset(before,OPS,[0,2],search,'ROW'),-1);
 assert.equal(genericUnselectedFiSearchOffset(before,OPS,[1],search,'ROW'),-1);
 assert.equal(genericUnselectedFiSearchOffset(before,OPS,[2],'ROWflROW','ROW'),-1);
 assert.equal(genericUnselectedFiSearchOffset(before,OPS,[2],'ROWfiROWROW','ROW'),-1);
 for(const mutate of [x=>x.out[1].text='\uFB02',x=>x.rawOperatorList.argsArray[1][0][0].unicode='\uFB02',x=>x.rawOperatorList.argsArray[1][0][0].originalCharCode=undefined,x=>x.rawOperatorList.argsArray[1][0][0].isInFont=false,x=>x.rawOperatorList.argsArray[1][0][0].isRotated=true,x=>x.rawOperatorList.argsArray[1][0][0].accent={},x=>x.rawOperatorList.argsArray[1][0][0].width=0,x=>x.out[2].i=0]){
  const bad=make();mutate(bad);assert.equal(genericUnselectedFiSearchOffset(bad,OPS,[2],search,'ROW'),-1);
 }
});

test('ordinary adaptive raw probe and numeric edit use only already proven graph bounded parse scheduling',async t=>{
 const {prepareDisplayBoundPageOmission,prepareAdaptiveChunkedDisplayBoundPageOmission,proveAdaptiveChunkedOmissionGraph}=await import('../src/pdf-native-scoped-omission.mjs');
 const digest=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
 const doc=await PDFDocument.load(await fixture(),{updateMetadata:false,throwOnInvalidObject:true});
 for(let i=0;i<520;i++)doc.context.register(doc.context.obj({Ordinal:i}));
 const source=await doc.save({useObjectStreams:false}),sourceSha=await digest(source),targets=[{scope:[19,76,106.5,94],original:'REPLACE THIS'}],args={source,sourceSha,open,OPS,pageNumber:1,displayRotation:0,targets};
 const ordinary=await prepareDisplayBoundPageOmission(args);assert.ok(ordinary);
 const actual=PDFDocument.load.bind(PDFDocument),loads=[];
 const spy=t.mock.method(PDFDocument,'load',async(bytes,options)=>{loads.push({speed:options?.parseSpeed,sha:await digest(bytes)});return actual(bytes,options)});
 let calls=0;const current=()=>{calls++;return true;};
 const q=await prepareAdaptiveChunkedDisplayBoundPageOmission({...args,current});assert.ok(q);assert.equal(q.binding.sha,ordinary.binding.sha);assert.deepEqual(q.bytes,ordinary.bytes);
 assert.deepEqual(loads,[{speed:1024,sha:sourceSha},{speed:1024,sha:sourceSha},{speed:1024,sha:sourceSha}],'exact source witness and both independent stage reparses obey bounded scheduling');
 calls=0;const graph=await proveAdaptiveChunkedOmissionGraph({omission:q,source,sourceSha,selectedPage:1,current});assert.equal(graph?.candidateSHA,ordinary.binding.sha);assert.equal(loads.length,4);assert.ok(calls>2&&calls<=14,'exact original host callback shared across genuine adaptive graph checkpoints');
 assert.deepEqual(loads[3],{speed:1024,sha:ordinary.binding.sha},'independent serialized derivative graph reopens untouched');
 spy.mock.restore();
 const small=await fixture(),smallSha=await digest(small);assert.equal(await prepareAdaptiveChunkedDisplayBoundPageOmission({...args,source:small,sourceSha:smallSha,current:()=>true}),null,'ordinary small graph must not use adaptive scheduling path');
});

test('slot probe first exact field is closed and never exports native source text',()=>{
 const r={i:3,text:'UNCHANGED',eligible:true,units:4,bounds:[1,2,3,4],style:{ink:'#000000'}};
 const before={items:[['UNCHANGED',[1,0,0,1,0,0],3,4]],view:[0,0,300,180],pages:1,out:[r]},a={...before,out:[{...r,i:5}],modes:[[3,3],[4,0]]};
 const reason=(attested,probe={})=>nativeRawSlotProbeReason({before,probe,attested,selected:[0],completeChunks:[[[0]]]});
 assert.equal(reason(a,null),'probe-unavailable');assert.equal(reason(null),'reopen-unavailable');
 assert.equal(reason({...a,items:[['DIFFERENT',[1,0,0,1,0,0],3,4]]}),'item-text-0');
 assert.equal(reason({...a,out:[{...a.out[0],bounds:[1,2,3,5]}]}),'run-bounds-0');
 assert.equal(reason({...a,out:[{...a.out[0],eligible:false}]}),'run-eligible-0');
 assert.equal(reason({...a,modes:[[2,3],[4,0]]}),'mode-0');
 assert.equal(reason(a),'other');
});

test('ordinary adaptive exact decimal retry preserves the literal exact neighboring readback',async()=>{
 const {prepareDisplayBoundPageOmission,prepareAdaptiveOrdinaryExactAdvanceOmission,captureBoundedNativeLogicalOmissionTranscript}=await import('../src/pdf-native-scoped-omission.mjs');
 const doc=await PDFDocument.create(),p=doc.addPage([300,180]),other=doc.addPage([300,180]),font=await doc.embedFont(StandardFonts.Courier);
 for(const pg of [p,other])pg.node.setFontDictionary(N('Courier'),font.ref);
 p.node.set(N('Contents'),doc.context.register(doc.context.flateStream('BT /Courier 12 Tf 1 0 0 1 20 80 Tm 0.000000123456789 Tc (REPLACE THIS) Tj 0 Tc (KEEP) Tj ET')));
 other.node.set(N('Contents'),doc.context.register(doc.context.flateStream('BT /Courier 12 Tf 1 0 0 1 20 80 Tm (SIBLING) Tj ET')));
 const source=new Uint8Array(await doc.save({useObjectStreams:false})),sourceSha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',source)),v=>v.toString(16).padStart(2,'0')).join('');
 const renderer=(data,extra={})=>getDocument({data:new Uint8Array(data),standardFontDataUrl,isEvalSupported:false,disableFontFace:false,useSystemFonts:false,fontExtraProperties:true,...extra});
 const targets=[{scope:[19,76,106.5,94],original:'REPLACE THIS'}],args={source,sourceSha,open:renderer,OPS,pageNumber:1,displayRotation:0,targets},oldStages=[],newStages=[];
 assert.equal(await prepareDisplayBoundPageOmission({...args,onStage:s=>oldStages.push(s)}),null);assert.equal(oldStages.at(-1),'native-readback-drift');
 assert.equal(typeof prepareAdaptiveOrdinaryExactAdvanceOmission,'function');
 const fixed=await prepareAdaptiveOrdinaryExactAdvanceOmission({...args,current:()=>true,onStage:s=>newStages.push(s)});
 assert.ok(fixed);assert.ok(newStages.includes('numeric-omission-exact-advance'));assert.equal(newStages.at(-1),'native-omission-proved');assert.equal(fixed.binding.exactAdvance,true);
 const original=renderer(source),derivative=renderer(fixed.bytes);
 try{
  const a=await original.promise,b=await derivative.promise,ap=await a.getPage(1),bp=await b.getPage(1),rawA=captureBoundedNativeLogicalOmissionTranscript(ap,await ap.getOperatorList(),OPS),rawB=captureBoundedNativeLogicalOmissionTranscript(bp,await bp.getOperatorList(),OPS);
  const otherRun=x=>x.out.filter(v=>v.text==='KEEP').map(({i,...r})=>r);
  assert.equal(otherRun(rawA).length,1);assert.deepEqual(otherRun(rawB),otherRun(rawA));
  const sibling=async pdf=>{const q=await pdf.getPage(2),t=captureBoundedNativeLogicalOmissionTranscript(q,await q.getOperatorList(),OPS);return t.out.map(({i,...r})=>r);};assert.deepEqual(await sibling(a),await sibling(b));
 }finally{await original.destroy();await derivative.destroy();}
 for(const bad of [{sourceSha:'0'.repeat(64)},{targets:[{...targets[0],original:'WRONG'}]},{targets:[{...targets[0],scope:[19,76,160,94]}]},{displayRotation:90},{current:()=>false}])assert.equal(await prepareAdaptiveOrdinaryExactAdvanceOmission({...args,current:()=>true,...bad}),null);
 let live=true;assert.equal(await prepareAdaptiveOrdinaryExactAdvanceOmission({...args,current:()=>live,onStage:s=>{if(s==='numeric-omission')live=false;}}),null);
});

test('strict native source transcript preserves an unrelated 300-glyph SHOW and all subsequent owners',async()=>{
 const {captureBoundedNativeLogicalOmissionTranscript}=await import('../src/pdf-native-scoped-omission.mjs');
 const doc=await PDFDocument.create(),p=doc.addPage([2500,180]),f=await doc.embedFont(StandardFonts.Courier),long='i'.repeat(300);
 p.node.setFontDictionary(N('Courier'),f.ref);
 p.node.set(N('Contents'),doc.context.register(doc.context.flateStream('BT /Courier 12 Tf 1 0 0 1 20 115 Tm ('+long+') Tj ET\nBT /Courier 12 Tf 1 0 0 1 20 80 Tm (REPLACE THIS) Tj ( KEEP) Tj ET')));
 const source=await doc.save({useObjectStreams:false}),a=open(source.slice());
 try{const page=await (await a.promise).getPage(1),trace=captureBoundedNativeLogicalOmissionTranscript(page,await page.getOperatorList(),OPS);assert.ok(trace);assert.equal(trace.out[0].text,long);assert.deepEqual(trace.out.slice(1).map(q=>q.text),['REPLACE THIS',' KEEP']);}finally{await a.destroy();}
 const {readNativePageResourceWitness}=await import('../src/pdf-native-resource-witness.mjs');const parsed=await PDFDocument.load(source);assert.ok(await readNativePageResourceWitness({document:parsed,pageNumber:1,ordered:true}));
});
