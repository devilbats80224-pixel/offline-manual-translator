import test from 'node:test';import assert from 'node:assert/strict';import {runOrdinaryVisualCompletion,ordinaryVisualPageComplete,inspectOrdinaryVisualPage} from '../src/ordinary-visual-completion.mjs';import {createAdaptivePageWorkController} from '../src/bounded-page-work.mjs';
const c={bytes:8*1024*1024,work:1,known:true,decodedBytes:0};
test('ordinary pages complete independently and reuse the resource-derived window, no download required',async()=>{
 const control=createAdaptivePageWorkController({pages:4,bytes:1000,cores:12,memory:8,maxWidth:2,readPressure:()=>false,sampleLoopDelay:async()=>0});let active=0,peak=0;const published=[];
 const result=await runOrdinaryVisualCompletion({pages:[2,1,3,4],controller:control,costAt:()=>c,current:()=>true,capture:async page=>{active++;peak=Math.max(peak,active);await new Promise(r=>setTimeout(r,page===2?15:1));active--;return {page,current:()=>true};},onPage:page=>published.push(page)});
 assert.equal(result.peak,2);assert.equal(peak,2);assert.equal(result.results.size,4);assert.deepEqual([...published].sort(),[1,2,3,4]);assert.equal(published[0],1,'a slow earlier page never hides a real finished later snapshot');
});
test('stop drains admitted pages and cannot mark aborted or held snapshots ready',async()=>{let live=true,admitted=0,completed=0;const control=createAdaptivePageWorkController({pages:4,bytes:1000,cores:2,memory:2,maxWidth:2,readPressure:()=>false});const r=await runOrdinaryVisualCompletion({pages:[1,2,3,4],controller:control,costAt:()=>c,current:()=>live,capture:async page=>{admitted++;live=false;await Promise.resolve();return {page,current:()=>true};},onPage:()=>completed++});assert.equal(admitted,1);assert.equal(completed,0);assert.equal(r.stopped,true);});
test('real visible status cannot count missing text, uncertain image or held search row as complete',()=>{const frame={page:1,current:()=>true,rows:[{rowId:0,source:'test',translation:'測試',boxes:[[0,0,1,1]]}],overflow:[],layout:[]},body={lines:['test'],result:['測試'],unresolved:[false]},image={lines:[],result:[],imageReview:{uncertain:0,untranslated:0}};assert.equal(ordinaryVisualPageComplete(frame,body,image),true);assert.equal(ordinaryVisualPageComplete({...frame,partial:true},body,image),false);assert.equal(ordinaryVisualPageComplete({...frame,overflow:[{state:'output-reading-pending'}]},body,image),false);assert.equal(ordinaryVisualPageComplete(frame,{...body,unresolved:[true]},image),false);assert.equal(ordinaryVisualPageComplete(frame,body,{...image,imageReview:{uncertain:1}}),false);});
test('actual page evidence records held source row identities without copying document text',async()=>{
 const {ordinaryVisualPageEvidence,ordinaryVisualStageEvidence}=await import('../src/ordinary-visual-completion.mjs');
 const body={lines:['private line','second'],result:['私密內容','第二'],unresolved:[false,true]},image={lines:['image contents'],result:['圖字'],unresolved:[true]};
 const proof=ordinaryVisualPageEvidence(2,{rows:[{rowId:0,source:'private line',translation:'私密內容',boxes:[[0,0,1,1]]},{rowId:1,source:'second',translation:'second',boxes:[[0,0,1,1]]}],overflow:[{state:'unsupported-layout',source:'private line',translation:'私密內容'}]},body,image,20,[ordinaryVisualStageEvidence({stage:'ui-layout-ordinary-start'},5)]);
 assert.deepEqual(proof.bodyPlaced,[0]);assert.deepEqual(proof.bodySearchCovered,[0]);assert.deepEqual(proof.bodySourceSearchCovered,[0,1]);assert.deepEqual(proof.bodyUnresolved,[1]);assert.deepEqual(proof.imageUnresolved,[0]);assert.deepEqual(proof.holds,[{state:'unsupported-layout',body:[0],image:[]}]);assert.equal(JSON.stringify(proof).includes('private line'),false);
 const held={state:'unsupported-layout',kind:'native-ordinary-current-source-pending',ordinaryFastStage:'ordinary-fast-source-ink-held',source:'private line',translation:'私密內容'};
 const specific=ordinaryVisualPageEvidence(2,{rows:[],overflow:[held]},body,image,20,[]);
 assert.deepEqual(specific.holds,[{state:'unsupported-layout',body:[0],image:[],kind:'native-ordinary-current-source-pending',ordinaryFastStage:'ordinary-fast-source-ink-held'}]);
 assert.deepEqual(ordinaryVisualPageEvidence(2,{rows:[],overflow:[{...held,kind:'private text',ordinaryFastStage:'private text'}]},body,image,20,[]).holds,[{state:'unsupported-layout',body:[0],image:[]}]);
 assert.equal(ordinaryVisualStageEvidence({stage:'unrecognized private content'},5),null);assert.equal(proof.stages[0].elapsedMs,5);
 for(const stage of ['ordinary-owner-21-attempted','ordinary-owner-1-no-path','ordinary-owner-26-local-attempted','ordinary-owner-26-bom-attempted','ui-layout-ordinary-bom-group-eligible','ui-layout-ordinary-bom-held-separator','ui-layout-ordinary-bom-held-target','ui-layout-ordinary-bom-fit-held','ordinary-fast-source-roles-held','local-multiline-source-lines-current','local-multiline-flexible-authored-current','local-multiline-selected-omission-source-current','local-multiline-selected-omission-host-selected-current-held','local-multiline-authored-roles-held','local-multiline-target-fit-held','local-multiline-host-protection-held'])assert.deepEqual(ordinaryVisualStageEvidence({stage,source:'private text'},5),{stage,elapsedMs:5});
 assert.equal(ordinaryVisualStageEvidence({stage:'ordinary-owner-1-no-path private text'},5),null);
});
test('shared visual work admits a newly ready unselected document without waiting for slow selected page; one global resource window',async()=>{
 const {runSharedOrdinaryVisualCompletion}=await import('../src/ordinary-visual-completion.mjs');
 const a={},b={},all=[{job:a,page:1},{job:a,page:2},{job:b,page:1},{job:b,page:2}],done=new Set(),seen=[],barrier=Promise.withResolvers(),change=Promise.withResolvers();let second=false,active=0,peak=0;
 const control=createAdaptivePageWorkController({pages:4,bytes:1000,cores:12,memory:8,maxWidth:2,readPressure:()=>false,sampleLoopDelay:async()=>0});
 const r=runSharedOrdinaryVisualCompletion({work:()=>all.filter(x=>!done.has(x)&&(x.job===a||second)).map(x=>({...x,cost:c,priority:x.page,current:()=>true,id:x})),selected:()=>a,controller:control,current:()=>true,maximumActive:()=>second?2:1,waitForChange:()=>second?null:change.promise,capture:async x=>{active++;peak=Math.max(peak,active);seen.push(x.job);if(x.job===a&&x.page===1)await barrier.promise;active--;return {page:x.page,current:()=>true}},onPage:x=>done.add(x.id)});
 await new Promise(r=>setTimeout(r,5));assert.deepEqual(seen,[a]);second=true;change.resolve();await new Promise(r=>setTimeout(r,10));assert.ok(seen.includes(b));assert.ok(done.has(all[2]));barrier.resolve();await r;assert.equal(done.size,4);assert.equal(peak,2);
});
test('strong measured resource pool grows across distinct documents beyond two; pressure falls back without discarding current work',async()=>{
 const {runSharedOrdinaryVisualCompletion}=await import('../src/ordinary-visual-completion.mjs');
 const docs=Array.from({length:5},()=>({})),items=docs.flatMap(job=>Array.from({length:3},(_,i)=>({job,page:i+1}))),done=new Set();let active=0,peak=0,clock=0;
 const control=createAdaptivePageWorkController({pages:15,bytes:1000,cores:12,memory:8,maxWidth:6,capacityKind:'shared-visual',now:()=>clock,readPressure:()=>false,sampleLoopDelay:async()=>0});
 const r=await runSharedOrdinaryVisualCompletion({work:()=>items.filter(x=>!done.has(x)).map(x=>({...x,cost:c,priority:x.page,current:()=>true,id:x})),selected:()=>docs[0],controller:control,current:()=>true,maximumActive:()=>control.snapshot().ceiling,capture:async x=>{active++;peak=Math.max(peak,active);await new Promise(r=>setTimeout(r,3));active--;clock+=20;return {page:x.page,current:()=>true}},onPage:x=>done.add(x.id)});
 assert.equal(done.size,15);assert.ok(peak>=3&&peak<=6);assert.equal(r.peak,peak);
});

