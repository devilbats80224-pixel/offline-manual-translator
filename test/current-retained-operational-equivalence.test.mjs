import test from 'node:test';
import assert from 'node:assert/strict';
import pack from '../src/public-draft-result-pack.json' with {type:'json'};
import {conditionScreen} from '../src/whole-source-operational-screen.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';
import {sourceBoundReviewedOperationalContinuation} from '../src/ordinary-reviewed-operational-continuation.mjs';
const body=(id,page)=>pack.find(x=>x.id===id).body[page-1], row=(id,page,i)=>{const b=body(id,page);return [b.lines[i],b.result[i]];}, pair=(id,page,i)=>{const b=body(id,page);return [b.lines.slice(i,i+2).join(' '),b.result.slice(i,i+2).join('')];};
test('actual previously accepted complete temporal roles retain source action and reverse conditions fail',()=>{
 for(const [source,target,wrong]of [
  [...row('amat-p5000-arizona-pecvd',3,7),'15. 薄膜沉積完成前，將晶圓移回真空裝載室。'],
  [...row('amat-p5000-rit-teos',2,23),'沉積厚度超過 1um 時，每沉積 1um 可以取出晶圓並清潔腔室。'],
  [...row('kla-arizona-p15',6,25),'先取下樣品，再按 MAN LOAD（手動裝載）讓夾盤（Chuck）移出。'],
  [...row('yale-kla-p7',4,18),'此動作完成前可開啟門。']
 ]){assert.ok(printedNumericInvariant(source,target).exact);assert.equal(conditionScreen(source,target),true,source);assert.equal(conditionScreen(source,wrong),false);}
});
test('complete scoped paired source requires both genuinely present and unchanged current translated neighbors',()=>{
 for(const [id,p,i,wrong]of [
 ['amat-p5000-rit-teos',2,13,'允許光阻、金或'],['amat-p5000-rit-teos',2,18,'5.1.5 腔室抽真空－開啟燈管後才抽真空'],['kla-arizona-p15',4,29,'6.4.4 若要在 X-Y 視窗改變掃描方向，點選並拖曳游標跨越'],['kla-tencor-utah',3,30,'6.4.4 若要在 X-Y 視窗改變掃描長度，點選並拖曳游標跨越'],
 ]){
 const b=body(id,p),[s,t]=pair(id,p,i);assert.ok(printedNumericInvariant(s,t).exact);assert.equal(conditionScreen(s,t),true,s);assert.equal(sourceBoundReviewedOperationalContinuation(b.lines,b.result,i,()=>true),true);assert.equal(sourceBoundReviewedOperationalContinuation(b.lines,b.result,i,n=>n===i),false);const results=b.result.slice();results[i+1]='無關';assert.equal(sourceBoundReviewedOperationalContinuation(b.lines,results,i,()=>true),false);
 if(wrong!==b.result[i]){results[i+1]=b.result[i+1];results[i]=wrong;assert.equal(sourceBoundReviewedOperationalContinuation(b.lines,results,i,()=>true),false);}
 if(id==='amat-p5000-rit-teos')assert.ok(readApprovedDomainRelation(s));
 }
});

