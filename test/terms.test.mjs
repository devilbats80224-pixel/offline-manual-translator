import test from 'node:test';
import assert from 'node:assert/strict';
import {protect,restore,parseGlossary,splitLong,renderText,makeExport,draftSuffix,preserveInstruction} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
const fab=parseGlossary(defaultTerms('fab')), litho=parseGlossary(defaultTerms('litho'));
test('profiles and ambiguous target',()=>{
  assert.ok(fab.size>=195&&litho.size>=260);
  assert.equal(fab.get('target'),'靶材'); assert.equal(litho.get('target'),'標靶');
  assert.equal(litho.get('reticle'),'光罩');assert.equal(litho.get('overlay'),'疊對');
});
test('pins term, part number, units, fig. and prohibition',()=>{
  const q=protect('DO NOT remove Degas Heater AB-042 (Fig 1 & 2) below 2.5 N·m.',fab);
  const expected=['不得','除氣加熱器','AB-042','Fig 1 & 2','2.5 N·m'];
  assert.deepEqual(q.seq.map(z=>z[1]),expected);
  const m=restore(q.text,q.seq);for(const x of expected)assert.ok(m.includes(x));
  assert.equal(restore(q.text.replace(q.seq[2][0],''),q.seq),null);
  assert.equal(restore(q.text+q.seq[2][0],q.seq),null);
});
test('lost marker cannot delete protected fields',async()=>{
  const a=await renderText('DO NOT tighten AB-042 to 2.5 N·m.',fab,async x=>x.includes('QZXMN')?'lost':'文字');
  assert.equal(a.review,true);assert.equal(a.caution,true);
  for(const t of ['不得','AB-042','2.5 N·m'])assert.ok(a.text.includes(t));
});
test('never loses even one source character when splitting',()=>{
  for(const s of ['A'.repeat(3000),('a b c.\n').repeat(135), '甲'.repeat(800)])assert.equal(splitLong(s).join(''),s);
});
test('export makes imported markup inert',()=>{
  const text=makeExport('<img src=x>',[{label:'A',lines:['</script>'],result:['<iframe>']}]);
  assert.ok(text.includes('&lt;img'));assert.ok(text.includes('&lt;iframe&gt;'));assert.ok(!text.includes('<iframe>'));
});
test('duplicate glossary rejected',()=>assert.throws(()=>parseGlossary('RF = a\nrf = b'),/重複/u));

import {makeWorkspace,readWorkspace} from '../src/workspace.mjs';
test('portable local snapshot binds file and translations; rejects extra data', async()=>{
  const file=new File(['synthetic input'],'test.docx',{type:'application/octet-stream'});
  const r={label:'Word 正文',lines:['Lift ring'],result:['升降環（Lift ring）'],review:false,caution:false};
  const state=await makeWorkspace([{file,sections:[r],glossary:'a = 文'}],'a = 文','fab');
  const b=await readWorkspace(state);
  assert.equal(b.jobs[0].file.name,'test.docx');assert.equal(await b.jobs[0].file.text(),'synthetic input');assert.deepEqual(b.jobs[0].sections,[r]);
  await assert.rejects(readWorkspace(new Blob([state,'unexpected bytes'])),/尾端/u);
});
test('empty model text preserves original and reports review instead of making up a translation', async()=>{
  const source='DEFECTS FROM DEGAS CHAMBER';
  await assert.doesNotReject(async()=>{
    const got=await renderText(source,fab,async()=> '');
    assert.match(got.text,/DEFECTS FROM/u);assert.match(got.text,/除氣腔室/u);
    assert.equal(got.review,true);assert.equal(got.untranslated,true);
  });
});

test('numbered instructions and URLs bypass word hallucinations',async()=>{
  const mustNotRun=()=>{throw Error('Unexpected model call');};
  assert.equal((await renderText('Step 7:',fab,mustNotRun)).text,'步驟 7：');
  assert.equal((await renderText('www.example.test',fab,mustNotRun)).text,'www.example.test');
  assert.equal((await renderText('RD',fab,mustNotRun)).text,'RD');
});
test('repeated model garbage cannot silently reach the translated page',async()=>{
  const x=await renderText('Reinstall Degas Heater.',fab,async()=> '裝裝裝裝裝裝裝裝');
  assert.match(x.text,/除氣加熱器/u);assert.equal(x.review,true);
  assert.equal(x.untranslated,true);assert.doesNotMatch(x.text,/裝裝裝/u);
});
test('cleaning-liquid fragments preserve the exact technical term without calling the model',async()=>{
  const mustNotRun=()=>{throw Error('Unexpected model call');};
  for(const [source,want] of [['with IPA','用異丙醇（IPA）'],['with DI water','用去離子水（DI water）'],['with UPW','用超純水（UPW）'],['IT.','IT.'],['AS','AS']]){
    assert.equal((await renderText(source,fab,mustNotRun)).text,want);
  }
});

test('flags both layout and translation drafts after loading workspace or translating',()=>{
  assert.equal(draftSuffix([{review:true}],0),'_繁中_待校對');
  assert.equal(draftSuffix([{review:false,caution:true}],0),'_繁中');
  assert.equal(draftSuffix([{review:true}],1),'_繁中_有待排版');
});

import {estimatedLines,officeReflowRisk} from '../src/layout-report.mjs';
test('PDF measures extra lines and reports an unbreakable glyph longer than the box',()=>{
  const width=s=>s.length;
  assert.equal(estimatedLines(['冷','卻','機'],3,width),1);
  assert.equal(estimatedLines(['冷','卻','機'],2,width),2);
  assert.equal(estimatedLines(['Target'],5,width),null);
});
test('Office flags added explicit lines and visual expansion without claiming pagination',()=>{
  assert.equal(officeReflowRisk('fan','風扇'),null);
  assert.deepEqual(officeReflowRisk('Fan','風扇（Fan）'),{sourceLines:1,translatedExplicitLines:1,sourceWidthUnits:3,translatedWidthUnits:11});
  assert.equal(officeReflowRisk('Fan','風\n扇').translatedExplicitLines,2);
});

test('original output keeps recognized high-risk and step commands',()=>{
  assert.equal(preserveInstruction('Never load a mask without stripping off the photoresist.'),true);
  assert.equal(preserveInstruction('Step 13: Remove the cover.'),true);
  assert.equal(preserveInstruction('The Degas Heater is shown in this figure.'),false);
});
test('known negative load clause cannot become unload while retaining prerequisite',async()=>{
  const source='Never load a mask without first stripping off the photoresist.';
  const badModel=async()=> '絕對不要卸載光罩。';
  const a=await renderText(source,litho,badModel);
  assert.equal(a.caution,true);
  assert.match(a.text,/未先去除光阻（photoresist），不得裝載光罩（mask）/u);
  assert.doesNotMatch(a.text,/卸載/u);
});
test('contextual action pairs protect loading direction without redefining a generic load',()=>{
  const a=protect('Load the wafer. Unload the reticle. Check the motor load.',litho);
  assert.match(a.seq.map(x=>x[1]).join(' '),/裝載（Load）/u);
  assert.match(a.seq.map(x=>x[1]).join(' '),/卸載（Unload）/u);
  assert.match(a.text,/motor load/u);
});
test('Taiwanese fab wording uses exact ordinary glossary values, preserves explicit aliases and distinguishes focus from focal length',()=>{
  for(const [pair,want] of [['Preclean Chamber','預清洗腔室'],['LoadLock','真空裝載室'],['EFEM','設備前端模組']]){
    assert.equal(protect(pair,fab).seq[0][1],want);
  }
  assert.equal(protect('Focus',litho).seq[0][1],'對焦');
  assert.equal(protect('Photolithography',litho).seq[0][1],'微影');
  initKnownSemantic('Chamber','腔室');
  initKnownSemantic('Wafer','晶圓');
  initKnownSemantic('Wafers','晶圓');
  assert.equal(protect('Preclean Chamber',parseGlossary('Preclean Chamber = 預清洗腔室（Preclean Chamber）')).seq[0][1],'預清洗腔室（Preclean Chamber）','explicit bilingual glossary value is not removed');
  function initKnownSemantic(source,want){for(const terms of [fab,litho])assert.equal(protect(source,terms).seq[0][1],want);}
});

test('manufacturer and product caption never turn into gibberish or PVC',async()=>{
  const mustNotRun=()=>{throw Error('technical heading should bypass model');};
  const a=await renderText('APPLIED MATERIALS® ENDURA® PVD',fab,mustNotRun);
  assert.equal(a.text,'應用材料（Applied Materials） Endura® PVD');
  assert.equal((await renderText('AMAT ENDURA®* PVD DEGAS',fab,mustNotRun)).text,'AMAT Endura®* PVD 除氣');
  assert.equal((await renderText('CHAMBER BEFORE PM',fab,mustNotRun)).text,'保養前的腔室');
  assert.equal((await renderText('CHAMBER AFTER PM',fab,mustNotRun)).text,'保養後的腔室');
  assert.equal((await renderText('GENERATION HEATER',fab,mustNotRun)).text,'代加熱器');
});
test('preserve legitimate English IDs and reject invented leaked placeholder text',async()=>{
  const seq=protect('Applied Materials met the requirement.',fab);
  assert.equal(seq.seq[0][1],'應用材料');
  assert.equal(restore('應用材料 QQQ',[]),null);
  assert.equal(restore('已完成 PM-004',[]),'已完成 PM-004');
  assert.equal(restore('請不要 QZX MN',[]),null);
});
test('component remains context-sensitive across equipment and chemistry',async()=>{
  const a=await renderText('Vacuum Chamber Components:',fab,async()=>{throw Error('heading should not use model');});
  assert.equal(a.text,'真空腔室零組件（Vacuum Chamber Components）：');
  assert.equal(protect('Chemical Component',fab).seq[0][1],'化學成分');
  assert.equal(protect('Electronic Components',fab).seq[0][1],'電子元件');
  assert.deepEqual(protect('Absent component',fab).seq,[]);
});

import {isPdfSuperscriptOrdinal,hasPdfColumnBreak,sharesPdfAlignment,isPdfContentsRow} from '../src/pdf-grouping.mjs';
test('PDF groups raised ordinal suffixes and centered paragraphs but splits table columns',()=>{
  const unit=(str,x,y,width,height)=>({str,transform:[height,0,0,height,x,y],width,height});
  assert.equal(isPdfSuperscriptOrdinal(unit('3',248,525,9,18),unit('RD',257,533,17,12)),true);
  assert.equal(isPdfSuperscriptOrdinal(unit('A',248,525,9,18),unit('RD',257,533,17,12)),false);
  assert.equal(hasPdfColumnBreak(unit('Residue:',67,386,212,12),unit('PROCESS',288,386,60,12)),true);
  assert.equal(sharesPdfAlignment({x:109,w:394},{x:93,w:426}),true);
  assert.equal(sharesPdfAlignment({x:67,w:185},{x:288,w:221}),false);
});
test('restores the complete equipment title after reconstructing raised ordinal text', async()=>{
  const x=await renderText('AMAT ENDURA®* PVD DEGAS CHAMBER 3RD GENERATION HEATER',fab,async()=>{throw Error('no model');});
  assert.equal(x.text,'應用材料（AMAT）Endura®* PVD 除氣腔室第 3 代加熱器');
});