test('ordinary visual completion requires exact unique body placement and independent duplicate graphic ownership',()=>{
 const body={lines:['A','B'],result:['甲','乙'],unresolved:[false,false]},image={lines:['Label','Label'],result:['標籤','標籤'],unresolved:[false,false]},base={page:1,current:()=>true,overflow:[],layout:[]},group={rowId:0,memberOrdinals:[0,1],source:'A B',translation:'甲 乙',boxes:[[0,0,10,10]]},graphic=box=>({page:1,state:'ocr-image-text-replaced',source:'Label',translation:'標籤',sourceBox:box});
 const done={...base,rows:[group],layout:[graphic([0,12,10,20]),graphic([0,22,10,30])]};
 assert.equal(ordinaryVisualPageComplete(done,body,image),true);
 for(const frame of [{...done,rows:[]},{...done,rows:[{...group,boxes:[]} ]},{...done,rows:[group,group]},{...done,rows:[{...group,translation:'甲'}]},{...done,layout:done.layout.slice(0,1)},{...done,layout:[done.layout[0],done.layout[0]]},{...done,current:()=>false}])assert.equal(ordinaryVisualPageComplete(frame,body,image),false);
 assert.equal(ordinaryVisualPageComplete(done,{...body,unresolved:[true,false]},image),false);
 assert.equal(ordinaryVisualPageComplete(done,body,{...image,imageReview:{graphicSourceUnknown:1}}),false);
});

test('actual visual owner cannot pass a changed printed dimension or part number merely because its target row exists',()=>{
 const frame={page:1,current:()=>true,overflow:[],layout:[]},image={lines:[],result:[]};
 for(const [source,target,expected] of [['Use part HT1732 at 15 mm.','使用 HT1732 料件，距離 15 mm。',true],['Use part HT1732 at 15 mm.','使用 HT1733 料件，距離 15 mm。',false],['Use part HT1732 at 15 mm.','使用 HT1732 料件，距離 15 nm。',false]]){
  const body={lines:[source],result:[target],unresolved:[false]},row={rowId:0,source,translation:target,boxes:[[0,0,10,10]]};assert.equal(ordinaryVisualPageComplete({...frame,rows:[row]},body,image),expected);
 }
});
test('first document begins visual work while another source preparation is still pending, even if the queue initially has no renderable pages',async()=>{
 const {runSharedOrdinaryVisualCompletion}=await import('../src/ordinary-visual-completion.mjs');
 const a={},b={},fast=Promise.withResolvers(),slow=Promise.withResolvers(),prepared=new Set(),done=new Set();let wake;let changed=new Promise(r=>wake=r),loading=2,started=false;
 const notify=()=>{wake();changed=new Promise(r=>wake=r);};
 const prepare=()=>{if(started)return;started=true;for(const [job,gate] of [[a,fast],[b,slow]])void gate.promise.then(()=>{prepared.add(job);loading--;notify();});};
 const control=createAdaptivePageWorkController({pages:2,bytes:1000,cores:8,memory:8,maxWidth:2,readPressure:()=>false,sampleLoopDelay:async()=>0});
 const run=runSharedOrdinaryVisualCompletion({work:()=>[...prepared].filter(j=>!done.has(j)).map(job=>({job,page:1,cost:c,priority:1,current:()=>true})),refresh:prepare,waitForChange:()=>changed,waitWhenEmpty:()=>loading?changed:null,selected:()=>a,controller:control,current:()=>true,capture:async x=>({page:x.page,current:()=>true}),onPage:x=>done.add(x.job)});
 await new Promise(r=>setTimeout(r,1));assert.equal(done.size,0);fast.resolve();await new Promise(r=>setTimeout(r,5));assert.deepEqual([...done],[a]);slow.resolve();await run;assert.deepEqual([...done],[a,b]);
});

test('ordinary visual synchronous glyph checks share one exact boundary, but terminal never accepts a stale nested page',async()=>{
 const {createOrdinaryVisualBoundaryCheck}=await import('../src/ordinary-visual-completion.mjs');let structural=true,body='actual',checks=0;
 const op=createOrdinaryVisualBoundaryCheck({cheap:()=>structural,exact:()=>{checks++;return body==='actual';}});
 for(let i=0;i<500;i++)assert.equal(op.current(),true);assert.equal(checks,1);
 await Promise.resolve();assert.ok(op.current());assert.equal(checks,2);
 body='changed';assert.equal(op.terminal(),false);assert.equal(checks,3);body='actual';assert.equal(op.current(),false);
 const stop=createOrdinaryVisualBoundaryCheck({cheap:()=>structural,exact:()=>true});assert.ok(stop.current());structural=false;assert.equal(stop.current(),false);structural=true;assert.equal(stop.terminal(),false);
});

