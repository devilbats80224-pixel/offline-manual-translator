import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText} from '../src/core.mjs';
const contexts=[
 ['SCOPE','範圍',['SAFETY','SCOPE','This document describes how to use the calibration terminal safely.','REFERENCE DOCUMENTS']],
 ['IMPORTANT','重要',['Section 4','IMPORTANT','Do not remove the shield until the power is off.']],
 ['Parameters','參數',['Recipe','Parameters','Figure 27, Recipe Editor']],
 ['Startup','啟動',['Inspection','Startup','1. Sign into the logbook and record the time in,','2. Log onto the computer']],
 ['Speed','速度',['Movement','Speed','Start Button']],
];
test('a verified whole short heading derives its meaning from neighboring roles before invoking the model',async()=>{
 for(const [source,target,nativePageLines] of contexts){
  let calls=0;
  const r=await renderText(source,new Map(),async()=>{calls++;return target+target;},{nativePageLines});
  assert.equal(r.text,target,source);assert.equal(r.review,false);
  assert.equal(calls,0,source);
 }
});
test('literal IDs, control or optics senses, numbered steps and duplicate source occurrences get no heading substitution',async()=>{
 for(const [source,nativePageLines] of [['SCOPE',['Instrument settings','SCOPE','Coupling port']],['SCOPE',['SCOPE','SCOPE','This document describes the machine.','REFERENCE DOCUMENTS']],
   ['SCOPE-X',['SCOPE-X','This document describes the machine.','REFERENCE DOCUMENTS']],
   ['SCOPE 5500',['SCOPE 5500','This document describes the machine.','REFERENCE DOCUMENTS']],
   ['IMPORTANT: Do not remove the shield',['IMPORTANT: Do not remove the shield']],['Parameters',['Temperature','Parameters','Water']],
   ['1. Startup',['1. Startup','1. Sign into the logbook','2. Log onto the computer']],['Speed 10 nm',['Movement','Speed 10 nm','Start Button']]]){
  const r=await renderText(source,new Map(),async()=> '模型返回測試',{nativePageLines});
  assert.equal(r.verifiedContextualHeading,undefined,source);
 }
});

test('this fast path does not reject legitimate Chinese repetition or convert an isolated instrument label into a document heading',async()=>{
 const line='人人都要逐一確認。';
 assert.equal((await renderText(line,new Map(),async()=>{throw Error('already Chinese');},{nativePageLines:['SCOPE',line]})).text,line);
 let calls=0;
 const result=await renderText('SCOPE',new Map(),async()=>{calls++;return '示波器';},{
  nativePageLines:['Oscilloscope controls','SCOPE','This document describes the console.','Instrument inputs'],
 });
 assert.equal(result.text,'示波器');assert.equal(result.verifiedContextualHeading,undefined);assert.equal(calls,1);
 const r=await renderText('As the alarm sounds, step back, step back.',new Map(),async()=> '警報響起時，向後退、向後退。',{
   nativePageLines:['Emergency precautions','As the alarm sounds, step back, step back.','IMPORTANT'],
 });
 assert.equal(r.verifiedContextualHeading,undefined,'adjacent known heading cannot change an entire instruction');
});

test('native maintenance objective renders the entire coordinated statement ahead of the model',async()=>{
 const source='To PM the NX 7200 METAL ETCH promptly and effectively, while improving particle performance, tool recovery, and maximizing equipment uptime.';
 const draft=await renderText(source,new Map(),async()=>source,{nativePageLines:['Objective:',source,'Inspection:']});
 assert.deepEqual(draft,{text:'及時且有效地對 NX 7200 METAL ETCH 做預防保養，同時改善微粒控制與機台復機表現，並盡可能延長機台正常運轉時間。',caution:false,review:false,verifiedContextualHeading:true});
 for(const [head,row,tail] of [
  ['Instruction:',source,'Inspection:'],
  ['Objective:',source.replace('maximizing','reducing'),'Inspection:'],
  ['Objective:',source.replace('particle performance','pressure stability'),'Inspection:'],
  ['Objective:',source.replace('NX 7200','NX 7200-2 / NX 7201'),'Inspection:'],
  ['Objective:',source.replace('To PM','Do not PM'),'Inspection:'],
  ['Objective:',source,'Objective:'],
  ['Objective:',source,'Additional constraint: see step 8.'],
 ]){
   const result=await renderText(row,new Map(),async()=>row,{nativePageLines:[head,row,tail]});
   assert.equal(result.verifiedContextualHeading,undefined,row);
 }
});