test('common SOP clauses become natural Taiwan Chinese and keep condition scope',async()=>{
  const noModel=async()=>{throw Error('supported grammatical forms must be rendered as one clause');};
  const checks=[
    ['Before installing the shield, check the ceramic insulator.', '安裝遮罩（shield）前，先確認陶瓷絕緣件（ceramic insulator）。'],
    ['Do not remove the cover until the indicator turns off.', '指示燈（indicator）熄滅前，不可拆下外蓋（cover）。'],
    ['If the alarm remains active, stop the operation.', '如果警報（alarm）仍未解除，停止操作。'],
    ['After cleaning the chamber, inspect the O-ring.', '清潔腔室（chamber）後，檢查 O 型環（O-ring）。'],
  ];
  for(const [source,want] of checks){
    const z=await renderText(source,fab,noModel);
    assert.equal(z.text,want,source);
    assert.equal(z.caution,true,source);
  }
});
test('procedure rewrite does not silently discard qualifications outside the supported grammar',async()=>{
  assert.match((await renderText('Before carefully installing the shield, check the ceramic insulator.',fab,async x=>x)).text,/carefully/u);
});
test('roundtrip quality gate flags recurring low-level failures on unseen wording',()=>{
  assert.deepEqual(translationIssues('Estimate the duration of tool recovery.', '估算工具回收所需的時間。'),['tool-recovery-meaning']);
  assert.deepEqual(translationIssues('Confirm PVD settings.', '確認 PVC 設定。'),['pvd-pvc-confusion']);
  assert.deepEqual(translationIssues('PM sheet: allow 5 minutes to settle.', '保養表：靜置 5 分鐘。'),[]);
  assert.deepEqual(translationIssues('Apply the solution only after the light turns off.', '指示燈熄滅前就可使用溶液。'),['order-reversal']);
  assert.deepEqual(translationIssues('If the cable is wet, do not reconnect it.', '線材潮濕時重新連接。'),['missing-prohibition']);
  assert.deepEqual(translationIssues('Set 20 kPa.', '設為 200 kPa。'),['number-mismatch']);
});

import {translationIssues} from '../src/translation-quality.mjs';
test('unsafe model output cannot silently become the translated draft', async()=>{
  const x=await renderText('Estimate expected tool recovery.',fab,async()=> '估算預期工具回收。');
  assert.equal(x.text,'Estimate expected tool recovery.');
  assert.equal(x.review,true);
  assert.equal(x.untranslated,true);
});

test('does not expand dummy English it as information technology in uppercase prose', async()=>{
  const source='IT IS IMPORTANT TO CHECK THE ALIGNMENT.';
  const good='務必確認對位狀況。';
  assert.deepEqual(translationIssues(source,good),[]);
  assert.deepEqual(translationIssues(source,'資訊技術對檢查對位很重要。'),['dummy-it-expanded']);
  assert.deepEqual(translationIssues('The IT department will confirm.', '資訊科技部門會確認。'),[]);
  const x=await renderText(source,fab,async()=> '信息技術對檢查對位很重要。');
  assert.equal(x.text,source);
  assert.equal(x.review,true);
});
test('catches swapped wafer handling directions without treating a load lock as a command',()=>{
  assert.deepEqual(translationIssues('Load the wafer into the chamber.', '將晶圓從腔室卸載。'),['load-unload-reversal']);
  assert.deepEqual(translationIssues('Unload the wafer from the chamber.', '將晶圓裝載到腔室。'),['load-unload-reversal']);
  assert.deepEqual(translationIssues('Unload the wafer from the load lock.', '從裝載鎖定腔（load lock）卸載晶圓。'),[]);
  assert.deepEqual(translationIssues('Check the load lock after the test.', '測試後檢查裝載鎖定腔。'),[]);
});

test('partial PDF illustration translations survive local workspace save',async()=>{
 const file=new File(['synthetic'],'image.pdf',{type:'application/pdf'});
 const readout={label:'PDF 第 1 頁 · 圖片辨識待校（1 段）',lines:['DEGAS HEATER'],result:['除氣加熱器（DEGAS HEATER）'],review:true,caution:false};
 const snap=await makeWorkspace([{file,sections:[],imageSections:[readout],imageGlossary:'heater = 加熱器'}],'heater = 加熱器','fab');
 const resumed=(await readWorkspace(snap)).jobs[0];
 assert.deepEqual(resumed.imageSections,[readout]);
 assert.equal(resumed.imageGlossary,'heater = 加熱器');
});

test('maintenance narrative puts the action and purpose into natural Taiwan Chinese, without inventing an IT subject',async()=>{
 const noModel=async()=>{throw Error('supported narrative should not go through a word-level model');};
 const a=await renderText('It is common for different chambers to have different levels of dust, but it is important to remove all dust for stable equipment operation (See Fig 2a & 2b).',fab,noModel);
 assert.equal(a.text,'各腔室的粉塵量不同，是常見的情況。不過，為了讓設備穩定運作，仍須清除所有粉塵。（見圖 2a、2b）');
 assert.equal(a.caution,false);
 const b=await renderText('It is common for different processes to have different levels of buildup, but important to remove all residue without touching the O-ring.',fab,async t=>t);
 assert.match(b.text,/without touching/u);
});

test('unless and only after preserve the condition that must happen before a maintenance action',async()=>{
 const x=await renderText('Do not install the shield unless the valve is closed.',fab,async()=>{throw Error('use reviewed grammar');});
 assert.equal(x.text,'閥（valve）未關閉前，不可安裝遮罩（shield）。');
 assert.equal(x.caution,true);
 const y=await renderText('Install the shield only after the indicator turns off.',fab,async()=>{throw Error('use reviewed grammar');});
 assert.equal(y.text,'等指示燈（indicator）熄滅後，才能安裝遮罩（shield）。');
 assert.equal(y.caution,true);
});
test('translation receives a complete unmasked operation rather than disconnected word fragments',async()=>{
 const source='Carefully check the Degas Heater for residue before the next step.';
 const sentence='進行下一個步驟前，請仔細檢查除氣加熱器是否有殘留物。';
 const seen=[];
 const result=await renderText(source,parseGlossary('Degas Heater = 除氣加熱器'),async input=>{
  seen.push(input);
  return input===source?sentence:'無關文字';
 });
 assert.equal(result.text,'進行下一個步驟前，請仔細檢查除氣加熱器是否有殘留物。');
 assert.deepEqual(seen,[source]);
 assert.equal(result.untranslated,undefined);
});
test('when whole-context translation loses part ID, never guess by translating fragments of an unknown operation',async()=>{
 const source='Observe AB-042 before starting the next chamber check.';
 const seen=[];
 const result=await renderText(source,parseGlossary(''),async input=>{
  seen.push(input);
  return input.includes('QZXMN')?'遺失標記':'檢查腔室前先看元件。';
 });
 assert.equal(result.text,source);
 assert.equal(result.untranslated,true);
 assert.ok(seen.every(input=>input.includes('before starting the next chamber check')));
});
test('PDF trademark runs stay with their noun on the same baseline, including an alternate trademark height',async()=>{
 const {isPdfRaisedTrademark}=await import('../src/pdf-grouping.mjs');
 const run=(str,x,y,width,height)=>({str,width,height,transform:[height,0,0,height,x,y]});
 assert.equal(isPdfRaisedTrademark(run('UltraSOLV',192,470,54,12),run('® ',246,474,10,6)),true);
 assert.equal(isPdfRaisedTrademark(run('shield',45,200,30,12),run('™',191,204,9,7)),false);
 assert.equal(isPdfRaisedTrademark(run('hold',52,450,24,12),run('®',76,468,8,6)),false);
});
test('a wrapped figure reference stays inside its operation, not merged across table columns or figures',async()=>{
 const {isPdfWrappedReference}=await import('../src/pdf-grouping.mjs');
 const line=(text,x,y,w,h)=>({text,x,y,w,h});
 const a=line('Assembly to help prevent moisture entering the heater (See',126,431,432,12);
 assert.equal(isPdfWrappedReference(a,line('Fig 5)',126,418,31,12)),true);
 assert.equal(isPdfWrappedReference(a,line('Fig 5: heater',126,418,62,12)),false);
 assert.equal(isPdfWrappedReference(a,line('Fig 5)',322,418,31,12)),false);
 assert.equal(isPdfWrappedReference(line('Clean the assembly.',126,431,432,12),line('Fig 5)',126,418,31,12)),false);
});
test('a consumable trademark and its action cannot become an invented chemical',async()=>{
 const source='Take HT1732 UltraSOLV® Swab and place it into the center hole.';
 const result=await renderText(source,parseGlossary(''),async()=> '將超硫化物溶液 HT1732 流入中心孔。');
 assert.equal(result.untranslated,true);
 assert.equal(result.text,source);
});
test('lightly dampen cannot be translated as pressure reduction',async()=>{
 const source='Lightly dampen the pad with approved cleaning fluid.';
 const result=await renderText(source,parseGlossary(''),async()=> '用核准清潔劑輕度降壓。');
 assert.equal(result.untranslated,true);
 assert.equal(result.text,source);
});
test('wrapped PDF figure numbers remain attached even when a final line has no English letters',async()=>{
 const {isPdfFigureTail,isPdfWrappedReference}=await import('../src/pdf-grouping.mjs');
 const line=(text,x,y,w,h)=>({text,x,y,w,h});
 assert.equal(isPdfFigureTail('11 & 12)'),true);
 assert.equal(isPdfFigureTail('25)'),true);
 assert.equal(isPdfFigureTail('25'),false);
 assert.equal(isPdfWrappedReference(line('Clear the residue (See Fig',126,690,432,12),line('11 & 12)',126,677,46,12)),true);
 assert.equal(isPdfWrappedReference(line('Cover every area (See Fig 24 &',126,703,432,12),line('25)',126,690,18,12)),true);
 assert.equal(isPdfWrappedReference(line('Clear the residue (See Fig',126,690,432,12),line('25)',550,677,18,12)),false);
});
test('workspace retains distinct unresolved blocks across reopen and rejects misplaced flags',async()=>{
 const f=new File(['source'],'ops.pdf',{type:'application/pdf'});
 const s={label:'PDF 第 1 頁',lines:['Unresolved','Valid'],result:['原文仍難確認','已翻譯'],review:true,caution:true,unresolved:[true,false]};
 const work=await makeWorkspace([{file:f,sections:[s]}],'','fab');
 const reopen=await readWorkspace(work);
 assert.deepEqual(reopen.jobs[0].sections[0].unresolved,[true,false]);
 await assert.rejects(()=>makeWorkspace([{file:f,sections:[{...s,unresolved:[true]}]}],'','fab'),/未翻段落/u);
 await assert.rejects(()=>makeWorkspace([{file:f,sections:[{...s,unresolved:[1,0]}]}],'','fab'),/未翻段落/u);
});
test('exact catalog labels and simple figure references need no guessed prose',async()=>{
 const noModel=()=>{throw Error('Exact labels should not invoke machine translation');};
 const a=await renderText('Degas Heater AB-042',fab,noModel);
 assert.equal(a.text,'除氣加熱器 AB-042');
 const b=await renderText('LITHIUS Pro™ Z',fab,noModel);
 assert.equal(b.text,'塗布顯影設備（LITHIUS Pro™ Z）');
 const c=await renderText('The Degas Heater AB-042 is shown in this figure.',fab,noModel);
 assert.equal(c.text,'圖中顯示除氣加熱器 AB-042。');
});
test('inline figure caption label does not split into a fake table label and independent verb',()=>{
 const line=(str,x,width)=>({str,width,height:10,transform:[10,0,0,10,x,491]});
 assert.equal(hasPdfColumnBreak(line(':',296,5),line('Removing',307,50),'Fig 1 & 2 :'),false);
 assert.equal(hasPdfColumnBreak(line(':',296,5),line('Removing',392,50),'Fig 1 & 2 :'),true);
 assert.equal(hasPdfColumnBreak(line(':',296,5),line('2 psi',307,50),'Set point :'),true);
});
test('equipment maintenance never gives the Prime Minister as the translation of PM',async()=>{
 const p='These grooves were not cleaned during the previous PM.';
 const out=await renderText(p,fab,async (input)=>input.includes('preventive maintenance')?'上次預防保養時，這些溝槽沒有清乾淨。':'上屆首相任期內沒有清理溝槽。');
 assert.match(out.text,/預防保養/u);
 assert.doesNotMatch(out.text,/首相/u);
 const hazard=await renderText('The PM will become easier once the chamber is clean.',fab,async()=> '首相會更容易，等腔室清潔後。');
 assert.equal(hazard.untranslated,true);
});
test('page context disambiguates a continued PM note without confusing noon times or political text', async()=>{
 const fragment='FREQUENTLY, THE PM WILL BECOME EASIER';
 const model=async input=>input.includes('preventive maintenance')?'經常做，預防保養會更容易。':'首相經常會變得容易一點。';
 const opts={maintenanceContext:true};
 const good=await renderText(fragment,fab,model,opts);
 assert.match(good.text,/預防保養/u);
 assert.equal(good.untranslated,undefined);
 const timed=await renderText('Clean the chamber after 3 PM.',fab,async input=>{
  const markers=input.match(/QZXMNAB\d{4}CDXZQ/gu);assert.equal(markers?.length,2);
  assert.match(input,/after QZXMNAB\d{4}CDXZQ PM\.$/u);assert.doesNotMatch(input,/preventive maintenance/u);
  return `下午 ${markers[1]} 點後清潔${markers[0]}。`;
 },opts);
 assert.equal(timed.text,'下午 3 點後清潔腔室。');assert.doesNotMatch(timed.text,/預防保養|首相/u);
 const bad=await renderText(fragment,fab,async()=> '首相會變得容易。',opts);
 assert.equal(bad.untranslated,true);
});
test('equipment maintenance heading translates the known module and retains product and continuation marker',async()=>{
 const x=await renderText('AMAT ENDURA®* DEGAS CHAMBER PM PROCEDURE (CONT’D):',fab,()=>{throw Error('Verified catalog heading should be deterministic');});
 assert.equal(x.text,'應用材料（AMAT）Endura®* 除氣腔室（DEGAS CHAMBER）預防保養流程（續）：');
});
test('recover hours and non-exact timing without changing its unit',async()=>{
 const m=()=>{throw Error('Known duration label must not invoke the model');};
 assert.equal((await renderText('24 hours',fab,m)).text,'24 小時');
 assert.equal((await renderText('Recovery time:',fab,m)).text,'機台恢復時間：');
 assert.equal((await renderText('Recovery time: 24 to 48 hours',fab,m)).text,'機台恢復時間：24～48 小時');
});
test('figure cross-references survive fluently even when the engine cannot translate the citation',async()=>{
 const src='Wipe the heater with a lint-free sheet (See Fig 7 & 8).';
 const out=await renderText(src,new Map(), async input=>input==='Wipe the heater with a lint-free sheet.'?'用無塵擦拭紙擦拭加熱器。':'請參見圖表。');
 assert.deepEqual(out,{text:'用無塵擦拭紙擦拭加熱器（見圖 7、8）。',caution:true,review:false});
 const caption=await renderText('Fig 10b: Drying the panel',new Map(),async input=>input==='Drying the panel'?'乾燥面板':'面板的內容');
 assert.equal(caption.text,'圖 10b：乾燥面板');
});
test('figure handling flags unknown clauses and never drops the original reference',async()=>{
 const src='Inspect the assemblies (See Fig 6–8)';
 const out=await renderText(src,new Map(),async()=> 'English only');
 assert.equal(out.untranslated,true);
 assert.equal(out.text,src);
});
test('supplier fluid names and packaging structures preserve their distinct meanings in both profiles',async()=>{
 for(const terms of [fab,litho]){
  const exact=async en=>(await renderText(en,terms,()=>{throw Error('Verified exact catalog term absent: '+en);})).text;
  assert.equal(await exact('barrier CMP slurry'),'阻障層化學機械平坦化研磨液');
  assert.equal(await exact('post-CMP cleaner'),'化學機械平坦化後清洗液');
  assert.equal(await exact('RDL interposer'),'重佈線中介層');
  assert.equal(await exact('local silicon interconnect'),'局部矽互連');
  assert.equal(await exact('wafer edge trimming'),'晶圓邊緣修整');
 }
});
test('normal maintenance language reads the dampened material as the instrument, not the part',async()=>{
 const noModel=()=>{throw Error('Reviewed assembly-cleaning clause should parse deterministically');};
 const x=await renderText('Using lightly dampened UltraSOLV® Sponge wipe Degas Heater (See Fig 7)',fab,noModel);
 assert.equal(x.text,'用稍微沾濕的無塵清潔海綿（UltraSOLV® Sponge）擦拭除氣加熱器（Degas Heater）（見圖 7）。');
 assert.equal(x.caution,true);
 const y=await renderText('Using a lightly dampened cleanroom wiper, wipe the chamber lid.',new Map([['cleanroom wiper','無塵擦拭布'],['chamber lid','腔室上蓋']]),noModel);
 assert.equal(y.text,'用稍微沾濕的無塵擦拭布擦拭腔室上蓋。');
});