test('actual ordinary source preparation is selected-page incremental, dedupes same page and keeps per-document restore ordering',async()=>{
 const {readFile}=await import('node:fs/promises'),src=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const a=src.indexOf('async function ensureOrdinaryVisualSource('),b=src.indexOf('async function prepareSharedOrdinaryVisualJob(',a);assert.ok(a>=0&&b>a);
 const gate=Promise.withResolvers(),aDoc={sections:[{},{}]},bDoc={sections:[{},{}]},aJob={doc:aDoc,lazyDraftPrior:{},lazyPreparedPages:new Set()},bJob={doc:bDoc,lazyDraftPrior:{},lazyPreparedPages:new Set()},calls=[];
 const prep=async(j,p,opts)=>{calls.push([j,p,opts.all]);if(j===aJob&&p===1)await gate.promise;j.lazyPreparedPages.add(p);return true;};
 const run=new Function('ordinaryVisualSourcePreparations','ordinaryVisualPreparationActive','sharedOrdinaryVisualRun','prepareLazyDraftPage','$',src.slice(a,b)+'return ensureOrdinaryVisualSource;')(new WeakMap(),new Set(),null,prep,()=>({querySelectorAll:()=>[]}));
 const a1=run(aJob,aDoc,1),duplicate=run(aJob,aDoc,1),a2=run(aJob,aDoc,2),b1=run(bJob,bDoc,1);await b1;assert.deepEqual(calls,[[aJob,1,false],[bJob,1,false]]);gate.resolve();assert.equal(await a1,true);assert.equal(await duplicate,true);assert.equal(await a2,true);assert.deepEqual(calls,[[aJob,1,false],[bJob,1,false],[aJob,2,false]]);assert.equal(await run(aJob,aDoc,1),true);assert.equal(calls.length,3);
 assert.match(src,/const old=repairedCurrent\?null:await history\?\.read\(page\);if\(old\?\.current\(\)&&workCurrent\(\)\)return old;\s*if\(!sourcePrepared&&!await ensureOrdinaryVisualSource\(j,doc,page\)/u);
 assert.match(src,/if\(ordinaryRequiredBodyRepairPlan\(\{body:j.sections\[page-1\].*?\}\)\.length\)\{[\s\S]*?applyOrdinaryRequiredBodyRepairs[\s\S]*?if\(!repairedCurrent&&archive\?\.completedFramePages/u);
});

test('immediate current visual verification accepts exact bilingual duration units but catches actual wrong duration and deep-clean roles before persistence',async()=>{
 const {inspectOrdinaryVisualPage}=await import('../src/ordinary-visual-completion.mjs'),{parseGlossary,glossarySeed}=await import('../src/core.mjs'),{projectRequiredTerminology}=await import('../src/required-chamber-terminology.mjs'),{default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}});const terms=parseGlossary(glossarySeed),image={lines:[],result:[]};
 const f22=packs.find(p=>p.id==='foamtec-22').body[0],source=f22.lines[13]+' '+f22.lines[14],old='舊版流程：使用 Scotch-Brite™ 與去離子水，作業時間 > 4 hours（小時）。問題：無法及時清除製程副產物，而且使用 Scotch-Brite™ 會造成微粒問題。';
 const source2=f22.lines[16],old2='作業時間 2 hours（小時），使用 280 Grit 鑽石研磨墊（Diamond ScrubPAD）、UltraSOLV® 無塵清潔海綿、MiraSWABS® 超細纖維無塵清潔棉棒與 MiraWIPES® 高纖無塵布。';
 const body={lines:[f22.lines[13],f22.lines[14],source2],result:[old,'',old2],unresolved:[false,false,false]},frame={page:1,current:()=>true,overflow:[],layout:[],rows:[{rowId:0,memberOrdinals:[0,1],source,translation:old,boxes:[[1,1,20,20]]},{rowId:2,source:source2,translation:old2,boxes:[[1,21,20,40]]}]};
 const retained=inspectOrdinaryVisualPage({page:1,frame,body,image,terms});assert.equal(retained.complete,true);assert.deepEqual(retained.evidence.bodyRequiredReadingCorrections,[]); const custom=inspectOrdinaryVisualPage({page:1,frame,body,image,terms,requiredOverride:s=>s===f22.lines[13]});assert.deepEqual(custom.evidence.bodyRequiredReadingCorrections,[]);
 for(const wrong of [old2.replace('2 hours','3 hours'),old2.replace('2 hours','2 minutes')]){const badBody={...body,result:[old,'',wrong]},badFrame={...frame,rows:[frame.rows[0],{...frame.rows[1],translation:wrong}]};const rejected=inspectOrdinaryVisualPage({page:1,frame:badFrame,body:badBody,image,terms});assert.equal(rejected.complete,false);assert.ok(rejected.evidence.bodyReadingHeld.includes(2));}
 const targets=[projectRequiredTerminology(source,old,terms,{nativePageLines:body.lines}),projectRequiredTerminology(source2,old2,terms,{nativePageLines:body.lines})];assert.match(targets[0],/> 4 小時/u);assert.match(targets[1],/2 小時/u);assert.doesNotMatch(targets.join(''),/hours/u);
 const b={...body,result:[targets[0],'',targets[1]]},fresh={...frame,rows:[{...frame.rows[0],translation:targets[0]},{...frame.rows[1],translation:targets[1]}]};assert.deepEqual(inspectOrdinaryVisualPage({page:1,frame:fresh,body:b,image,terms}).evidence.bodyRequiredReadingCorrections,[]);
 const f31=packs.find(p=>p.id==='foamtec-31').body[0],b31={...f31,result:f31.result.slice(),unresolved:f31.unresolved.slice()};b31.result[5]='超級乾淨';b31.unresolved[5]=false;const row={rowId:5,source:b31.lines[5],translation:b31.result[5],boxes:[[1,1,20,20]]},f31frame={page:1,current:()=>true,overflow:[],layout:[],rows:[row]};assert.ok(inspectOrdinaryVisualPage({page:1,frame:f31frame,body:b31,image,terms}).evidence.bodyRequiredReadingCorrections.includes(5));const newer={...b31,result:b31.result.slice()};newer.result[5]='深度清潔';assert.ok(!inspectOrdinaryVisualPage({page:1,frame:{...f31frame,rows:[{...row,translation:'深度清潔'}]},body:newer,image,terms}).evidence.bodyRequiredReadingCorrections.includes(5));
});

test('ordinary current terminology is planned before first page paint, repairs only proved differing sources and preserves custom/unknown rows',async()=>{
 const {ordinaryRequiredBodyRepairPlan}=await import('../src/ordinary-visual-completion.mjs');const terms=new Map();
 const body={lines:['3 HOURS','WASTE ACCUMULATED','WASTE ACCUMULATED','Use 5 mm.'],result:['3 HOURS','廢棄物已濫用','廢棄物已濫用','使用 5 mm。'],unresolved:[false,false,true,false]};
 const plan=ordinaryRequiredBodyRepairPlan({body,terms});assert.deepEqual(plan.map(x=>[x.ordinal,x.target]),[[1,'累積的廢棄物']]);assert.deepEqual(ordinaryRequiredBodyRepairPlan({body,terms,blocked:(s,i)=>i===1}),[]);assert.equal(body.result[1],'廢棄物已濫用');
});

test('known graphite electrode labels are checked against their actual source before first paint, without requiring one fixed wording',async()=>{
 const {ordinaryRequiredBodyRepairPlan}=await import('../src/ordinary-visual-completion.mjs');
 const terms=new Map();
 const body={lines:['OXIDE ETCH GRAPHITE ELECTRODE','GRAPHITE ELECTRODE','OXIDE ETCH GRAPHITE ELECTRODE','GRAPHITE ELECTRODE','GRAPHITE ELECTRODE HOLDER','GRAPHITE ELECTRODE'],result:['氧化纺丁石墨石墨','電子圖','氧化層蝕刻用石墨電極','石墨電極','石墨電極固定座','石墨電極'],unresolved:[false,false,false,false,false,false]};
 const repair=ordinaryRequiredBodyRepairPlan({body,terms});
 assert.deepEqual(repair.map(x=>[x.ordinal,x.target]),[[0,'氧化物蝕刻用石墨電極'],[1,'石墨電極']]);
 assert.deepEqual(ordinaryRequiredBodyRepairPlan({body,terms,blocked:(s,i)=>i===0}).map(x=>x.ordinal),[1]);
 Object.defineProperty(terms,'userKeys',{value:new Set(['graphite electrode'])});
 assert.deepEqual(ordinaryRequiredBodyRepairPlan({body,terms}),[]);
});


test('shared current-source check understands profilometer controls, not unrelated user profiles or fluent alternatives',async()=>{
 const {ordinaryRequiredBodyRepairPlan}=await import('../src/ordinary-visual-completion.mjs');
 const terms=new Map(),body={lines:['Tencor Profilometer SOP','Man Load','Profile Type','Man Load','Profile Type'],result:['Tencor 輪廓儀標準程序','人裝','設定檔類型','手動裝載','量測輪廓類型'],unresolved:[false,false,false,false,false]};
 assert.deepEqual(ordinaryRequiredBodyRepairPlan({body,terms}).map(x=>[x.ordinal,x.target]),[[1,'手動裝卸'],[2,'輪廓類型']]);
 assert.deepEqual(ordinaryRequiredBodyRepairPlan({body:{lines:['Profile Type'],result:['設定檔類型'],unresolved:[false]},terms}),[]);
 Object.defineProperty(terms,'userKeys',{value:new Set(['profile type','man load'])});
 assert.deepEqual(ordinaryRequiredBodyRepairPlan({body,terms}),[]);
});

test('current retained technical abbreviation is not a missing translation or a reason to repaint its otherwise complete owner',async()=>{
 const {ordinaryRequiredBodyRepairPlan,inspectOrdinaryVisualPage}=await import('../src/ordinary-visual-completion.mjs');
 const source='Apply IPA to MiraWIPE® and effectively wipe out stepper motor seals (See Fig 25)',target='以 IPA 沾濕 MiraWIPE® 高纖無塵布，確實擦拭步進馬達密封件（見圖 25）。';
 const body={lines:[source],result:[target],unresolved:[false]},frame={page:1,current:()=>true,rows:[{rowId:0,source,translation:target,boxes:[[1,1,20,20]]}],layout:[],overflow:[]},image={lines:[],result:[],unresolved:[]},terms=new Map();
 assert.deepEqual(ordinaryRequiredBodyRepairPlan({body,terms}),[]);
 const q=inspectOrdinaryVisualPage({page:1,frame,body,image,terms});assert.deepEqual(q.evidence.bodyRequiredReadingCorrections,[]);assert.deepEqual(q.evidence.bodyReadingHeld,[]);
 // A different chemical or lost number is not an abbreviation variation.
 for(const bad of [target.replace('IPA','丙酮'),target.replace('25','26')]){const b={...body,result:[bad]},f={...frame,rows:[{...frame.rows[0],translation:bad}]};assert.ok(inspectOrdinaryVisualPage({page:1,frame:f,body:b,image,terms}).evidence.bodyReadingHeld.length||ordinaryRequiredBodyRepairPlan({body:b,terms}).length);}
});

test('a source-qualified required whole caption with already translated fragments cannot pass as complete without the actual grouped target',async()=>{
 const {inspectOrdinaryVisualPage}=await import('../src/ordinary-visual-completion.mjs');
 const body={lines:['Fig 13: Dampen HT4754 UltraSOLV® Sponge in DI','water'],result:['圖 13：用去離子水沾濕 HT4754 UltraSOLV® 無塵清潔海綿。','水'],unresolved:[false,false]},image={lines:[],result:[]};
 const target='圖 13：以去離子水沾濕 HT4754 UltraSOLV® 無塵清潔海綿。',g={ordinals:[0,1],source:body.lines.join(' '),target,requiredWholeReading:true,current:()=>true};
 const frame={page:1,current:()=>true,overflow:[],layout:[],rows:body.lines.map((source,i)=>({rowId:i,source,translation:body.result[i],boxes:[[1,i*20+1,20,i*20+20]]}))};
 const held=inspectOrdinaryVisualPage({page:1,frame,body,image,requiredWholeGroups:[g]});assert.equal(held.complete,false);assert.deepEqual(held.evidence.bodyRequiredReadingCorrections,[0,1]);
 // Even an equal concatenated target is insufficient when the caller
 // provides a synthetic group rather than the live native/approved
 // corrected member custody.
 const equalBody={...body,result:['圖 13：以去離子水沾濕 HT4754',' UltraSOLV® 無塵清潔海綿。']},equalFrame={...frame,rows:frame.rows.map((r,i)=>({...r,translation:equalBody.result[i]}))};
 assert.equal(equalBody.result.join(''),target);assert.deepEqual(inspectOrdinaryVisualPage({page:1,frame:equalFrame,body:equalBody,image,requiredWholeGroups:[g]}).evidence.bodyRequiredReadingCorrections,[0,1]);

 const placed={...frame,rows:[{rowId:0,source:g.source,translation:target,memberOrdinals:[0,1],boxes:[[1,1,40,40]]}]};
 assert.deepEqual(inspectOrdinaryVisualPage({page:1,frame:placed,body:{...body,result:[target,'']},image,requiredWholeGroups:[g]}).evidence.bodyRequiredReadingCorrections,[]);
});

test('a linked caption split at DI water replaces both old duplicate fragments as one source-bound reading, without changing printed model or neighboring rows',async()=>{
 const {ordinaryRequiredBodyRepairPlan}=await import('../src/ordinary-visual-completion.mjs'),{parseGlossary,glossarySeed}=await import('../src/core.mjs'),{default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}});
 const raw=packs.find(p=>p.id==='foamtec-33').body[4],body={...raw,result:raw.result.slice(),unresolved:raw.unresolved.slice()},terms=parseGlossary(glossarySeed);
 const plan=ordinaryRequiredBodyRepairPlan({body,terms}),pair=plan.filter(r=>r.ordinal===10||r.ordinal===11);assert.deepEqual(pair.map(r=>r.ordinal),[10,11]);assert.ok(pair.every(r=>r.atomicGroup?.join()==='10,11'));
 const whole=pair.map(r=>r.target).join('');assert.match(whole,/圖 13.*HT4754.*UltraSOLV®.*去離子水沾濕/u);assert.equal((whole.match(/去離子水/gu)??[]).length,1);
 assert.equal(ordinaryRequiredBodyRepairPlan({body,terms,blocked:(_s,i)=>i===11}).some(r=>r.atomicGroup),false);
 const changed={...body,result:body.result.slice()};changed.result[11]='使用者指定';assert.equal(ordinaryRequiredBodyRepairPlan({body:changed,terms}).some(r=>r.atomicGroup),false);
 assert.equal(body.result[10],raw.result[10]);assert.equal(body.result[11],raw.result[11]);
});

