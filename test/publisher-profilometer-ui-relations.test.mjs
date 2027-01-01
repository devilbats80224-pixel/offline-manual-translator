import test from 'node:test';import assert from 'node:assert/strict';
import {renderText,verifySavedProcedure} from '../src/core.mjs';
import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
const no=()=>assert.fail('reviewed profilometer source tried model');
async function verified(s,lines,pattern){
 const ctx={nativePageLines:lines,maintenanceContext:true};
 const r=await renderText(s,new Map(),no,ctx);
 assert.match(r.text,pattern);assert.deepEqual(translationIssues(s,r.text,true),[]);
 assert.equal(await verifySavedProcedure(s,r.text,new Map(),ctx),true);return r.text;
}
test('printed stage, scan and export controls preserve operation direction',async()=>{
 for(const[s,p]of [
 ['11. Click on “Man Load” to move the stage to the load/unload position',/Man Load.*載台.*裝載／卸載/u],
 ['15. Click on “Man Load” again to move the sample to the scan position.\\',/再次.*Man Load.*掃描位置/u],
 ['12. Wait for the stage to stop moving!',/載台停止移動/u],
 ['18. Click on “Focus” again to focus the microscope on the surface of the sample.',/Focus.*顯微鏡對焦於樣品表面/u],
 ['7.3.4 Select the SCAN RECIPE or SCAN DATA button on the left side of the screen.',/左側.*SCAN RECIPE.*SCAN DATA/u],
 ['7.4.1 Click Man Load to unload the sample. See Figure 3, XY Toolbar.',/Man Load.*卸載.*圖 3/u],
 ])await verified(s,[s],p);
 assert.equal(readApprovedDomainRelation('3. Press',['3. Press','to view any parameters checked in the recipe dialogue.']),null);
});
test('stylus safety and exact force and range constraints are not guessed from adjacent values',async()=>{
 const a='g. Applied Force: 2.00 mg maximum, but use 0.50 mg for softer substrates such as',b='resists';
 await verified(a,[a,b],/最大 2\.00 mg.*較軟.*0\.50 mg/u);await verified(b,[a,b],/^光阻/u);
 assert.equal(readApprovedDomainRelation(a,[a,'unknown']),null);
 const rate='e. Sampling rate: Higher sampling rates increase data resolution, but can introduce',noise='noise above 200 Hz.';
 await verified(rate,[rate,noise],/取樣率.*解析度.*可能/u);
 await verified(noise,[rate,noise],/取樣率高於 200 Hz 時引入雜訊/u);

 const s='This P-7 profiler stylus has a bevel height of 440 μm. Dragging the stylus over a higher step height can snap the $1000 tip, and damage the $10000 sensor, requiring very expensive repairs.';
 await verified(s,[s],/440 μm.*\$1000.*\$10000/u);
 const safe='If you drop a sample in the system do not retrieve it yourself. Do not shut down the system. Contact the tool manager before doing anything else. Mark the tool as offline if no manager is present.';
 await verified(safe,[safe],/勿自行.*不得關閉.*先聯絡.*離線/u);
});

test('printed icon-adjacent text can translate without naming or drawing the original icon',async()=>{
 const group=['3. Press','to view any parameters checked in the recipe dialogue.','a. Press','to update STATS after the cursors have been moved.'];
 await verified(group[0],group,/^3\. 按下$/u);
 await verified(group[1],group,/配方對話框.*勾選/u);
 await verified(group[2],group,/^a\. 按下$/u);
 await verified(group[3],group,/游標移動後.*STATS/u);
 assert.equal(readApprovedDomainRelation(group[0],group.slice(0,2)),null);
 const a='4. Press “MAN LOAD (',b=')” to return the stage to the scan position.';
 await verified(a,[a,b],/MAN LOAD.*（$/u);await verified(b,[a,b],/^）.*掃描位置/u);
});