test('table of contents isolates neighboring leader rows and preserves part and page references',async()=>{
 assert.equal(isPdfContentsRow('2. Table of Contents ....................................... 1'),true);
 assert.equal(isPdfContentsRow('Measured at 5.0 ± 0.2 µm.'),false);
 const terms=parseGlossary(''), notNeeded=()=>{throw Error('Recognized heading needs no model');};
 assert.equal((await renderText('2. Table of Contents ....................................... 1',terms,notNeeded)).text,'2. 目錄 ······ 1');
 assert.equal((await renderText('8. Revision History',terms,notNeeded)).text,'8. 修訂紀錄');
 assert.equal((await renderText('Revision 1-051910',terms,notNeeded)).text,'版本 1-051910');
 const sentence='The film remained in the C-1.1 chamber for 3 minutes.';
 assert.equal((await renderText(sentence,terms,async()=>null)).untranslated,true);
});

test('UI steps retain exact keys, section ID, and figure reference while translating the sentence',async()=>{
 const noGuess=()=>{throw Error('Known device keys must not be guessed by the model');};
 const a=await renderText('6.3.3 Press Man Load button. See Figure 3.',fab,noGuess);
 assert.equal(a.text,'6.3.3 按下 Man Load（手動裝載）按鈕。見圖 3。');
 assert.equal(a.caution,true);
 assert.equal(preserveInstruction('6.3.3 Press Man Load button. See Figure 3.'),true);
 const b=await renderText('7.2.1 Click the Level button. See Figure 4, Analysis Window.',fab,noGuess);
 assert.equal(b.text,'7.2.1 點選 Level（整平）按鈕。見圖 4（分析視窗）。');
 const c=await renderText('Press the override button only if the lamp turns green.',fab,async()=>null);
 assert.equal(c.untranslated,true);
});
test('known document title translates SOP while keeping the equipment maker name',async()=>{
 const a=await renderText('Tencor Profilometer SOP',fab,()=>{throw Error('Do not guess a known equipment heading');});
 assert.equal(a.text,'Tencor 輪廓儀操作規程（Profilometer SOP）');
});

test('standalone figure IDs can reconnect to the next aligned caption but not another column',async()=>{
 const {isPdfCaptionContinuation}=await import('../src/pdf-grouping.mjs');
 const a={x:95,y:400,w:44,h:10,text:'Fig 42 & 43:'};
 const b={x:97,y:386,w:220,h:11,text:'ScrubWRIGHT Pen cleaning tight grooves along the top'};
 assert.equal(isPdfCaptionContinuation(a,b),true);
 assert.equal(isPdfCaptionContinuation(a,{...b,x:300}),false);
 assert.equal(isPdfCaptionContinuation(a,{...b,text:'Step 5: Remove hardware'}),false);
});

test('partial glossary output cannot silently count an English instruction as translated',async()=>{
 const {translationIssues}=await import('../src/translation-quality.mjs');
 const original='Wipe the chamber with DI water before installing the shield.';
 const mixed='擦拭腔室（chamber）後 before installing the shield.';
 const plausible='安裝遮罩（shield）前，先用去離子水（DI water）擦拭腔室（chamber）。';
 assert.ok(translationIssues(original,mixed).includes('english-clause-left'));
 assert.ok(!translationIssues(original,plausible).includes('english-clause-left'));
 assert.ok(translationIssues('Do not start until the interlock is confirmed.','不可啟動。').includes('missing-condition'));
 assert.ok(!translationIssues('Do not start until the interlock is confirmed.','連鎖保護未確認前，不可啟動。').includes('missing-condition'));
});

test('cleaning instructions preserve fluid and equipment boundary in natural Chinese',async()=>{
 const rejected=()=>{throw Error('Known safety boundary should not need fallback');};
 const a=await renderText('DO NOT ALLOW DI WATER TO RUN BELOW HEATER',fab,rejected);
 assert.equal(a.text,'不可讓去離子水（DI Water）流到加熱器下方。');
 assert.equal(a.caution,true);
 const b=await renderText('Do not allow the IPA to run inside the chamber.',fab,rejected);
 assert.equal(b.text,'不可讓異丙醇（IPA）流入腔室內。');
 const c=await renderText('Do not allow DI water to run below heater while bypassing the regulator.',fab,async()=>null);
 assert.equal(c.untranslated,true);
});

test('optical mask is not a face mask; exact optical setup action remains in order',async()=>{
 const {translationIssues}=await import('../src/translation-quality.mjs');
 const a='1.1 Prior to loading your mask, verify CH1 is green on the CIC controller';
 assert.ok(translationIssues(a,'1.1 裝載口罩前，確認 CIC 控制器上的 CH1 亮綠燈。').includes('wrong-mask-domain'));
 assert.equal(translationIssues('Wear a mask when entering the cleanroom.','進入無塵室時請戴口罩。').includes('wrong-mask-domain'),false);
 const prepared=await renderText(a,litho,()=>{throw Error('Known optical check should keep CH1 and CIC');});
 assert.equal(prepared.text,'1.1 裝載光罩（mask）前，確認 CIC 控制器上的 CH1 亮綠燈。');
 const b=await renderText('Prior to loading the mask, verify CH2 is green on the CIC controller',litho,()=>{throw Error('Keep the real channel name');});
 assert.match(b.text,/CH2/);
});

test('checks known liquid/applicator roles, and tolerates typography in unchanged units',async()=>{
 const {translationIssues}=await import('../src/translation-quality.mjs');
 const en='Apply the cleaner to the cloth.';
 assert.ok(translationIssues(en,'把擦拭布塗在清潔劑上。').includes('apply-role-reversal'));
 assert.ok(!translationIssues(en,'把清潔劑塗在擦拭布上。').includes('apply-role-reversal'));
 const v=await renderText('Apply IPA to the sponge.',fab,()=>{throw Error('Known fluid-applicator role should not need a model');});
 assert.equal(v.text,'將異丙醇（IPA）塗在海綿上。');
 assert.ok(!translationIssues('Verify output at 365nm on CH1.', '確認 CH1 在 365 nm 下的輸出。').includes('number-mismatch'));
 assert.ok(translationIssues('Verify output at 365nm on CH1.', '確認 CH1 在 366 nm 下的輸出。').includes('number-mismatch'));
 assert.ok(translationIssues('Use DI water on the heater.', '用水處理加熱器。').includes('missing-di-water'));
 assert.ok(translationIssues('The stylus will lower and the scan will begin.', '筆將下降，掃描將開始。').includes('stylus-not-pen'));
});

test('one manual can contain optical, PPE, metrology and touchscreen terms independently',async()=>{
 const fake=async s=>({
  'Inspect the mask before exposure.':'曝光前，檢查光罩。',
  'Wear a mask in the exposure room.':'在曝光室內請戴口罩。',
  'A mask is required.':'需要遮罩。',
  'Use the stylus on the touchscreen.':'使用觸控筆操作觸控螢幕。',
  'The stylus scans the surface on the profilometer.':'輪廓儀（profilometer）的觸針掃描表面。',
 }[s]??'');
 for(const terms of [fab,litho]){
  const a=await renderText('Inspect the mask before exposure.',terms,fake);
  assert.match(a.text,/光罩/u);
  const b=await renderText('Wear a mask in the exposure room.',terms,fake);
  assert.match(b.text,/口罩/u);assert.doesNotMatch(b.text,/光罩/u);
  const c=await renderText('A mask is required.',terms,fake);
  assert.doesNotMatch(c.text,/光罩|口罩/u);
  const d=await renderText('Use the stylus on the touchscreen.',terms,fake);
  assert.match(d.text,/觸控筆/u);assert.doesNotMatch(d.text,/觸針/u);
  const e=await renderText('The stylus scans the surface on the profilometer.',terms,fake);
  assert.match(e.text,/觸針/u);
 }
});