test('a successfully repaired current page never treats a skipped history read as a frame or stops painting',async()=>{
 const {readFile}=await import('node:fs/promises'),src=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),start=src.indexOf('const old=',src.indexOf('let repairedCurrent=0')),end=src.indexOf('if(!sourcePrepared',start);
 const run=new Function('repairedCurrent','history','page','workCurrent','return (async()=>{'+src.slice(start,end)+'return "continue-paint";})()');
 let reads=0;const frame={current:()=>true};assert.equal(await run(2,{read:async()=>{reads++;return frame}},5,()=>true),'continue-paint');assert.equal(reads,0);
 assert.equal(await run(0,{read:async()=>{reads++;return frame}},5,()=>true),frame);assert.equal(reads,1);
});

test('the actual TEOS7 split wafer-process run instruction cannot approve food recipe meaning and is corrected together',async()=>{
 const {ordinaryRequiredBodyRepairPlan}=await import('../src/ordinary-visual-completion.mjs'),{parseGlossary,glossarySeed}=await import('../src/core.mjs'),{translationIssues}=await import('../src/translation-quality.mjs'),{readPublisherEquipmentUiRelation,readPublisherClosedMaintenanceProcedure}=await import('../src/publisher-equipment-ui-relations.mjs'),{default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}});
 const raw=packs.find(p=>p.id==='amat-p5000-rit-teos').body[6],i=raw.lines.findIndex(s=>s.includes('6.11.8 Select System and Control System. Under Wafer Process'));assert.ok(i>=0);
 const first=raw.lines[i],second=raw.lines[i+1],old=['6.11.8 選擇系統與控制系統。在 晶圓 進程下,選擇「在您旁邊執行」。','執行此流程的食譜。等待流程完成。'];
 const body={...raw,result:raw.result.slice(),unresolved:raw.unresolved.slice()};body.result[i]=old[0];body.result[i+1]=old[1];body.unresolved[i]=body.unresolved[i+1]=false;
 assert.ok(translationIssues(second,old[1],true).includes('process-recipe-food-sense'));
 assert.ok(!translationIssues('Use a recipe for soup.', '使用湯的食譜。').includes('process-recipe-food-sense'));
 const plan=ordinaryRequiredBodyRepairPlan({body,terms:parseGlossary(glossarySeed)}).filter(r=>r.ordinal===i||r.ordinal===i+1);
 assert.deepEqual(plan.map(r=>r.ordinal),[i,i+1]);assert.ok(plan.every(r=>r.atomicGroup?.join()===String([i,i+1])));
 assert.match(plan.map(r=>r.target).join(''),/晶圓製程.*配方.*執行.*等待製程完成/u);
 assert.equal(readPublisherEquipmentUiRelation(first,{next:second}),plan[0].target);assert.equal(readPublisherEquipmentUiRelation(second,{prev:first}),plan[1].target);
 assert.equal(readPublisherClosedMaintenanceProcedure(first+' '+second),plan.map(r=>r.target).join(''));
});

