import assert from 'node:assert/strict';
import test from 'node:test';
import {parseGlossary,tokens} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';

test('both factory profiles cover cross-process terms without giving bare ambiguous commands a fixed answer',()=>{
 const contexts=[
  ['crystal growth','晶體成長'],['wafer backgrinding','晶背研磨'],['rapid thermal annealing','快速熱退火'],
  ['ion implantation','離子植入'],['molecular beam epitaxy','分子束磊晶'],['anisotropic plasma etching','非等向電漿蝕刻'],
  ['post-CMP cleaning','CMP 後清洗'],['chemical mechanical planarization','化學機械平坦化'],
  ['hybrid bonding','混合鍵合'],['through-silicon via','矽穿孔'],['redistribution layer','線路重佈層'],
  ['wafer probing','晶圓針測'],['burn-in test','老化測試'],['failure analysis','失效分析']
 ];
 for(const profile of ['fab','litho']){
  const m=parseGlossary(defaultTerms(profile));
  for(const [english,chinese] of contexts){
   assert.equal(m.get(english.toLowerCase()),chinese);
   assert.ok(tokens('Term: '+english+'.',m).some(x=>x.old===english&&x.value===chinese+'（'+english+'）'));
  }
  assert.equal(m.has('sort'),false);
  assert.equal(m.has('beam'),false);
 }
});
test('public material and equipment catalogs describe specific products without overriding generic terms', async()=>{
 const {defaultTerms}=await import('../src/glossary.mjs');
 const {parseGlossary,renderText}=await import('../src/core.mjs');
 const samples=[
  ['Planarcore PVA brush','CMP 後清洗用聚乙烯醇刷'],
  ['Spectra FOUP','前開式晶圓傳送盒'],
  ['IPA SE','電子級高純度異丙醇'],
  ['IC1000 CMP pad','化學機械平坦化用研磨墊'],
  ['iXH dry pump','乾式真空幫浦'],
  ['Baratron Capacitance Manometer','電容式壓力計'],
  ['SU-3400','單片式晶圓清洗設備'],
  ['F-REX CMP system','晶圓化學機械平坦化設備'],
  ['NSR-S636E','氟化氬浸潤式掃描曝光機'],
  ['FPA-1200NZ2C','奈米壓印微影設備'],
  ['CG7300','關鍵尺寸掃描電子顯微鏡'],
  ['DGP8761','晶圓研磨與拋光設備'],
  ['Nova Metrion','線上二次離子質譜量測設備'],
  ['Purion H200','高束流中能量離子植入設備'],
  ['OMOG blanks','玻璃基板不透明鉬矽光罩基材'],
  ['Datacon 8800 CHAMEO ultra plus AC','混合接合設備'],
  ['T5503HS2','高速 DRAM 測試設備'],
  ['UltraFLEXplus','系統單晶片測試平台'],
  ['EVG850 LT','自動化 SOI／直接晶圓接合設備'],
  ['XBS300 W2W','晶圓對晶圓接合設備'],
  ['XBS300 TB','晶圓暫時接合設備'],
  ['AP3000','晶圓探針測試設備'],
  ['RAPID Pro Ball Bonder','自動球銲打線機'],
  ['Atlas V','光學關鍵尺寸及薄膜量測設備'],
 ];
 for (const kind of ['fab','litho']) {
  const g=parseGlossary(defaultTerms(kind));
  for (const [name,zh] of samples){
   assert.equal(g.get(name.toLowerCase()),zh,name);
   assert.equal((await renderText(name,g,()=>{throw Error('owner-verified catalog label must not be guessed');})).text,zh+'（'+name+'）');
  }
  for(const w of ['spectra','ascent','pulsar','compass','edge','vision','navigator','sumco'])assert.equal(g.has(w),false,w);
 }
});

test('IEK cross-check covers twenty semiconductor concepts without forcing ambiguous bare words',()=>{
 const expected=['analog ic','asic','assp','discrete semiconductor device','dynamic random access memory','fabless','integrated circuit','idm','logic ic','memory ic','microcomponent','optoelectronic device','semiconductor','static random access memory','eda/sip','ic manufacturing equipment','ic manufacturing materials','ic packaging equipment','ic packaging materials','ic testing equipment'];
 for(const name of ['fab','litho']){
  const g=parseGlossary(defaultTerms(name));
  for(const key of expected)assert.ok(g.has(key),key);
  assert.equal(g.get('photomask'),'光罩');
  assert.equal(g.get('surgical mask'),'外科口罩');
  assert.equal(g.get('face shield'),'防護面罩');
  assert.equal(g.get('cd shift'),'臨界尺寸偏移');
  assert.equal(g.get('mass flow controller'),'質量流量控制器');
  for(const ambiguous of ['mask','discrete','memory','optoelectronic','cd'])assert.equal(g.has(ambiguous),false,ambiguous);
 }
});

test('explicit abrasive-bath fragments preserve quantities and require a complete ordered description',async()=>{
 const core=await import('../src/core.mjs');
 const m=core.parseGlossary(defaultTerms('fab'));
 const head='Place HT9827 UltraSOLV® Sponge, UltraSOLV 220 Grit Diamond ScrubPAD® in';
 const tail='container with approximately 2 liter of DI Water (see fig 4)';
 const cap=['Fig 4: 220 Grit Diamond','ScrubPAD, Sponge & 2 Liter','DI Water'];
 const page=[head,tail,'unrelated text',...cap];
 const noModel=()=>{throw Error('must not call a model');};
 const opts={nativePageLines:page,maintenanceContext:true};
 const get=s=>core.renderText(s,m,noModel,opts);
 const title=await get('CLEAN CHAMBER BACK TO BARE METAL');
 assert.equal(title.text,'把 Chamber 清潔到露出金屬本色。');
 const headText=(await get(head)).text;
 assert.match(headText,/HT9827 UltraSOLV® 無塵清潔海綿/u);
 assert.match(headText,/UltraSOLV 220 Grit 鑽石研磨墊（ScrubPAD®）/u);
 assert.match((await get(tail)).text,/約 2 liter 去離子水（DI Water）。*.*圖 4/u);
 const caption=[];for(const f of cap)caption.push((await get(f)).text);
 assert.equal(caption.join(''),'圖 4：220 Grit 鑽石研磨墊（ScrubPAD）、海綿及 2 Liter 去離子水（DI Water）');
 assert.match((await get(head+' '+tail)).text,/容器（見圖 4）/u);
 assert.equal(core.resolveVerifiedAbrasiveBathDraft(head,{nativePageLines:[head,'unrelated',tail]}),null);
 assert.equal(core.resolveVerifiedAbrasiveBathDraft(cap[0],{nativePageLines:cap.slice(0,2)}),null);
 assert.equal(core.resolveVerifiedAbrasiveBathDraft(head+' '+tail.replace('DI Water','IPA'),opts),null);
});