test('neighboring optical sentence cannot trigger an unrelated mask; mixed senses are not swapped',async()=>{
 const mixed='The exposure stage is ready. A mask is required.';
 const a=await renderText(mixed,litho,async()=> '曝光台已就緒。必須準備光罩。');
 assert.equal(a.untranslated,true);
 const two='Wear the mask, then load the mask into the aligner.';
 const b=await renderText(two,litho,async()=> '請先戴上口罩，再把光罩裝載到對位機。');
 assert.match(b.text,/口罩.*光罩.*裝載/u);
 const {translationIssues}=await import('../src/translation-quality.mjs');
 assert.ok(translationIssues('Wear the mask in the exposure room.','進入曝光室請戴光罩。').includes('wrong-mask-domain'));
});

test('scrubbing residue is cleared from an abrasive without changing wafer unload',async()=>{
 const fail=()=>{throw Error('Verified procedure grammar should not need a model');};
 const q=await renderText('Repeat steps 7 – 13, scrubbing the remaining areas of the Degas Heater, ensuring to rinse UltraSOLV® Sponge and unload 360 Grit Diamond ScrubPAD as necessary (See Fig 19)',fab,fail);
 assert.equal(q.text,"重複步驟 7～13，用 360 Grit 鑽石研磨墊（Diamond ScrubPAD）刷洗除氣加熱器（Degas Heater）剩下的部位。視需要沖洗無塵清潔海綿（UltraSOLV® Sponge），也把研磨墊沾到的沉積物清掉（見圖 19）。");
 assert.doesNotMatch(q.text,/卸載/u);
 const wafer=await renderText('Unload the wafer.',fab,fail);
 assert.match(wafer.text,/卸載.*晶圓/u);
 const ambiguous=await renderText('Unload the abrasive from the carrier.',fab,async()=> '將磨料從載具上卸下。');
 assert.doesNotMatch(ambiguous.text,/沉積物/u);
});
test('optical equipment titles recognize model and aligner type without changing its name',async()=>{
 const t=await renderText('Karl Suss MA6 Mask Aligner',fab,()=>{throw Error('Known device type should not need a model');});
 assert.equal(t.text,'Karl Suss MA6 光罩對位機（Mask Aligner）');
});

test('cleaning captions preserve tool, action, target and references without guessing other layouts',async()=>{
 const fail=()=>{throw Error('Known caption grammar should not use fallback');};
 const fixtures=[
 ['Fig 3: HT9423 CushionPAD and Degas Heater lift ring',/圖 3：.*HT9423.*CushionPAD.*升降環/u],
 ['Fig 5: UltraSOLV® swab in center of Degas Heater Assembly',/圖 5：.*加熱器總成.*中央.*UltraSOLV® swab/u],
 ['Fig 8 & 9: Diamond ScrubPAD scrubbing a small portion of Degas Heater',/圖 8、9：用.*Diamond ScrubPAD.*擦洗.*除氣加熱器.*小區域/u],
 ['Fig 10b: Degas Heater before scrub with 360 Grit Diamond ScrubPAD',/圖 10b：.*360 Grit.*Diamond ScrubPAD.*擦洗前.*除氣加熱器/u],
 ['Fig 42 & 43: ScrubWRIGHT™ Pen cleaning tight grooves along top of Degas Heater',/圖 42、43：用.*ScrubWRIGHT™ Pen.*清潔.*加熱器.*頂部狹槽/u],
 ['Fig 55 - 58: Scrubbing Degas Chamber lift ring on workstation',/圖 55～58：.*工作台.*擦洗.*除氣腔室.*升降環/u],
 ['Fig 60: Saturating MiraWIPE® with IPA',/圖 60：.*異丙醇.*浸透.*MiraWIPE®/u],
 ['Fig 61: Wiping down entire lift ring',/圖 61：擦拭整個升降環/u],
 ];
 for(const [source,zh] of fixtures)assert.match((await renderText(source,fab,fail)).text,zh);
 const unknown=await renderText('Fig 4: ScrubWRIGHT™ Pen cleaning optical sensor while powered.',fab,async()=>null);
 assert.equal(unknown.untranslated,true);
 assert.match(unknown.text,/while powered/u);
});

test('PDF justified word spacing does not split a sentence or swallow a column',async()=>{
 const {isPdfJustifiedWordGap}=await import('../src/pdf-grouping.mjs');
 const run=(str,x,w,y=314.34,h=12)=>({str,width:w,height:h,transform:[h,0,0,h,x,y]});
 const sample=[
  run('TIGHT',126,38.6),run('MICROFIBER',182.93,79.5),run('IN',280.82,15),
  run('ORDER',314.22,43.2),run('TO',375.75,16.6),run('SATURATE',410.75,63.7),
  run('IT.',492.76,16.9),run('THIS',528.01,29.9),
 ];
 assert.equal(isPdfJustifiedWordGap(sample,3,sample[0]),true);
 assert.equal(isPdfJustifiedWordGap(sample,6,sample[0]),true);
 const shifted=sample.map((r,i)=>i>=4?run(r.str,r.transform[4]+45,r.width):r);
 assert.equal(isPdfJustifiedWordGap(shifted,4,shifted[0]),false);
 const report=[run('Status:',126,40),run('Ready',184.4,32),run('Filter:',234.8,25),run('Clean',278.2,30),run('Valve:',326.6,38)];
 assert.equal(isPdfJustifiedWordGap(report,1,report[0]),false);
 const trademark=[
   run('Put',126,17.3),run('P-1',156.7,31),run('360',201.1,19.7),
   run('Grit',234.2,19.1),run('ScrubBELT',266.7,56.7),run('®',323.4,7.4,319.86,8),
   run('onto',344.2,23.7),run('the',381.3,17.0),run('tool',411.7,25),
 ];
 assert.equal(isPdfJustifiedWordGap(trademark,6,trademark[0]),true);
 const newLine=trademark.slice();newLine[6]=run('onto',344.2,23.7,301.38);
 assert.equal(isPdfJustifiedWordGap(newLine,6,newLine[0]),false);
});

test('a failing paragraph gets one automatic retry by complete independent sentences, not words',async()=>{
 const whole='Inspect the shield. Record the serial number.';
 const attempts=[];
 const model=async s=>{
   attempts.push(s);
   if(s==='Inspect the shield.')return '檢查遮罩。';
   if(s==='Record the serial number.')return '記錄序號。';
   return null;
 };
 const r=await renderText(whole,fab,model);
 assert.equal(r.untranslated,false);
 assert.equal(r.review,true);
 assert.match(r.text,/檢查遮罩.*記錄序號/u);
 assert.deepEqual(attempts.filter(x=>!x.includes('QZXMN')), [whole,'Inspect the shield.','Record the serial number.']);
 const dependent='Inspect the shield. Do not move it until the indicator turns off.';
 const seen=[];
 const blocked=await renderText(dependent,fab,async s=>{seen.push(s);return null;});
 assert.equal(blocked.untranslated,true);
 assert.ok(!seen.includes('Do not move it until the indicator turns off.'));
});

test('numeric settings retain their exact named control AND original quantity order',async()=>{
 const {translationIssues}=await import('../src/translation-quality.mjs');
 const en='For the recipe, set OUT CLEAN to 15 s and IN CLEAN to 30 s.';
 const swapped='將 OUT CLEAN 設為 30 秒，將 IN CLEAN 設為 15 秒。';
 const reordered='將 IN CLEAN 設為 30 s，將 OUT CLEAN 設為 15 s。';
 const proper='在配方中，將 OUT CLEAN 設為 15 s，並將 IN CLEAN 設為 30 s。';
 assert.ok(translationIssues(en,swapped).includes('control-value-mismatch'));
 assert.deepEqual(translationIssues(en,proper),[]);
 assert.deepEqual(translationIssues(en,reordered),[],'control-value binding by itself proves neither order nor complete prose');
 const {screenReading}=await import('../src/upload-coverage.mjs');
 assert.ok(screenReading(en,reordered).issues.includes('printed-numeric-order-screen'));
 assert.equal(screenReading(en,proper).state,'reading-screen-clear');
 const rejected=await renderText(en,fab,async()=>reordered);
 assert.equal(rejected.untranslated,true);assert.equal(rejected.issue,'printed-numeric-order-screen');
 assert.ok(translationIssues(en,'將 OUT CLEAN 設為 15 分鐘，將 IN CLEAN 設為 30 秒。').includes('control-value-mismatch'));
 const a=await renderText(en,fab,async()=>swapped);
 assert.equal(a.untranslated,true);
 const b=await renderText(en,fab,async()=>proper);
 assert.equal(b.untranslated,undefined);
 assert.equal(b.text,proper);
 const generic='Set RF POWER to 100 W and BIAS POWER to 200 W.';
 assert.ok(translationIssues(generic,'RF POWER 設為 200 W，BIAS POWER 設為 100 W。').includes('control-value-mismatch'));
});
test('an otherwise complete sentence cannot swap mixed optical and wearable mask roles',async()=>{
 const {translationIssues}=await import('../src/translation-quality.mjs');
 const source='Wear the mask, then align the mask in the mask holder.';
 assert.ok(translationIssues(source,'戴上光罩，然後將口罩對位到光罩架。').includes('mixed-mask-role-reversal'));
 assert.equal(translationIssues(source,'戴上口罩，然後將光罩對位到光罩架。').includes('mixed-mask-role-reversal'),false);
});
test('touchscreen and profilometer stylus choices must agree with their separate contexts',async()=>{
 const {translationIssues}=await import('../src/translation-quality.mjs');
 const source='Use the stylus on the touchscreen. Inspect the stylus on the profilometer.';
 assert.ok(translationIssues(source,'在觸控螢幕上使用觸針。檢查輪廓儀上的觸控筆。').includes('mixed-stylus-role-reversal'));
 assert.equal(translationIssues(source,'檢查輪廓儀上的觸針。用觸控筆操作觸控螢幕。').includes('mixed-stylus-role-reversal'),false);
});
test('known numeric control statements render from the original named settings without model guesses',async()=>{
 const source='8. Change the OUT CLEAN to 15 s and the IN CLEAN to 30 s.';
 const a=await renderText(source,fab,()=>{throw Error('Known assignment grammar should not ask the model');});
 assert.equal(a.text,'8. 將 OUT CLEAN 設為 15 s，並將 IN CLEAN 設為 30 s。');
 assert.equal(a.caution,true);
 const {translationIssues}=await import('../src/translation-quality.mjs');
 assert.deepEqual(translationIssues(source,a.text),[]);
});
test('procedure notes and setup instructions keep complete actions, generations and equipment identities',async()=>{
 const fail=()=>{throw Error('Verified whole operation should not need a model');};
 const a=await renderText('FOR AN ACCURATE EXPLANATION, THIS PROCEDURE REFERS TO BOTH 1ST & 3RD GENERATION DEGAS HEATER ASSEMBLYS',fab,fail);
 assert.equal(a.text,'為了說明清楚，本程序同時涵蓋第 1 代與第 3 代的除氣加熱器總成（DEGAS HEATER ASSEMBLYS）。');
 const b=await renderText('Using proper procedures and safety guidelines prepare AMAT Endura® Degas Chamber for wet clean',fab,fail);
 assert.match(b.text,/依正確程序與安全規範.*應用材料.*Endura®.*除氣腔室.*濕式清潔/u);
 const c=await renderText('Properly stage HT9423 CushionPAD on flat workstation and place lift ring on top of CushionPAD (See Fig 3)',fab,fail);
 assert.match(c.text,/平整的工作台.*HT9423.*泡棉防護墊.*將升降環放在.*墊上.*圖 3/u);
 const d=await renderText('Stage the protective pad to catch coolant below the unit.',fab,async()=>null);
 assert.ok(d.untranslated);
});
test('only exact deterministic procedure translations can be trusted again after restore',async()=>{
 const {verifySavedProcedure}=await import('../src/core.mjs');
 const s='Using proper procedures and safety guidelines remove Degas Heater lift ring from heater assembly (See Fig 1 & 2)';
 const a=await renderText(s,fab,async()=>null);
 assert.equal(a.verifiedProcedure,true);
 assert.ok(await verifySavedProcedure(s,a.text,fab));
 assert.equal(await verifySavedProcedure(s,a.text.replace('拆下','裝入'),fab),false);
 assert.equal(await verifySavedProcedure('CAUTION: Adjust output without verification.','注意：不必核對輸出。',fab),false);
});

