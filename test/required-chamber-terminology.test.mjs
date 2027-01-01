import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as terminology from '../src/required-chamber-terminology.mjs';
import {renderText,parseGlossary,verifySavedProcedure} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
const terms=parseGlossary(defaultTerms('fab'));
const project=terminology.projectRequiredTerminology;
test('actual retained Fo16 deterministic Step2 old mixed term becomes required Traditional Chinese, original target unchanged',async()=>{
 const source='Stage a small container of DI water inside a large plastic bag next to process chamber';
 const r=await renderText(source,terms,()=>assert.fail('known deterministic relation must not invoke inference'),{maintenanceContext:true});
 assert.equal(r.text,'將一小容器去離子水放入大型塑膠袋內，備置於製程 Chamber 旁。');
 const expected='將一小容器去離子水放入大型塑膠袋內，備置於製程腔室旁。';
 assert.equal(project(source,r.text,terms),expected);
 assert.equal(r.text,'將一小容器去離子水放入大型塑膠袋內，備置於製程 Chamber 旁。');
 assert.equal(await verifySavedProcedure(source,expected,terms,{maintenanceContext:true}),true,'current deterministic relation can reprove the approved lexical correction without mutating its historical target');
 assert.equal(await verifySavedProcedure(source,r.text,terms,{maintenanceContext:true}),true);
 assert.equal(await verifySavedProcedure(source,expected.replace('旁','內'),terms,{maintenanceContext:true}),false);
});
test('ordinary generic compound and labelled nouns, not printed equipment identities, codes or quoted labels',()=>{
 for(const [source,prior,wanted] of [
  ['Inspect the vacuum chamber.','檢查真空 Chamber。','檢查真空腔室。'],
  ['Inspect the chamber wall.','檢查 Chamber 內壁。','檢查腔室內壁。'],
  ['Clean the process chamber with DI water.','用去離子水清潔 Process Chamber。','用去離子水清潔製程腔室。'],
  ['Inspect the chamber at 10 mm.','在 10 mm 處檢查 Chamber。','在 10 mm 處檢查腔室。'],
  ['Inspect CHAMBER-01.','檢查 CHAMBER-01。','檢查 CHAMBER-01。'],
  ['Inspect Chamber A.','檢查 Chamber A。','檢查 Chamber A。'],
  ['Click the “Chamber” button.','按下 “Chamber” 按鈕。','按下 “Chamber” 按鈕。'],
  ['Handle the wafer.','處理 Chamber。','處理 Chamber。'],
  ['Inspect the chamber.','檢查 Chamber-12。','檢查 Chamber-12。'],
  ['Inspect the chamber at 10 mm.','在 10 nm 處檢查 Chamber。','在 10 nm 處檢查 Chamber。'],
 ])assert.equal(project(source,prior,terms),wanted,source);
 const printed='APPLIED MATERIALS® QUANTUM® X PROCESS CHAMBER',source='To effectively PM the '+printed+' in a timely manner, while improving particle performance, tool recovery, and minimizing tool downtime.';
 const literal='及時有效地對 '+printed+' 進行預防保養，改善微粒表現、設備復機與縮短停機時間。';
 assert.equal(project(source,literal,terms),literal.replace('PROCESS CHAMBER ','製程腔室'),'current objective translates the generic process-chamber suffix while retaining the registered manufacturer/model');
 assert.equal(project(printed,printed,terms),printed,'pure printed product identity remains literal');
 const other='APPLIED MATERIALS QUANTUM – X™ PROCESS CHAMBER',otherSource=source.replace(printed,other),otherTarget=literal.replace(printed,other);assert.equal(project(otherSource,otherTarget,terms),otherTarget.replace('PROCESS CHAMBER ','製程腔室'),'manufacturer is part of complete source model even without a registered mark');
 assert.equal(project(source,literal.replace('QUANTUM® X','QUANTUM® Y'),terms),literal.replace('QUANTUM® X','QUANTUM® Y'),'a foreign model cannot receive the source-bound correction');
 const customized=new Map(terms);Object.defineProperty(customized,'userKeys',{value:new Set(['Chamber'])});
 assert.equal(project('Inspect the chamber.','檢查 Chamber。',customized),'檢查 Chamber。');
});

