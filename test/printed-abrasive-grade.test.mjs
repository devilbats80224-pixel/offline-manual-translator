import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {printedAbrasiveGradesMatch,repairPrintedAbrasiveGrades,rebindPrintedAbrasiveGrades} from '../src/printed-abrasive-grade.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {tokens,protect,renderText} from '../src/core.mjs';
import {pdfWrapAtoms} from '../src/layout-report.mjs';
import {projectRequiredTerminology} from '../src/required-chamber-terminology.mjs';
const source='Using a dampened 360 Grit Diamond ScrubPAD, scrub the chamber.';
test('protect a whole literal abrasive grade before translating any surrounding prose',()=>{
 const a=tokens(source,new Map()).find(x=>x.old==='360 Grit');assert.equal(a.value,'360 Grit');assert.ok(protect(source,new Map()).seq.some(([,v])=>v==='360 Grit'));assert.ok(pdfWrapAtoms('使用 360 Grit 鑽石研磨墊').includes('360 Grit'));assert.ok(pdfWrapAtoms('使用 280Grit 研磨頭').includes('280Grit'));
 assert.equal(printedNumericInvariant(source,'使用沾濕的 360 號鑽石研磨墊刷洗腔室。').exact,false);
 assert.equal(printedNumericInvariant(source,'使用沾濕的 360 Grit 鑽石研磨墊刷洗腔室。').exact,true);
 assert.equal(printedAbrasiveGradesMatch(source,'使用 800 Grit 鑽石研磨墊。'),false);
 assert.equal(printedAbrasiveGradesMatch('Use pad 360','使用 360 Grit 研磨墊'),false);
 assert.equal(printedAbrasiveGradesMatch('Range from 140 to 800 diamond grit available','可選範圍為 140 至 800 Grit 鑽石研磨材料'),true);
 assert.equal(printedAbrasiveGradesMatch('Use 360 or 800 Grit Diamond ScrubPADs','使用 360 與 800 Grit 鑽石研磨墊'),false);
 assert.equal(printedAbrasiveGradesMatch('Use 360 or 800 Grit Diamond ScrubPADs','使用 360 或 800 Grit 鑽石研磨墊'),true);
 assert.equal(rebindPrintedAbrasiveGrades('Use 280Grit Diamond ScrubTIP','使用 280 Grit 鑽石研磨棒'),'使用 280Grit 鑽石研磨棒');
 assert.equal(printedAbrasiveGradesMatch('FT831 handle w/280Grit','FT831 手柄搭配 280Grit'),true);
});
test('existing 261 actual printed grade rows reconcile source facts, not line count or new translation',()=>{
 const pack=JSON.parse(readFileSync(new URL('../src/public-draft-result-pack.json',import.meta.url),'utf8'));let observed=0,wrong=0,repaired=0,groupOnly=0;
 for(const doc of pack)for(const [p,body] of doc.body.entries())for(const [i,s] of body.lines.entries())if(/\d\s*Grit\b/i.test(s)){
  observed++;const t=body.result[i]??'';if(printedAbrasiveGradesMatch(s,t))continue;wrong++;
  if(!t){assert.equal(doc.id,'foamtec-20');assert.equal(p,4);assert.equal(i,7);assert.equal(printedAbrasiveGradesMatch(body.lines[i-1]+' '+s,body.result[i-1]),true);groupOnly++;continue;}
  const fixed=projectRequiredTerminology(s,t,null,{retainHeldReading:true});assert.notEqual(fixed,t,`${doc.id}:${p+1}:${i}`);assert.equal(printedAbrasiveGradesMatch(s,fixed),true);assert.ok(repairPrintedAbrasiveGrades(s,t)!==t);repaired++;
 }
 assert.deepEqual({observed,wrong,repaired,groupOnly},{observed:261,wrong:41,repaired:40,groupOnly:1});
});
test('one current source-qualified IPA/quality/state reading, no English prose or protected identity rewrite',()=>{
 assert.equal(projectRequiredTerminology('Fold the HT5790S MiraWIPE® into quarters and dampen with IPA','將 HT5790S MiraWIPE® 高纖無塵布折成四等分，並使用 IPA 沾濕。'),'將 HT5790S MiraWIPE® 高纖無塵布折成四等分，並使用 異丙醇（IPA） 沾濕。');
 assert.equal(projectRequiredTerminology('Take a second MiraWIPE® and saturate with IPA and repeat step 21 using the IPA saturated MiraWIPE®','取用第二張 MiraWIPE® 高纖無塵布並以 IPA 浸透，使用浸透 IPA 的 MiraWIPE® 高纖無塵布重複步驟 21。'),'取用第二張 MiraWIPE® 高纖無塵布並以異丙醇（IPA）浸透，使用浸透 IPA 的 MiraWIPE® 高纖無塵布重複步驟 21。');
 const pack=JSON.parse(readFileSync(new URL('../src/public-draft-result-pack.json',import.meta.url),'utf8'));for(const [id,page,idx] of [['foamtec-33',11,8],['foamtec-34',9,12]]){const b=pack.find(d=>d.id===id).body[page-1],old=b.result[idx];assert.equal(projectRequiredTerminology(b.lines[idx],old),old.replace('搭配 IPA','搭配 異丙醇（IPA）'));}
 assert.equal(projectRequiredTerminology('IPA SE series cleaning','IPA SE 系列清潔'),'IPA SE 系列清潔');
 assert.equal(projectRequiredTerminology('DEFECTS','防禦'),'缺陷');assert.equal(projectRequiredTerminology('Defense','防禦'),'防禦');
 assert.equal(projectRequiredTerminology('Fig 10: Cleaned cathode area','圖 10：陰極清潔區域'),'圖 10：已清潔的陰極區域');
 assert.equal(projectRequiredTerminology('Fig 10: Cathode cleaning area','圖 10：陰極清潔區域'),'圖 10：陰極清潔區域');
 assert.equal(projectRequiredTerminology('Fig 1: Protective cover over ESC for protection','圖 1：保護蓋蓋於靜電吸盤以保護'),'圖 1：在靜電吸盤上加蓋保護蓋，以保護靜電吸盤。');
 const url='http://www.foamtecintlwcc.com/flash/';assert.equal(projectRequiredTerminology('View “How to” instructional videos on '+url,'Foamtec 操作教學影片：'+url),'觀看操作教學影片：'+url);
});