test('reusable technical procedure patterns handle conditions and time without any model call',async()=>{
 const forbidden=async()=>{throw Error('recognized action + condition must bypass the model');};
 const samples=[
  ['Wait at least 5 minutes before opening the cover.', '至少等 5 分鐘，再打開外蓋（cover）。'],
  ['Wait 30 seconds before installing the filter.', '等 30 秒，再安裝濾芯（filter）。'],
  ['Before opening the access panel, verify that the valve is closed.', '打開檢修面板（access panel）前，先確認閥（valve）已關閉。'],
  ['Check that the interlock is engaged before removing the shield.', '拆下遮罩（shield）前，先確認連鎖保護（interlock）已啟用。'],
  ['After the indicator turns off, open the cover.', '指示燈（indicator）熄滅後，打開外蓋（cover）。'],
  ['Do not open the cover until the pressure is confirmed.', '壓力（pressure）確認前，不可打開外蓋（cover）。'],
 ];
 for(const profile of [fab,litho])for(const [source,want] of samples){
   assert.deepEqual(await renderText(source,profile,forbidden),{text:want,caution:true,review:false,verifiedProcedure:true},source);
 }
});
test('unrecognized bounds, connectors and hardware never use the shortcut',async()=>{
 for(const source of [
  'Wait no more than 5 minutes before opening the cover.',
  'Wait 5 minutes after opening the cover.',
  'Wait at least 5 minutes before opening the cover if pressure is stable.',
  'After the indicator turns off, open the cover slowly.',
  'Check that the interlock is engaged before removing the manifold.',
  'Before opening the access panel, verify that the valve is not closed.',
  'Before opening the access panel, verify that the pressure is closed.',
 ]){
   let calls=0;
   const result=await renderText(source,fab,async()=>{calls++;return '';});
   assert.equal(result.verifiedProcedure,undefined,source);
   assert.ok(calls>0,source);
   assert.equal(result.untranslated,true,source);
 }
});

test('cleaning procedures bind the fluid, tool, action, location and prerequisite without model calls',async()=>{
 const noModel=async()=>{throw Error('This cleaning pattern must not invoke the model');};
 const cases=[
  ['After vacuuming the Preclean Chamber, perform a complete wipe of the chamber using additional IPA saturated MiraWIPE.','預清洗腔室（Preclean Chamber）吸塵完成後，再取以異丙醇（IPA）浸透的高纖無塵布（MiraWIPE），將整個腔室擦拭一遍。'],
  ['When the entire Process Chamber has been scrubbed, saturate a single MiraWIPE with DI water and wipe throughout the entire Process Chamber.','製程腔室（Process Chamber）整個刷洗完畢後，用去離子水（DI Water）浸透一片高纖無塵布（MiraWIPE），將製程腔室（Process Chamber）擦拭一遍。'],
  ['Use ScrubWRIGHT Pen to clean the three lift ring inserts along the edge of the Heater Assembly.','用腔室細部清潔研磨筆（ScrubWRIGHT Pen）清潔加熱器總成（Heater Assembly）邊緣的三個升降環嵌件。'],
  ['Fig 7: IPA saturated MiraWIPE wiping out entire Preclean Chamber','圖 7：使用以異丙醇（IPA）浸透的高纖無塵布（MiraWIPE），擦遍預清洗腔室（Preclean Chamber）。'],
  ['Fig 8: Scrubbing heavy build-up along the edges of Heater Assembly','圖 8：刷除加熱器總成（Heater Assembly）邊緣厚積的沉積物。'],
 ];
 for(const [source,result] of cases)assert.equal((await renderText(source,fab,noModel)).text,result,source);
});
test('cleaning shortcut does not adopt an unknown solvent, unmatched module or unsupported qualifier',async()=>{
 for(const text of [
  'After vacuuming the Preclean Chamber, perform a complete wipe of the chamber using additional acetone saturated MiraWIPE.',
  'When the entire Process Chamber has not been scrubbed, saturate a single MiraWIPE with DI water and wipe throughout the entire Process Chamber.',
  'When the entire Process Chamber has been scrubbed, saturate a single MiraWIPE with DI water and wipe throughout the entire Transfer Chamber.',
  'Use ScrubWRIGHT Pen to clean the three lift ring inserts along the edge of the Heater Assembly only after release.',
 ]){
  let invoked=false;const result=await renderText(text,fab,async()=>{invoked=true;return '';});
  assert.equal(result.verifiedProcedure,undefined,text);assert.ok(invoked,text);
 }
});

test('equipment generation differences are checked numerically without rejecting correct caption translations',()=>{
 const source='View the 1st and 3rd generation heater assemblies (Fig 7).';
 assert.deepEqual(translationIssues(source,'查看第 1 代與第 3 代加熱器總成（見圖 7）。'),[]);
 assert.ok(translationIssues(source,'查看第 1 代與第 2 代加熱器總成（見圖 7）。').includes('number-mismatch'));
 assert.ok(translationIssues(source,'查看第 1 代與第 3 代加熱器總成（見圖 8）。').includes('number-mismatch'));
});

test('verified full consumable numbers reuse across pages and never match by prefix',async()=>{
 const {deriveConsumableTerms}=await import('../src/document-consumables.mjs');
 const sections=(...pages)=>pages.map(p=>({units:p.map(text=>({text}))}));
 const current=deriveConsumableTerms(sections(
  ['Known pairing: HT4536D 360 Grit Diamond ScrubPAD.','Use HT4536DW-1 360 Grit Diamond ScrubBELT on the tool.'],
  ['HT4536D','HT4536DW-1','HT4536DW-10']));
 const merged=new Map([...fab,...current]);
 const engine=async()=>{throw Error('Known full SKU should never call the model');};
 assert.match((await renderText('HT4536D',merged,engine)).text,/鑽石研磨墊.*HT4536D/u);
 assert.match((await renderText('HT4536DW-1',merged,engine)).text,/鑽石研磨帶.*HT4536DW-1/u);
 assert.equal(current.has('ht4536dw-10'),false);
 const conflict=deriveConsumableTerms(sections(['HT4536D Diamond ScrubPAD','HT4536D UltraSOLV Sponge']));
 assert.equal(conflict.has('ht4536d'),false);
});

test('centered stacked maintenance completion captions merge only a confirmed noun continuation',async()=>{
 const {isPdfStackedMaintenanceLabel}=await import('../src/pdf-grouping.mjs');
 const a={text:'COMPLETED HOT',x:108.72,w:132.7,y:172.39,h:16.97};
 const b={text:'PLATE PM',x:136.32,w:77.45,y:155.53,h:16.97};
 assert.equal(isPdfStackedMaintenanceLabel(a,b),true);
 assert.equal(isPdfStackedMaintenanceLabel(a,{...b,x:156}),false);
 assert.equal(isPdfStackedMaintenanceLabel(a,{...b,text:'PLATE SIZE'}),false);
 assert.equal(isPdfStackedMaintenanceLabel(a,{...b,y:110}),false);
 assert.equal((await renderText('COMPLETED HOT PLATE PM',fab,()=>{throw Error('known heading requested model');})).text,'加熱盤（Hot Plate）保養完成');
});

test('saved OCR caption positions bind a valid source row and bounded figure rectangle',async()=>{
 const {readReceipt}=await import('../src/workspace.mjs');
 const page={label:'PDF 第 1 頁',lines:['DEGAS HEATER'],result:['除氣加熱器']};
 const item={i:0,box:[25,60,63,70],figure:[20,40,120,100]};
 const d=readReceipt([{...page,labelBoxes:[item]}]);
 assert.deepEqual(d[0].labelBoxes,[item]);
 assert.throws(()=>readReceipt([{...page,labelBoxes:[{...item,i:1}]}]),/圖片文字位置/);
 assert.throws(()=>readReceipt([{...page,labelBoxes:[{...item,box:[25,60,63,Infinity]}]}]),/圖片文字位置/);
 assert.throws(()=>readReceipt([{...page,labelBoxes:[item,item]}]),/圖片文字位置/);
});

test('the same verified SKU has a fixed full specification on all pages, and contradictory names stay pending',async()=>{
 const {deriveConsumableTerms,catalogConflict}=await import('../src/document-consumables.mjs');
 const doc=(...p)=>p.map(rows=>({units:rows.map(text=>({text}))}));
 const a=deriveConsumableTerms(doc(['Foamtec International','HT4536D-10-1 Diamond ScrubPAD'],['HT4536D-10-1']));
 const b=deriveConsumableTerms(doc(['Foamtec International'],['HT4536D-10-1']));
 assert.equal(a.get('ht4536d-10-1'),b.get('ht4536d-10-1'),'An omitted grit on one occurrence must not drop the verified grit');
 assert.match(a.get('ht4536d-10-1'),/360 Grit 鑽石研磨墊/u);
 const conflict=deriveConsumableTerms(doc(['Foamtec International','HT4536D-10-1 400 Grit Diamond ScrubPAD'],['HT4536D-10-1']));
 assert.equal(catalogConflict('Use HT4536D-10-1 now.',conflict),'HT4536D-10-1');
 assert.equal(catalogConflict('Use HT4536D-10-10 now.',conflict),null);
});

test('verified consumable types and grit stay fixed on a bill-of-materials line without asking the model',async()=>{
 const {deriveConsumableTerms}=await import('../src/document-consumables.mjs');
 const source='• (1) HT4536D-10-1 Diamond ScrubPAD';
 const map=new Map([...fab,...deriveConsumableTerms([{units:[{text:'Foamtec International'},{text:source}]}])]);
 const r=await renderText(source,map,()=>{throw Error('exact catalog row must not call the model');});
 assert.match(r.text,/HT4536D-10-1 360 Grit 鑽石研磨墊/u);
});

test('verified UI steps carry each current wait qualifier, screen position and figure number',async()=>{
 const {readProcedureZh}=await import('../src/procedure-zh.mjs');
 assert.equal(readProcedureZh('6.3.5 Wait about 1 minute for the yellow bar at the bottom of the screen to disappear.'),'6.3.5 等約 1 分鐘，直到畫面下方的黃色進度條消失。');
 assert.equal(readProcedureZh('6.3.5 Wait at least 12 seconds for the red bar at the top of the screen to disappear.'),'6.3.5 至少等 12 秒，直到畫面上方的紅色進度條消失。');
 assert.equal(readProcedureZh('6.3.2 Place sample in the middle of the chuck. See Figure 1, Sample Loading.'),'6.3.2 將樣品放在夾盤（Chuck）中央。見圖 1（樣品裝載）。');
 assert.equal(readProcedureZh('6.3.5 Wait at most 12 seconds for the red bar above the control panel to disappear.'),null);
});

test('profilometer tables and positive interlocks reuse only exact labels and literal readouts',async()=>{
 const exact=[
  ['3.1.1 None','3.1.1 無'],
  ['4.2 Tencor Profilometer','4.2 Tencor 輪廓儀（Profilometer）'],
  ['4.1 Wafer/Sample','4.1 晶圓／樣品'],
  ['Stylus Force','探針力（Stylus Force）'],
  ['Contact Speed','接觸速度（Contact Speed）'],
  ['327um/0.1953125A','327um/0.1953125A'],
  ['Do not remove the sample without first moving the chuck out by selecting MAN LOAD.','必須先選擇 MAN LOAD（手動裝載），等夾盤（Chuck）移出後，才能取下樣品。'],
 ];
 for(const [s,t] of exact){
  const q=await renderText(s,fab,async()=>{throw Error('Verified literal supplied to model: '+s);});
  assert.equal(q.text,t,s);
  assert.equal(Boolean(q.untranslated),false,s);
 }
});

