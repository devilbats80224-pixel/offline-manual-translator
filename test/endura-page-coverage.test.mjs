import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText} from '../src/core.mjs';
import {pdfEmphasisPlan} from '../src/pdf-style.mjs';
const scope='fab:amat-endura-degas';
const context={maintenanceContext:true,chamberScope:scope};
const badModel=async()=>null;
test('scoped known clean actions and photo captions preserve the source tool, object, order and figure',async()=>{
 const samples=[
  ['Ensure to target all areas within chamber above heater assembly (See Fig 24 & 25)',/清潔加熱器總成上方的所有腔室區域.*24、25/u],
  ['Fig 28: Complete initial scrub of Degas Heater and chamber with (1) 360 Grit Diamond ScrubPAD',/圖 28.*1 片 360 Grit.*初次刷洗/u],
  ['Fig 89: ScrubPAD pulled across UltraSOLV® Sponge',/圖 89.*沿著.*海綿.*拉過/u],
  ['Place lift ring on protective workstation in preparation for lift ring scrub (See Fig 61)',/升降環放到防護工作台.*61/u],
  ['Fig 91: Particles removed by using HT4790 UltraSOLV® Foam Wiper on surface of heater assembly',/圖 91.*HT4790.*擦下的微粒/u],
 ];
 for(const [s,target] of samples){
  const result=await renderText(s,new Map(),badModel,context);
  assert.equal(result.untranslated??false,false,s);
  assert.match(result.text,target);
 }
 const changedGrade=await renderText(samples[1][0].replace('360','800'),new Map(),badModel,context);
 assert.equal(changedGrade.untranslated??false,false);assert.match(changedGrade.text,/圖 28.*1 片 800 Grit.*初次刷洗/u);
 for(const [s,chamberScope] of [
  [samples[0][0],'fab:amat-endura-preclean'],
  [samples[0][0].replace('above','below'),scope],
  [samples[0][0].replace('all areas','selected areas'),scope],
 ]){
  const result=await renderText(s,new Map(),badModel,{...context,chamberScope});
  assert.equal(result.untranslated,true,s);
 }
});
test('bold upper-region emphasis survives the translation and two PDF lines',()=>{
 const plan=pdfEmphasisPlan([{text:'Clean the '},{text:'UPPER',bold:true},{text:'REGION',bold:true},{text:' of the chamber walls'}],'只清潔腔室內壁上方。');
 assert.deepEqual(plan?.spans,[{target:'內壁上方',bold:true,italic:false}]);
});

test('disagreeing source and figures are explained in Chinese, not silently cast into a command',async()=>{
 const r=await renderText('Replace the Degas Chamber by following AMAT’s recommended lift ring replacement procedure (See Fig 69 & 70)',new Map(),badModel,context);
 assert.equal(r.issue,'inconsistent-procedure-source');
 assert.equal(r.review,true);
 assert.match(r.text,/^【原文矛盾】.*圖 69、70.*確認。$/u);
 assert.doesNotMatch(r.text,/^把升降環裝回/u);
});

test('cleaning context does not misread removing debris from a belt as wafer unloading',async()=>{
 const result=await renderText('Continue to use UltraSOLV® Sponge to unload 360 Grit Diamond ScrubBELT®, but use MiraWIPE® dampened with DI water to wipe off the deposition from this detailed work done on Degas Heater',new Map(),badModel,context);
 assert.equal(result.untranslated??false,false);
 assert.match(result.text,/海綿清掉.*研磨帶上的沉積物.*去離子水沾濕.*無塵布擦掉。/u);
 assert.doesNotMatch(result.text,/卸載/u);
});

test('unseen instruction can retranslate its whole action while preserving the required force',async()=>{
 const prompts=[];
 const model=async source=>{
  prompts.push(source);
  return /^Clean /u.test(source)?'用軟毛刷清潔凹槽。':'';
 };
 const r=await renderText('Ensure to clean the recess with a soft brush.',new Map(),model,{maintenanceContext:true});
 assert.equal(r.text,'務必用軟毛刷清潔凹槽。');
 assert.equal(r.untranslated??false,false);
 assert.ok(prompts.includes('Ensure to clean the recess with a soft brush.'));
 assert.ok(prompts.includes('Clean the recess with a soft brush.'));
});

test('unchanged English action across bilingual terms is not counted as fully translated',async()=>{
 const {translationIssues}=await import('../src/translation-quality.mjs');
 const source='Use the sponge to remove debris from the belt.';
 assert.ok(translationIssues(source,'USE THE 海綿（Sponge） TO REMOVE DEBRIS FROM THE 研磨帶（Belt）。',true).includes('english-clause-left'));
 assert.ok(!translationIssues(source,'用海綿（Sponge）清掉研磨帶（Belt）上的碎屑。',true).includes('english-clause-left'));
});