test('complete counted supply labels preserve SKU, trademark, product role and every quantity without repeating generic English nouns',()=>{
 const pairs=[['• (2) HT4790-5 UltraSOLV® Wipers (10 wipers)','• (2) HT4790-5 無塵泡棉擦拭片（UltraSOLV® Wipers）（10 片）','• (2) HT4790-5 UltraSOLV® 無塵泡棉擦拭片（10 片）'],['\u0083 (1) HT173228D Diamond ScrubTIP® \u0083 (1) HT1732-50 UltraSOLV® Swabs','• (1) HT173228D 鑽石研磨頭（Diamond ScrubTIP®）；• (1) HT1732-50 UltraSOLV® 無塵泡棉清潔棉棒（Swabs）','• (1) HT173228D ScrubTIP® 鑽石研磨頭；• (1) HT1732-50 UltraSOLV® 無塵泡棉清潔棉棒']];for(const [source,old,expected] of pairs){assert.equal(projectRequiredTerminology(source,old),expected);assert.equal(printedNumericInvariant(source,expected).exact,true);}
});

// Known complete caption, independent abrasive grade and measured DI-water
// bath. Traditional Chinese naturally puts the bath before the material.
test('a complete measured bath caption may move distinct typed quantity roles, never change or swap their values',()=>{
 const source='Fig 1: 360 Grit Diamond ScrubPAD & UltraSOLV® Sponge in 1-liter DI water';
 const target='圖 1：1 公升去離子水中的 360 Grit 鑽石研磨墊（ScrubPAD）和無塵清潔海綿（UltraSOLV®）。';
 assert.equal(printedNumericInvariant(source,target).exact,true);
 for(const wrong of [target.replace('360 Grit','1 Grit').replace('1 公升','360 公升'),target.replace('1 公升','2 公升'),target.replace('1 公升','1 毫升'),target.replace('360 Grit','360 號'),target.replace('圖 1','圖 2'),target.replace('去離子水中','異丙醇中')])assert.equal(printedNumericInvariant(source,wrong).exact,false,wrong);
 assert.equal(printedNumericInvariant('Step 1: Use 360 Grit pad, then apply 1 liter water.','步驟 1：使用 1 公升水後使用 360 Grit 研磨墊。').exact,false);
});