test('ordinary UI derives a new current target without rewriting old approved target or manual override',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const start=app.indexOf('          const originalTarget=draft.untranslated?'),end=app.indexOf('          let a=draft.nativeSplitClip?',start);
 assert.ok(start>=0&&end>start);
 const derive=new Function('draft','u','remembered','syntheticPublic','terms','projectRequiredTerminology','reviewedMemoryOverride','canonicalMiraWipeReading','j',app.slice(start,end)+'\nreturn {text,lexicalProjected,originalTarget};');
 const u={text:'Inspect the vacuum chamber.'},draft={text:'檢查真空 Chamber。',verifiedProcedure:true,review:false};
 const fn=(d=draft,remembered=null,override=()=>false,synthetic=false)=>derive(d,u,remembered,synthetic,terms,project,override,(_,text)=>text,{});
 assert.deepEqual(fn(),{text:'檢查真空腔室。',lexicalProjected:true,originalTarget:draft.text});
 assert.deepEqual(fn(draft,'檢查真空 Chamber。'),{text:draft.text,lexicalProjected:false,originalTarget:draft.text});
 for(const d of [{...draft,privateReviewedSlot:true},{...draft,publicTechnicalToken:{}},{...draft,nativeContinuedParagraph:true},{...draft,nativeSplitClip:true},{...draft,review:true}])assert.equal(fn(d).lexicalProjected,false);
 assert.equal(fn(draft,null,()=>true).lexicalProjected,false);assert.equal(fn(draft,null,()=>false,true).lexicalProjected,false);
 assert.equal(draft.text,'檢查真空 Chamber。');
});
test('already approved exact Preclean Chamber bilingual label is not duplicated by required terminology',()=>{
 const source='Using lightly dampened UltraSOLV® Sponge wipe Preclean Chamber (See Fig 9)',target='用稍微沾濕的無塵清潔海綿（UltraSOLV® Sponge）擦拭預清洗腔室（Preclean Chamber）（見圖 9）。';
 assert.equal(project(source,target,terms),target);
 assert.equal(project('Inspect the chamber wall.','檢查 Chamber 內壁。',terms),'檢查腔室內壁。');
 assert.equal(project('Inspect the preclean chamber.','檢查預清洗 Chamber。',terms),'檢查預清洗腔室。');
});

test('current historical synonym projection protects unrelated cavities, literals, mixed count and overrides',()=>{
 for(const [source,old,current] of [['Inspect the chamber.','檢查腔體。','檢查腔室。'],['Inspect the chambers.','檢查腔體。','檢查腔室。'],['Inspect the chamber and cavity.','檢查腔室與腔體。','檢查腔室與腔體。'],['Inspect the chamber.','檢查腔室與腔體。','檢查腔室與腔體。'],['Inspect Chamber A.','檢查腔體。','檢查腔體。'],['Inspect the chamber.','檢查「腔體」。','檢查「腔體」。'],['Click the “vacuum chamber wall” button.','按下「真空腔體內壁」按鈕。','按下「真空腔體內壁」按鈕。'],['Inspect the vacuum chamber wall.','檢查「真空腔體內壁」。','檢查「真空腔體內壁」。']])assert.equal(project(source,old,terms),current,source);
 const custom=new Map(terms);custom.userKeys=new Set(['chamber']);assert.equal(project('Inspect the chamber.','檢查腔體。',custom),'檢查腔體。');
});