test('actual retained full safety and design capability variants preserve exact affirmative action and negative role',()=>{
 const r=body('rit-asml',5),s=r.lines[12],t=r.result[12];assert.ok(conditionScreen(s,t));assert.equal(conditionScreen(s,t.replace('確認固定後才可提起','提起後再確認固定')),false);assert.equal(conditionScreen(s.replace('before lifting','after lifting'),t),false);
 const c=body('asml-cornell-stepper-training',9),cs=c.lines[1],ct='ASML 步進式曝光機的對位系統與 GCA 設備有所不同。其中一項差異是使用者不必將晶圓標記納入圖案設計。ASML 可在使用者指定的位置印製 PM Marks。優點是設計時需要考慮的事項較少，且可獨立於任何圖案或晶圓版圖參數選擇標記位置。PM 標記的蝕刻深度很重要，應盡可能接近 120nm 深度（或';
 assert.ok(printedNumericInvariant(cs,ct).exact&&conditionScreen(cs,ct));assert.ok(conditionScreen(cs,c.result[1]));assert.equal(conditionScreen(cs,ct.replace('不必','必須')),false);
 const teos=body('amat-p5000-rit-teos',6),ts=teos.lines.slice(16,18),tt=['C。警告！燈管不得先通電，必須等到','腔室完成抽真空！'];
 assert.ok(conditionScreen(ts.join(' '),tt.join('')));assert.ok(sourceBoundReviewedOperationalContinuation(ts,tt,0,()=>true));
 assert.equal(sourceBoundReviewedOperationalContinuation(ts,[tt[0].replace('不得','可以'),tt[1]],0,()=>true),false);
});
test('seven actual approved literal variants avoid a redundant repaint; two Chambers and Buffer remain real required corrections',async()=>{
 const {currentRequiredReadingEquivalent:eq}=await import('../src/ordinary-visual-completion.mjs'),{projectRequiredTerminology}=await import('../src/required-chamber-terminology.mjs'),{parseGlossary}=await import('../src/core.mjs'),{defaultTerms}=await import('../src/glossary.mjs');
 const terms=parseGlossary(defaultTerms('fab')),entries=[
 ['foamtec-03',3,4,'在 FT1301 塑膠容器中妥善裝入 12oz 去離子水，並將容器與 Foamtec International 產品備在 HDP 圓頂旁（見圖 3）。',true],
 ['foamtec-09',1,23,null,true],
 ['foamtec-12',4,6,null,true],
 ['foamtec-12',5,12,'將 HT4536DW-1 360 Diamond Grit ScrubBELT™ 鑽石研磨帶裝上 FTPEN-1 腔室細部清潔工具（ScrubWRIGHT™ 研磨筆），並以與 Diamond ScrubPAD 鑽石研磨墊相同的方式刷洗加熱器邊緣。（見圖 12）',true],
 ['foamtec-18',1,26,null,true],
 ['foamtec-22',1,16,'作業時間 2 hours（小時），使用 280 Grit 鑽石研磨墊（Diamond ScrubPAD）、UltraSOLV® 無塵清潔海綿、MiraSWABS® 超細纖維無塵清潔棉棒與 MiraWIPES® 高纖無塵布。',true],
 ['foamtec-28',1,17,'作業時間 <1 hour（小時），使用 800 Grit 鑽石研磨墊（Diamond ScrubPAD）、去離子水與 IPA。',true],
 ['foamtec-01',2,5,'依正確程序及安全規範，從蝕刻機台拆下 AMAT DPS® Chamber，妥善備置以進行濕式清潔。',false],
 ['foamtec-18',1,6,'及時且有效地對 AMAT 5500 TXZ® CHAMBER 做預防性維護（PM），同時改善微粒控制與機台復機表現，並盡可能延長機台正常運轉時間。',false],
 ['foamtec-19',7,7,null,false]
 ];
 for(const [id,p,i,actual,expected]of entries){const b=body(id,p),s=b.lines[i],t=actual??b.result[i],projected=projectRequiredTerminology(s,t,terms,{nativePageLines:b.lines,retainHeldReading:true});assert.notEqual(projected,t,id);assert.equal(eq(s,t,projected,terms),expected,id);
  if(expected){assert.equal(eq(s,t.replace(/\d+/u,'9999'),projected,terms),false,id);const wrong=projected+' 其他';assert.equal(eq(s,t,wrong,terms),false,id);}
 }
 const tel=body('tel-rie-pc',1),s=tel.lines[15],old='復機前不進行清潔：',target=projectRequiredTerminology(s,old,terms,{nativePageLines:tel.lines,retainHeldReading:true});assert.equal(target,'機台復機前切勿清潔：');assert.ok(conditionScreen(s,target));assert.equal(conditionScreen(s,target.replace('切勿','可以')),false);
});

test('actual reviewed KLA split reading accepts genuine compact resolved BODY only with both current matched owners',async()=>{
 const {ordinaryVisualPageEvidence}=await import('../src/ordinary-visual-completion.mjs');
 for(const [id,page,ordinal] of [['kla-tencor-utah',3,30],['kla-arizona-p15',4,29]]){
  const prior=body(id,page),lines=prior.lines.slice(),result=prior.result.slice();
  const compact={lines,result},dense={...compact,unresolved:Array(lines.length).fill(false)};
  const rows=lines.map((source,rowId)=>({rowId,source,translation:result[rowId],boxes:[[0,rowId*12,10,rowId*12+10]]}));
  const evidence=(body,selected=rows)=>ordinaryVisualPageEvidence(page,{page,current:()=>true,rows:selected,overflow:[],layout:[]},body,{lines:[],result:[]},0);
  const isHeld=(b,r=rows)=>{const e=evidence(b,r);return e.bodyReadingHeld.includes(ordinal)||e.bodyUnresolved.includes(ordinal);};
  assert.equal(isHeld(dense),false,id+' dense control');
  assert.equal(isHeld(compact),false,id+' actual producer compact all-resolved');
  const flags=dense.unresolved.slice();flags[ordinal+1]=true;
  assert.equal(isHeld({...compact,unresolved:flags}),true);
  assert.equal(isHeld({...compact,unresolved:undefined}),true);
  assert.equal(isHeld(Object.assign(Object.create({unresolved:dense.unresolved}),compact)),true);
  assert.equal(isHeld({...compact,unresolved:flags.slice(1)}),true);
  const sparse=dense.unresolved.slice();delete sparse[ordinal+1];
  assert.equal(isHeld({...compact,unresolved:sparse}),true);
  const malformed=dense.unresolved.slice();malformed[ordinal+1]=0;
  assert.equal(isHeld({...compact,unresolved:malformed}),true);
  assert.equal(isHeld(compact,rows.filter(r=>r.rowId!==ordinal+1)),true);
  assert.equal(isHeld(compact,rows.map(r=>r.rowId===ordinal+1?{...r,translation:'無關'}:r)),true);
 }
});
