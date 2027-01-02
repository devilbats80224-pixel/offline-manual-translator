import test from 'node:test';
import assert from 'node:assert/strict';
import {screenReading,tryTargetRepair,sourceBoundDraftMemo,readSourceBoundDraft,rememberSourceBoundDraft,revalidateOrdinaryStoredDraft,ordinaryStoredQualityNeedsCheck,pageCoverage,uploadCoverage,recordImageCoverage,imageCoverage,captureImageCoverageContext,captureOutputCoverageContext,outputCoverageCurrent,pageSourceContextCurrent,ownPageSourceContextCurrent,nativeAssociationGraphOwn,captureDocumentSourceContext,captureOcrSourceContext,ocrSourceContextCurrent} from '../src/upload-coverage.mjs';
test('unchanged screen distinguishes exact literal, prose, missing, partial and quality',()=>{
 assert.equal(screenReading('https://example.test','https://example.test').state,'exact-printed-literal');
 assert.equal(screenReading('40 nm','40 nm').state,'exact-printed-literal');
 assert.equal(screenReading('LAM 2400','LAM 2400').state,'unchanged-needs-role-review');
 assert.equal(screenReading('Clean the chamber','Clean the chamber').state,'unchanged-needs-role-review');
 assert.equal(screenReading('Clean the chamber','').state,'missing-target');
 assert.equal(screenReading('Clean the chamber','Clean the chamber 清潔').state,'quality-screen');
 assert.ok(screenReading('Use 12 oz bottle FT1301','使用 FT1301 的 12 oz 瓶子').issues.includes('printed-numeric-order-screen'));
 assert.ok(screenReading('1st pass recovery rates','一次復機成功率').issues.includes('first-pass-recovery-ordinal-review'));
 assert.ok(screenReading('Tool','牽引工具').issues.includes('unrelated-traction-tool-sense'));
 assert.ok(!screenReading('University','大學').issues.includes('unrelated-university-sense'));
 assert.equal(screenReading('Use DI water','使用水', {maintenance:true}).state,'quality-screen');
});
test('native exact source occurrence and placement, no cached or graphic unknown accepted',()=>{
 const u={text:'Clean chamber',orig:'Clean chamber',tr:null};const doc={fileDigest:'x',sections:[{p:1,units:[u,{text:'Wait 4 minutes',orig:'Wait 4 minutes',tr:'等待 4 分鐘'}]}],renderComparison(){},scanIllustrations(){}};
 const s={lines:['Clean chamber','Wait 4 minutes'],result:['清潔腔室','等待 4 分鐘']};
 assert.equal(pageCoverage(doc,0,s).placementHeld,1);
 assert.equal(pageCoverage(doc,0,{...s,lines:['Foreign','Wait 4 minutes']}).rows[0].state,'source-unknown');
 assert.equal(uploadCoverage(doc,[s],[{imageReview:{labels:1,uncertain:0}}]).graphicSourceUnknown,1);
 assert.equal(uploadCoverage(doc,[s],[{imageReview:{sourceCoverage:0,labels:0,uncertain:0}}]).graphicSourceUnknown,1);
 assert.equal(uploadCoverage({...doc,graphicInventoryAt:()=>({needsQuickScan:false})},[s],[]).graphicSourceUnknown,0);
 assert.equal(uploadCoverage(doc,[s],[]).visualAccepted,false);
});
test('one targeted draft retry on existing route, rejects stale, wrong unit, incomplete, approved and literal',async()=>{
 const draft={text:'Clean chamber',untranslated:true,caution:true};let calls=0,live=true;
 const args={source:'Clean chamber',draft,maintenance:true,eligible:true,current:()=>live,alternate:async()=>{calls++;return {text:'清潔腔室',issue:'native'};},accept:()=>true};
 assert.equal((await tryTargetRepair(args)).text,'清潔腔室');assert.equal((await tryTargetRepair(args)).caution,true);
 assert.equal(await tryTargetRepair({...args,alternate:async()=>{live=false;return {text:'清潔腔室'};}}),draft);live=true;
 assert.equal(await tryTargetRepair({...args,source:'Use DI water',alternate:async()=>({text:'使用水'})}),draft);
 assert.equal(await tryTargetRepair({...args,source:'IPA'}),draft);
 const qualityOnly={text:'使用水',untranslated:false};assert.equal(await tryTargetRepair({...args,source:'Use DI water',draft:qualityOnly}),qualityOnly);
 assert.equal(await tryTargetRepair({...args,draft:{...draft,verifiedProcedure:true}}).then(r=>r.verifiedProcedure),true);
 const list={text:'* 電氣連接器 * Unknown Bracket * 橡膠密封件',untranslated:true,review:true,caution:true,issue:'structured-safety-list-review'};
 assert.equal(await tryTargetRepair({...args,source:'* Electrical Connectors * Unknown Bracket * Rubber Seals',draft:list,alternate:async()=>{throw Error('whole list alternate must not replace item proof');}}),list);
 assert.equal(calls,2);
});