test('measurement-recipe menu instructions use equipment meanings and retain button names',async()=>{
  const rows=[
    ['4.1 Adjust recipe parameters as needed.','4.1 視需要調整配方參數。'],
    ['4.2 Create a new recipe.','4.2 建立新配方。'],
    ['4.3 Go to the Recipe menu.','4.3 開啟 Recipe（配方）選單。'],
    ['4.4 Select Save As to save your new recipe.','4.4 選擇 Save As（另存新檔），儲存剛建立的配方。'],
    ['4.5 Click the Open button or go to the Recipe menu to open an existing recipe. See Figure 9.','4.5 按 Open（開啟）按鈕，或從 Recipe（配方）選單開啟現有配方。見圖 9。'],
  ];
  const fabricated=async()=> '選擇食譜';
  for(const [src,expected] of rows){
    const result=await renderText(src,fab,fabricated);
    assert.equal(result.text,expected);
    assert.equal(result.verifiedProcedure,true);
  }
  const negative=await renderText('4.4 Do not select Save As until the recipe is verified.',fab,fabricated);
  assert.notEqual(negative.verifiedProcedure,true);
  assert.notEqual(negative.text,rows[3][1]);
});

test('profilometer instructions retain material restrictions, equipment nouns and both zoom choices',async()=>{
  const cases=[
    ['Only flat wafers and flat glass are allowed.','僅可使用平整的晶圓或平板玻璃。'],
    ['You may not use dishes or other holders on the stage.','不可在樣品載台（Stage）上使用皿盤或其他樣品固定座。'],
    ['Other samples with raised points may damage the stylus.','表面有凸起的其他樣品可能損壞觸針（Stylus）。'],
    ['Use the ZOOM IN or ZOOM OUT buttons to view an image more clearly.','可按 ZOOM IN（放大）或 ZOOM OUT（縮小），讓影像看得更清楚。'],
  ];
  for(const [src,expected] of cases){
    assert.equal((await renderText(src,fab,async()=> '舞臺上的結晶')).text,expected);
  }
  const note='NOTE: '+cases.slice(0,3).map(r=>r[0]).join(' ');
  const complete=await renderText(note,fab,async()=> '待確認');
  assert.equal(complete.text,'注意：'+cases.slice(0,3).map(r=>r[1]).join(''));
  assert.equal(complete.caution,true);
  const added=await renderText(note+' Keep all covers closed.',fab,async()=> '待確認');
  assert.notEqual(added.verifiedProcedure,true);
  const changed=await renderText('Flat wafers are not allowed.',fab,async()=> '待確認');
  assert.notEqual(changed.text,cases[0][1]);
});

test('stepper identity and a main-menu interlock do not go through literal model guesses',async()=>{
 const model=async()=> '猜測譯文';
 assert.equal((await renderText('RIT SMFL',litho,model)).text,'RIT SMFL');
 assert.equal((await renderText('Title: ASML Stepper',litho,model)).text,'名稱：ASML 步進式曝光機（Stepper）');
 const text='3.4 Make sure that the computer is on the Main Menu, if not select 0 Exit. Do not exit from the Main Menu.';
 const result=await renderText(text,litho,model);
 assert.equal(result.text,'3.4 確認電腦目前顯示 Main Menu（主選單）。若不在主選單，請選擇 0 Exit。不要從主選單離開。');
 assert.equal(result.verifiedProcedure,true);
 assert.equal(result.caution,true);
 const different=await renderText(text.replace('0 Exit','9 Exit'),litho,model);
 assert.notEqual(different.verifiedProcedure,true);
});

test('paired bare Load/Unload callouts use equipment verbs only in an identified optical panel',async()=>{
 const {opticalPanelLabel=()=>null}=await import('../src/contextual-terms.mjs');
 const figure=['Title: ASML Stepper','Reticle','Unload','Load','Starting the System'];
 assert.equal(opticalPanelLabel(figure,'Load'),'裝載（Load）');
 assert.equal(opticalPanelLabel(figure,'Unload'),'卸載（Unload）');
 assert.equal(opticalPanelLabel(['Motor rating','Load','Unload'],'Load'),null);
 assert.equal(opticalPanelLabel(figure.filter(s=>s!=='Reticle'),'Load'),null);
 assert.equal(opticalPanelLabel(figure,'Load current'),null);
});

test('hyphenated trademark identifiers validate literally in Unicode mode',async()=>{
 const {translationIssues}=await import('../src/translation-quality.mjs');
 const source='Wipe with Aero-Coat®.';
 assert.equal(translationIssues(source,'用 Aero-Coat® 擦拭。').includes('changed-trademark'),false);
 assert.equal(translationIssues(source,'用 Aero Coat 擦拭。').includes('changed-trademark'),true);
 assert.equal(translationIssues(source,'用 MegaAero-Coat 擦拭。').includes('changed-trademark'),true);
 assert.equal(translationIssues(source,'用 Aero-Coat-Plus 擦拭。').includes('changed-trademark'),true);
 assert.equal(translationIssues(source,'用 AERO-COAT 擦拭。').includes('changed-trademark'),false);
 const repeated='Use the Aero-Coat® sprayer with an Aero-Coat® can.';
 assert.equal(translationIssues(repeated,'Aero-Coat 噴槍須搭配 Aero-Cut 罐。').includes('changed-trademark'),true);
 assert.equal(translationIssues(repeated,'Aero-Coat 噴槍須搭配 Aero-Coat 罐。').includes('changed-trademark'),false);
});

test('pre-coating surface masking never uses reticle or PPE meanings',async()=>{
 const {contextualTerms,contextualIssues}=await import('../src/contextual-terms.mjs');
 const surface='Mask the areas not to be coated to prevent exposure to spray.';
 assert.equal(contextualTerms(surface,litho).get('mask'),'遮蔽');
 assert.equal(contextualTerms('Mask exposed areas before applying the coating.',litho).get('mask'),'遮蔽');
 assert.equal(contextualTerms('Wear a mask to limit exposure to spray.',litho).get('mask'),'口罩');
 assert.equal(contextualTerms('Load the mask into the lithography reticle holder.',litho).get('mask'),'光罩');
 assert.equal(contextualTerms('The mask has a two-part shell.',litho).has('mask'),false);
 assert.ok(contextualIssues(surface,'把不噴塗的區域用光罩蓋住。').includes('wrong-mask-domain'));
 assert.equal(contextualIssues(surface,'將不噴塗的區域遮蔽。').includes('wrong-mask-domain'),false);
});

test('masking instructions keep the excluded surface, timing and example lead-in',async()=>{
 const fallback=async()=> '把區域蓋住';
 const cases=[
  ['Mask surfaces that are not to be painted, such as:','請遮蔽不需上漆的表面，例如：'],
  ['Mask areas that will not to be coated, such as:','請遮蔽不需塗佈的區域，例如：'],
  ['Masking procedures to follow prior to applying Aero-Coat® 23:','使用 Aero-Coat® 23 前的遮蔽步驟：'],
 ];
 for(const [src,expected] of cases)assert.equal((await renderText(src,fab,fallback)).text,expected);
 const reverse=await renderText('Mask areas that are to be coated, such as:',fab,fallback);
 assert.notEqual(reverse.text,cases[1][1]);
});

test('rinse or wipe alternatives are preserved instead of conflated',async()=>{
 const source='4.) Rinse the area with water or take a water-soaked rag and wipe up the area until it is clean.';
 const r=await renderText(source,fab,async()=> '灌溉再清掃');
 assert.equal(r.text,'4.) 用水沖洗該處，或用浸過水的抹布把該處擦乾淨。');
 assert.equal(r.verifiedProcedure,true);
 const changed=await renderText(source.replace('water or take','water and take'),fab,async()=> '待確認');
 assert.notEqual(changed.verifiedProcedure,true);
});

test('cured coating is a physical state and split photo instructions stay original until their identity is known',async()=>{
 const model=async()=> '移除受詛咒的塗料';
 assert.equal((await renderText('Removing Cured Aero-Coat® 23 (Continued From Page 9):',fab,model)).text,'去除已固化的 Aero-Coat® 23（接續第 9 頁）：');
 const fragment='3.) Allow Aero-Strip 125M to';
 const report=await renderText(fragment,fab,model);
 assert.equal(report.text,fragment);
 assert.equal(report.untranslated,true);
 const prefix='1.) Identify the area that needs the';
 assert.equal((await renderText(prefix,fab,model)).text,prefix);
});

test('a closed safety list translates exact noun roles without model and retains review-only authority',async()=>{
 let calls=0;const model=async()=>{calls++;return '電流表和一根電線';};
 const list='* Electrical Connectors * Sliding Joints * Control Cables * Rubber Seals';
 const result=await renderText(list,fab,model);
 assert.equal(result.text,'* 電氣連接器 * 滑動接合處 * 控制電纜 * 橡膠密封件');assert.equal(calls,0);
 assert.equal(result.review,true);assert.equal(result.caution,true);assert.equal(result.verifiedProcedure,false);assert.notEqual(result.untranslated,true);
 const other=await renderText('Do not use on: • Oxygen Systems • Control Cable • Hydraulic Actuators',fab,model);
 assert.equal(other.text,'不得使用於： • 氧氣系統 • 控制電纜 • 液壓致動器');assert.equal(calls,0);
 const partial=await renderText('* Electrical Connectors * Unknown Bracket * Mystery Frame',fab,model);
 assert.equal(partial.untranslated,true);assert.equal(partial.text,'* 電氣連接器 * Unknown Bracket * Mystery Frame');assert.notEqual(partial.verifiedProcedure,true);assert.equal(calls,2);
 const malformed=await renderText('* Electrical Connectors * Control Cables * Rubber Seals and',fab,model);
 assert.equal(malformed.untranslated,true);assert.equal(malformed.text,'* 電氣連接器 * 控制電纜 * Rubber Seals and');assert.equal(calls,2);
 const custom=new Map(fab);custom.set('rubber seals','橡膠墊');const held=await renderText(list,custom,model);assert.equal(held.untranslated,true);assert.equal(held.text,'* 電氣連接器 * 滑動接合處 * 控制電纜 * 橡膠墊');assert.equal(calls,2);
 const provisional=await renderText('* Electrical Connectors * Unknown Bracket * Rubber Seals',fab,async()=>{calls++;return '未知支架';});assert.equal(provisional.text,'* 電氣連接器 * 未知支架 * 橡膠密封件');assert.equal(provisional.untranslated,true);assert.equal(provisional.review,true);assert.equal(provisional.verifiedProcedure,false);assert.equal(calls,3);
 const partialTerms=new Map(fab);partialTerms.set('connector','連接頭');Object.defineProperty(partialTerms,'userKeys',{value:new Set(['connector'])});
 const partialTerm=await renderText(list,partialTerms,async()=>{calls++;return '電氣連接頭';});
 assert.equal(partialTerm.untranslated,true);assert.equal(partialTerm.verifiedProcedure,false);assert.ok(!partialTerm.text.includes('電氣連接器'));assert.ok(partialTerm.text.includes('滑動接合處 * 控制電纜 * 橡膠密封件'));
 assert.ok(partialTerm.text.includes('電氣連接頭'));
 const conflictTerms=new Map(fab);Object.defineProperty(conflictTerms,'conflicts',{value:new Set(['control cable'])});
 const conflict=await renderText(list,conflictTerms,async()=>{throw Error('conflicting role must not invoke model');});assert.equal(conflict.untranslated,true);assert.ok(conflict.text.includes('Control Cables'));assert.ok(conflict.text.includes('電氣連接器'));
 const drift=new Map(fab);const changed=await renderText('* Electrical Connectors * Unknown Bracket * Rubber Seals',drift,async()=>{drift.set('connector','連接頭');return '未知支架';});assert.equal(changed.untranslated,true);assert.equal(changed.text,'* Electrical Connectors * Unknown Bracket * Rubber Seals');
 const simple=await renderText('* Cleaning cloth',fab,model);
 assert.notEqual(simple.issue,'dense-technical-exclusion-list');
});

