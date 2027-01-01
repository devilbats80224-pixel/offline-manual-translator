import test from 'node:test';import assert from 'node:assert/strict';
import {conditionScreen} from '../src/whole-source-operational-screen.mjs';
const cases=[
 ['DUV photoresists cannot be used with i-line or g-line exposure tools, nor can i-line or g-line resist be used at 248nm.','DUV 光阻不可用於 i-line 或 g-line 曝光設備，i-line 或 g-line 光阻也不可用於 248nm。',['DUV 光阻可用於 i-line 或 g-line 曝光設備，i-line 或 g-line 光阻也不可用於 248nm。','DUV 光阻不可用於 i-line 或 g-line 曝光設備，i-line 或 g-line 光阻可用於 248nm。']],
 ['Note that the GCA steppers both use a 5” reticle while the ASML uses a 6” reticle; sizes cannot be interchanged.','請注意，兩台 GCA 步進曝光機都使用 5” 光罩，而 ASML 使用 6” 光罩，尺寸不可互換。',['請注意，兩台 GCA 步進曝光機都使用 6” 光罩，而 ASML 使用 5” 光罩，尺寸不可互換。','GCA 與 ASML 都使用光罩，尺寸不可互換。']],
 ['In a Focus Array test the layout is the same as in the exposure array, but each exposure has a different focus value while all die have the same dose value.','在焦點陣列測試中，配置與曝光陣列相同，但每次曝光具有不同焦點值，而所有晶粒的曝光劑量值相同。',['每次曝光具有相同焦點值，而所有晶粒的曝光劑量值相同。','每次曝光具有不同焦點值，而所有晶粒的曝光劑量值不同。']],
 ['Note that the arrays shown follow the GCA protocol, while the ASML software works somewhat differently.','圖中的陣列遵循 GCA 規則，而 ASML 軟體運作略有不同。',['圖中的陣列遵循 ASML 規則，而 GCA 軟體運作略有不同。','圖中的陣列遵循 GCA 規則，而 ASML 軟體運作相同。']],
 ['Proper use of metrology is very important and includes the use of optical microscopes, while for DUV processing the use of SEM inspection is required.','正確使用量測技術非常重要，其中包括光學顯微鏡；DUV 製程則需使用 SEM 檢查。',['正確使用量測技術非常重要，其中包括 SEM；DUV 製程則需使用光學顯微鏡檢查。','正確使用量測技術非常重要，其中包括光學顯微鏡；DUV 製程不需使用 SEM 檢查。']]
];
for(const [s,t,bads] of cases)test(s,()=>{assert.equal(conditionScreen(s,t),true);for(const bad of bads)assert.equal(conditionScreen(s,bad),false)});
test('actual while of simultaneous action still requires temporal meaning',()=>assert.equal(conditionScreen('While cleaning the chamber, inspect the seals.','清潔腔室，檢查密封件。'),false));
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import cornellHistoryRevision from '../src/current-cornell-mask-history-semantic-revision.json' with {type:'json'};
import{readRecoveredReviewedPreviewPage}from '../src/recovered-reviewed-preview.mjs';
import{readEarlyBundledDraft,readBundledCompletedVisualFrame,readVerifiedInstalledVisualArchive}from '../src/reviewed-results-pack.mjs';
test('both genuine Cornell pages recover complete native prose and retain the original 25-number array',async()=>{
 const p=packs.find(x=>x.id==='asml-cornell-stepper-training'),prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});
 for(const[page,changed]of [[4,[2,4,5,7]],[13,[3,4,6]]]){
  const q=readRecoveredReviewedPreviewPage(p,page);assert.ok(q);assert.ok(!q.body.unresolved.some(Boolean));assert.deepEqual(q.record.localCorrection.proof.changes.map(x=>x.ordinal),changed);assert.equal(q.record.localCorrection.proof.pixelsOutsideOwnersChanged,0);
  assert.ok(q.body.lines.every((s,i)=>conditionScreen(s,q.body.result[i])));assert.equal(q.images.imageReview.graphicSourceUnknown,0);
  if(page===4){assert.match(q.body.result[5],/光罩/);assert.match(q.body.result[4],/248nm/);}
  else {assert.equal(q.body.result[4],'總結');assert.deepEqual(q.record.localCorrection.nativeSource.rawNumericLiterals,['0.85','0.86','0.87','0.88','0.89','0.94','0.93','0.92','0.91','0.90','0.95','0.96','0.97','0.98','0.99','1.04','1.03','1.02','1.01','1.00','1.05','1.06','1.07','1.08','1.09']);assert.match(q.body.result[6],/SEM 檢查/);}
  const body=prior.body[page-1],image=prior.images[page-1],f=await readBundledCompletedVisualFrame(prior,page,{body,image,geometry:p.nativeSkeleton[page-1].view,current:()=>true});assert.ok(f?.current());assert.equal(f.afterSHA,q.record.afterSHA);assert.ok(readVerifiedInstalledVisualArchive(f,{page,body,image}));
 }
});
import {contextualPageDigest,createContextualReviewEntry,verifyReviewedContextualSeedPageBindings,contextualReviewPack,admitContextualReviewPack} from '../src/private-contextual-reviewed-batch.mjs';
test('actual authored nine-line Cornell paragraph and neighboring correct rows are reusable without fixed visual line-count limit',async()=>{
 const p=packs.find(x=>x.id==='asml-cornell-stepper-training'),doc={fileDigest:p.rawSHA,sections:structuredClone(p.nativeSkeleton)},section=doc.sections[3],u=section.units[2],q=readRecoveredReviewedPreviewPage(p,4);
 assert.ok(u.boxes.length>8);assert.ok(q);
 const pageSha=await contextualPageDigest(section);assert.ok(pageSha,'one long authored row must not disable every correct page relation');
 const sha=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),x=>x.toString(16).padStart(2,'0')).join('');
 const out=[];for(const i of [2,3]){const unit=section.units[i],scope='litho:document-'+p.rawSHA,e=await createContextualReviewEntry({scope,source:unit.orig,translation:q.body.result[i],association:{edition:p.rawSHA,page:4,rotation:0,pageSha,boxes:unit.boxes.map(b=>[b.x,b.y,b.w,b.h]),neighbors:[await sha(section.units[i-1].text),await sha(section.units[i+1].text)]}});assert.ok(e);const a=e.association;out.push({scope,edition:p.rawSHA,page:4,unitSha:a.unitSha,targetSha:a.targetSha,pageSha:a.pageSha,reviewSha:a.reviewSha,translation:e.translation});const pack=await contextualReviewPack([e]);assert.ok(pack);assert.equal((await admitContextualReviewPack({raw:JSON.stringify(pack),existing:[],confirm:()=>true})).length,1);}
 assert.equal((await verifyReviewedContextualSeedPageBindings(out,{doc,section})).size,2);
 u.boxes[8].x+=1;assert.equal((await verifyReviewedContextualSeedPageBindings(out,{doc,section})).size,0);
});
import {acceptedReviewedContextualSeedsForPage,readAcceptedPageAssociation} from '../src/reviewed-accepted-page-associations.mjs';
test('the actual corrected lithography archive provides native scoped seed readback, not a fab-scope or clipped fragment',async()=>{
 const p=packs.find(x=>x.id==='asml-cornell-stepper-training'),doc={fileDigest:p.rawSHA,sections:p.nativeSkeleton};
 for(const page of [4,13]){const section=doc.sections[page-1],q=readRecoveredReviewedPreviewPage(p,page),rows=acceptedReviewedContextualSeedsForPage(p.rawSHA,page);
  assert.ok(rows.length>=6&&rows.every(x=>x.scope==='litho:document-'+p.rawSHA));const linked=await verifyReviewedContextualSeedPageBindings(rows,{doc,section});assert.equal(linked.size,rows.length);
  assert.ok([...linked].some(([u])=>u.boxes.length>8));
  for(const [u,row]of linked)assert.equal(readAcceptedPageAssociation({edition:p.rawSHA,page,kind:'body',source:u.orig}).translation,row.translation);
  if(page===13){assert.equal(readAcceptedPageAssociation({edition:p.rawSHA,page,kind:'body',source:q.body.lines[6]}),null);assert.equal(readAcceptedPageAssociation({edition:p.rawSHA,page,kind:'body-group',source:'These skills will be important, and'}),null);}
 }
});
test('historical contact aligner lacks both alignment precision and compensation, not two operator prohibitions',()=>{
 const source='However, contact mask aligners could not achieve adequate alignment across wafers as they had no ability to compensate for scaling and orthogonality changes caused by processing or introduced by mask making variations.';
 const target='然而，接觸式光罩對準機無法獲得足夠的整片晶圓對準精度，因為無法補償製程造成或光罩製作差異引入的比例與正交性變化。';
 assert.equal(conditionScreen(source,target),true);
 for(const t of [target.replace('無法獲得','可以獲得'),target.replace('無法補償','可以補償'),target.replace('比例與正交性','曝光劑量')])assert.equal(conditionScreen(source,t),false);
});
test('actual Cornell history is one complete reading across the extracted Perkin / Elmer boundary',async()=>{
 const p=packs.find(x=>x.id==='asml-cornell-stepper-training'),page=1,q=readRecoveredReviewedPreviewPage(p,page);assert.ok(q);
 const row=q.rows.find(x=>x.rowId===4);assert.deepEqual(row.memberOrdinals,[4,5]);assert.match(row.source,/Perkin Elmer developed/);assert.match(row.translation,/Perkin Elmer 開發 Micralign 1:1/);assert.equal(q.body.result[5],'');assert.ok(!q.body.unresolved.some(Boolean));assert.ok(conditionScreen(row.source,row.translation));
 const g=q.record.localCorrection.nativeSource.nativeAuthoredContinuationGroups[0];assert.deepEqual(g.memberOrdinals,[4,5]);assert.equal(g.rawIndices.length,2);assert.ok(g.rawIndices.flat().every((x,i,a)=>!i||x>a[i-1]));const bad=structuredClone(p);bad.body[0].result[5]='不相符的原譯文';assert.equal(readRecoveredReviewedPreviewPage(bad,page),null);
 const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),body=prior.body[0],image=prior.images[0],f=await readBundledCompletedVisualFrame(prior,page,{body,image,geometry:p.nativeSkeleton[0].view,current:()=>true});
 assert.ok(f?.current());const revision=cornellHistoryRevision.localProofs.find(x=>x.edition===p.rawSHA&&x.page===page);assert.equal(revision.priorAfterSHA,q.record.afterSHA);assert.equal(f.afterSHA,revision.afterSHA);assert.ok(readVerifiedInstalledVisualArchive(f,{page,body,image}));assert.ok(conditionScreen(row.source,row.translation));
});
test('RPS kit cleaning heavy buildup and speciality tools reaching edge and ignitor are complementary descriptive roles',()=>{
 const source="Foamtec's specially designed RPS Kit products are tailored for cleaning heavy buildup, while their specialty tools make it easy to access the RPS edge and ignitor areas.";
 const target='Foamtec 專門設計的 RPS 清潔套組適合清除大量堆積物，專用工具可輕鬆接觸 RPS 邊緣和點火器部位。';
 assert.equal(conditionScreen(source,target),true);assert.equal(conditionScreen(source,target.replace('邊緣和點火器','入口和出口')),false);assert.equal(conditionScreen(source,target.replace('清除大量堆積物','清除少量堆積物')),false);
});
test('previous complete Cornell history remains semantically valid for alternative negative capability wording',async()=>{
 const {reviewedNativeParagraphPins}=await import('../src/reviewed-native-paragraph-pins.mjs');const p=packs.find(x=>x.id==='asml-cornell-stepper-training'),q=readRecoveredReviewedPreviewPage(p,1),row=q.rows.find(x=>x.rowId===4),pin=reviewedNativeParagraphPins.find(x=>x.edition===p.rawSHA&&x.page===1);
 assert.ok(pin);assert.match(pin.target,/未能達到晶圓各位置所需的對準精度/);assert.match(pin.target,/不具備補償.*正交性變化的能力/);
 assert.equal(conditionScreen(row.source,pin.target),true);for(const t of [pin.target.replace('未能達到','能達到'),pin.target.replace('不具備','具備'),pin.target.replace('比例及正交性','曝光劑量')])assert.equal(conditionScreen(row.source,t),false);
});
test('GDSII export loses layer names upon completed export; valid after phrasing is not a missing when condition',()=>{
 const source='When the CAD data is exported as a GDSII file any layer names will be lost, so be certain that you know which GDS layer numbers correspond to each reticle you want to make.';
 const target='CAD 資料匯出成 GDSII 檔案後，所有圖層名稱都會遺失，因此務必確認各曝光光罩對應的 GDS 圖層編號。';
 assert.equal(conditionScreen(source,target),true);
 for(const t of [target.replace('檔案後','檔案前'),target.replace('都會遺失','都會保留'),target.replace('圖層名稱','圖層編號')])assert.equal(conditionScreen(source,t),false);
});
