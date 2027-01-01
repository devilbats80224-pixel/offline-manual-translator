import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {makeDocumentHistory,portableHistoryDTO,inflateHistory} from '../src/document-history.mjs';
import {backupDocumentDTO} from '../src/local-document-backup.mjs';
import {makeWorkspace,readWorkspace} from '../src/workspace.mjs';
const encode=x=>new TextEncoder().encode(x),bytes=async b=>new Uint8Array(await b.arrayBuffer());
const input='\uFEFF  Wafer\t\r\n\r\n原文：保留\nChamber\r末行';
test('UTF-8 BOM and every original CRLF/LF/CR line separator survive independent replacement, null restore and repeated export',async()=>{
 const {plainTextLayout}=await import('../src/plain-text-layout.mjs');
 const original=encode(input),d=plainTextLayout(original);
 const units=d.sections.flatMap(s=>s.units);
 assert.deepEqual(units.map(u=>u.text),['  Wafer\t','','原文：保留','Chamber','末行']);
 units[0].put('晶圓');units[3].put('腔室\n');units[1].put('not a translation');units[2].put('wrong');
 assert.deepEqual(await bytes((await d.export()).blob),encode('\uFEFF  晶圓\t\r\n\r\n原文：保留\n腔室\r末行'));
 units[0].put(null);
 const again=await d.export();assert.equal(again.blob.type,'text/plain;charset=utf-8');
 assert.deepEqual(await bytes(again.blob),encode('\uFEFF  Wafer\t\r\n\r\n原文：保留\n腔室\r末行'));
 assert.deepEqual(original,encode(input),'source bytes never modified');
});
test('malformed UTF-8, binary controls and empty text are rejected explicitly; BOM-free text remains BOM-free',async()=>{
 const {plainTextLayout}=await import('../src/plain-text-layout.mjs');
 assert.throws(()=>plainTextLayout(Uint8Array.of(0xc3,0x28)),/UTF-8/u);
 assert.throws(()=>plainTextLayout(Uint8Array.of(0xff,0xfe,0x41)),/UTF-16/u);
 const utf16=plainTextLayout(Uint8Array.of(0xff,0xfe,0x41,0x00));utf16.sections[0].units[0].put('晶');assert.deepEqual(await bytes((await utf16.export()).blob),Uint8Array.of(0xff,0xfe,0x76,0x66));
 assert.throws(()=>plainTextLayout(encode('hello\u0000world')),/純文字|控制字元/u);
 assert.throws(()=>plainTextLayout(encode(' \r\n')),/空白/u);
 const d=plainTextLayout(encode('Wafer\n'));d.sections[0].units[0].put('晶圓');
 assert.deepEqual(await bytes((await d.export()).blob),encode('晶圓\n'));
});
test('TXT saved history and complete JSON backup roundtrip without original bytes, and existing workspace format preserves original UTF-8',async()=>{
 const sha=x=>createHash('sha256').update(x).digest('hex'),id={key:sha('txt-key'),fileDigest:sha('txt-original'),recipe:sha('txt-current-recipe')};
 const d={...id,name:'fixture.txt',type:'txt',completed:true,status:'approved',body:[{label:'TXT · 1–2',lines:['Wafer','Chamber'],result:['晶圓','腔室']}],images:[]};
 const stores={docs:new Map(),meta:new Map()};const h=makeDocumentHistory(async(_mode,run)=>run({get:(n,k)=>structuredClone(stores[n].get(k)),all:n=>[...stores[n].values()].map(v=>structuredClone(v)),put:(n,k,v)=>stores[n].set(k,structuredClone(v)),clear:n=>stores[n].clear()}));
 const {generation}=await h.snapshot();assert.equal((await h.save(d,{generation})).saved,true);const record=(await h.get(id)).record;
 assert.equal(record.type,'txt');assert.deepEqual((await h.read(id.key)).sections[0].result,['晶圓','腔室']);
 assert.doesNotMatch(JSON.stringify(record),/Wafer|Chamber/u);
 assert.equal(backupDocumentDTO(record).type,'txt');assert.equal(portableHistoryDTO(await h.exportPortable()).rows[0].type,'txt');
 const restored=inflateHistory(record,id,[{label:d.body[0].label,units:[{text:'Wafer'},{text:'Chamber'}]}]);assert.deepEqual(restored.body[0].lines,['Wafer','Chamber']);
 const file=new File([encode(input)],'fixture.txt',{type:'text/plain'}),workspace=await makeWorkspace([{file,sections:d.body,imageSections:[]}],'','auto'),opened=await readWorkspace(workspace);
 assert.equal(opened.jobs[0].file.name,'fixture.txt');assert.deepEqual(await bytes(opened.jobs[0].file),encode(input));
});

test('actual output reservation accepts original TXT blank and terminal lines without loosening Office/PDF or stale source custody',async()=>{
 const {plainTextLayout}=await import('../src/plain-text-layout.mjs');
 const {captureOutputCoverageContext,outputCoverageCurrent}=await import('../src/upload-coverage.mjs');
 const original=encode('\uFEFF  Wafer\t\r\n\r\n既有中文\nChamber\r\n'),doc=plainTextLayout(original);
 doc.fileDigest=createHash('sha256').update(original).digest('hex');
 const units=doc.sections[0].units;units[0].put('晶圓（Wafer）');units[3].put('腔室（Chamber）');
 const body=doc.sections.map(s=>({label:s.label,lines:s.units.map(u=>u.text),result:s.units.map(u=>u.tr??u.text)})),images=[],revision=['exact-source-and-terms'];
 const token=captureOutputCoverageContext(doc,body,images,revision);
 assert.ok(token,'blank and terminal TXT source lines must reserve the real download');
 assert.equal(outputCoverageCurrent(token,doc,body,images,revision),true);
 assert.deepEqual(await bytes((await doc.export()).blob),encode('\uFEFF  晶圓（Wafer）\t\r\n\r\n既有中文\n腔室（Chamber）\r\n'));
 for(const renderComparison of [undefined,()=>{}]){
  // A structurally similar unowned Office/PDF object cannot claim TXT
  // authority, even if it copies the genuine parser's array or file type.
  const forged={fileDigest:doc.fileDigest,sections:doc.sections,type:'txt',renderComparison};
  assert.equal(captureOutputCoverageContext(forged,body,images,revision),null);
 }
 const repurposed=plainTextLayout(original);repurposed.fileDigest=doc.fileDigest;repurposed.renderComparison=()=>{};
 assert.equal(captureOutputCoverageContext(repurposed,body,images,revision),null,'a real TXT parser object repurposed as a native-PDF source is held');
 const blank=units[1];blank.text='foreign';assert.equal(outputCoverageCurrent(token,doc,body,images,revision),false);
 blank.text='';assert.equal(captureOutputCoverageContext(doc,body,images,revision),null,'observed source change cannot be repaired by reverting a field');
});