test('actual remaining Fo22 caption and Fo33 sealing ring direction share source-qualified repairs, not whole-page retranslations',async()=>{
 const {ordinaryRequiredBodyRepairPlan}=await import('../src/ordinary-visual-completion.mjs'),{parseGlossary,glossarySeed}=await import('../src/core.mjs'),{translationIssues}=await import('../src/translation-quality.mjs'),{default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),terms=parseGlossary(glossarySeed);
 const f22=packs.find(p=>p.id==='foamtec-22').body[1],i=f22.lines.indexOf('Fig 2: Standard fab wipes soaked with DI');assert.ok(i>=0);
 const pair=ordinaryRequiredBodyRepairPlan({body:f22,terms}).filter(x=>x.ordinal===i||x.ordinal===i+1);assert.deepEqual(pair.map(x=>x.ordinal),[i,i+1]);assert.match(pair.map(x=>x.target).join(''),/廠內標準擦拭布.*去離子水浸濕/u);
 const f33=packs.find(p=>p.id==='foamtec-33').body[1],n=f33.lines.indexOf('Fig 3: Sealing ring pin retracted');assert.ok(n>=0);
 assert.ok(translationIssues(f33.lines[n],f33.result[n],true).includes('pin-direction-reversal'));const r=ordinaryRequiredBodyRepairPlan({body:f33,terms}).find(x=>x.ordinal===n);assert.match(r.target,/密封環銷.*縮回/u);
 assert.ok(!translationIssues('The guide pin is retracted.','導引銷已縮回。',true).includes('pin-direction-reversal'));
});