test('the actual PM kit label retains its complete source role and exact identifier',()=>{
 assert.equal(projectRequiredTerminology('PM Kit P/N: HT4500-VARPC1','料號：HT4500-VARPC1'),'保養套件料號：HT4500-VARPC1');
 assert.equal(projectRequiredTerminology('P/N: HT4500-VARPC1','料號：HT4500-VARPC1'),'料號：HT4500-VARPC1');
 assert.equal(projectRequiredTerminology('PM Kit P/N: HT4500-VARPC1','料號：HT4500-WRONG'),'料號：HT4500-WRONG');
});

test('actual embedded diamond grade product retains adjacent N Grit, exact product and translated material',()=>{
 const pack=JSON.parse(readFileSync(new URL('../src/public-draft-result-pack.json',import.meta.url),'utf8'));
 const rows=[['foamtec-12',4,6],['foamtec-12',5,10],['foamtec-21',6,13]];
 for(const [id,page,i] of rows){
  const b=pack.find(d=>d.id===id).body[page-1],s=b.lines[i],old=b.result[i];
  let expected=old.replace(/(\d+) Diamond Grit (Scrub(?:PAD|TIP)[®™]?) (鑽石)?研磨/u,'$1 Grit $2 鑽石研磨');
  assert.notEqual(expected,old);assert.equal(projectRequiredTerminology(s,old),expected);
  assert.ok(printedNumericInvariant(s,expected).exact);
 }
 const b=pack.find(d=>d.id==='foamtec-12').body[4],s=b.lines[12];
 const current='將 HT4536DW-1 360 Diamond Grit ScrubBELT™ 鑽石研磨帶裝上 FTPEN-1 腔室細部清潔工具（ScrubWRIGHT™ 研磨筆），並以與 Diamond ScrubPAD 鑽石研磨墊相同的方式刷洗加熱器邊緣。（見圖 12）';
 const expected=current.replace('360 Diamond Grit','360 Grit');
 assert.equal(projectRequiredTerminology(s,current),expected);
 assert.ok(printedNumericInvariant(s,expected).exact);
 assert.equal(projectRequiredTerminology(s,current.replace('360 Diamond Grit','800 Diamond Grit')),current.replace('360 Diamond Grit','800 Diamond Grit'));
 assert.equal(projectRequiredTerminology(s,current.replace('ScrubBELT™ 鑽石','ScrubBELT® 鑽石')),current.replace('ScrubBELT™ 鑽石','ScrubBELT® 鑽石'));
 assert.equal(projectRequiredTerminology(s,current.replace('HT4536DW-1','HT4536DW-2')),current.replace('HT4536DW-1','HT4536DW-2'));
 assert.equal(projectRequiredTerminology(s,current,{userKeys:new Set(['diamond grit'])}),current);
 const canonical=b.result[12].replace('360 號','360 Grit ');assert.equal(projectRequiredTerminology(s,canonical),canonical);
 const grade=pack.find(d=>d.id==='foamtec-06').body[3];for(const i of [12,13])assert.equal(projectRequiredTerminology(grade.lines[i],grade.result[i]),grade.lines[i].replace(' Diamond Grit',' Grit 鑽石磨粒'));
 const range=pack.find(d=>d.id==='foamtec-35').body[0];assert.equal(projectRequiredTerminology(range.lines[28],range.result[28]),range.result[28]);
});