test('wrapped caption liquid and maintenance frequency stay attached to their source sentence',async()=>{
 const {isPdfTechnicalPhraseContinuation}=await import('../src/pdf-grouping.mjs');
 const a={x:249,y:558,h:10,w:100,text:'Fig 40 & 41: Lightly dampening ScrubBELT® with DI'};
 const water={x:249,y:546,h:10,w:25,text:'water'};
 assert.equal(isPdfTechnicalPhraseContinuation(a,water),true);
 assert.equal(isPdfTechnicalPhraseContinuation(a,{...water,x:410}),false);
 assert.equal(isPdfTechnicalPhraseContinuation(a,{...water,text:'solvent'}),false);
 assert.equal(isPdfTechnicalPhraseContinuation({x:326,y:351,h:12,w:210,text:'AS THIS STEP IS PERFORMED MORE'},{x:126,y:338,h:12,w:240,text:'FREQUENTLY, THE PM WILL BECOME EASIER'}),true);
});

test('known cleaning grammar applies to unseen manuals without a model-name match',async()=>{
 const ctx={documentMaintenanceContext:true};
 const model=async()=>null;
 for(const [s,expect] of [
  ['Place inner electrode onto a wet clean workbench (See Fig 2)',/把內電極放到濕式清洗工作台.*圖 2/u],
  ['Fig 7: Rinsing off the shield with DI water',/圖 7.*用去離子水沖洗遮罩/u],
  ['Do not use more than 3 UltraSOLV® Foam Wipers (See Fig 12)',/UltraSOLV®.*不得超過 3 片.*圖 12/u],
  ['Fig 12: ScrubPAD loaded up with deposition',/圖 12.*研磨墊（ScrubPAD）上沾有沉積物/u],
 ]){
  const r=await renderText(s,new Map(),model,ctx);
  assert.match(r.text,expect);
  assert.equal(r.untranslated??false,false);
 }
 for(const s of ['Rinsing off the shield with sulfuric acid','Do not use more than 3 UltraSOLV® Foam Wipers until the cover opens','Place battery onto a wet clean workbench']){
  assert.equal((await renderText(s,new Map(),model,ctx)).untranslated,true);
 }
});

test('coordinated cleaning actions translate all roles and preserve the repeat range and grit levels',async()=>{
 const done=async s=>(await renderText(s,new Map(),async()=>null,{documentMaintenanceContext:true})).text;
 const source='After scrubbing entire front side of the graphite electrode with the 180 Grit Diamond ScrubPAD, using the same technique described above, repeat steps 5 – 9 using the 400 Grit Diamond ScrubPAD';
 const rendered=await renderText(source,new Map(),async()=>{throw Error('closed grade and repeated steps cannot infer');},{documentMaintenanceContext:true});
 const {printedNumericInvariant}=await import('../src/printed-literal-policy.mjs');
 assert.match(rendered.text,/180 Grit 鑽石研磨墊（Diamond ScrubPAD）.*石墨電極.*正面.*步驟 5 – 9.*400 Grit 鑽石研磨墊（Diamond ScrubPAD）/u);
 assert.match(rendered.text,/\bGrit\b/u);assert.equal(printedNumericInvariant(source,rendered.text.replace(/\bGrit\b/gu,'號')).exact,false);assert.equal(printedNumericInvariant(source,rendered.text).exact,true);
 assert.equal(printedNumericInvariant(source,rendered.text.replace('5 – 9','9 – 5')).exact,false);
 assert.equal(printedNumericInvariant(source,rendered.text.replace('400 Grit','401 Grit')).exact,false);
 assert.match(await done('In conjunction with using the Grit Diamond ScrubPAD, continue to rinse off the outer electrode with DI water (See Fig 17)'),/研磨墊刷洗時.*去離子水沖洗外電極.*17/u);
 assert.match(await done('Fig 2: Pulling the UltraSOLV® Foam Wiper across the electrode'),/圖 2.*UltraSOLV.*擦過電極/u);
 const wrong='After scrubbing entire front side of the graphite electrode with the 180 Grit Diamond ScrubPAD, using the same technique described above, repeat steps 5 – 9 using the 400 Grit Diamond ScrubPAD unless the shield is loose';
 assert.equal((await renderText(wrong,new Map(),async()=>null,{documentMaintenanceContext:true})).untranslated,true);
});