test('actual corresponding KLA native source pages correct the equipment recipe reference and preserve the authored italic title only',async()=>{
 const {default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}});
 const {readEarlyBundledDraft,readBundledNativeSkeleton}=await import('../src/reviewed-results-pack.mjs');
 const {readRetainedSearchablePage}=await import('../src/retained-searchable-archive.mjs');
 const {projectRequiredTerminology}=await import('../src/required-chamber-terminology.mjs');
 const {ordinaryRequiredBodyRepairPlan}=await import('../src/ordinary-visual-completion.mjs');
 const {pdfEmphasisPlan}=await import('../src/pdf-style.mjs');
 const {projectProfilometerDefaultRecipeAuthoredStyles,readOrdinaryFlexibleAuthoredSpans}=await import('../src/native-adaptive-authored-font.mjs');
 for(const [id,page,ordinal] of [['kla-tencor-utah',3,10],['kla-arizona-p15',4,9]]){
  const d=packs.find(p=>p.id===id),body=d.body[page-1],source=body.lines[ordinal],old=body.result[ordinal],priorProof=readRetainedSearchablePage(d,page),correction=priorProof.record.localCorrection.proof.changes.find(c=>c.ordinal===ordinal&&c.source===source&&c.oldTarget===old),target=correction.target,span=target.slice(target.indexOf('表 1')),terms=new Map(),context={nativePageLines:body.lines,documentDigest:d.rawSHA,sourcePage:page};
  assert.equal(priorProof.body.result[ordinal],target);assert.equal(priorProof.record.localCorrection.proof.pixelsOutsideOwnersChanged,0);
  assert.notEqual(old,target);assert.equal(projectRequiredTerminology(source,old,terms,context),target);
  assert.equal(readApprovedDomainRelation(source,body.lines,context),target);
  assert.ok(ordinaryRequiredBodyRepairPlan({body:{lines:body.lines,result:body.result},terms}).some(r=>r.ordinal===ordinal&&r.target===target));
  const wrong=body.lines.slice();wrong[ordinal+1]='another feature.';
  assert.equal(projectRequiredTerminology(source,old,terms,{...context,nativePageLines:wrong}),old);
  assert.equal(readApprovedDomainRelation(source,wrong,context),null);
  assert.equal(readApprovedDomainRelation(source,body.lines,{...context,documentDigest:'a'.repeat(64)}),null);
  assert.equal(projectRequiredTerminology(source,old,terms,{...context,documentDigest:'a'.repeat(64)}),old);
  const custom=new Map();custom.userKeys=new Set(['recipe']);assert.equal(projectRequiredTerminology(source,old,custom,context),old);
  const prior=readEarlyBundledDraft({sha:d.rawSHA,bytes:d.rawBytes,recipe:d.recipe}),{sections}=await readBundledNativeSkeleton(prior.lazySource,{sha:d.rawSHA,bytes:d.rawBytes,recipe:d.recipe});
  const unit=sections[page-1].units[ordinal],raw=unit.boxes[0].styleRuns;
  assert.equal(unit.orig,source);assert.equal(raw.length,3);assert.equal(raw[2].text,'Table 1, Default Recipe');
  assert.equal(raw[0].fontName,raw[1].fontName);assert.notEqual(raw[0].fontName,raw[2].fontName);
  // Independently retained original screenshot establishes the source
  // reference is italic. This unit only tests lexical/style alignment;
  // current actual source font/ink/render proof remains independent.
  const runs=raw.map((r,i)=>({...r,bold:false,italic:i===2,ink:'rgb(0, 0, 0)'}));
  const opts={singleLine:true,source,edition:d.rawSHA,page,ordinal:ordinal+1,nativePageLines:body.lines};
  const plan=pdfEmphasisPlan(runs,target,opts);
  assert.deepEqual(plan?.spans,[{target:span,bold:false,italic:true,ink:'rgb(0, 0, 0)'}]);
  assert.equal(pdfEmphasisPlan(runs,old,opts),null);
  assert.equal(pdfEmphasisPlan(runs,target,{...opts,nativePageLines:wrong}),null);
  const showRuns=runs.map(r=>({...r,ink:'#000000'})),args={source,target,runs:showRuns,nativePageLines:body.lines,edition:d.rawSHA,page};
  const mapped=projectProfilometerDefaultRecipeAuthoredStyles(args);
  assert.deepEqual(mapped?.spans,[{start:target.indexOf(span),end:target.length,bold:false,italic:true,ink:'#000000'}]);
  assert.equal(projectProfilometerDefaultRecipeAuthoredStyles({...args,runs:showRuns.map(r=>({...r,italic:false}))}),null);
  assert.equal(projectProfilometerDefaultRecipeAuthoredStyles({...args,nativePageLines:wrong}),null);
  assert.equal(readOrdinaryFlexibleAuthoredSpans({...args,roleProof:{roles:showRuns,current:()=>true}}),null,'forged role proof cannot paint');
 }
});