test('unchanged standalone original part number is not missing translation or a reason to block Save',()=>{
 const body={lines:['HT123456'],result:['HT123456'],unresolved:[false]},image={lines:[],result:[],unresolved:[]},frame={page:1,current:()=>true,rows:[{rowId:0,source:body.lines[0],translation:body.result[0],boxes:[[0,0,1,1]]}],overflow:[],layout:[]};
 assert.equal(ordinaryVisualPageComplete(frame,body,image),true);
 for(const s of ['HT123457','HT123456 must be cleaned']){
  const altered={...body,lines:[s]},r={...frame,rows:[{...frame.rows[0],source:s}]};
  assert.equal(ordinaryVisualPageComplete(r,altered,image),false);
 }
 assert.equal(ordinaryVisualPageComplete({...frame,rows:[]},body,image),false);
 assert.equal(ordinaryVisualPageComplete(frame,{...body,unresolved:[true]},image),false);
});

test('actual equipment safety page corrects recipe and physical covers in their original rows only',async()=>{
 const {ordinaryRequiredBodyRepairPlan}=await import('../src/ordinary-visual-completion.mjs');
 const lines=['5.1.5 Electrical – A variety of electrical and RF hazards exist inside the tool. Please','operate with all covers in place.','5.2.4 Unapproved Recipes - Unapproved recipes could cause damage to the system.','Use a recipe for soup.'];
 const result=['5.1.5 電氣－機台內部存在多種電氣及 RF 射頻危害。請','操作時需完成所有保障。','5.2.4 未經核准的食譜 - 未經核准的食譜可能會對系統造成損壞。','使用湯的食譜。'];
 const body={lines,result,unresolved:[false,false,false,false]},terms=new Map();
 const plan=ordinaryRequiredBodyRepairPlan({body,terms});assert.deepEqual(plan.map(p=>p.ordinal),[1,2]);assert.match(plan[0].target,/護蓋.*就位/u);assert.doesNotMatch(plan[1].target,/食譜/u);assert.match(plan[1].target,/配方.*系統/u);
 const blocked=ordinaryRequiredBodyRepairPlan({body,terms,blocked:(s,i)=>i===2});assert.deepEqual(blocked.map(p=>p.ordinal),[1]);
 assert.equal(body.result[2],result[2]);
});

test('a known split equipment completion condition is validated using both current visible source owners, not an isolated English line',()=>{
 const first='6.8.4 Select Start Chamber pump down. Chamber will pump down. When complete it';
 const second='will indicate Ch A has completed pumpdown service program. Click on border at top to confirm.';
 const a='6.8.4 選取 開始腔室抽真空（Start Chamber pump down）。腔室開始抽真空。完成後，';
 const b='畫面顯示 Ch A has completed pumpdown service program（A 腔室已完成抽真空服務程序）。點選上方邊框確認。';
 const run=(lines=[first,second],result=[a,b],omitTail=false)=>{
  const body={lines,result,unresolved:[false,false]},image={lines:[],result:[],unresolved:[]};
  const frame={page:1,sourceSHA:'a'.repeat(64),current:()=>true,rows:lines.map((source,rowId)=>({rowId,source,translation:result[rowId],boxes:[[0,12*rowId,10,12*rowId+10]]})).slice(0,omitTail?1:2),layout:[],overflow:[]};
  return inspectOrdinaryVisualPage({page:1,frame,body,image});
 };
 assert.equal(run().complete,true);
 assert.deepEqual(run().evidence.bodyReadingHeld,[]);
 for(const r of [
  run([first,second],[a.replace('完成後','完成前'),b]),
  run([first,second],[a.replace('Start Chamber pump down','Start Chamber purge'),b]),
  run([first,second],[a,b.replace('已完成','未完成')]),
  run([first,'will indicate another program.'],[a,b]),
  run([first,second],[a,b],true)
 ])assert.equal(r.complete,false);
});

test('the known conditional UI check split across two current owners does not turn an indirect question into a missing second if',()=>{
 const first='6.6.6 You can check if this step is working by going to Wafer and Monitor Handler. If';
 const tail='this step is working, numbers on each axis should be changing. When done, Completed Manual Home all Loader Axes will be displayed. Click on top banner to confirm.';
 const a='6.6.6 可以進入 晶圓（Wafer） → 搬送監視（Monitor Handler） 確認此步驟是否正常。如果';
 const b='此步驟正常，各軸的數字應持續變動。完成時顯示 Completed Manual Home all Loader Axes（所有裝載器軸手動回原點已完成）。點選上方橫幅確認。';
 const run=(s=[first,tail],t=[a,b])=>{
  const body={lines:s,result:t,unresolved:[false,false]},image={lines:[],result:[],unresolved:[]};
  return inspectOrdinaryVisualPage({page:1,frame:{page:1,sourceSHA:'a'.repeat(64),current:()=>true,rows:s.map((source,rowId)=>({rowId,source,translation:t[rowId],boxes:[[0,12*rowId,10,12*rowId+10]]})),layout:[],overflow:[]},body,image});
 };
 assert.equal(run().complete,true);
 assert.equal(run([first,tail],[a.replace('是否正常','不正常'),b]).complete,false);
 assert.equal(run([first,'this step is not working.'],[a,b]).complete,false);
});

test('original DI/IPA abbreviation is valid in complete retained chemical procedure; wrong chemical is not',async()=>{
 const {currentRequiredReadingEquivalent}=await import('../src/ordinary-visual-completion.mjs');
 const {default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}});
 const {readRetainedSearchablePage}=await import('../src/retained-searchable-archive.mjs');
 const p=packs.find(p=>p.id==='foamtec-09'),{body}=readRetainedSearchablePage(p,2);
 for(const i of [3,4,6]){
  const s=body.lines[i],t=body.result[i];assert.ok(s.includes('DI/IPA')&&t.includes('DI/IPA'));
  assert.equal(currentRequiredReadingEquivalent(s,t,t),true);
  for(const bad of [t.replace('DI/IPA','DI/丙酮'),t.replace('DI/IPA','DI/IPAX')])assert.equal(currentRequiredReadingEquivalent(s,bad,bad),false);
 }
});

test('an actual printed maintenance multiplier range retains both endpoints even when phrased as 倍',async()=>{
 const {translationIssues}=await import('../src/translation-quality.mjs');
 const {printedNumericInvariant}=await import('../src/printed-literal-policy.mjs');
 const s='Interval: ABLE TO EXTEND CHAMBER PM OUT 1.5X to 2X CURRENT INTERVAL',t='保養週期：可延長至目前的 1.5～2 倍。';
 assert.equal(printedNumericInvariant(s,t).exact,true);
 assert.equal(translationIssues(s,t,true).includes('number-mismatch'),false);
 for(const bad of ['保養週期：可延長至目前的 1.5～3 倍。','保養週期：可延長至目前的 2 倍。'])assert.equal(translationIssues(s,bad,true).includes('number-mismatch'),true);
});