test('numeric step references and conditional deposition branches are kept in order',async()=>{
 const report=async s=>(await renderText(s,new Map(),async()=>null)).text;
 assert.equal(await report('29. Repeat step 8, 5 and 7 until you are done.'),'29. 依序重複步驟 8、5、7，直到完成。');
 assert.equal(await report('c: If you have more depositions run the one from step 6.'),'c: 如果還有下一次鍍膜，執行步驟 6 所用的程序。');
 const unsafe='c: If you have more depositions run the one from step 6 unless the load lock is open.';
 assert.equal((await renderText(unsafe,new Map(),async()=>null)).untranslated,true);
});

test('page counts cannot certify a bilingual draft, and labels are not counted as leaked instructions',async()=>{
 const {untranslatedParagraphs}=await import('../src/core.mjs');
 const lines=['Ensure to rinse the cover with water.','Use the sponge to remove debris from the belt.','UltraSOLV Foam Wiper','HT4790-5'];
 const result=[lines[0],'USE THE 海綿（Sponge） TO REMOVE DEBRIS FROM THE 研磨帶（Belt）。',lines[2],lines[3]];
 assert.deepEqual(untranslatedParagraphs([{lines,result}]),[{section:1,unit:1},{section:1,unit:2}]);
 assert.deepEqual(untranslatedParagraphs([{lines,result:['務必用水沖洗外蓋。','用海綿清掉研磨帶上的碎屑。',lines[2],lines[3]]}]),[]);
});

test('PDF styled quantity warnings retain the exact limit and do not consume the figure reference',()=>{
 const runs=[{text:'DO NOT USE MORE THAN 2 ULTRASOLV® FOAM WIPERS',bold:true},{text:'(See Fig 8)'}];
 const exact='無塵泡棉擦拭片（ULTRASOLV® FOAM WIPERS）不得超過 2 片（見圖 8）。';
 assert.equal(pdfEmphasisPlan(runs,exact)?.spans[0]?.target,'無塵泡棉擦拭片（ULTRASOLV® FOAM WIPERS）不得超過 2 片');
 assert.equal(pdfEmphasisPlan(runs,exact.replace('2 片','3 片')),null);
});

test('mixed duration and consumable runs bind to translated spans, regardless of ordering',()=>{
 const plan=pdfEmphasisPlan([
  {text:'<30 Minutes',bold:true},{text:'using Diamond ScrubPADS & DI water'},
  {text:'ABLE TO REMOVE MUCH',bold:true},{text:'MORE DEPOSITION',bold:true},{text:'BUILDUP WITH DIAMOND SCRUBPADS',bold:true},
 ],'用鑽石研磨墊和去離子水清潔，耗時少於 30 分鐘；可刷除更多累積的沉積物。');
 assert.equal(plan?.base.bold,true);
 assert.deepEqual(plan?.spans.map(x=>x.target),['用鑽石研磨墊和去離子水清潔']);
});

test('reviewed photo-only skips require the exact drawing edition and never include the unverified cover',async()=>{
 const {publishedPhotoScopes,reviewedFigurePlan}=await import('../src/reviewed-figure-scope.mjs');
 const {publicReviewedPdf}=await import('../src/public-reviewed-identification.mjs');
 const source=publicReviewedPdf.find(x=>x.id==='foamtec-24');
 const record=publishedPhotoScopes.find(x=>x.id==='foamtec-24');
 assert.ok(source&&record);
 const anchor=[222,630.8999939,391.654007,713.3999939];
 const proof=await reviewedFigurePlan({source,prove:async()=>record.proof,rasterAt:()=>[anchor]});
 assert.deepEqual([...proof.photos.keys()],[2,3,4,5]);
 assert.deepEqual(proof.wordmarks.get(1)?.anchor,anchor);
 const ambiguous=await reviewedFigurePlan({source,prove:async()=>record.proof,rasterAt:()=>[anchor,anchor]});
 assert.equal(ambiguous.wordmarks.has(1),false);
 const changed=[...record.proof];changed[3]='f'.repeat(64);
 assert.equal((await reviewedFigurePlan({source,prove:async()=>changed})).photos.size,0);
});

test('clear workshop wording preserves a wetting step and does not invent ultrasonic equipment',async()=>{
 const ctx={documentMaintenanceContext:true};
 const wet=await renderText('Take 220 Grit Diamond ScrubPAD and moisten with DI water',new Map(),async()=>null,ctx);
 assert.match(wet.text,/取 220 Grit 鑽石研磨墊.*去離子水沾濕/u);
 const tool=await renderText('Place the outer electrode in Ultrasonic Sink to help rinse the part effectively (See Fig 19)',new Map(),async()=>null,ctx);
 assert.match(tool.text,/外電極放進超音波清洗槽.*19/u);
 const picture=await renderText('Fig 21: Particles removed by UltraSOLV® Foam Wiper AFTER soaking in Ultrasonic Sink',new Map(),async()=>null,ctx);
 assert.match(picture.text,/圖 21.*浸洗後.*擦下的微粒/u);
});