test('reviewed actual Yale recipe-editor profile and stage control respect adjacent printed icon ownership',async()=>{
 const {default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}});
 const {readRetainedSearchablePage}=await import('../src/retained-searchable-archive.mjs');
 const {readPublisherProfilometerUi}=await import('../src/publisher-profilometer-ui-relations.mjs');
 const d=packs.find(p=>p.id==='yale-kla-p7'),archive=readRetainedSearchablePage(d,4),lines=archive.body.lines;
 for(const n of [10,11,12,13,14]){
  const source=lines[n],target=archive.rows.find(r=>r.rowId===n).translation,ctx={prev3:lines[n-3],prev2:lines[n-2],prev:lines[n-1],next:lines[n+1],next2:lines[n+2],next3:lines[n+3]};
  assert.equal(readPublisherProfilometerUi(source,ctx),target);
  assert.equal(readApprovedDomainRelation(source,lines),target);
  assert.equal(readPublisherProfilometerUi(source,{...ctx,prev:'unrelated user account'}),null);
  const wrong=lines.slice();wrong[n-1]='unrelated user account';assert.equal(readApprovedDomainRelation(source,wrong),null);
  const r=await renderText(source,new Map(),no,{nativePageLines:lines,maintenanceContext:true});
  assert.equal(r.text,target);
 }
});

test('actual Yale p3 toolbar source owners use the reviewed technical recipe reading and preserve the original inline icon gap',async()=>{
 const {readCurrentProfilometerToolbarRecipe}=await import('../src/publisher-profilometer-ui-relations.mjs'),{readApprovedDomainRelation}=await import('../src/approved-domain-relations.mjs'),{readEarlyBundledDraft}=await import('../src/reviewed-results-pack.mjs');
 const {renderText,parseGlossary}=await import('../src/core.mjs'),{defaultTerms}=await import('../src/glossary.mjs'),data=(await import('../src/public-draft-result-pack.json',{with:{type:'json'}})).default,d=data.find(x=>x.id==='yale-kla-p7'),prior=readEarlyBundledDraft({sha:d.rawSHA,bytes:d.rawBytes,recipe:d.recipe}),body=prior.body[2],lines=body.lines;
 const context={edition:d.rawSHA,page:3},opts={maintenanceContext:true,documentDigest:d.rawSHA,sourcePage:3,nativePageLines:lines},expected=['3. 工具列上有建立新配方、載入／儲存配方的按鈕（','）。可載入先前建立的掃描配方，或自行建立。'];
 // Prior actual accepted reading supplies the prose exactly; the closing
 // punctuation is an authored source mark adjacent to the retained icons.
 assert.equal(expected[0],body.result[10]);assert.equal(expected[1].slice(2),body.result[11]);
 assert.ok(lines[10].endsWith('(')&&lines[11].startsWith(').'));
 const terms=parseGlossary(defaultTerms('fab'));let calls=0;
 for(const [offset,target]of expected.entries()){const source=lines[10+offset],hit=readCurrentProfilometerToolbarRecipe(source,lines,context);assert.equal(hit?.target,target);assert.equal(hit?.paintAuthority,false);assert.equal(hit?.automaticStore,false);assert.equal(readApprovedDomainRelation(source,lines,opts),target);
  const r=await renderText(source,terms,()=>{calls++;throw Error('known current source must not use model');},opts);assert.equal(r.text,target);assert.ok(!r.text.includes('食譜'));
  for(const scope of [{edition:'0'.repeat(64),page:3},{edition:d.rawSHA,page:4},{}])assert.equal(readCurrentProfilometerToolbarRecipe(source,lines,scope),null);
  const alternate=lines.slice();alternate[12]+=' unrelated';assert.equal(readCurrentProfilometerToolbarRecipe(source,alternate,context),null);assert.equal(readCurrentProfilometerToolbarRecipe(source+' other',lines,context),null);
 }
 assert.equal(calls,0);
});