const fresh=()=>{
 const native={p:1,units:[{text:'Clean area',orig:'Clean area',x:1,y:2,w:3,h:4,boxes:[{x:1,y:2,w:3,h:4}]}]},doc={fileDigest:'source-id',sections:[native],scanIllustrations(){}};
 const section={label:'PDF 第 1 頁 · 圖片辨識待校（2 段）',lines:['Clean area','AFTER','另有 1 段辨識不確定。'],result:['清潔區域','之後','辨識未確認；已保留原圖。'],imageReview:{images:1,labels:2,uncertain:1,untranslated:0}};
 const observations=[{ordinal:0,source:'Clean area',target:'清潔區域',ownerBound:true,placement:'candidate'},{ordinal:1,source:'AFTER',target:'之後',ownerBound:false,placement:'unplaced'}];
 const revision=['terms','serialized correction bytes'];const context=captureImageCoverageContext(doc,1,revision);
 const options={context,revision,diagnostics:{empty:null,uncertainRows:1,sourceHeld:0,untranslated:0}};
 return {doc,native,section,observations,revision,options};
};
test('fresh OCR occurrence ledger cannot be asserted by a restored or changed row',()=>{
 const {doc,section,observations,revision,options}=fresh();
 assert.equal(recordImageCoverage(doc,1,section,observations,options),true);
 assert.equal(imageCoverage(doc,1,section,revision).length,2);
 assert.equal(imageCoverage(doc,1,{...section},revision),null);
 assert.equal(imageCoverage({...doc},1,section,revision),null);
 const audit=uploadCoverage(doc,[],[section],{revision});assert.equal(audit.imageObserved,2);assert.equal(audit.imageOwnerBound,1);assert.deepEqual(audit.imagePlacementCounts,{candidate:1,unplaced:1});assert.deepEqual(audit.imagePlacementReasonCounts,{"special-reading":2});assert.deepEqual(audit.imagePreviewReasonCounts,{"not-attempted":2});assert.deepEqual(audit.imageReasonRows.map(r=>[r.ordinal,r.ownerBound,r.placementReason,r.previewReason]),[[1,true,"special-reading","not-attempted"],[2,false,"special-reading","not-attempted"]]);
 section.result[1]='其他';
 assert.equal(imageCoverage(doc,1,section,revision),null);
 const stale=uploadCoverage(doc,[],[section],{revision});assert.equal(stale.imageSourceUnknown,1);assert.equal(stale.imageOwnerBound,0);assert.deepEqual(stale.imagePlacementCounts,{});assert.deepEqual(stale.imagePlacementReasonCounts,{});assert.deepEqual(stale.imagePreviewReasonCounts,{});assert.equal(stale.imageReasonRows,null);
});
test('appended image source/target count and forged diagnostics cannot hide extra row',()=>{
 const {doc,section,observations,revision,options}=fresh();
 assert.equal(recordImageCoverage(doc,1,section,observations,options),true);
 section.lines.push('Another label');section.result.push('另一個標籤');section.imageReview.labels++;
 assert.equal(imageCoverage(doc,1,section,revision),null);
 assert.equal(recordImageCoverage(doc,1,section,observations,options),false);
 const b=fresh();b.section.lines[2]='Unseen foreign source';b.section.result[2]='未驗證';
 assert.equal(recordImageCoverage(b.doc,1,b.section,b.observations,b.options),false);
});
test('changed edition/native ref/geometry or current glossary/correction revision fails closed',()=>{
 for(const mutate of [x=>x.doc.fileDigest='other',x=>x.doc.sections[0]={...x.native,p:2},x=>x.native.units[0].x+=1,x=>x.native.units[0].boxes[0].x+=1,x=>x.revision[0]='new terms',x=>x.revision[1]='other corrections']){
  const x=fresh();assert.equal(recordImageCoverage(x.doc,1,x.section,x.observations,x.options),true);mutate(x);
  assert.equal(imageCoverage(x.doc,1,x.section,x.revision),null);
 }
 const x=fresh();x.native.units[0].text='changed while translating';
 assert.equal(recordImageCoverage(x.doc,1,x.section,x.observations,x.options),false);
});
test('native extra foreign rows and foreign sections explicitly unknown',()=>{
 const {doc}=fresh();
 const section={lines:['Clean area','foreign'],result:['清潔區域','外來']};
 const p=pageCoverage(doc,0,section);assert.equal(p.counts['source-unknown'],1);assert.equal(p.counts['foreign-output-row'],1);
 assert.equal(uploadCoverage(doc,[section,{lines:['Foreign page'],result:['外來頁']}],[]).counts['foreign-output-row'],2);
});
test('Save output context rejects stale current source, target or revision',()=>{
 for(const mutate of [x=>x.doc.fileDigest='other',x=>x.doc.sections[0]={...x.native},x=>x.native.units[0].w+=1,x=>x.body[0].result.push('foreign'),x=>x.revision[1]='new corrections',x=>x.section.imageReview.labels++]){
  const x=fresh();x.body=[{lines:['Clean area'],result:['清潔區域']}];
  const images=[x.section],token=captureOutputCoverageContext(x.doc,x.body,images,x.revision);
  assert.equal(outputCoverageCurrent(token,x.doc,x.body,images,x.revision),true);mutate(x);
  assert.equal(outputCoverageCurrent(token,x.doc,x.body,images,x.revision),false);
 }
});

test('sparse or accessor native/source/result/unresolved data never clears a row',()=>{
 const x=fresh(),doc=x.doc,clean={lines:['Clean area'],result:['清潔區域']};
 doc.renderComparison=()=>{};
 assert.equal(pageCoverage(doc,0,clean).counts['reading-screen-clear'],1);
 for(const bad of [{...clean,unresolved:Array(1)},{...clean,lines:Array(1)},{...clean,result:Array(1)},{...clean,unresolved:[undefined]}]){
  assert.equal(pageCoverage(doc,0,bad).counts['source-unknown'],1);
 }
 const accessor=[null];Object.defineProperty(accessor,'0',{get:()=>true,configurable:true});assert.equal(pageCoverage(doc,0,{...clean,unresolved:accessor}).counts['source-unknown'],1);
 x.native.units[0].orig='wrong source';assert.equal(pageCoverage(doc,0,clean).counts['source-unknown'],1);
 x.native.units=Array(1);assert.equal(pageCoverage(doc,0,clean).counts['source-unknown'],1);
});
test('entire page+OCR source context stays live before after alternate and rejects foreign ordinal/geometry',async()=>{
 const x=fresh(),labels=[{text:'Clean area',box:[1,2,3,4],figure:[0,0,5,5],kind:'label'},{text:'Next',box:[1,1,2,2],figure:[0,0,5,5]}];
 const token=captureOcrSourceContext(labels),context=x.options.context,live=()=>pageSourceContextCurrent(context,x.doc,1,x.revision)&&ocrSourceContextCurrent(token,labels);
 assert.equal(live(),true);let calls=0;const draft={text:'Clean area',untranslated:true};
 const args={source:'Clean area',draft,eligible:true,current:live,alternate:async()=>{calls++;labels[1].box[0]=9;return {text:'清潔區域'};},accept:()=>true};
 assert.equal(await tryTargetRepair(args),draft);assert.equal(live(),false);assert.equal(calls,1);
 labels[1].box[0]=1;assert.equal(live(),true);
 assert.equal(await tryTargetRepair({...args,alternate:async()=>{x.native.units[0].boxes[0].x+=1;return {text:'清潔區域'};}}),draft);
 x.native.units[0].boxes[0].x-=1;assert.equal(live(),true);
 assert.equal(await tryTargetRepair({...args,alternate:async()=>{x.revision[1]='changed';return {text:'清潔區域'};}}),draft);
});