test('Taiwan vendor names are present in both bundled glossaries, with the correct entity scope',()=>{
 for(const profile of ['fab','litho']){
  const terms=parseGlossary(defaultTerms(profile));
  assert.equal(terms.get('foamtec international'),'豐美國際');
  assert.equal(terms.get('foamtec international co., ltd.'),'豐美泰克國際有限公司');
  assert.equal(terms.get('wilshire contamination control division'),'Wilshire 污染管制部');
  assert.equal(terms.has('foamtec'),false);
  const original='Foamtec International Co., Ltd.';
  const {seq}=protect(original,terms);
  assert.deepEqual(seq.map(z=>z[1]),['豐美泰克國際有限公司']);
 }
});

test('profilometer XY labels and punctuated motion preserve the measuring stylus',async()=>{
 const {translationIssues}=await import('../src/translation-quality.mjs');
 const {contextualTerms}=await import('../src/contextual-terms.mjs');
 const protectScoped=source=>protect(source,contextualTerms(source,fab));
 for(const source of [
   'Stylus XY Position',
   'Stylus XY',
   'Cursor Stylus XY',
   'The stylus will lower, and the scan will begin.',
 ]){
   assert.ok(protectScoped(source).seq.some(([,value])=>value.includes('觸針')),source);
   assert.ok(translationIssues(source,'以觸控筆標示位置。').includes('stylus-not-pen'),source);
 }
 const ambiguous='Stylus position';
 assert.equal(protectScoped(ambiguous).seq.some(([,value])=>value.includes('觸針')),false);
 const touchscreen='Read the stylus XY position on the touchscreen.';
 assert.ok(protectScoped(touchscreen).seq.some(([,value])=>value.includes('觸控筆')));
 assert.ok(!translationIssues(touchscreen,'讀取觸控筆位置。').includes('stylus-not-pen'));
});

test('short profiler display label is translated without the model',async()=>{
 const out=await renderText('Stylus XY Position',fab,()=>{throw Error('known label should not need the model');});
 assert.equal(out.text,'觸針的 XY 位置（Stylus XY Position）');
 assert.equal(out.review,false);
});

test('independently checked ITRI metrology labels work offline in both profiles',async()=>{
  const expected=[
    ['vacuum pressure sensor','真空壓力感測器'],['vacuum pressure gauge','真空壓力計'],
    ['spectrometer','光譜儀'],['sensor wafer','感測晶圓'],
    ['plasma potential','電漿電位'],['floating potential','浮動電位'],
    ['plasma density','電漿密度'],['thin-film thickness','薄膜厚度'],
    ['spectral reflectometer','光譜反射儀'],
  ];
  for(const terms of [fab,litho])for(const [en,zh] of expected){
    assert.equal(terms.get(en),zh,en);
    const label=await renderText(en,terms,()=>{throw Error('Known label called model: '+en);});
    assert.ok(label.text.includes(zh)&&!label.untranslated,label.text);
  }
  for(const terms of [fab,litho]){
    const pinned=protect('Compare vacuum pressure sensor with vacuum pressure gauge at 2.5 Pa.',terms);
    assert.deepEqual(pinned.seq.map(x=>x[1]).slice(0,2),['真空壓力感測器','真空壓力計']);
  }
});

test('known cleaning clauses avoid inference without losing area, follow-up, or required tool',async()=>{
 const noModel=()=>{throw Error('cleaning clause unexpectedly invoked inference');};
 const samples=[
  ['Using lightly dampened 360 Grit Diamond ScrubPAD, scrub an approximate 3” x 5” portion of the Hot Plate.',[/稍微沾濕/u,/360 Grit/u,/3 × 5 英吋/u,/加熱盤/u]],
  ['After wiping the entire Preclean Chamber with MiraWIPE® and UPW, do a thorough inspection of the entire chamber looking for areas containing process buildup that may have been missed during initial scrub.',[/整個預清洗腔室/u,/超純水/u,/仔細檢查/u,/第一次刷洗/u]],
  ['Ensure to align the lift ring in accordance with Applied Materials’ recommendation using the Preclean Chamber Lift Ring Alignment Fixture.',[/依應用材料/u,/預清洗腔室/u,/校準治具/u,/對準升降環/u]],
 ];
 for(const [src,fields] of samples){
  const a=await renderText(src,fab,noModel);
  assert.equal(a.verifiedProcedure,true);
  for(const field of fields)assert.match(a.text,field);
 }
 for(const src of [
  'Using dry 360 Grit Diamond ScrubPAD, scrub an approximate 3” x 5” portion of the Hot Plate.',
  'Using lightly dampened 360 Grit Diamond ScrubPAD, scrub an approximate 3” x 5 mm portion of the Hot Plate.',
  'After wiping the entire Preclean Chamber with MiraWIPE® and UPW, do a thorough inspection of the entire Transfer Chamber looking for areas containing process buildup that may have been missed during initial scrub.',
  'Ensure to align the lift ring in accordance with Unknown Vendor’s recommendation using the Preclean Chamber Lift Ring Alignment Fixture.',
  'Ensure to align the lift ring in accordance with Applied Materials’ recommendation using the Preclean Chamber Lift Ring Alignment Fixture before energizing.',
 ]){
  await assert.rejects(renderText(src,fab,noModel),/invoked inference/u);
 }
});

test('recognized final wipe keeps the consumable, reference chamber and stop condition',async()=>{
 const noModel=()=>{throw Error('final-wipe clause unexpectedly invoked inference');};
 const samples=[
  ['Replace residue saturated MiraWIPE® with a fresh MiraWIPE® as needed, and keep wiping the Preclean Chamber until MiraWIPE® no longer removes process film from the chamber.',[/沾滿殘留物/u,/視需要更換/u,/預清洗腔室/u,/直到/u,/製程薄膜/u]],
  ['When the lift ring has been properly reinstalled into the Preclean Chamber, perform a final wipe using an UPW saturated MiraWIPE®.',[/升降環/u,/裝回/u,/使用以超純水（UPW）浸透的高纖無塵布（MiraWIPE®）/u,/最後一道擦拭/u]],
 ];
 for(const [src,fields] of samples){
  const a=await renderText(src,fab,noModel);
  assert.equal(a.verifiedProcedure,true);
  for(const field of fields)assert.match(a.text,field);
 }
 for(const src of [
  'Replace residue saturated MiraWIPE® with a fresh MiraWIPE® as needed, and keep wiping the Preclean Chamber until MiraWIPE® no longer removes process film from the Transfer Chamber.',
  'Replace residue saturated MiraWIPE® with a fresh MiraSWAB® as needed, and keep wiping the Preclean Chamber until MiraWIPE® no longer removes process film from the chamber.',
  'When the lift ring has been properly reinstalled into the Preclean Chamber, perform a final wipe using an UPW dampened MiraWIPE®.',
 ]){
  await assert.rejects(renderText(src,fab,noModel),/invoked inference/u);
 }
});

test('cleaning roles preserve the wetted consumable, movement and named surfaces',async()=>{
 const noModel=()=>{throw Error('cleaning roles unexpectedly use a draft');};
 const good=[
  ['Moisten a second 800 Grit Diamond ScrubPAD with UPW and scrub off the process buildup missed during the initial scrub of the Preclean Chamber.',[/用超純水/u,/第二片/u,/800 Grit/u,/預清洗腔室/u,/第一次刷洗/u]],
  ['Ensure to rotate the 360 Grit Diamond ScrubBELT® around the ScrubWRIGHT™ Pen as you scrub to prevent straining a single area on the ScrubBELT® causing it to break.',[/刷洗時/u,/研磨帶.+繞著.+研磨筆.+轉動/u,/輪流/u,/受力/u,/斷裂/u]],
  ['1. Make sure to wipe all pump ports, slit valves and O-ring surfaces. 2. Wipe the top reflector plate with a freshly IPA-saturated MiraWIPE®.',[/1\./u,/抽氣口/u,/狹縫閥/u,/O 型環/u,/2\./u,/剛以異丙醇/u,/上方的反射板/u]],
 ];
 for(const [source,parts] of good){
  const z=await renderText(source,fab,noModel);
  assert.equal(z.verifiedProcedure,true);
  for(const f of parts)assert.match(z.text,f);
 }
 for(const source of [
  'Moisten a second 800 Grit Diamond ScrubPAD with water and scrub off the process buildup missed during the initial scrub of the Preclean Chamber.',
  'Moisten a second 800 Grit Pad with UPW and scrub off the process buildup missed during the initial scrub of the Preclean Chamber.',
  'Ensure to rotate the 360 Grit Diamond ScrubBELT® around the ScrubWRIGHT™ Pen as you scrub to prevent straining a single area on the ScrubBELT® causing it to break, except near the seal.',
  '1. Make sure to wipe all pump ports, slit valves and O-ring surfaces. 2. Wipe the top reflector plate with a lightly IPA-dampened MiraWIPE®.',
 ]){
  await assert.rejects(renderText(source,fab,noModel),/unexpectedly use a draft/u);
 }
});

test('ITRI process monitoring terms preserve specific CMP and plasma roles without model inference',async()=>{
 const expected=[
  ['plasma etch endpoint monitoring','電漿蝕刻終點監測'],
  ['emission spectrometer','放射光譜儀'],
  ['optical emission spectroscopy','光學放射光譜法'],
  ['bias electrode','偏壓電極'],
  ['plasma sheath','電漿鞘層'],
  ['wafer surface ion flux','晶圓表面離子通量'],
  ['polishing pad surface roughness','拋光墊表面粗糙度'],
  ['material removal rate','材料移除率'],
  ['polishing pad conditioning','拋光墊修整'],
  ['polishing pad service life','拋光墊使用壽命'],
 ];
 for(const terms of [fab,litho]){
  for(const [en,zh] of expected){
   assert.equal(terms.get(en),zh,en);
   const label=await renderText(en,terms,()=>{throw Error('known label unexpectedly reached the model: '+en);});
   assert.ok(label.text.includes(zh)&&!label.untranslated,label.text);
  }
  assert.equal(fab.get('spectrometer'),'光譜儀');
  const near=protect('Reopen the API endpoint; change the conditioning label.',terms);
  assert.ok(!near.seq.some(([,v])=>/蝕刻終點|拋光墊修整/u.test(v)));
 }
});

test('ITRI packaging material terms use exact full names, not ambiguous acronyms',async()=>{
 const nouns=[
  ['anisotropic conductive film','異方性導電膠膜'],
  ['non-conductive adhesive','非導電接合膠'],
  ['epoxy molding compound','環氧樹脂模封料'],
  ['liquid encapsulant','液態封裝材料'],
  ['lead frame','導線架'],
  ['bonding wire','接合線'],
  ['solder ball','錫球'],
  ['ic substrate','IC 載板'],
  ['copper clad laminate','銅箔基板'],
  ['flexible copper clad laminate','軟性銅箔基板'],
  ['electrodeposited copper foil','電解銅箔'],
  ['rolled copper foil','壓延銅箔'],
  ['polyimide','聚醯亞胺'],
 ];
 for(const terms of [fab,litho]){
  for(const [en,zh] of nouns){
   assert.equal(terms.get(en),zh,en);
   const r=await renderText(en,terms,()=>{throw Error('Known material name called the model: '+en);});
   assert.ok(r.text.includes(zh)&&!r.untranslated,r.text);
  }
  const risk=protect('Check EMC limits, PI control, adhesive strength and foil tension under this SOP.',terms);
  assert.ok(!risk.seq.some(([,v])=>/環氧樹脂模封料|聚醯亞胺|非導電接合膠|電解銅箔/u.test(v)));
  const pair=protect('Compare flexible copper clad laminate with copper clad laminate.',terms);
  assert.deepEqual(pair.seq.map(([,value])=>value),['軟性銅箔基板','銅箔基板']);
 }
});