test('current exact approved Fo01 generic Chamber is corrected once, retains approved 蝕刻機台 and does not generalize to other source wording',async()=>{
 const {projectRequiredTerminology}=await import('../src/required-chamber-terminology.mjs');
 const {admitsDomainSentence}=await import('../src/domain-candidate-admission.mjs');
 const s='Using proper procedures and safety guidelines remove AMAT DPS® Chamber from ETCH tool and stage for proper wet clean';
 const t='依正確程序及安全規範，從蝕刻機台拆下 AMAT DPS® Chamber，妥善備置以進行濕式清潔。';
 const {readAcceptedPageAssociation}=await import('../src/reviewed-accepted-page-associations.mjs');
 const approved=readAcceptedPageAssociation({edition:'4431086f75505db82509604209c2d959cff6cc6fc897aa3b67170e91cb85fc61',page:2,kind:'body',source:s});assert.ok(approved);
 const shown=projectRequiredTerminology(s,t,null,{retainHeldReading:true});assert.equal(shown,approved.translation);assert.equal(projectRequiredTerminology(s,t),shown);assert.equal(admitsDomainSentence(s,shown),true);
 assert.equal(projectRequiredTerminology(s,shown,null,{retainHeldReading:true}),shown);
 assert.equal(admitsDomainSentence(s+' now',shown),false);assert.equal(admitsDomainSentence(s,shown+'。'),false);
 const custom=new Map();custom.userKeys=new Set(['chamber']);assert.equal(projectRequiredTerminology(s,t,custom,{retainHeldReading:true}),t);
 const caption='Fig 1: Foamtec International products staged for source chamber clean',old='圖 1：為清潔 Source 腔室備妥的豐美泰克國際（Foamtec International）用品。';
 assert.equal(projectRequiredTerminology(caption,old),'圖 1：為清潔源腔室備妥的豐美國際用品。');
 assert.equal(projectRequiredTerminology('Foamtec International logo','豐美泰克國際（Foamtec International）標誌'),'豐美泰克國際（Foamtec International）標誌');
});

// Exact retained ordinary Fo16 rows are the RED baseline. The current
// display projection may change generic words, never source/old target bytes.
test('exact retained Fo16 process chamber objective and component field use complete Traditional Chinese with literal product identity',async()=>{
 const {createHash}=await import('node:crypto');const H=x=>createHash('sha256').update(x).digest('hex');
 const {printedNumericInvariant}=await import('../src/printed-literal-policy.mjs');const {admitsDomainSentence}=await import('../src/domain-candidate-admission.mjs');
 const pack=JSON.parse(await readFile(new URL('../src/public-draft-result-pack.json',import.meta.url))).find(p=>p.id==='foamtec-16');assert.equal(pack.rawSHA,'9cc7212b1dedfa326e8af25b61a2944b3e675587e27ac4bf5da8cdf9694a41ac');
 const examples=[[6,'e73e1bd462d08b0536ce0f4b2db873eb94173f1fb1f0fac4612cbb28c01d15c1','1cf7dfa3a23c6f67a951912e8d4ffc47653880f3b3ee5472ef2cf6158913bfca','及時且有效地對 APPLIED MATERIALS®* QUANTUM® X 製程腔室做預防保養，同時改善微粒控制與機台復機表現，並盡可能縮短機台停機時間。'],[9,'3a024e854b4bcdd9a22bf8370cd78936c7f0866ed195152558d0792d09801c92','6b97667312da5bc3b647faf6c789a1541a6fbc992edcb81e474ab8b609cab236','真空腔室零組件：']];
 for(const [i,sourceSha,oldSha,wanted] of examples){const source=pack.body[0].lines[i],current=pack.body[0].result[i],receipt=pack.draftAmendmentProvenance.rows.find(r=>r.page===1&&r.ordinal===i),old=receipt.oldTarget;assert.equal(H(source),sourceSha);assert.equal(H(old),oldSha);assert.equal(H(current),receipt.targetSHA);assert.equal(current,wanted);const next=project(source,old,terms);assert.equal(next,wanted);assert.ok(printedNumericInvariant(source,next).exact);assert.equal(admitsDomainSentence(source,next),true);assert.equal(project(source,next,terms),next);assert.equal(H(old),oldSha);}
 const title='Vacuum Chamber Components:',heading='真空腔室零組件（Vacuum Chamber Components）：';assert.equal(project(title,heading,terms),'真空腔室零組件：');assert.equal(project('Vacuum Chamber Components','真空腔室零組件（真空腔室 Components）',terms),'真空腔室零組件');
 assert.equal(project('Vacuum Chamber Components: Model X-1','真空腔室零組件（真空腔室 Components）：Model X-1',terms),'真空腔室零組件（真空腔室 Components）：Model X-1');
 const custom=new Map(terms);custom.userKeys=new Set(['Vacuum Chamber Components']);assert.equal(project(title,heading,custom),heading);
});