test('shared document source context rejects first adjacent and distant mutation during actual alternate await',async()=>{
 for(const index of [0,2,3]){
  const doc={fileDigest:'synthetic',sections:Array.from({length:4},(_,i)=>({p:i+1,units:[{text:'Source '+i,orig:'Source '+i}]}))};
  const revision=['lexical1','scope','options'],whole=captureDocumentSourceContext(doc),token=captureImageCoverageContext(doc,2,revision,whole),current=()=>pageSourceContextCurrent(token,doc,2,revision);
  assert.equal(current(),true);
  const other=captureImageCoverageContext(doc,4,revision,whole);assert.equal(pageSourceContextCurrent(other,doc,4,revision),true);
  const draft={text:'Clean area',untranslated:true};
  const result=await tryTargetRepair({source:'Clean area',draft,eligible:true,current,alternate:async()=>{doc.sections[index].units[0].text='Other';doc.sections[index].units[0].orig='Other';return {text:'清潔區域'};},accept:()=>true});
  assert.equal(result,draft);assert.equal(current(),false);assert.equal(pageSourceContextCurrent(other,doc,4,revision),false);
 }
});
test('lexical and option changes during alternate refuse otherwise valid source and draft',async()=>{
 const x=fresh(),revision=['scoped-lexical-v3','scope','public-disabled'],token=captureImageCoverageContext(x.doc,1,revision),current=()=>pageSourceContextCurrent(token,x.doc,1,revision);
 const draft={text:'Clean area',untranslated:true};
 for(const i of [0,2]){
  assert.equal(current(),true);const original=revision[i];
  assert.equal(await tryTargetRepair({source:'Clean area',draft,eligible:true,current,alternate:async()=>{revision[i]='changed';return {text:'清潔區域'};},accept:()=>true}),draft);
  assert.equal(current(),false);revision[i]=original;
 }
});

test('actual approved fallback inter-role Chinese order retains printed measurement and explicit part ID without approving the raw order screen',async()=>{
 const source='The layer is 30 nm thick on part AB-995.';
 const text='零件 AB-995 上的薄膜厚度為 30 nm。';
 const draft={text:source,untranslated:true};
 const args={source,draft,maintenance:true,eligible:true,current:()=>true,accept:()=>true};
 assert.deepEqual(screenReading(source,text).issues,['printed-numeric-order-screen']);
 for(const issue of ['public-sentence-draft','native-sentence-draft']){
  const result=await tryTargetRepair({...args,alternate:async()=>({text,issue})});
  assert.equal(result.text,text);assert.equal(result.untranslated,false);assert.equal(result.review,true);assert.equal(result.verifiedProcedure,false);
  assert.deepEqual(screenReading(source,result.text).issues,['printed-numeric-order-screen'],'source order audit remains visible');
 }
 for(const [s,t] of [
  ['The film is 0.75 µm thick on part ZX-1234.','零件 ZX-1234 上的薄膜厚度為 0.75 µm。'],
  ['The coating is 2 mm thick on part XY-4567.','零件 XY-4567 上的塗層厚度是 2 mm。']
 ])assert.equal((await tryTargetRepair({...args,source:s,alternate:async()=>({text:t,issue:'public-sentence-draft'})})).text,t);
 for(const wrong of ['零件 AB-995 上的薄膜厚度為 30 mm。','零件 ZZ-995 上的薄膜厚度為 30 nm。','零件 AB-995 上的薄膜厚度為 31 nm。','零件 AB-995 上的薄膜厚度並非 30 nm。','零件 AB-995 上的薄膜厚度為 30 nm、30 nm。','零件 AB-995 上的厚度為 30 nm。','零件 AB-995 上的薄膜長度為 30 nm。'])
  assert.equal(await tryTargetRepair({...args,alternate:async()=>({text:wrong,issue:'public-sentence-draft'})}),draft,wrong);
 for(const [s,t] of [
  ['Step 1. The layer is 30 nm thick on part AB-995.','零件 AB-995 上的薄膜厚度為 30 nm，步驟 1。'],
  ['First the layer is 30 nm thick on part AB-995.','零件 AB-995 上的薄膜厚度為 30 nm。'],
  ['The layers are 30 nm and 40 nm thick on part AB-995.','零件 AB-995 上的薄膜厚度為 30 nm 和 40 nm。'],
  ['The layer is 30 nm thick on part AB-995 and part CD-996.','零件 AB-995 和零件 CD-996 上的薄膜厚度為 30 nm。'],
  ['The layer is 30 nm thick on part AB-995.','零件 AB-995 上的薄膜厚度為 30 nm，請先處理。']
 ])assert.equal(await tryTargetRepair({...args,source:s,alternate:async()=>({text:t,issue:'public-sentence-draft'})}),draft,s);
 // Engineering literal alone is not enough: thickness must be length.
 for(const unit of ['V','h','mTorr','kg','°C','rpm']){
  const s='The layer is 30 '+unit+' thick on part AB-995.';
  const t='零件 AB-995 上的薄膜厚度為 30 '+unit+'。';
  assert.equal(await tryTargetRepair({...args,source:s,alternate:async()=>({text:t,issue:'public-sentence-draft'})}),draft,unit);
 }
 assert.equal(await tryTargetRepair({...args,alternate:async()=>({text,issue:'native-image-reading-draft'})}),draft);
 assert.equal(await tryTargetRepair({...args,accept:()=>false,alternate:async()=>({text,issue:'public-sentence-draft'})}),draft);
 let live=true;assert.equal(await tryTargetRepair({...args,current:()=>live,alternate:async()=>{live=false;return {text,issue:'public-sentence-draft'};}}),draft);
});

test('fresh exact source-only image marker remains part of occurrence custody and cannot inherit old proof after owner drift',()=>{
 const x=fresh();x.section.publicImageSourceReadings=[{i:0,owner:'a'.repeat(64),box:[1,2,3,4]}];
 x.observations[0].placement='reading-only';
 assert.equal(recordImageCoverage(x.doc,1,x.section,x.observations,x.options),true);
 assert.equal(imageCoverage(x.doc,1,x.section,x.revision)[0].placement,'reading-only');
 x.section.publicImageSourceReadings[0].owner='b'.repeat(64);
 assert.equal(imageCoverage(x.doc,1,x.section,x.revision),null);
});