test('actual six retained maintenance conditions preserve meaning without demanding English word order',async()=>{
 const {conditionScreen}=await import('../src/whole-source-operational-screen.mjs');
 const cases=[["foamtec-08:3",10,"Using DI water, LIGHTLY DAMPEN UltraSOLV® Sponge and HT4536D 360 Grit Diamond ScrubPAD. Ensure items are only lightly dampened and not dripping with DI water (See Fig 6)","用去離子水稍微沾濕 UltraSOLV® 海綿和 HT4536D 360 Grit 鑽石研磨墊。兩樣都只要微濕，不可滴水（見圖 6）。"],["foamtec-08:13",6,"Replace deposition saturated MiraWIPE® with a fresh MiraWIPE® as necessary, and continue wiping Degas Chamber until MiraWIPE® is no longer able to remove process film from chamber","視需要更換沾滿沉積物的高纖無塵布（MiraWIPE®），換上新的高纖無塵布（MiraWIPE®）後繼續擦拭除氣腔室（Degas Chamber），直到高纖無塵布（MiraWIPE®）不再從腔室擦下製程薄膜。"],["foamtec-08:15",4,"IF LIFT RING HAS NOT BEEN REMOVED AND CLEANED BEFORE, THEN IT WILL REQUIRE AN ADDITIONAL 360 GRIT DIAMOND ScrubPAD TO EFFECTIVELY REMOVE THE PROCESS BUILDUP (See Fig 59)","若升降環（Lift Ring）從未拆下清潔，就需額外使用 360 Grit 鑽石研磨墊（ScrubPAD），才能有效清除製程堆積物（見圖 59）。"],["foamtec-08:15",6,"When scrub of lift ring is complete, saturate HT5790S MiraWIPE® with IPA and perform a complete lift ring wipe down (See Fig 60 & 61)","升降環（Lift Ring）刷洗完畢後，用異丙醇（IPA）浸透 HT5790S 高纖無塵布（MiraWIPE®），將升降環（Lift Ring）完整擦拭一遍（見圖 60、61）。"],["foamtec-27:5",7,"Continue to repeat this SCRUB – WIPE – RINSE procedure outlined in steps 5 through 8 for the remainder of the Metal ETCH Chamber. KEY POINT is not to let the wet deposition dry onto the chamber wall","持續重複步驟 5 至 8 所述的刷洗、擦拭、沖洗程序，處理 金屬蝕刻腔室其餘區域。重點是不得讓濕潤的沉積物乾在腔室內壁上。"],["foamtec-27:5",11,"May remove deposition buildup on e-chuck ceramic ring, or additional parts if normally scrubbed using your current procedure (See Fig 12 & 13)","可清除靜電吸盤（e-chuck）陶瓷環上的沉積物，或清除現行程序通常也會刷洗的其他零件上的沉積物（見圖 12 & 13）。"]];
 const negative=[['不可滴水','可以滴水'],['不再從腔室擦下','仍能從腔室擦下'],['從未拆下清潔','已拆下清潔'],['刷洗完畢後','刷洗完成前'],['不得讓濕潤的沉積物乾','可以讓濕潤的沉積物乾'],['現行程序通常也會刷洗的其他零件','任何其他零件']];
 for(const [i,[id,ordinal,source,target]] of cases.entries()){assert.equal(conditionScreen(source,target),true,id+':'+ordinal);const [from,to]=negative[i];assert.ok(target.includes(from));assert.equal(conditionScreen(source,target.replace(from,to)),false,id+' opposite/lost condition');}
});
test('a complete current preview with a native-Save-only historical marker is not an untranslated or placement hold',()=>{
 const source='Use part HT1732 at 15 mm.',target='使用 HT1732 料件，距離 15 mm。',body={lines:[source],result:[target],unresolved:[false]},image={lines:[],result:[]};
 const record={page:1,source,translation:target,previewOnly:true,saveVerified:false};
 const row={rowId:0,memberOrdinals:[0],source,translation:target,boxes:[[10,10,90,24]]};
 const frame={page:1,current:()=>true,rows:[row],layout:[{...record,state:'preview-only',kind:'native-ordinary-white-paragraph-preview'}],overflow:[{...record,state:'unsupported-layout',kind:'native-ordinary-fast-save-pending'}]};
 assert.equal(ordinaryVisualPageComplete(frame,body,image),true);
 assert.equal(inspectOrdinaryVisualPage({page:1,frame,body,image}).evidence.counts.holds,0);
 for(const f of [{...frame,rows:[]},{...frame,layout:[]},{...frame,overflow:[{...frame.overflow[0],kind:'real-unsupported-layout'}]},{...frame,rows:[{...row,translation:'使用 HT1733 料件，距離 15 mm。'}]}])assert.equal(ordinaryVisualPageComplete(f,body,image),false);
});
test('prior unresolved flag must not block two exact complete current verified comparison captions',async()=>{
 const {ordinaryRequiredBodyRepairPlan}=await import('../src/ordinary-visual-completion.mjs');
 const lines=['Fig 7: Pull & twist ScrubDISK® across UltraSOLV® Sponge','Fig 8: Pull & twist ScrubDISK® across UltraSOLV® Sponge','Unrecognized fragment'];
 const result=['圖 7：在 UltraSOLV® 無塵清潔海綿表面拉動並轉動 ScrubDISK® 研磨盤。','圖 8：在 UltraSOLV® 無塵清潔海綿表面拉動並轉動 ScrubDISK® 研磨盤。','未辨識片段'];
 const body={lines,result,unresolved:[true,true,true]},terms=new Map();
 const plan=ordinaryRequiredBodyRepairPlan({body,terms});assert.deepEqual(plan.map(r=>[r.ordinal,r.oldUnresolved,r.target]),[[0,true,result[0]],[1,true,result[1]]]);
 assert.deepEqual(ordinaryRequiredBodyRepairPlan({body,terms,blocked:(_s,i)=>i===0}).map(r=>r.ordinal),[1]);
 const bad={...body,result:['圖 7：任意錯譯',result[1],result[2]]};assert.deepEqual(ordinaryRequiredBodyRepairPlan({body:bad,terms}).map(r=>r.ordinal),[1]);
 terms.userKeys=new Set(['ScrubDISK']); assert.deepEqual(ordinaryRequiredBodyRepairPlan({body,terms}),[]);
});