test('explicit current same-scope manual objective correction wins over the built-in but not vice versa for auto cache',async()=>{
 const {verifiedNativeMaintenanceObjective}=await import('../src/native-contextual-heading.mjs');
 const {rememberCorrection,findScopedCorrection,fileCorrectionScope}=await import('../src/translation-memory.mjs');
 const source='To PM the NX 7200 METAL ETCH promptly and effectively, while improving particle performance, tool recovery, and maximizing equipment uptime.';
 const lines=['Objective:',source,'Inspection:'];
 const scope=fileCorrectionScope('fab','a'.repeat(64));
 const corrected='及時有效地完成 NX 7200 METAL ETCH 的預防保養，減少微粒、改善復機表現，並延長正常運轉時間。';
 const entries=rememberCorrection([],{scope,source,translation:corrected});
 const resolve=({scope,cached,entries})=>verifiedNativeMaintenanceObjective(source,lines,findScopedCorrection(entries,scope,source))?.text??cached;
 const expected=(await renderText(source,new Map(),()=>{throw Error('model called');},{nativePageLines:lines})).text;
 assert.equal(resolve({scope,cached:source,entries}),corrected);
 assert.equal(resolve({scope,cached:source,entries:[]}),expected);
 assert.equal(resolve({scope:fileCorrectionScope('fab','b'.repeat(64)),cached:'自動記憶裡不相干的舊稿。',entries}),expected);
 const invalid=rememberCorrection([],{scope,source,translation:corrected.replace(' METAL ETCH','')});
 assert.equal(resolve({scope,cached:source,entries:invalid}),expected);
 const altered=corrected.replace('METAL ETCH','METAL ETCH-2');
 assert.throws(()=>rememberCorrection([],{scope,source,translation:altered}));
 assert.equal(verifiedNativeMaintenanceObjective(source,lines,altered).text,expected);
});

test('an imported objective correction must preserve every positive objective, not just the model and digits',async()=>{
 const {verifiedNativeMaintenanceObjective}=await import('../src/native-contextual-heading.mjs');
 const {rememberCorrection,findScopedCorrection,fileCorrectionScope,serializeCorrections,readCorrections}=await import('../src/translation-memory.mjs');
 const model='NX 7200 METAL ETCH';
 const source=`To PM the ${model} promptly and effectively, while improving particle performance, tool recovery, and maximizing equipment uptime.`;
 const lines=['Objective:',source,'Inspection:'],scope=fileCorrectionScope('fab','a'.repeat(64));
 const expected=verifiedNativeMaintenanceObjective(source,lines).text;
 const complete=`有效且不延誤地完成 ${model} 的預防性維護，改善顆粒控制、加快設備恢復運轉，並提高機台可用率。`;
 const byImport=text=>{
  const entry={scope,source,translation:text};
  const items=readCorrections(serializeCorrections(rememberCorrection([],entry)));
  return verifiedNativeMaintenanceObjective(source,lines,findScopedCorrection(items,scope,source)).text;
 };
 assert.equal(byImport(complete),complete);
 for(const bad of [
  `${model} 的目的。`,
  `及時有效地做 ${model} 預防保養。`,
  complete.replace('有效且',''),complete.replace('不延誤地',''),
  complete.replace('預防性',''),complete.replace('改善顆粒控制、',''),
  complete.replace('加快設備恢復運轉，',''),complete.replace('，並提高機台可用率',''),
  complete.replace('提高機台可用率','降低機台可用率'),
  complete.replace('改善顆粒控制','不需改善顆粒控制'),
  complete.replace('有效且','無效但'),
  complete.replace('改善顆粒控制','改善 particle 顆粒控制'),
 ])assert.equal(byImport(bad),expected,bad);
});

test('complete native purpose tolerates equivalent punctuation and image-pair boundary while preserving printed model qualifiers',async()=>{
 const suffix='improving particle performance, tool recovery, and maximizing tool uptime';
 const fixtures=[
  ['NX 7200 METAL ETCH','in an effective and timely manner while', ['Chamber:', 'Description:']],
  ['NX 7200 METAL ETCH CHAMBER','in an effective and timely manner while',['Chamber:', 'Description:']],
  ['AMAT 5100 TXZ™ CHAMBER','promptly and effectively, while',['BEFORE','AFTER']],
 ];
 for(const [model,action,boundary] of fixtures){
   const row=`To PM the ${model} ${action} ${suffix}`;
   const nativePageLines=['Purpose of maintenance','OBJECTIVE:',row,...boundary];
   const r=await renderText(row,new Map(),async()=>row,{nativePageLines});
   assert.equal(r.text,`及時且有效地對 ${model} 做預防保養，同時改善微粒控制與機台復機表現，並盡可能延長機台正常運轉時間。`,model);
   assert.equal(r.verifiedContextualHeading,true);
   for(const lines of [['OBJECTIVE:',row,'Before'],['OBJECTIVE:',row,'AFTER','BEFORE'],
    ['OBJECTIVE:',row,'BEFORE','Mix solution.','AFTER'],['OBJECTIVE:',row,'Before working: turn off power.']]){
    const negative=await renderText(row,new Map(),async()=>row,{nativePageLines:lines});
    assert.equal(negative.verifiedContextualHeading,undefined);
   }
 }
});