test('exact repeated PM kit field keeps both printed label roles and verbatim designation with no inferred family use',async()=>{
 const p=JSON.parse(await readFile(new URL('../src/public-draft-result-pack.json',import.meta.url))).find(p=>p.id==='foamtec-16'),i=19,s=p.body[0].lines[i],receipt=p.draftAmendmentProvenance.rows.find(r=>r.page===1&&r.ordinal===i),old=receipt.oldTarget,code='HT4500 – AMT1 PM KIT',wanted='保養套件　保養套件料號：'+code;
 assert.equal(p.nativeSkeleton[0].units[i].orig,s);assert.equal(p.body[0].result[i],wanted);assert.equal(project(s,old,terms),wanted);
 for(const [source,target] of [[s,old.replace('HT4500','HT4501')],[s.replace('PM Kit PM Kit','PM Kit'),old],[s+' and related kits',old],[s,old+' （其他用途）']])assert.equal(project(source,target,terms),target);
 const custom=new Map(terms);custom.userKeys=new Set(['PM Kit']);assert.equal(project(s,old,custom),old);
 const {printedNumericInvariant}=await import('../src/printed-literal-policy.mjs');assert.ok(printedNumericInvariant(s,wanted).exact);assert.ok(wanted.endsWith(code));
});

test('actual retained menu and control labels preserve exact printed Chamber while ordinary surrounding noun stays Chinese',async()=>{
 const {default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),p=packs.find(x=>x.id==='amat-p5000-rit-teos'),{default:history}=await import('../src/public-retained-reading-alignment.json',{with:{type:'json'}});
 for(const [page,i,control] of [[5,30,'Loadlock Chamber'],[6,11,'Start Chamber pump down']]){
  const b=p.body[page-1],r=p.draftAmendmentProvenance.rows.find(x=>x.page===page&&x.ordinal===i),source=b.lines[i],target=b.result[i],old=r.oldTarget;
  assert.equal(project(source,old,terms),target);assert.equal(project(source,target,terms),target);assert.ok(target.includes(control));assert.equal(history.directRows.find(x=>x.edition===p.rawSHA&&x.page===page&&x.ordinal===i).target,target);
  const custom=new Map(terms);custom.userKeys=new Set(['chamber']);assert.equal(project(source,old,custom),old);
  const other=source.replace(control,control.replace('Chamber','Module'));assert.notEqual(project(other,old,terms),target,'alien source cannot restore printed title');
 }
 assert.equal(project('Inspect the chamber wall.','檢查 Chamber 內壁。',terms),'檢查腔室內壁。');
 assert.equal(project('6.8.4 Select Start Chamber pump down.','選取「Start 腔室 pump down」。',terms),'選取「Start 腔室 pump down」。','no verified bilingual explanation does not create literal role proof');
});