test('typed OCR observation is unresolved reading-only and bound into fresh occurrence custody',()=>{
 const x=fresh(),s=x.section;
 s.result[1]=s.lines[1];s.unresolved=[false,true,false];
 s.imageReview.untranslated=0;s.publicImageOcrObservations=[1];
 x.observations[1]={ordinal:1,source:s.lines[1],target:s.lines[1],unresolved:true,ownerBound:false,placement:'reading-only'};
 x.options.diagnostics.untranslated=0;
 for(const bad of [{...x.observations[1],ownerBound:true},{...x.observations[1],placement:'candidate'},{...x.observations[1],unresolved:false}]){
  assert.equal(recordImageCoverage(x.doc,1,s,[x.observations[0],bad],x.options),false);
 }
 assert.equal(recordImageCoverage(x.doc,1,s,x.observations,x.options),true);
 assert.equal(imageCoverage(x.doc,1,s,x.revision)[1].state,'unresolved-target');
 assert.equal(imageCoverage(x.doc,1,s,x.revision)[1].placement,'reading-only');
 s.publicImageOcrObservations=[];assert.equal(imageCoverage(x.doc,1,s,x.revision),null);
});

test('OCR held physical strip member identities are included in live source custody',()=>{
 const labels=[{text:'synthetic panel',kind:'label',rect:{x:1,y:2,w:3,h:4},confidence:90,readingOnly:true,sourceGroupedObservation:true,graphicMemberIDs:[[10,0],[15,0]]}];
 const t=captureOcrSourceContext(labels);assert.ok(ocrSourceContextCurrent(t,labels));
 labels[0].graphicMemberIDs[1][0]=16;assert.equal(ocrSourceContextCurrent(t,labels),false);
 labels[0].graphicMemberIDs[1][0]=15;assert.ok(ocrSourceContextCurrent(t,labels));
 labels[0].sourceGroupedObservation=false;assert.equal(ocrSourceContextCurrent(t,labels),false);
});

test('actual core exact English echo is already explicitly failed and uses existing alternate once',async()=>{
 const {renderText}=await import('../src/core.mjs');
 const source='The panel is visible with the indicator.',target='面板可見。 '+source;
 let calls=0,alternates=0;
 const draft=await renderText(source,new Map(),async()=>{calls++;return target;},{maintenanceContext:true});
 assert.deepEqual(screenReading(source,target,{maintenance:true}),{state:'quality-screen',issues:['english-clause-left']});
 assert.equal(calls,1);assert.equal(draft.untranslated,true);assert.equal(draft.text,source);assert.equal(draft.issue,'english-clause-left');
 const args={source,draft,maintenance:true,eligible:true,current:()=>true,alternate:async()=>{alternates++;return {text:'面板與指示器清楚可見。',issue:'native-sentence-draft'};},accept:()=>true};
 const fixed=await tryTargetRepair(args);
 assert.equal(alternates,1);assert.equal(fixed.text,'面板與指示器清楚可見。');assert.equal(fixed.verifiedProcedure,false);
 const qualityOnly={text:target,review:true,caution:false};
 assert.equal(await tryTargetRepair({...args,draft:qualityOnly}),qualityOnly);assert.equal(alternates,1,'screen-only observation is not a second provider request');
});