test('verified downtime purpose differs from uptime and only joins near centered same-column native continuation',async()=>{
 const grouped=await import('../src/pdf-grouping.mjs');
 const joins=grouped.isPdfCenteredDowntimeObjectiveContinuation??(()=>false);
 const model='APPLIED MATERIALS®* QUANTUM – X™ PROCESS CHAMBER';
 const start=`To effectively PM the ${model} in a timely manner while improving particle performance, tool recovery, and`;
 const tail='minimizing equipment downtime';
 const old={x:66,y:415,w:476,h:12,text:'improving particle performance, tool recovery, and',styleRuns:[{fontName:'Text'}]};
 const first={...old,y:430,text:'To effectively PM the equipment'};
 const next={x:225,y:400,w:158,h:12,text:tail,styleRuns:[{fontName:'Text'}]};
 const heading={text:'OBJECTIVE:',boxes:[{x:275,y:444,w:58,h:14}]};
 assert.equal(joins(heading,{text:start,boxes:[first,old]},next),true);
 for(const [h,earlier,after] of [
  [{...heading,text:'Note:'},first,next],
  [{...heading,boxes:[{...heading.boxes[0],y:490}]},first,next],
  [heading,first,{...next,x:460}],
  [heading,first,{...next,x:70}],
  [heading,first,{...next,y:386}],
  [heading,first,{...next,text:'DOWNTIME TABLE:'}],
  [heading,first,{...next,styleRuns:[{fontName:'Other'}]}],
  [heading,{...first,y:481},next],
 ])assert.equal(joins(h,{text:start,boxes:[earlier,old]},after),false);
 const row=start+' '+tail;
 const draft=await renderText(row,new Map(),async()=>row,{nativePageLines:['Chamber PM','OBJECTIVE:',row,'Chamber:']});
 assert.equal(draft.text,`及時且有效地對 ${model} 做預防保養，同時改善微粒控制與機台復機表現，並盡可能縮短機台停機時間。`);
 assert.equal(draft.verifiedContextualHeading,true);
 const {rememberCorrection,findScopedCorrection,fileCorrectionScope}=await import('../src/translation-memory.mjs');
 const {verifiedNativeMaintenanceObjective}=await import('../src/native-contextual-heading.mjs');
 const scope=fileCorrectionScope('fab','a'.repeat(64));
 const context=['Chamber PM','OBJECTIVE:',row,'Chamber:'];
 for(const [proposed,use] of [
  [draft.text.replace('縮短機台停機時間','減少停機時間'),true],
  [draft.text.replace('縮短機台停機時間','延長正常運轉時間'),false],
  [draft.text.replace('縮短機台停機時間','延長停機時間'),false],
 ]) {
  const stored=rememberCorrection([],{scope,source:row,translation:proposed});
  assert.equal(verifiedNativeMaintenanceObjective(row,context,findScopedCorrection(stored,scope,row)).text,use?proposed:draft.text);
 }
 const noMerge=await renderText(start,new Map(),async()=>start,{nativePageLines:['Chamber PM','OBJECTIVE:',start,tail,'Chamber:']});
 assert.equal(noMerge.verifiedContextualHeading,undefined);
});

test('Arizona raster heading browser fixture uses current exact native source groups, not stale legacy row ordinal',async()=>{
 const {verifiedNativeHeading}=await import('../src/native-contextual-heading.mjs');
 const {readFile}=await import('node:fs/promises'),{createHash}=await import('node:crypto'),H=s=>typeof s==='string'?createHash('sha256').update(s).digest('hex'):null;
 const browser=await readFile(new URL('./public-technical-phrase-browser.mjs',import.meta.url),'utf8'),match=browser.match(/const rasterHeadingPins=(\[\[[\s\S]*?\]\]);/u);
 assert.ok(match);
 // This is source-metadata consistency only. The actual browser fixture
 // still independently re-extracts the exact original and proves native
 // raster ownership, geometry, before/after pixels, and reopened Save.
 const pins=new Function('return '+match[1])(),pack=JSON.parse(await readFile(new URL('../src/public-draft-result-pack.json',import.meta.url),'utf8')),doc=pack.find(r=>r.id==='kla-arizona-p15');
 assert.equal(doc.rawSHA,'762f9b40602d95fa60be69bd7094c1480b1be0c69bebaa07485eb61db71a16d3');
 for(const [page,ordinal,sourceSHA,targetSHA] of pins){
  const units=doc.nativeSkeleton[page-1].units,unit=units[ordinal-1],matches=units.filter(u=>H(u.orig)===sourceSHA);
  assert.equal(matches.length,1);assert.equal(H(unit.orig),sourceSHA);
  assert.equal(H(verifiedNativeHeading(unit.orig,units.map(u=>u.orig))),targetSHA);assert.equal(unit.boxes.length,1);
  assert.notEqual(H(units[ordinal]?.orig),sourceSHA);
 }
});

test('actual heading source and surrounding roles are honored on dense pages, not rejected by row count',async()=>{
 const [source,target,heading]=contexts[0],nativePageLines=[...heading,...Array.from({length:300},(_,i)=>'Supplementary reference '+i)];
 let calls=0;const r=await renderText(source,new Map(),async()=>{calls++;return '模型結果';},{nativePageLines});
 assert.equal(r.text,target);assert.equal(calls,0);
 const duplicate=await renderText(source,new Map(),async()=> '模型結果',{nativePageLines:[...nativePageLines,source]});
 assert.equal(duplicate.verifiedContextualHeading,undefined);
});
