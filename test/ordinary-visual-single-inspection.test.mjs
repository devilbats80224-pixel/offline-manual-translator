import {captureCompactBodyUnresolved} from '../src/ordinary-reviewed-retained-group.mjs';
import {readComparisonFigureCaption} from '../src/supply-labels.mjs';
import {readPublisherWaferProcessRunPair,readPublisherEquipmentUiRelation,sourceBoundPublisherSplitReading,sourceBoundPublisherHardwareCaptionContinuation} from '../src/publisher-equipment-ui-relations.mjs';
import {nativeRaisedDegreeGroups} from '../src/native-raised-degree-groups.mjs';
import {ordinaryExactGraphicFragmentCoverage} from '../src/exact-graphic-fragment-intake.mjs';
import {nativeItemOwnershipForPage} from '../src/native-item-ownership.mjs';
import {boundedSourceSHA256 as sourceHash} from '../src/bounded-source-sha.mjs';
import {hasCurrentReviewedCameraLiteralReading} from '../src/retrospective-photo-reading.mjs';
import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
import * as visual from '../src/ordinary-visual-completion.mjs';
import {printedNumericInvariant,printedLiteralPolicy} from '../src/printed-literal-policy.mjs';
import {translationIssues,maintenanceContext} from '../src/translation-quality.mjs';
import {approvedBrandTerm,acceptsApprovedBrandText} from '../src/approved-consumable-brands.mjs';
import {conditionScreen} from '../src/whole-source-operational-screen.mjs';
import {readVerifiedInstalledVisualArchive} from '../src/reviewed-results-pack.mjs';
import {currentNativeRaisedCelsiusLiteral} from '../src/native-raised-degree-groups.mjs';
import {projectRequiredTerminology} from '../src/required-chamber-terminology.mjs';
import {hasCurrentBundledPrintedImageLiteral,hasCurrentBundledInlineControlReading} from '../src/public-embedded-image-draft-reading.mjs';
const fixture=(p=1)=>{
 const body={lines:['Use part HT1732 at 15 mm.','Clean the chamber.'],result:['使用 HT1732 料件，距離 15 mm。','清潔腔室。'],unresolved:[false,false]},image={lines:['Label','Label'],result:['標籤','標籤'],unresolved:[false,false],imageReview:{uncertain:0,untranslated:0,graphicSourceUnknown:0}};
 const row=(i)=>({rowId:i,source:body.lines[i],translation:body.result[i],boxes:[[0,i*12,10,i*12+10]]}),graphic=(i)=>({page:p,state:'ocr-image-text-replaced',source:'Label',translation:'標籤',sourceBox:[10,i*12,20,i*12+10]});
 let active=true;const frame={page:p,sourceSHA:'a'.repeat(64),sourceOnly:true,saveVerified:false,canvasWidth:928,canvasHeight:1200,rotation:0,pngSHA:'b'.repeat(64),originalPNGSHA:'c'.repeat(64),rows:[row(0),row(1)],layout:[graphic(0),graphic(1)],overflow:[],current:()=>active};
 return {page:p,frame,body,image,elapsedMs:12,stages:[],retire:()=>{active=false;},restore:()=>{active=true;}};
};
test('actual source instrumentation: separate legacy callers classify twice, combined inspection once with identical numeric/figure/row observations',async()=>{
 const src=await readFile(new URL('../src/ordinary-visual-completion.mjs',import.meta.url),'utf8'),a=src.indexOf('const visualNorm='),b=src.indexOf('export function ordinaryVisualStageEvidence',a);assert.ok(a>=0&&b>a);let count=0;
 const signature=src.match(/function ordinaryVisualBlockStatus\([^\n]*\)\{/u)?.[0];assert.ok(signature);
 const code=src.slice(a,b).replace(/\bexport (?=function)/gu,'').replace(signature,signature+'count();');
 const mod=new Function('printedNumericInvariant','printedLiteralPolicy','translationIssues','maintenanceContext','approvedBrandTerm','acceptsApprovedBrandText','conditionScreen','readVerifiedInstalledVisualArchive','currentNativeRaisedCelsiusLiteral','projectRequiredTerminology','hasCurrentBundledPrintedImageLiteral','hasCurrentBundledInlineControlReading','ordinaryExactGraphicFragmentCoverage','nativeItemOwnershipForPage','sourceHash','hasCurrentReviewedCameraLiteralReading','readComparisonFigureCaption','readPublisherWaferProcessRunPair','readPublisherEquipmentUiRelation','sourceBoundPublisherSplitReading','sourceBoundPublisherHardwareCaptionContinuation','nativeRaisedDegreeGroups','captureCompactBodyUnresolved','count',code+'\nreturn {ordinaryVisualPageComplete,ordinaryVisualPageEvidence,inspect:typeof inspectOrdinaryVisualPage==="function"?inspectOrdinaryVisualPage:null};')(printedNumericInvariant,printedLiteralPolicy,translationIssues,maintenanceContext,approvedBrandTerm,acceptsApprovedBrandText,conditionScreen,readVerifiedInstalledVisualArchive,currentNativeRaisedCelsiusLiteral,projectRequiredTerminology,hasCurrentBundledPrintedImageLiteral,hasCurrentBundledInlineControlReading,ordinaryExactGraphicFragmentCoverage,nativeItemOwnershipForPage,sourceHash,hasCurrentReviewedCameraLiteralReading,readComparisonFigureCaption,readPublisherWaferProcessRunPair,readPublisherEquipmentUiRelation,sourceBoundPublisherSplitReading,sourceBoundPublisherHardwareCaptionContinuation,nativeRaisedDegreeGroups,captureCompactBodyUnresolved,()=>count++);
 const a1=fixture(),expected=mod.ordinaryVisualPageEvidence(a1.page,a1.frame,a1.body,a1.image,a1.elapsedMs,a1.stages);assert.equal(mod.ordinaryVisualPageComplete(a1.frame,a1.body,a1.image),true);assert.equal(count,2);
 assert.equal(typeof mod.inspect,'function','combined single observation needed rather than two full classifications');count=0;
 const observed=mod.inspect(a1);assert.equal(observed.complete,true);assert.deepEqual(observed.evidence,expected);assert.equal(count,1);
 for(let i=0;i<6;i++)assert.ok(observed.current());assert.equal(count,1,'current revalidation never reruns numeric/row/figure classification');
});
test('exact inspection rejects stale or changed source, target, image ownership, dimensions, frame data and ABA; independent pages remain current',()=>{
 const a=fixture(),b=fixture(2),o=visual.inspectOrdinaryVisualPage(a),other=visual.inspectOrdinaryVisualPage(b);assert.ok(o.complete&&o.current()&&other.complete&&other.current());
 for(const mutate of [x=>x.body.result[0]='使用 HT1733 料件，距離 15 mm。',x=>x.frame.rows[0].boxes[0][0]++,x=>x.image.unresolved[1]=true,x=>x.frame.layout[1].sourceBox[0]++,x=>x.frame.canvasWidth++,x=>x.frame.sourceSHA='d'.repeat(64),x=>x.frame.current=()=>true,x=>x.body.lines=x.body.lines.slice(),x=>x.frame.overflow.push({state:'unresolved'}),x=>x.frame.hiddenBodyOrdinals=[0]]){
  const v=fixture(),record=visual.inspectOrdinaryVisualPage(v);assert.ok(record.complete);mutate(v);assert.equal(record.current(),false);}
 a.frame.rows[0].boxes[0][0]++;assert.equal(o.current(),false);a.frame.rows[0].boxes[0][0]--;assert.equal(o.current(),false,'ABA never revives a rejected observation');assert.ok(other.current());
 b.retire();assert.equal(other.current(),false);b.restore();assert.equal(other.current(),false);
});
test('same current status gates remain: altered part or dimension, duplicate image owner, missing body, partial, foreign page or forged complete flag cannot count',()=>{
 for(const mutate of [x=>{x.body.result[0]=x.frame.rows[0].translation='使用 HT1733 料件，距離 15 mm。';},x=>{x.body.result[0]=x.frame.rows[0].translation='使用 HT1732 料件，距離 15 nm。';},x=>x.frame.layout[1]=x.frame.layout[0],x=>x.frame.rows.pop(),x=>x.frame.partial=true,x=>x.frame.page=2,x=>{x.frame.complete=true;x.frame.rows=[];},x=>x.retire()]){
  const a=fixture();mutate(a);assert.equal(visual.inspectOrdinaryVisualPage(a).complete,false);}
 const a=fixture();Object.defineProperty(a.frame,'rows',{get:()=>[]});assert.equal(visual.inspectOrdinaryVisualPage(a).complete,false);
 const during=fixture();during.frame.current=()=>{during.body.result[0]='偽造';return true;};assert.equal(visual.inspectOrdinaryVisualPage(during).complete,false,'mutable fake current cannot rebind source after classification');
 const bytes=fixture(),png=bytes.frame.png=new Uint8Array([1,2,3]),original=bytes.frame.originalPNG=new Uint8Array([4,5,6]);bytes.frame.current=()=>png.every((v,i)=>v===i+1)&&original.every((v,i)=>v===i+4);const sealed=visual.inspectOrdinaryVisualPage(bytes);assert.ok(sealed.complete);png[0]=9;assert.equal(sealed.current(),false);png[0]=1;assert.equal(sealed.current(),false);
});

test('equivalent current Chinese and natural line changes are accepted, date/polarity/figure ownership holds only the changed block',()=>{
 const make=(target,boxes,patch={})=>{
  const source='Confirm the date 12/23 in the table.',second='Do not change the date.',body={lines:[source,second],result:[target,patch.second??'請勿變更日期。'],unresolved:[false,false]};
  const a=[0,40,40,80],b=[50,40,90,80],sb=[5,45,20,55],tb=[55,45,70,55];
  const image={lines:['Figure 1 label','Figure 2 label'],result:['圖 1 標籤','圖 2 標籤'],unresolved:[false,false],labelBoxes:[{i:0,box:sb,figure:a},{i:1,box:tb,figure:b}],imageReview:{uncertain:0,untranslated:0,graphicSourceUnknown:0}};
  const frame={page:1,sourceSHA:'a'.repeat(64),canvasWidth:928,canvasHeight:1200,pngSHA:(patch.hash??'b').repeat(64),originalPNGSHA:'c'.repeat(64),sourceOnly:true,saveVerified:false,current:()=>true,rows:[{rowId:0,source,translation:target,boxes},{rowId:1,source:second,translation:body.result[1],boxes:[[0,25,30,35]]}],layout:[{page:1,state:'image-caption',source:image.lines[0],translation:image.result[0],sourceBox:sb,anchor:patch.wrongFigure?b:a,box:[1,82,20,89]},{page:1,state:'image-caption',source:image.lines[1],translation:image.result[1],sourceBox:tb,anchor:b,box:[51,82,70,89]}],overflow:[]};
  return visual.inspectOrdinaryVisualPage({page:1,frame,body,image});
 };
 const one=make('確認表格中的日期 12/23。',[[0,0,42,10]]),two=make('核對表內日期 12/23。',[[0,0,30,10],[0,11,18,20]],{hash:'d'});
 assert.ok(one.complete&&two.complete&&one.current()&&two.current(),'same source and equivalent current targets may have different actual output layouts/hash');
 const date=make('核對表內日期 12/24。',[[0,0,30,10]],{hash:'e'});assert.equal(date.complete,false);assert.deepEqual(date.evidence.bodyReadingHeld,[0]);assert.deepEqual(date.evidence.imagePlacementMissing,[]);
 const polarity=make('核對表內日期 12/23。',[[0,0,30,10]],{second:'變更日期。',hash:'f'});assert.equal(polarity.complete,false);assert.deepEqual(polarity.evidence.bodyReadingHeld,[1]);assert.deepEqual(polarity.evidence.imagePlacementMissing,[]);
 const figure=make('核對表內日期 12/23。',[[0,0,30,10]],{wrongFigure:true,hash:'e'});assert.equal(figure.complete,false);assert.deepEqual(figure.evidence.bodyReadingHeld,[]);assert.deepEqual(figure.evidence.imagePlacementMissing,[0]);
});
