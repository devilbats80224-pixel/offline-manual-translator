import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pageCards,bodyObservation,figureObservation,assertLiveCoverage} from './novellus-whole-observation.mjs';
const pins=JSON.parse(readFileSync(new URL('./novellus-whole-source-pins.json',import.meta.url)));
const body={label:'PDF 第 1 頁',source:['Inspect the chamber after 12 s.','3'],target:['在 12 s 後檢查 Chamber。','3']};
test('unseen source has exact nine physical page and 133 row identities, no raw source/targets',()=>{
 assert.equal(pins.pages.length,9);assert.equal(pins.pages.reduce((n,x)=>n+x.units,0),133);
 assert.equal(pins.hits.length,26);assert.equal(new Set(pins.hits.map(x=>x.page+':'+x.ordinal)).size,26);
 assert.equal(pins.pages.reduce((n,p)=>n+p.rasterRegionSHAs.length,0),33);assert.ok(pins.pages.every((p,i)=>p.page===i+1&&p.vector&&p.annotationCount===0&&/^[a-f0-9]{64}$/.test(p.numericAnchorSHA)));
 assert.ok(pins.hits.every(x=>Object.keys(x).sort().join(',')==='ordinal,page,sourceSHA,targetSHA'&&/^[a-f0-9]{64}$/.test(x.sourceSHA)&&/^[a-f0-9]{64}$/.test(x.targetSHA)&&x.ordinal>=1&&x.ordinal<=pins.pages[x.page-1].units));
});
test('body position census rejects missing, duplicate, foreign, reordered and unpaired source; tracks missing/changed number separately',()=>{
 const pages=pageCards([body],{pages:1}),s={rows:body.source.map(text=>({text}))};
 const actual=bodyObservation(s,pages.get(1),[]);assert.equal(actual.bodySourceRows,2);assert.equal(actual.bodyTargetRows,2);assert.equal(actual.numericReview.length,0);assert.equal(actual.counts['exact-printed-literal'],1);
 for(const cards of [[],[body,body],[{...body,label:'PDF 第 2 頁'}],[{...body,target:['3']}],[{...body,source:['','3']}]])assert.throws(()=>pageCards(cards,{pages:1}));
 assert.throws(()=>bodyObservation(s,{...body,source:body.source.toReversed()},[]));
 const bad=bodyObservation(s,{...body,target:['在 13 s 後檢查 Chamber。','']},[]);assert.equal(bad.numericReview.length,2);assert.equal(bad.counts['missing-target'],1);assert.equal(bad.heldRows.length,2);
});
test('figure counts keep unknown independent regions and distinguish diagnostic suffix from actual OCR text',()=>{
 const inv={regionSHAs:['a'.repeat(64),'b'.repeat(64)],vector:true,annotationCount:0,annotationUnknown:false,unboundRaster:false,needsQuickScan:true};
 const card={label:'PDF 第 1 頁 · 圖片辨識待校（1 段）',source:['Focus','圖像或向量來源範圍尚未完整核對。'],target:['對焦','仍待核對來源範圍；不能視為全部翻譯完成。']};
 const v=figureObservation(pageCards([card],{image:true,pages:1}).get(1),inv);assert.equal(v.recognizedRows,1);assert.equal(v.diagnosticRows,1);assert.equal(v.rasterRegions.length,2);assert.equal(v.graphicState,'source-region-review');assert.ok(v.heldRows.every(x=>x.owner==='unverified'));
 assert.equal(figureObservation(undefined,inv).ocrCard,'not-observed');
 assert.equal(figureObservation({...card,declared:2},inv).ocrCard,'declared-count-review');
 assert.throws(()=>figureObservation({...card,source:card.source.toReversed(),target:card.target.toReversed()},inv));
 assert.throws(()=>pageCards([card,card],{image:true,pages:1}));
});
test('live actual coverage cannot silently omit body or graphic source or mint semantic/visual acceptance',()=>{
 const c={body:133,counts:{'reading-screen-clear':100,'unresolved-target':33},placementHeld:8,nativeGroupReview:0,graphicSourceUnknown:9,imageSourceUnknown:2,imageObserved:2,imageCounts:{'reading-screen-clear':1,'unresolved-target':1},imageUncertain:1,imageUntranslated:1,imageUnplaced:1,semanticAccepted:false,visualAccepted:false};
 assert.equal(assertLiveCoverage(c,133,9,4).unboundObserved,2);
 for(const bad of [{...c,body:132},{...c,graphicSourceUnknown:8},{...c,imageObserved:5},{...c,imageCounts:{}},{...c,semanticAccepted:true},{...c,visualAccepted:true},{...c,counts:{'reading-screen-clear':132,'foreign-output-row':1}}])assert.throws(()=>assertLiveCoverage(bad,133,9,4));
});

test('actual Novellus graphic workload accepts dynamic lanes and direct source crops with exact typed execution observation',async()=>{
 const {assertNovellusOCRWorkload}=await import('./novellus-whole-observation.mjs');
 const {readFileSync}=await import('node:fs');
 const pins=JSON.parse(readFileSync(new URL('./novellus-whole-source-pins.json',import.meta.url)));
 const pages=pins.pages.map((p,i)=>({page:i+1,inventory:{needsQuickScan:true,rasterCount:p.rasterRegionSHAs.length,regionSHAs:p.rasterRegionSHAs}}));
 const good={ocrLanes:2,cores:4,memory:8,finePointer:true,ocrWork:{wholeImage:9,suspectCrop:12,imageCrop:17,other:0,completed:38}};
 const result=assertNovellusOCRWorkload(good,pages);assert.equal(result.attempted,38);assert.equal(result.extraWholeImageAttempts,0);assert.equal(result.ocrLanes,2);
 const limited={...good,cores:2,ocrLanes:1};assert.equal(assertNovellusOCRWorkload(limited,pages).ocrLanes,1);
 const extra={...good,ocrWork:{...good.ocrWork,wholeImage:10,completed:38}};assert.equal(assertNovellusOCRWorkload(extra,pages).extraWholeImageAttempts,1);
 const dynamic={...good,ocrLanes:4,ocrWork:{wholeImage:0,suspectCrop:4,imageCrop:17,other:0,completed:21},memory:null,finePointer:false};assert.equal(assertNovellusOCRWorkload(dynamic,pages).ocrLanes,4);assert.equal(assertNovellusOCRWorkload(dynamic,pages).extraWholeImageAttempts,0);
 for(const change of [{ocrLanes:null},{ocrLanes:0},{ocrWork:null},{ocrWork:{...good.ocrWork,completed:39}},{ocrWork:{...good.ocrWork,completed:0}},{ocrWork:{...good.ocrWork,raw:'private'}},{ocrWork:{...good.ocrWork,imageCrop:-1}},{cores:NaN}])assert.throws(()=>assertNovellusOCRWorkload({...good,...change},pages));
 assert.throws(()=>assertNovellusOCRWorkload(good,pages.slice(1)));
 assert.throws(()=>assertNovellusOCRWorkload(good,pages.map((p,i)=>i===0?{...p,inventory:{...p.inventory,rasterCount:2}}:p)));
});