test('real compact resolved BODY source from current Chamber and Buffer captures is repaired before paint without manufacturing unresolved flags',async()=>{
 const {ordinaryRequiredBodyRepairPlan,applyOrdinaryRequiredBodyRepairs}=await import('../src/ordinary-visual-completion.mjs'),{parseGlossary}=await import('../src/core.mjs'),{defaultTerms}=await import('../src/glossary.mjs'),{default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),{extractNativePdfPageText}=await import('../src/native-page-text.mjs');
 const cases=[
  ['foamtec-18',1,6,'及時且有效地對 AMAT 5500 TXZ® CHAMBER 做預防性維護（PM），同時改善微粒控制與機台復機表現，並盡可能延長機台正常運轉時間。','腔室'],
  ['foamtec-01',2,5,'依正確程序及安全規範，從蝕刻機台拆下 AMAT DPS® Chamber，妥善備置以進行濕式清潔。','腔室'],
  ['foamtec-19',7,7,'Buffer 全部 PM 完成後，在關閉 Buffer 上蓋前，使用 HT5790S MiraWIPES® 高纖無塵布對所有關鍵區域及真空密封表面進行最後一次擦拭。','緩衝']
 ];
 for(const [id,page,ordinal,old,required]of cases){
  const saved=packs.find(p=>p.id===id).body[page-1],lines=saved.lines.slice(),result=lines.slice();result[ordinal]=old;
  const body={lines,result},terms=parseGlossary(defaultTerms('fab'));
  assert.equal(Object.hasOwn(body,'unresolved'),false);
  const planned=ordinaryRequiredBodyRepairPlan({body,terms}).find(r=>r.ordinal===ordinal);assert.ok(planned,id+':'+page);
  assert.ok(planned.target.includes(required));assert.doesNotMatch(planned.target,/\b(?:chamber|buffer)\b/iu);
  assert.deepEqual(ordinaryRequiredBodyRepairPlan({body:{...body,unresolved:lines.map(()=>false)},terms}),ordinaryRequiredBodyRepairPlan({body,terms}));
  for(const bad of [{...body,unresolved:undefined},{...body,unresolved:[]},Object.assign(Object.create({unresolved:lines.map(()=>false)}),body),Object.defineProperty({...body},'unresolved',{get(){throw Error('must not read accessor');}})])assert.deepEqual(ordinaryRequiredBodyRepairPlan({body:bad,terms}),[]);
  assert.equal(ordinaryRequiredBodyRepairPlan({body,terms,blocked:(_s,i)=>i===ordinal}).some(r=>r.ordinal===ordinal),false);
  // Independently owned synthetic text geometry for the exact same complete
  // public source strings; no source-frame repaint or PDF parser required.
  const height=(lines.length+2)*50,view={rotation:0,width:2400,height,transform:[1,0,0,-1,0,height],viewBox:[0,0,2400,height]};
  const raw={items:lines.map((str,i)=>({str,dir:'ltr',transform:[12,0,0,12,20,height-50-i*50],width:Math.min(2200,str.length*4),height:12,fontName:'f1',hasEOL:true}))};
  const {section}=await extractNativePdfPageText({pg:{rotate:0},raw,view,p:page,OPS:{}});assert.deepEqual(section.units.map(u=>u.orig),lines);
  section.units[ordinal].put(old);
  assert.equal(applyOrdinaryRequiredBodyRepairs({body,section,terms,current:()=>true,blocked:(_s,i)=>i===ordinal}).length,0);
  const committed=applyOrdinaryRequiredBodyRepairs({body,section,terms,current:()=>true});assert.ok(committed.some(r=>r.ordinal===ordinal));assert.equal(body.result[ordinal],planned.target);assert.equal(section.units[ordinal].tr,planned.target);assert.equal(Object.hasOwn(body,'unresolved'),false);
  assert.equal(applyOrdinaryRequiredBodyRepairs({body,section,terms,current:()=>true}).length,0);
 }
});

test('persisted ordinary visual evidence retains the exact closed local target refusal subtype even after later owner noise',async()=>{
 const {ordinaryVisualStageEvidence,appendOrdinaryVisualStageEvidence}=await import('../src/ordinary-visual-completion.mjs');
 const reasons=['input','backdrop','source-vacancy','canvas','plan','ink-role','empty-run','alpha-outside','exception'],stages=[];
 for(let i=0;i<48;i++)appendOrdinaryVisualStageEvidence(stages,ordinaryVisualStageEvidence({stage:'ordinary-owner-1-attempted'},i));
 for(const [i,reason]of reasons.entries()){const stage='local-multiline-target-fit-'+reason+'-held',entry=ordinaryVisualStageEvidence({stage,source:'private text',geometry:[1,2,3,4]},50+i);assert.deepEqual(entry,{stage,elapsedMs:50+i});appendOrdinaryVisualStageEvidence(stages,entry);appendOrdinaryVisualStageEvidence(stages,{stage,elapsedMs:100+i});}
 for(let i=0;i<100;i++)appendOrdinaryVisualStageEvidence(stages,ordinaryVisualStageEvidence({stage:'ordinary-owner-2-attempted'},200+i));
 assert.deepEqual(stages.filter(e=>e.stage.startsWith('local-multiline-target-fit-')),reasons.map((r,i)=>({stage:'local-multiline-target-fit-'+r+'-held',elapsedMs:50+i})));
 assert.equal(ordinaryVisualStageEvidence({stage:'local-multiline-target-fit-private-held'},10),null);
 assert.equal(ordinaryVisualStageEvidence({stage:'local-multiline-target-fit-plan-held private'},10),null);
 assert.doesNotMatch(JSON.stringify(stages),/private|geometry/);
});

test('ordinary source lease and physical row first refusal stays closed, even after owner noise',async()=>{
 const {ordinaryVisualStageEvidence,appendOrdinaryVisualStageEvidence}=await import('../src/ordinary-visual-completion.mjs'),stages=[];
 const exact=['local-multiline-foreign-geometry-scene-current-held','local-multiline-foreign-geometry-link-scope-held','local-multiline-foreign-geometry-link-overlap-held','complete-supplement-inventory-cache-current-held','complete-supplement-physical-row-plan-held','complete-supplement-physical-row-fit-held'];
 for(const [i,stage] of exact.entries()){const e=ordinaryVisualStageEvidence({stage,private:'never copy'},i);assert.deepEqual(e,{stage,elapsedMs:i});appendOrdinaryVisualStageEvidence(stages,e);}
 for(let i=0;i<100;i++)appendOrdinaryVisualStageEvidence(stages,ordinaryVisualStageEvidence({stage:'ordinary-owner-2-attempted'},100+i));
 assert.deepEqual(stages.slice(0,exact.length).map(e=>e.stage),exact);
 assert.equal(ordinaryVisualStageEvidence({stage:'local-multiline-foreign-geometry-private-held'},0),null);
 assert.doesNotMatch(JSON.stringify(stages),/private/);
});