test('verified cross-process terms distinguish plating, glass vias and optical metrology',async()=>{
 const samples=[
  ['semi-additive process','半加成製程'],['sputtered seed layer','濺鍍種子層'],
  ['copper electroplating','銅電鍍'],['wet surface metallization','濕式表面金屬化'],
  ['through-glass via','玻璃穿孔'],['void-free copper filling','無空洞填銅'],
  ['infrared overlay microscopy','紅外疊對顯微量測'],['overlay deviation','疊對偏差'],
  ['brightfield illumination','亮場照明'],['backlight illumination','背光照明'],
 ];
 for(const terms of [fab,litho]){
  for(const [en,zh] of samples){
   assert.equal(terms.get(en),zh,en);
   assert.match((await renderText(en,terms,()=>{throw Error('Known process term called the model: '+en);})).text,new RegExp(zh,'u'));
  }
  const pair=protect('Compare through-glass via with through-silicon via.',terms);
  assert.deepEqual(pair.seq.map(([,value])=>value),['玻璃穿孔','矽穿孔']);
  assert.equal(terms.get('seed layer'),'種子層');
 }
});

test('unambiguous maintenance figure descriptions preserve the action and target with zero model calls',async()=>{
 const noModel=()=>{throw Error('Unexpected inference for an exact figure construction');};
 for(const [source,zh] of [
  ['Fig 12: UltraSOLV® Sponge wiping loose residue on surface of preclean chamber.','圖 12：用 UltraSOLV® 清潔海綿擦去預清洗腔室（preclean chamber）表面鬆動的殘留物。'],
  ['Fig 7b: Current fab wiper after completely wiping transfer chamber.','圖 7b：擦遍傳送腔室（transfer chamber）後，原本使用的晶圓廠擦拭布。'],
  ['Fig 8: lift ring placed onto protective workstation','圖 8：放在有防護措施的工作台上的升降環（lift ring）。'],
  ['Fig 9a & 9b: lift ring inserts BEFORE & AFTER','圖 9a、9b：升降環嵌件（lift ring inserts）處理前後。'],
 ]){
  const a=await renderText(source,fab,noModel);
  assert.equal(a.text,zh);
  assert.equal(a.review,false);
 }
 for(const source of [
  'Fig 22: Never use a sponge to wipe residue from the polished mask.',
  'Fig 7: Current fab wiper after completely wiping oxygen manifold.',
  'Fig 8: Lift ring placed onto protective workstation for 20 minutes.',
 ]){
  let tried=0;
  await renderText(source,fab,async()=>{tried++;return '';});
  assert.ok(tried,source+' must not enter the new caption grammar');
 }
});

test('plural optical mask aligners are direct lithography evidence without changing PPE',async()=>{
 const {contextualTerms,contextualIssues}=await import('../src/contextual-terms.mjs');
 const source='Compared to contact mask aligners, operator error remained a problem.';
 assert.equal(contextualTerms(source,litho).get('mask'),'光罩');
 assert.deepEqual(contextualIssues(source,'相較接觸式光罩對準機，人為操作錯誤仍是問題。'),[]);
 assert.equal(contextualTerms('Wear a mask to limit exposure to spray.',litho).get('mask'),'口罩');
});

test('CAD optical mask making and GDS mask writer have exact domain evidence, not generic masks',async()=>{
 const {contextualTerms,contextualIssues}=await import('../src/contextual-terms.mjs');
 for(const [source,candidate]of [['CAD design should not consider lens reduction, as this is handled during the mask making process.','CAD 設計不需考慮鏡頭縮小倍率，光罩製作時會處理。'],['The DFAS marks are in GDS format. This data is provided in the Frame data at the mask writer.','DFAS 標記為 GDS 格式，位於光罩寫入設備的 Frame 資料內。']]){
  assert.equal(contextualTerms(source,litho).get('mask'),'光罩');assert.deepEqual(contextualIssues(source,candidate),[]);
 }
 assert.equal(contextualTerms('The mask making process uses a fabric liner.',litho).has('mask'),false);
 assert.equal(contextualTerms('Wear a mask while cutting fabric.',litho).get('mask'),'口罩');
});

test('exact verified MAN LOAD positive interlock clears the negative-clause screen, never missing order',async()=>{
 const source='Do not remove the sample without first moving the chuck out by selecting MAN LOAD.';
 const target='必須先選擇 MAN LOAD（手動裝載），等夾盤（Chuck）移出後，才能取下樣品。';
 assert.deepEqual(translationIssues(source,target,true),[]);
 for(const unsafe of ['選擇 MAN LOAD（手動裝載）前即可取下樣品。','可取下樣品。','必須先選擇 MAN LOAD（手動裝載），才能取下樣品。'])
  assert.ok(translationIssues(source,unsafe,true).includes('missing-prohibition'));
 assert.ok(translationIssues('Do not remove the sample before the process finishes.',target,true).includes('missing-prohibition'));
});

test('repeated mask references retain the same positively identified optical role, but mixed roles are never collapsed',async()=>{
 const {contextualTerms,contextualIssues}=await import('../src/contextual-terms.mjs');
 const {protect}=await import('../src/core.mjs');
 const base=new Map();
 for(const s of ['Insert the mask into the mask holder and verify the mask is clamped.','Check that the mask is held in place by vacuum.','Bring the wafer into contact with the mask.']){
  const terms=contextualTerms(s,base);assert.equal(terms.get('mask'),'光罩',s);
  assert.ok(protect(s,terms).seq.some(([,value])=>value==='光罩'),s);
  assert.ok(contextualIssues(s,'請將遮罩固定。').includes('wrong-mask-domain'),s);
 }
 assert.equal(contextualTerms('Wear a protective mask and insert the mask into the mask holder.',base).has('mask'),false);
 assert.equal(contextualTerms('Wear a mask in the exposure room.',base).get('mask'),'口罩');
 assert.equal(contextualTerms('Mask exposed surfaces before painting.',base).get('mask'),'遮蔽');
 assert.equal(contextualTerms('A hard mask is installed near the mask holder.',base).has('mask'),false);
});

test('specific optical control and motion terms preserve the actual key label, spring role and vacuum direction',async()=>{
 const {contextualTerms}=await import('../src/contextual-terms.mjs');const {protect}=await import('../src/core.mjs');
 const e='Press ENTER key to switch mask vacuum on. Hold the leaf spring near the mechanical mask clamp.';
 const m=contextualTerms(e,new Map());
 assert.equal(m.get('enter key'),'ENTER 鍵');assert.equal(m.get('switch mask vacuum on'),'開啟光罩真空吸附');assert.equal(m.get('leaf spring'),'彈片');
 assert.ok(protect(e,m).seq.some(([,v])=>v==='開啟光罩真空吸附'));
 assert.equal(contextualTerms('The leaf spring supports the vehicle suspension.',new Map()).has('leaf spring'),false);
 assert.equal(contextualTerms('Enter the exposure time in milliseconds.',new Map()).has('enter'),false);
 assert.equal(contextualTerms('Turn off mask vacuum.',new Map()).get('turn off mask vacuum'),'關閉光罩真空吸附');
 assert.equal(contextualTerms('Press LAMP TEST to check the lamp power reading.',new Map()).get('lamp test'),'光源測試（LAMP TEST）');
});

test('optical positioning and supply-status phrases keep real orientation and indicated state rather than unrelated meanings',async()=>{
 const {contextualTerms}=await import('../src/contextual-terms.mjs');
 const a=contextualTerms('Place the mask in the mask holder between pins, chrome side up.',new Map());
 assert.equal(a.get('between pins'),'在定位銷之間');assert.equal(a.get('chrome side up'),'鉻面朝上');
 assert.equal(contextualTerms('Place the mask chrome side down in the mask holder.',new Map()).get('chrome side down'),'鉻面朝下');
 assert.equal(contextualTerms('The contact light should illuminate.',new Map()).get('contact light'),'接觸指示燈');
 assert.equal(contextualTerms('The green mask detected light illuminates.',new Map()).get('mask detected light'),'光罩偵測指示燈');
 assert.equal(contextualTerms('Turn off the power to the equipment.',new Map()).get('turn off the power'),'關閉電源');
 assert.equal(contextualTerms('The mask is held in place by the vacuum.',new Map()).get('held in place by the vacuum'),'由真空吸附固定');
 assert.equal(contextualTerms('The object is between pins.',new Map()).has('between pins'),false);
});
test('actual optical vacuum and pressing-key wording retain source meanings, not unrelated uses',async()=>{
 const {contextualTerms}=await import('../src/contextual-terms.mjs');
 const a=contextualTerms('Double check to see if the mask is held down by vacuum.',new Map());
 assert.equal(a.get('mask'),'光罩');assert.equal(a.get('held down by vacuum'),'由真空吸附固定');
 assert.equal(contextualTerms('Toggle the mask vacuum on by pressing the ENTER key.',new Map()).get('enter key'),'ENTER 鍵');
 assert.equal(contextualTerms('Turn light power supply on:',new Map()).get('turn light power supply on'),'開啟燈源電源供應器');
 assert.equal(contextualTerms('The sheet is held down by vacuum.',new Map()).has('mask'),false);
 assert.equal(contextualTerms('Enter the desired value.',new Map()).has('enter'),false);
});
test('degas lift-ring figure roles use established terms and preserve actual placement or scrubbing',async()=>{
 const {readComparisonFigureCaption}=await import('../src/supply-labels.mjs');
 assert.equal(readComparisonFigureCaption('Degas Heater lift ring placed onto protective workstation'),'除氣加熱器（Degas Heater）的升降環放在防護工作台上。');
 assert.equal(readComparisonFigureCaption('Scrubbing Degas Chamber lift ring on workstation'),'在工作台上擦洗除氣腔室升降環。');
 assert.equal(readComparisonFigureCaption('Scrubbing another machine lift ring on workstation'),null);
});
test('current maintenance caption removes unneeded stale part ambiguities without forcing a valid synonym',async()=>{
 const {projectRequiredTerminology}=await import('../src/required-chamber-terminology.mjs');
 const a='Fig 54: Degas Heater lift ring placed onto protective workstation',b='Fig 55 - 58: Scrubbing Degas Chamber lift ring on workstation';
 assert.match(projectRequiredTerminology(a,'圖 54：Degas Heater 的升降環放在防護工作台上。',fab),/除氣加熱器/);
 assert.equal(projectRequiredTerminology(b,'圖 55～58：在工作台上擦洗除氣腔室升降環（除氣腔室 lift ring）',fab),'圖 55～58：在工作台上擦洗除氣腔室升降環');
 const valid='圖 54：把除氣加熱器的升降環置於防護工作台。';assert.equal(projectRequiredTerminology(a,valid,fab),valid);
});
test('profilometer UI context corrects recipe, level, start program and shutdown source roles',async()=>{
 const {projectRequiredTerminology}=await import('../src/required-chamber-terminology.mjs');
 const ctx={nativePageLines:['4.1 Wafer/Sample 4.2 Tencor Profilometer','6.2 Set up a Scan Recipe','6.2.1 Go to the Recipe Editor window.']};
 const lv={nativePageLines:['The stylus will lower, and the scan will begin.','7.2.2 Move the line cursors to two different points that are known to be level.','7.4.2 Remove the sample and close the window.']};
 assert.equal(projectRequiredTerminology('You can open an existing recipe from the menu or create a new recipe.','您可以從選單中開啟現有的食譜,或製作新食譜。',fab,ctx),'可從選單開啟現有配方，或建立新配方。');
 assert.equal(projectRequiredTerminology('6.1 Start Program','6.1 開始計畫',fab,ctx),'6.1 啟動程式');
 assert.equal(projectRequiredTerminology('7.2.3 Click the Level button again to level the results.','7.2.3 再次點擊「等級按鈕」,即可取得結果。',fab,lv),'7.2.3 再次點選 Level（整平）按鈕，將量測結果整平。');
 assert.equal(projectRequiredTerminology('7.4 Shutdown','7.4 停擺',fab,lv),'7.4 結束操作');
 assert.equal(projectRequiredTerminology('You can open an existing recipe from the menu or create a new recipe.','您可以從選單中開啟現有的食譜,或製作新食譜。',fab,{nativePageLines:['Cooking and food recipes']}),'您可以從選單中開啟現有的食譜,或製作新食譜。');
});