test('actual Fo09 deterministic ordinary reading must not create or retain identical canonical chamber parentheses',async()=>{
 const p=JSON.parse(await readFile(new URL('../src/public-draft-result-pack.json',import.meta.url))).find(x=>x.id==='foamtec-09'),source=p.body[2].lines[14];
 const draft=await renderText(source,terms,()=>assert.fail('must reuse deterministic relation'),{maintenanceContext:true});
 const duplicated=draft.text.replace('腔室（chamber）','腔室（腔室）'),wanted=draft.text.replace('腔室（chamber）','腔室');
 assert.notEqual(draft.text,wanted);assert.equal(project(source,draft.text,terms),wanted);assert.equal(project(source,duplicated,terms),wanted);assert.equal(project(source,wanted,terms),wanted);assert.ok(await verifySavedProcedure(source,wanted,terms,{maintenanceContext:true}));
 const customized=new Map(terms);customized.userKeys=new Set(['chamber']);assert.equal(project(source,duplicated,customized),duplicated);
 for(const [s,t] of [
 ['Inspect the chamber and chamber.','檢查腔室（腔室）。'],
 ['Inspect the chamber (chamber).','檢查腔室（腔室）。'],
 ['Click “Chamber”.','按下「腔室（腔室）」。'],
 ['Inspect the cavity.','檢查腔室（腔室）。'],
 ['Inspect the chamber.','檢查腔室（腔室 A）。'],
 ['Inspect the chamber at 10 mm.','檢查腔室（腔室），10 nm。'],
 ['Inspect the chamber.','檢查「腔室（腔室）」。'],
 ])assert.equal(project(s,t,terms),t,s);
});

test('actual equipment navigation retains the printed English menu label inside its Chinese explanation',()=>{
 const cases=[
  ['6.9.2 Go to Chamber A (on top of the screen), Chamber Service and view the lamps temperature. The left number is the set point and the fight number is readout.','6.9.2 進入腔室 A（畫面上方）與 腔室服務（腔室 Service），查看燈管溫度。左側數字為設定值，右側數字為讀值。','腔室 Service','Chamber Service'],
  ['6.11.2 Select System, Control System. Under Chamber Process Program Selection and','6.11.2 選取 系統（System） → 系統控制（Control System）。在腔室製程程式選擇（腔室 Process Program Selection）與','腔室 Process Program Selection','Chamber Process Program Selection'],
  ['6.7.2 Go to Service, Vacuum Service, Loadlock Chamber and check if Pump On.','6.7.2 進入 維修服務（Service） → 真空服務（Vacuum Service） → 裝載鎖腔室（Loadlock 腔室），確認是否顯示幫浦開啟（Pump On）。','Loadlock 腔室','Loadlock Chamber']
 ];
 for(const [s,t,old,label] of cases){
  const expected=t.replace(old,label);
  assert.equal(project(s,t,terms,{nativePageLines:cases.map(x=>x[0]),retainHeldReading:true}),expected);
  assert.equal(project(s,expected,terms,{nativePageLines:cases.map(x=>x[0]),retainHeldReading:true}),expected);
  const generic=s.replace(/Go to|Select/,'Inspect');
  assert.notEqual(project(generic,t,terms,{nativePageLines:[generic],retainHeldReading:true}),expected,'non-navigation prose does not acquire a printed menu title');
  assert.notEqual(project(s,t.replace(old,'Other Control'),terms,{nativePageLines:[s],retainHeldReading:true}),expected,'different target is not replaced by an inferred menu title');

 }
});


test('every actual source-known chamber control in an operation clause keeps its printed literal',()=>{
 const cases=[
 ['6.6.2 Select Abort Load Chamber operation and confirm.','6.6.2 選取 中止裝載腔室操作（Abort Load 腔室 operation） 並確認。','6.6.2 選取 中止裝載腔室操作（Abort Load Chamber operation） 並確認。'],
 ['Load Chamber Idle and select Start Load Chamber Pump Down.','進入 裝載腔室閒置（Load 腔室 Idle） 並選取 開始裝載腔室抽真空（Start Load 腔室 Pump Down）。','進入 裝載腔室閒置（Load Chamber Idle） 並選取 開始裝載腔室抽真空（Start Load Chamber Pump Down）。']
 ];
 for(const [s,t,want] of cases){assert.equal(project(s,t,terms,{retainHeldReading:true}),want);assert.equal(project(s,want,terms,{retainHeldReading:true}),want);}
 assert.notEqual(project('Inspect the Load Chamber Idle label.',cases[1][1],terms,{retainHeldReading:true}),cases[1][2]);
});