function boundFixture(source='The panel is visible with the indicator.'){
 const mk=()=>({text:source,orig:source,boxes:[{x:1,y:2,w:3,h:4}]});
 const doc={fileDigest:'a'.repeat(64),renderComparison(){},sections:[{p:1,units:[mk(),mk()]},{p:2,units:[mk()]}]};
 let revision=['terms','correction-1'];const whole=captureDocumentSourceContext(doc);
 const proof=(page=1,ordinal=0)=>({token:captureImageCoverageContext(doc,page,revision,whole),doc,page,ordinal,revision:()=>revision});
 return {doc,whole,proof,setRevision:r=>revision=r};
}
test('memo stores only final screened exact occurrence after repair, rejects unresolved/quality/revision/foreign context and restore',()=>{
 const source='The panel is visible with the indicator.',x=boundFixture(source),cache=new Map(),memo=sourceBoundDraftMemo(cache,'terms',x.whole);
 const args={proof:x.proof(),source,maintenance:true,current:()=>true,accept:()=>true};
 const clean={text:'面板與指示器清楚可見。',review:true,caution:false,verifiedProcedure:false,untranslated:false};
 for(const draft of [{...clean,untranslated:true},{...clean,text:'面板可見。 '+source},{...clean,issue:'missing-condition'},{...clean,privateReviewedSlot:true},{...clean,caution:true},{...clean,verifiedProcedure:true},{...clean,verifiedProcedure:true,caution:true},{...clean,issue:'native-quality-repair-draft'},{...clean,issue:'native-sentence-draft'},{...clean,held:true},{...clean,provisional:true}]){
  assert.equal(rememberSourceBoundDraft(memo,'row',draft,args),false);
 }
 assert.equal(rememberSourceBoundDraft(memo,'row',clean,args),true);
 const copy=readSourceBoundDraft(memo,'row',args);assert.deepEqual(copy,clean);copy.text='changed';
 assert.deepEqual(readSourceBoundDraft(memo,'row',args),clean);
 // same source text, different physical occurrence/context cannot borrow even
 // a deliberately identical caller key.
 assert.equal(readSourceBoundDraft(memo,'row',{...args,proof:x.proof(2,0)}),null);
 assert.equal(rememberSourceBoundDraft(memo,'row',clean,args),true);
 assert.equal(readSourceBoundDraft(memo,'row',{...args,proof:x.proof(1,1)}),null);
 assert.equal(rememberSourceBoundDraft(memo,'row',clean,args),true);
 x.setRevision(['terms','correction-2']);
 assert.equal(readSourceBoundDraft(memo,'row',{...args,proof:x.proof()}),null);
 x.setRevision(['terms','correction-1']);
 assert.equal(readSourceBoundDraft(memo,'row',{...args,proof:x.proof()}),null,'revoked entry does not resurrect on restored values');
 assert.equal(rememberSourceBoundDraft(memo,'row',clean,{...args,proof:x.proof()}),true);
 const restored=boundFixture(source),other=sourceBoundDraftMemo(cache,'terms',restored.whole);
 assert.notEqual(other,memo);assert.equal(readSourceBoundDraft(other,'row',{...args,proof:restored.proof()}),null);
 assert.equal(readSourceBoundDraft(memo,'row',{...args,proof:restored.proof()}),null);
 assert.equal(sourceBoundDraftMemo(cache,'terms',{}),null);
 assert.equal(rememberSourceBoundDraft(other,'forged',clean,{...args,proof:restored.proof()}),true);
 other.set('forged',{...other.get('forged')});
 assert.equal(readSourceBoundDraft(other,'forged',{...args,proof:restored.proof()}),null);
});
test('actual fresh app path reads exact source-bound memo and writes only after alternate and whole single-piece screen',async()=>{
 const {readFile}=await import('node:fs/promises'),app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const a=app.indexOf('async function resolveDraft(u,lane)'),b=app.indexOf('\n      async function computePageDrafts(first,count){',a);
 assert.ok(a>=0&&b>a,'exact draft-producing scope boundary');
 const body=app.slice(a,b);
 assert.match(body,/return \{units:s\.units,revision,resolveDraft,completeIndependentOwner,prepareOfficeStyle,officeCurrent:officeContext\?officeCurrent:null,modelBatchCurrent:\(\)=>batchCurrent\(\)&&selectionCurrent\(\)&&!!alternatePageContext&&pageSourceContextCurrent\(alternatePageContext,coverageDoc,s\.p,coverageRevision\(j\)\),association:\{doc:coverageDoc,section:s,revision:automaticRevision,token:coverageDoc\.renderComparison\?alternatePageContext:null,pairCommitCurrent\},reviewedCompleteAssociations\};/);
 assert.match(body,/readSourceBoundDraft\(cache,cacheKey,memoArgs\)/);
 assert.doesNotMatch(body,/cache\.set\(cacheKey,a\)/);
 assert.doesNotMatch(body,/rememberSourceBoundDraft\(/);
 const c=app.indexOf('for(let ordinal=0;ordinal<drafts.length;ordinal++){',b),d=app.indexOf('if(!focus&&exactPrivateSlotsFor(j))',c);
 assert.ok(c>b&&d>c,'exact later publication scope boundary');
 const commit=app.slice(c,d);
 assert.match(commit,/u.put\(a.text\);[\s\S]*?rememberSourceBoundDraft/);
 assert.match(commit,/memoCommit&&a===draft&&u.tr===a.text/);
 assert.match(body,/cacheableFresh=!capacityDraft&&pieces.length===1&&!pieces.some/);
 assert.match(body,/composeSemanticChunkDraft\(source,parts,pieces,\{maintenance,current:chunkCurrent\}\)/);
 assert.match(body,/a.issue!=='whole-source-group-unproved'/);
 assert.match(body,/fallbackCurrent=cachedDraft\?same:chunkCurrent&&!a.untranslated\?chunkCurrent:null/);
 assert.ok(body.indexOf('const remembered=')<body.indexOf('readSourceBoundDraft'));
 assert.match(body,/current:\(\)=>same\(\)&&!reviewedMemoryOverride\(j,u\)/);
});

test('ordinary stored quality candidates are repaired by fresh core or held; verified authority and stale source are not repainted',async()=>{
 const {renderText}=await import('../src/core.mjs');
 for(const [source,old,good] of [
  ['The panel is visible with the indicator.','面板可見。 The panel is visible with the indicator.','面板與指示器清楚可見。'],
  ['The panel is visible with the indicator.','The panel is visible with the indicator.','面板與指示器清楚可見。'],
  ['The layer is 30 nm thick.','薄膜厚度為 30 mm。','薄膜厚度為 30 nm。'],
  ['Wait until the indicator is visible.','指示器可見。','等待直到指示器可見。']
 ]){
  const x=boundFixture(source),context={maintenance:true};
  assert.equal(screenReading(source,old,context).state,source===old?'unchanged-needs-role-review':'quality-screen');
  // Old ordinary restore only applied the unrelated-domain guard, then put.
  const {guardDomainSenseDraft}=await import('../src/domain-candidate-admission.mjs');
  assert.equal(guardDomainSenseDraft(source,{text:old}).text,old,'prior ordinary restore admitted the stale reading');
  let called=0;const args={source,target:old,context,proof:x.proof(),current:()=>true,accept:()=>true,repair:async text=>{called++;return renderText(text,new Map(),async()=>good,{maintenanceContext:true})}};
  assert.equal(await revalidateOrdinaryStoredDraft({...args,approved:true}),null);
  assert.equal(called,0);
  assert.equal((await revalidateOrdinaryStoredDraft({...args,repair:undefined})).untranslated,true);
  const result=await revalidateOrdinaryStoredDraft(args);
  assert.equal(result.untranslated,false,source);assert.equal(result.text,good);assert.equal(called,1);
  assert.equal((await revalidateOrdinaryStoredDraft(args)).untranslated,true);assert.equal(called,1);
  const y=boundFixture(source);
  const stale=await revalidateOrdinaryStoredDraft({...args,proof:y.proof(),repair:async()=>{y.doc.sections[1].units[0].boxes[0].x++;return {text:good}}});
  assert.equal(stale.untranslated,true);assert.equal(stale.text,source);
 }
});
test('actual restore and partial paths use stored quality revalidation before paint and final source recheck',async()=>{
 const {readFile}=await import('node:fs/promises'),app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const restore=app.slice(app.indexOf('const restoredMaintenance='),app.indexOf('j.sections=receipt;'));
 assert.ok(restore.indexOf('await recheckStoredOrdinary')>=0);
 assert.ok(restore.indexOf('await recheckStoredOrdinary')<restore.indexOf('else put(u,restoredRow.result[k])'));
 assert.match(restore,/if\(storedChecked&&\(!receiptCurrent\(\)\|\|storedToken&&!pageSourceContextCurrent/);
 const partial=app.slice(app.indexOf('const partialLines='),app.indexOf('let caution=false,review=false;',app.indexOf('const partialLines=')));
 assert.ok(partial.indexOf('await recheckStoredOrdinary')>=0);
 assert.match(partial,/storedChecked&&\(JSON.stringify\(cached\)!==cachedStamp\|\|storedToken&&!pageSourceContextCurrent/);
 assert.match(app,/if\(fullSopOffline\|\|j.storedQualityHeld\|\|!\$\('repeat-enabled'\)/);
});

test('approved literal stays unchanged while an unproved printed identity is held without inference',async()=>{
 for(const [source,needs] of [['https://example.test',false],['40 nm',false],['LAM 2400',true]]){
  const x=boundFixture(source),context={maintenance:true};
  assert.equal(ordinaryStoredQualityNeedsCheck(source,source,context),needs);
  let calls=0;
  const result=await revalidateOrdinaryStoredDraft({source,target:source,context,proof:x.proof(),current:()=>true,accept:()=>true,repair:async()=>{calls++;return {text:'錯誤替代'};}});
  assert.equal(calls,0);assert.equal(result?.untranslated??false,needs);
 }
});
test('actual final restore and partial commit predicates reject same-ref content mutation after successful recheck',async()=>{
 const {readFile}=await import('node:fs/promises'),app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const restore=app.slice(app.indexOf('const restoredMaintenance='),app.indexOf('j.sections=receipt;'));
 const partial=app.slice(app.indexOf('const partialLines='),app.indexOf('let caution=false,review=false;',app.indexOf('const partialLines=')));
 const restoreCondition=restore.match(/if\((storedChecked[^\n]+?)\)throw Error\('原始頁面或用語已變更/)[1];
 const partialCondition=partial.match(/if\((signal.aborted[^\n]+?)\)throw Error\('原始頁面或用語已變更/)[1];
 const originalReceipt={result:['原譯']},receipt=[originalReceipt],receiptStamp=JSON.stringify(originalReceipt);
 const receiptCurrent=()=>receipt[0]===originalReceipt&&JSON.stringify(originalReceipt)===receiptStamp;
 const restoreHeld=new Function('storedChecked','receiptCurrent','storedToken','pageSourceContextCurrent','j','sourcePage','coverageRevision','return '+restoreCondition);
 const partialHeld=new Function('signal','partial','reviewedMemory','footerCurrent','storedChecked','cached','cachedStamp','storedToken','pageSourceContextCurrent','j','s','coverageRevision','return '+partialCondition);
 const cached={result:['原譯']},cachedStamp=JSON.stringify(cached);
 const p=()=>partialHeld({aborted:false},{current:()=>true},{current:()=>true},[],true,cached,cachedStamp,{},()=>true,{doc:{}},{p:1},()=>[]);
 const r=()=>restoreHeld(true,receiptCurrent,{},()=>true,{doc:{}},{p:1},()=>[]);
 assert.equal(r(),false);assert.equal(p(),false);
 await Promise.resolve();originalReceipt.result[0]='後續同物件異動';cached.result[0]='後續同物件異動';
 assert.equal(r(),true);assert.equal(p(),true);
});

test('private complete native source own graph reuse preserves page revision, exact geometry and original unrelated source',()=>{
 const make=(p)=>({p,label:'page'+p,view:{rotation:0,width:612,height:792,transform:[1,0,0,-1,0,792],viewBox:[0,0,612,792]},units:[{text:'Native source '+p,orig:'Native source '+p,tr:null,boxes:[{text:'Native source '+p,orig:'Native source '+p,x:10,y:20,w:30,h:12,noOverlay:false,styleRuns:[{text:'Native',bold:false,ink:'#2c2e35'}]}]}]});
 const sections=Array.from({length:7},(_,i)=>make(i+1)),doc={fileDigest:'exact',sections},rev=[1],whole=captureDocumentSourceContext(doc),token=captureImageCoverageContext(doc,2,rev,whole);
 const current=()=>ownPageSourceContextCurrent(token,doc,2,rev);assert.ok(current());for(let i=0;i<64;i++)assert.ok(current());
 assert.equal(ownPageSourceContextCurrent(token,{...doc},2,rev),false);assert.equal(ownPageSourceContextCurrent(token,doc,1,rev),false);assert.equal(ownPageSourceContextCurrent(token,doc,2,[2]),false);
 const u=sections[6].units[0],b=u.boxes[0],style=b.styleRuns[0];
 u.tr='譯文';assert.ok(current(),'unrelated mutable translation does not change native source');
 u.text='Foreign';assert.equal(current(),false);u.text=u.orig;assert.ok(current());
 b.x+=1;assert.equal(current(),false);b.x-=1;assert.ok(current());
 style.bold=true;assert.equal(current(),false);style.bold=false;assert.ok(current());
 b.styleRuns=[{...style}];assert.ok(current(),'equivalent source graph replacement is checked by old exact fallback');
 const old=b.styleRuns;b.styleRuns.length=2;assert.equal(current(),false);old.length=1;assert.ok(current());
 let getters=0;Object.defineProperty(b,'x',{get(){getters++;return 10;},configurable:true});assert.equal(current(),false);assert.equal(getters,0);
 Object.defineProperty(b,'x',{value:10,writable:true,enumerable:true,configurable:true});assert.ok(current());
 const saved=sections[6];sections[6]=make(7);assert.equal(current(),false);sections[6]=saved;assert.ok(current());
 assert.ok(nativeAssociationGraphOwn(doc)&&pageSourceContextCurrent(token,doc,2,rev));
});

test('mounted cooperative coverage evaluates same rows, yields only existing checkpoints and holds source mutation',async()=>{
 const {pageCoverageYielding}=await import('../src/upload-coverage.mjs'),doc={fileDigest:'a'.repeat(64),sections:[{p:1,units:[{text:'Wait four minutes',orig:'Wait four minutes'},{text:'Clean the panel',orig:'Clean the panel'}]}]},section={lines:['Wait four minutes','Clean the panel'],result:['等待四分鐘','清潔面板'],unresolved:[false,false]};
 const expected=pageCoverage(doc,0,section),seen=[];assert.deepEqual(await pageCoverageYielding(doc,0,section,{current:()=>true,checkpoint:()=>{seen.push('yield');return Promise.resolve(true);}}),expected);assert.equal(seen.length,2);
 const drift=await pageCoverageYielding(doc,0,section,{current:()=>true,checkpoint:()=>Promise.resolve().then(()=>{section.result[1]='foreign';return true;})});assert.equal(drift,null);
});

test('uncertain source observation role remains bound in the actual OCR context',()=>{
 const labels=[{text:'Control label',kind:'label',confidence:35,readingOnly:true,lowConfidenceSourceObservation:true}];
 const token=captureOcrSourceContext(labels);assert.equal(ocrSourceContextCurrent(token,labels),true);
 labels[0].lowConfidenceSourceObservation=false;assert.equal(ocrSourceContextCurrent(token,labels),false);
});

test('actual figure owner compares before unrelated unresolved label and does not claim visual or durable authority',async()=>{
 const {sealImmediateGraphicReading,readImmediateGraphicReading}=await import('../src/upload-coverage.mjs'),{runOrderedMozillaOwners}=await import('../src/mozilla-owner-batch.mjs'),{readFile}=await import('node:fs/promises');
 const x=fresh(),app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=app.indexOf('const figureCompared=new Map();'),b=app.indexOf('const figurePrepared=new Map();',a);assert.ok(a>=0&&b>a);
 const labels=[{text:'AFTER',kind:'label',box:[1,1,4,4],figure:[0,0,8,8]},{text:'Clean area',kind:'label',box:[9,9,12,12],figure:[8,8,20,20]}],ocrContext=captureOcrSourceContext(labels),data={labels},j={doc:x.doc},notes=[],observations=[],bindings={focus:false,syntheticPublic:false,data,coverageDoc:x.doc,index:1,j,activeGlossary:()=>x.revision[0],stamp:x.revision[0],coverageContext:x.options.context,coverageRevision:()=>x.revision,pageSourceContextCurrent,ocrSourceContextCurrent,ocrContext,sealImmediateGraphicReading,readImmediateGraphicReading,noteImmediateSemanticComparison:(_j,row)=>notes.push(row),observations};
 const compare=new Function(...Object.keys(bindings),app.slice(a,b)+'return {compareGraphicOwner,observeGraphic};')(...Object.values(bindings));
 let release,emitted,finished=false;const held=new Promise(r=>release=r),ready=new Promise(r=>emitted=r),result=runOrderedMozillaOwners(labels,async label=>{if(label===labels[0])await held;const target=label===labels[0]?'之後':'清潔區域',row={source:label.text,target,unresolved:false,maintenance:false};const receipt=compare.compareGraphicOwner(label,row);if(label===labels[1])emitted(receipt);return {row,receipt};},{width:2}).then(v=>{finished=true;return v;});
 try{
  const receipt=await ready;assert.ok(receipt);assert.equal(finished,false);assert.equal(notes.length,1);assert.equal(notes[0].state,'reading-screen-clear');
  const args={doc:x.doc,page:1,source:'Clean area',target:'清潔區域',unresolved:false,maintenance:false},read=readImmediateGraphicReading(receipt,args);assert.equal(read?.paintAuthority,false);assert.equal(read?.automaticStore,false);
  assert.equal(readImmediateGraphicReading({},args),null);assert.equal(readImmediateGraphicReading(receipt,{...args,target:'錯誤'}),null);
  compare.observeGraphic(labels[1],{ordinal:0,...args,ownerBound:true,placement:'candidate'});assert.equal(observations[0].graphicSemanticReceipt,receipt);assert.equal(notes.length,1);
  release();const resolved=await result;assert.equal(notes.length,2);
  const finalRows=[{...observations[0]},{ordinal:1,...resolved[0].row,ownerBound:false,placement:'unplaced',graphicSemanticReceipt:resolved[0].receipt,immediateScreen:{state:'forged'}}];
  assert.equal(recordImageCoverage(x.doc,1,x.section,finalRows,x.options),true);assert.equal(imageCoverage(x.doc,1,x.section,x.revision)[0].state,'reading-screen-clear');assert.equal(imageCoverage(x.doc,1,x.section,x.revision)[1].state,'reading-screen-clear');
  labels[1].box[0]=999;assert.equal(readImmediateGraphicReading(receipt,args),null);labels[1].box[0]=9;assert.equal(readImmediateGraphicReading(receipt,args),null);assert.equal(imageCoverage(x.doc,1,x.section,x.revision)[0].state,'reading-screen-clear','committed exact page owns its transferred screen without retaining the temporary OCR roster');
 }finally{release();await result;}
});

test('cold automatic restored owner performs one local recovery for the exact previously failed public source, not unrelated source rows',async()=>{
 const {readFile}=await import('node:fs/promises'),{renderText}=await import('../src/core.mjs'),{modelInputForOwnedSource,composeSemanticChunkDraft,repairSemanticChunkDraft}=await import('../src/source-semantic-group.mjs'),{recoverActualModelCapacity}=await import('../src/actual-model-capacity-source.mjs'),{canonicalMiraWipeReading}=await import('../src/approved-domain-relations.mjs'),{acceptsApprovedEtchText}=await import('../src/etch-equipment-terms.mjs'),{acceptsApprovedBrandText}=await import('../src/approved-consumable-brands.mjs');
 const source='Plasma etch chamber: defect reduction, defect analysis, defect classification, and vacuum seal.',target='電漿蝕刻腔室 減少缺陷、 缺陷分析、 缺陷分類及 真空密封。',app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),begin=app.indexOf('async function recheckStoredOrdinary('),end=app.indexOf('const uploadOutputReceipts=',begin);assert.ok(begin>=0&&end>begin);
 const make=()=>{const f=boundFixture(source),section=f.doc.sections[0],u=section.units[0],job={doc:f.doc},proof=f.proof(),terms=new Map(),context={maintenanceContext:false,nativePageLines:section.units.map(x=>x.text)};let calls=0,allowed=true,overridden=false;const stages=[];
 const bindings={session:null,coverageRevision:()=>proof.revision(),pageSourceContextCurrent,revalidateOrdinaryStoredDraft,reviewedMemoryOverride:()=>overridden,modelInputForOwnedSource,renderText,translateOnDemand:async text=>{calls++;assert.equal(text,source);return target;},requestMeta:()=>null,recoverActualModelCapacity,composeSemanticChunkDraft,repairSemanticChunkDraft,canonicalMiraWipeReading,acceptsApprovedEtchText,acceptsApprovedBrandText,__MOZILLA_ENGINE__:true};
 const run=new Function(...Object.keys(bindings),app.slice(begin,end)+'return recheckStoredOrdinary;')(...Object.values(bindings));
 return {f,section,u,job,proof,terms,context,calls:()=>calls,stages,stop:()=>allowed=false,override:()=>overridden=true,run:(prior=source,coldOwnerRecovery=true,approved=false)=>run(job,section,u,0,prior,terms,context,approved,proof.token,()=>allowed,undefined,{coldOwnerRecovery,onStage:stage=>stages.push(stage)})};};
 const cold=make(),result=await cold.run();assert.equal(result.untranslated,false);assert.equal(result.text,target);assert.equal(cold.calls(),1);assert.deepEqual(cold.stages,['stored-screen-needs-repair','local-repair-start','model-request-cold','model-response','local-repair-result-current']);assert.equal(cold.section.units[1].text,source);assert.equal((await cold.run()).untranslated,true);assert.equal(cold.calls(),1);
 const warm=make();assert.equal((await warm.run(source,false)).untranslated,true);assert.equal(warm.calls(),0);assert.deepEqual(warm.stages,['stored-screen-needs-repair','local-repair-unavailable']);
 const good=make();assert.equal(await good.run(target),null);assert.equal(good.calls(),0);
 const approved=make();assert.equal(await approved.run(source,true,true),null);assert.equal(approved.calls(),0);
 const stale=make();stale.stop();assert.equal((await stale.run()).untranslated,true);assert.equal(stale.calls(),0);assert.deepEqual(stale.stages,['stored-screen-needs-repair','source-proof-held']);
 const user=make();user.override();assert.equal((await user.run()).untranslated,true);assert.equal(user.calls(),0);
});

test('all distinct stored source owners remain eligible beyond old arbitrary twelve-row limit without repeating a source owner',async()=>{
 const source='The panel is visible with the indicator.',target='面板與指示器清楚可見。',units=Array.from({length:15},(_,i)=>({text:source,orig:source,boxes:[{x:1,y:10+i*15,w:50,h:12}]})),doc={fileDigest:'a'.repeat(64),renderComparison(){},sections:[{p:1,units}]},whole=captureDocumentSourceContext(doc),revision=['exact current terms'],proof=captureImageCoverageContext(doc,1,revision,whole);let calls=0;
 assert.ok(proof);const run=ordinal=>revalidateOrdinaryStoredDraft({source,target:source,context:{maintenance:true},current:()=>true,proof:{token:proof,doc,page:1,ordinal,revision:()=>revision},repair:async()=>{calls++;return {text:target,untranslated:false};},accept:()=>true});
 for(let i=0;i<units.length;i++)assert.equal((await run(i)).text,target);
 assert.equal(calls,15);assert.equal((await run(14)).untranslated,true);assert.equal(calls,15);
});

test('exact recovered public owner uses the same current native source and four independently verified terms as a fresh source, not an unscoped model request',async()=>{
 const {readFile}=await import('node:fs/promises'),{renderText,parseGlossary}=await import('../src/core.mjs'),{defaultTerms}=await import('../src/glossary.mjs'),{applyCorroboratedPublicTerms}=await import('../src/public-excerpt-research.mjs'),{resolveScopedLexicalTerms}=await import('../src/scoped-lexical-resolution.mjs'),{trainedMozillaNativeScope}=await import('../src/trained-mozilla-product-authority.mjs'),{bindVerifiedPublicNativeTerms}=await import('../src/trained-mozilla-public-term-actions.mjs'),{requestMeta}=await import('../src/local-model-request-observation.mjs'),{modelInputForOwnedSource,composeSemanticChunkDraft,repairSemanticChunkDraft}=await import('../src/source-semantic-group.mjs'),{recoverActualModelCapacity}=await import('../src/actual-model-capacity-source.mjs'),{canonicalMiraWipeReading}=await import('../src/approved-domain-relations.mjs'),{acceptsApprovedEtchText}=await import('../src/etch-equipment-terms.mjs'),{acceptsApprovedBrandText}=await import('../src/approved-consumable-brands.mjs');
 const source='Plasma etch chamber: defect reduction, defect analysis, defect classification, and vacuum seal.',target='電漿蝕刻腔室 減少缺陷、 缺陷分析、 缺陷分類及 真空密封。',edition='1bf30f9d194cda0d8a5fc50c148cb735560b0ff50e4353f53737cfd8c7002b82';
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),begin=app.indexOf('async function recheckStoredOrdinary('),end=app.indexOf('const uploadOutputReceipts=',begin);
 const owner={orig:source,text:source,boxes:[{x:1,y:2,w:3,h:4}]},section={p:1,units:[owner]},doc={fileDigest:edition,renderComparison(){},sections:[section]},revision=['terms-current'],whole=captureDocumentSourceContext(doc),token=captureImageCoverageContext(doc,1,revision,whole);
 const defaults=parseGlossary(defaultTerms('fab')),catalogue=applyCorroboratedPublicTerms(edition,doc.sections,[]),terms=resolveScopedLexicalTerms({defaults,current:new Map(defaults),catalogue,reviewed:new Map()}).terms;
 const context={maintenanceContext:false,documentDigest:edition,sourcePage:1,nativePageLines:[source],nativePageUnits:section.units,nativeDocumentRef:doc,nativeSectionRef:section};
 const expectedRows=[{en:'defect reduction',row:31283},{en:'defect analysis',row:31264},{en:'defect classification',row:31267},{en:'vacuum seal',row:134350}],model={encodeNativeTarget:s=>Array.from(s,c=>c.codePointAt(0)),decodeNativeTarget:a=>String.fromCodePoint(...a)},native={spans:Array.from(source,(_,i)=>({start:i,end:i+1,id:i+2})),ids:Array.from(source,(_,i)=>i+2)};
 const normal=trainedMozillaNativeScope(source,requestMeta('body',{...context,nativeActiveTerms:terms},owner,'primary'));assert.deepEqual(normal.publicNativeTermWitness.rows,expectedRows);
 let observed=null,calls=0,live=true;
 const bindings={session:null,coverageRevision:()=>revision,pageSourceContextCurrent,revalidateOrdinaryStoredDraft,reviewedMemoryOverride:()=>false,modelInputForOwnedSource,renderText,requestMeta,recoverActualModelCapacity,composeSemanticChunkDraft,repairSemanticChunkDraft,canonicalMiraWipeReading,acceptsApprovedEtchText,acceptsApprovedBrandText,__MOZILLA_ENGINE__:true,translateOnDemand:async(wire,_signal,meta)=>{
  calls++;assert.equal(wire,source);observed=trainedMozillaNativeScope(wire,meta);
  if(JSON.stringify(observed?.publicNativeTermWitness?.rows)!==JSON.stringify(expectedRows))throw Object.assign(Error('actual scoped term action absent'),{code:'MOZILLA_NATIVE_SOURCE_HELD'});
  const bound=bindVerifiedPublicNativeTerms(source,native,model,observed,[],[]);assert.deepEqual(bound.actions.map(a=>a.approvedTarget),['減少缺陷','缺陷分析','缺陷分類','真空密封']);return target;
 }};
 globalThis.__MOZILLA_ENGINE__=true;globalThis.__TRAINED_MOZILLA_NATIVE__=true;
 try{
  const run=new Function(...Object.keys(bindings),app.slice(begin,end)+'return recheckStoredOrdinary;')(...Object.values(bindings));
  const result=await run({doc},section,owner,0,source,terms,context,false,token,()=>live,undefined,{coldOwnerRecovery:true});
  assert.deepEqual(observed?.publicNativeTermWitness?.rows,expectedRows);assert.equal(result.text,target);assert.equal(result.untranslated,false);assert.equal(calls,1);
  assert.equal(trainedMozillaNativeScope(source,requestMeta('restore',context,owner,'primary'))?.publicNativeTermWitness,undefined);
  live=false;assert.equal((await run({doc},section,owner,0,source,terms,context,false,token,()=>live,undefined,{coldOwnerRecovery:true})).untranslated,true);assert.equal(calls,1);
 }finally{delete globalThis.__MOZILLA_ENGINE__;delete globalThis.__TRAINED_MOZILLA_NATIVE__;}
});
