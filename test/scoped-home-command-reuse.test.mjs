import {test} from 'node:test';
import assert from 'node:assert/strict';
import {renderText,verifySavedProcedure} from '../src/core.mjs';
import {getAutomaticTranslation,learnFinishedTranslations,detectAutomaticMemoryScope} from '../src/automatic-translation-memory.mjs';
const setup=x=>detectAutomaticMemoryScope([{units:[{text:x}]}]);
const teos=setup('P5000 Chamber A TEOS SOP'),pecvd=setup('AMAT P5000 PE-CVD SOP');
const native='6.6.5 Select Home all Robot Axes and confirm. Keep clear of wafer handler as it moves.';
const axis='6.6.5 選擇「Home all Robot Axes」（所有機器人軸歸原點）並確認。晶圓搬送機構移動時，請保持距離。';
const web='Open the Home page from the main menu.';
const homepage='從主選單開啟首頁。';
const terms=new Map();
const candidate=(src,documentScope)=>renderText(src,terms,async()=>{throw Error('unexpected model call');},{documentScope});
test('native scoped Home role can be verified and learned offline, across raw documents with the same scope',async()=>{
 for(const [source,translation] of [[native,axis],[web,homepage]]){
  const first=await candidate(source,teos);
  assert.equal(first.text,translation);assert.equal(first.verifiedProcedure,true);
  const verify=(s,t)=>verifySavedProcedure(s,t,terms,{documentScope:teos});
  const listed=await learnFinishedTranslations([],[{scope:teos,source,translation}],{completed:true,verify});
  const sameElsewhere=setup('Title: P5000 Chamber A - TEOS');
  assert.equal(await getAutomaticTranslation(listed,sameElsewhere,source,verify),translation);
  assert.equal(await getAutomaticTranslation(listed,pecvd,source,verify),null);
 }
});
test('scope, ambiguity, changed conditions and missing or inverted warnings cannot pass the closed role',async()=>{
 for(const scope of [pecvd,null]){const draft=await candidate(native,scope);assert.notEqual(draft.text,axis);assert.equal(draft.review,true);assert.equal(draft.caution,true);assert.notEqual(draft.verifiedProcedure,true);assert.equal(await verifySavedProcedure(native,draft.text,terms,{documentScope:scope}),false);assert.equal(await verifySavedProcedure(native,axis,terms,{documentScope:scope}),false);}
 for(const [source,scope] of [[native.replace('Keep clear','Stay close'),teos],
  [native.replace('as it moves','before it stops'),teos],[native.split('. Keep')[0]+'.',teos],
  ['Press the Home button.',teos],[web.replace('main menu','axis control'),teos]]){
  await assert.rejects(candidate(source,scope),/unexpected model call/u);
  assert.equal(await verifySavedProcedure(source,axis,terms,{documentScope:scope}),false);
 }
 assert.equal(await verifySavedProcedure(native,axis.replace('保持距離','靠近'),terms,{documentScope:teos}),false);
});

test('checked rinse outcome synonyms preserve a reusable entry, unlike a procedure or changed solvent',async()=>{
 const source='Fig. 91: UltraSOLV® Sponge free of deposition after rinse in DI water';
 const a='圖 91：用去離子水沖洗後，無塵清潔海綿（UltraSOLV® Sponge）已無沉積物。';
 const b='圖 91：用去離子水沖洗後，無塵清潔海綿（UltraSOLV® Sponge）的沉積物已去除。';
 const verify=(s,t)=>verifySavedProcedure(s,t,terms,{documentScope:teos});
 const ready=await candidate(source,teos);
 assert.equal(ready.text,a);assert.equal(ready.verifiedProcedure,true);
 const rows=await learnFinishedTranslations([],[{scope:teos,source,translation:a}],{completed:true,verify});
 assert.equal(await learnFinishedTranslations(rows,[{scope:teos,source,translation:b}],{completed:true,verify}),rows);
 assert.equal(await getAutomaticTranslation(rows,teos,source,verify),a);
 for(const wrong of [a.replace('去離子水','IPA'),a.replace('已無沉積物','再清除沉積物'),a.replace('圖 91','圖 19'),a.replace('沖洗後','沖洗前')])
  assert.equal(await verify(source,wrong),false);
 assert.equal(await getAutomaticTranslation(rows,teos,source.replace('DI water','IPA'),verify),null);
});
