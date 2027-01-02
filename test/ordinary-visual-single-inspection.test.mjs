import {readFreshReviewedUISourceCells,hasCurrentFreshReviewedGraphicLiteral} from '../src/fresh-reviewed-graphic-source.mjs';
import {reviewedUISourceCellRect} from '../src/ordinary-reviewed-ui-source-visual.mjs';
import {captureCompactBodyUnresolved,readApprovedArchivedUiRoleRepairs} from '../src/ordinary-reviewed-retained-group.mjs';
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
 const code=src.slice(a,b).replace(/\bexport (?=function|const)/gu,'').replace(signature,signature+'count();');
 const mod=new Function('printedNumericInvariant','printedLiteralPolicy','translationIssues','maintenanceContext','approvedBrandTerm','acceptsApprovedBrandText','conditionScreen','readVerifiedInstalledVisualArchive','currentNativeRaisedCelsiusLiteral','projectRequiredTerminology','hasCurrentFreshReviewedGraphicLiteral','hasCurrentBundledPrintedImageLiteral','hasCurrentBundledInlineControlReading','ordinaryExactGraphicFragmentCoverage','nativeItemOwnershipForPage','sourceHash','hasCurrentReviewedCameraLiteralReading','readComparisonFigureCaption','readPublisherWaferProcessRunPair','readPublisherEquipmentUiRelation','sourceBoundPublisherSplitReading','sourceBoundPublisherHardwareCaptionContinuation','nativeRaisedDegreeGroups','captureCompactBodyUnresolved','readApprovedArchivedUiRoleRepairs','readFreshReviewedUISourceCells','reviewedUISourceCellRect','count',code+'\nreturn {ordinaryVisualPageComplete,ordinaryVisualPageEvidence,inspect:typeof inspectOrdinaryVisualPage==="function"?inspectOrdinaryVisualPage:null};')(printedNumericInvariant,printedLiteralPolicy,translationIssues,maintenanceContext,approvedBrandTerm,acceptsApprovedBrandText,conditionScreen,readVerifiedInstalledVisualArchive,currentNativeRaisedCelsiusLiteral,projectRequiredTerminology,hasCurrentFreshReviewedGraphicLiteral,hasCurrentBundledPrintedImageLiteral,hasCurrentBundledInlineControlReading,ordinaryExactGraphicFragmentCoverage,nativeItemOwnershipForPage,sourceHash,hasCurrentReviewedCameraLiteralReading,readComparisonFigureCaption,readPublisherWaferProcessRunPair,readPublisherEquipmentUiRelation,sourceBoundPublisherSplitReading,sourceBoundPublisherHardwareCaptionContinuation,nativeRaisedDegreeGroups,captureCompactBodyUnresolved,readApprovedArchivedUiRoleRepairs,readFreshReviewedUISourceCells,reviewedUISourceCellRect,()=>count++);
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

test('actual Fo14 exact mounted recovered group reading plus independently placed continuation removes only a translation-missing diagnostic, not native ownership or Save hold',async()=>{
 const {readAcceptedPageAssociation,readPositiveApprovedSense}=await import('../src/reviewed-accepted-page-associations.mjs');
 const pack=JSON.parse(await readFile(new URL('../src/public-draft-result-pack.json',import.meta.url),'utf8')),phrasePack=JSON.parse(await readFile(new URL('../src/public-technical-phrase-pack.json',import.meta.url),'utf8'));
 const edition='6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7',page=4,m=pack.find(x=>x.rawSHA===edition),section=structuredClone(m.nativeSkeleton[page-1]),body={lines:section.units.map(u=>u.orig),result:section.units.map(u=>u.orig),unresolved:section.units.map(()=>false)};
 body.unresolved[6]=body.unresolved[7]=true;
 const scope={edition,page,kind:'body-group'},source=body.lines.slice(6,8).join(' '),approved=readAcceptedPageAssociation({...scope,source}),target=approved.translation,tail=phrasePack.find(g=>g.edition===edition&&g.page===page&&g.rows[0].index===6).rows[2];body.result[8]=tail.target;
 assert.equal(approved.sourceSHA,'47d43aaf91d755164b6f454edd4dbd8528827248fa2f54c70a1251467d62b7a2');assert.equal(approved.targetSHA,'eb344c7d95f38ff6f0bc940e497a0c323bfc15546e1567911f664ea091eac711');
 const row={rowId:6,memberOrdinals:[6,7],source,translation:target,boxes:[[1,1,10,10]]},last={rowId:8,memberOrdinals:[8],source:body.lines[8],translation:tail.target,boxes:[[20,1,40,10]]},placement={page,state:'preview-only',kind:'ordinary-exact-recovered-placement',source,translation:target,previewOnly:true,saveVerified:false};
 let live=true;const frame={page,sourceSHA:edition,sourceOnly:true,saveVerified:false,canvasWidth:928,canvasHeight:1200,rows:[row,last],layout:[placement],overflow:[],current:()=>live};
 const owners={rows:section.units.map((u,i)=>({role:'native-extraction-source-items-only',sourceSHA:sourceHash(u.orig),indices:[i]}))};
 const src=await readFile(new URL('../src/ordinary-visual-completion.mjs',import.meta.url),'utf8'),start=src.indexOf('const physicalBoxes='),end=src.indexOf('export function ordinaryVisualBodyCoverage',start);assert.ok(start>=0&&end>start);
 const code=src.slice(start,end).replace(/\bexport /gu,'');
 const read=new Function('nativeItemOwnershipForPage','sourceHash','readAcceptedPageAssociation','readPositiveApprovedSense','phrasePack',code+'\nreturn readCurrentMountedRecoveredReadingOrdinals;')(s=>s===section?owners:null,sourceHash,readAcceptedPageAssociation,readPositiveApprovedSense,phrasePack);
 assert.deepEqual(read(frame,body,section),[6,7]);
 let old=last.translation;last.translation='其他';assert.deepEqual(read(frame,body,section),[]);last.translation=old;
 frame.rows.push({...row});assert.deepEqual(read(frame,body,section),[]);frame.rows.pop();
 owners.rows[7].indices=[6];assert.deepEqual(read(frame,body,section),[]);owners.rows[7].indices=[7];
 frame.layout=[];assert.deepEqual(read(frame,body,section),[]);frame.layout=[placement];
 live=false;assert.deepEqual(read(frame,body,section),[]);live=true;
 const startAll=src.indexOf('const visualNorm='),endAll=src.indexOf('export function ordinaryVisualStageEvidence',startAll),fullCode=src.slice(startAll,endAll).replace(/\bexport (?=function|const)/gu,'');
 const deps={printedNumericInvariant,printedLiteralPolicy,translationIssues,maintenanceContext,approvedBrandTerm,acceptsApprovedBrandText,conditionScreen,readVerifiedInstalledVisualArchive,currentNativeRaisedCelsiusLiteral,projectRequiredTerminology,hasCurrentFreshReviewedGraphicLiteral,hasCurrentBundledPrintedImageLiteral,hasCurrentBundledInlineControlReading,ordinaryExactGraphicFragmentCoverage,nativeItemOwnershipForPage:s=>s===section?owners:null,sourceHash,hasCurrentReviewedCameraLiteralReading,readComparisonFigureCaption,readPublisherWaferProcessRunPair,readPublisherEquipmentUiRelation,sourceBoundPublisherSplitReading,sourceBoundPublisherHardwareCaptionContinuation,nativeRaisedDegreeGroups,captureCompactBodyUnresolved,readApprovedArchivedUiRoleRepairs,readAcceptedPageAssociation,readPositiveApprovedSense,phrasePack,readFreshReviewedUISourceCells,reviewedUISourceCellRect};
 const inspect=new Function(...Object.keys(deps),fullCode+'\nreturn inspectOrdinaryVisualPage;')(...Object.values(deps)),image={lines:[],result:[]},observation=inspect({page,frame,body,image,nativeSection:section});
 assert.equal(observation.complete,false);assert.deepEqual(observation.evidence.bodyTranslationMissing,[]);assert.deepEqual(observation.evidence.retainedMountedReadingComplete,[6,7]);assert.deepEqual(observation.evidence.bodyUnresolved,[6,7]);assert.deepEqual(observation.evidence.retainedPlacementPending,[6,7]);
 assert.equal(body.unresolved[6],true);assert.equal(frame.saveVerified,false);
});
test('Fo14 p7 current exact mounted singleton matches the canonical approved phrase, never unplaced raw p6 owner',async()=>{
 const {readAcceptedPageAssociation,readPositiveApprovedSense}=await import('../src/reviewed-accepted-page-associations.mjs'),phrasePack=JSON.parse(await readFile(new URL('../src/public-technical-phrase-pack.json',import.meta.url),'utf8')),pack=JSON.parse(await readFile(new URL('../src/public-draft-result-pack.json',import.meta.url),'utf8')),edition='6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7',page=7,index=8;
 const section=structuredClone(pack.find(x=>x.rawSHA===edition).nativeSkeleton[page-1]),body={lines:section.units.map(u=>u.orig),result:section.units.map(u=>u.orig),unresolved:section.units.map((_,i)=>i===index)},source=body.lines[index],approved=readAcceptedPageAssociation({edition,page,kind:'body',source}),target=approved.translation,prior=phrasePack.find(g=>g.edition===edition&&g.page===page&&g.rows.some(r=>r.index===index));
 assert.equal(prior.rows.length,1);assert.equal(prior.rows[0].target,target);
 const row={rowId:index,memberOrdinals:[index],source,translation:target,boxes:[[1,1,10,10]]},layout={page,state:'preview-only',kind:'ordinary-exact-recovered-placement',source,translation:target,previewOnly:true,saveVerified:false};
 let live=true;const frame={page,sourceSHA:edition,sourceOnly:true,saveVerified:false,rows:[row],layout:[layout],current:()=>live},doc={fileDigest:edition,sections:Array.from({length:page},(_,i)=>i===page-1?section:null)};
 const owners={rows:section.units.map((u,i)=>({role:'native-extraction-source-items-only',sourceSHA:sourceHash(u.orig),indices:[i]}))};
 const src=await readFile(new URL('../src/ordinary-visual-completion.mjs',import.meta.url),'utf8'),a=src.indexOf('const physicalBoxes='),b=src.indexOf('export function ordinaryVisualBodyCoverage',a);
 const dependencies={nativeItemOwnershipForPage:s=>s===section?owners:null,sourceHash,readAcceptedPageAssociation,readPositiveApprovedSense,phrasePack,captureNativeItemOwnershipRowsForDocument:(d,p,is)=>d===doc&&p===page?new Map(is.map(i=>[i,{current:()=>live}])):null,printedNumericInvariant,conditionScreen,translationIssues,projectRequiredTerminology,currentRequiredReadingEquivalent:visual.currentRequiredReadingEquivalent,captureDerivedFigure:(await import('../src/current-render-generation.mjs')).captureDerivedFigure};
 const mod=new Function(...Object.keys(dependencies),src.slice(src.indexOf('function ordinaryRequiredBodyUnresolved'),src.indexOf('// No source parse is needed'))+src.slice(a,b).replace(/\bexport /gu,'')+src.slice(src.indexOf('function captureVisualInspectionCurrent'),src.indexOf('// One actual page classification'))+'\nreturn {read:readCurrentMountedRecoveredReadingOrdinals,project:typeof captureOrdinaryMountedRecoveredVisualBody==="function"?captureOrdinaryMountedRecoveredVisualBody:null};')(...Object.values(dependencies));
 assert.deepEqual(mod.read(frame,body,section),[index]);
 const opts={doc,page,frame,body,terms:new Map(),current:()=>live},projected=mod.project(opts);assert.ok(projected?.current());assert.equal(projected.effective.result[index],target);assert.equal(projected.effective.unresolved[index],false);assert.equal(body.result[index],source);assert.equal(body.unresolved[index],true);assert.equal(frame.saveVerified,false);
 assert.equal(mod.project({...opts,blocked:s=>s===source}),null);
 row.translation="4.5 靜電吸盤清潔：將 FTPEN 與 HT4580DW-1 鑽石研磨帶（Diamond ScrubBELT®）組裝後，用於清潔靜電吸盤（ESC）的邊緣。此工具組合可精準控制操作，去除 ESC 周邊的沉積物，而不損傷關鍵表面。";assert.notEqual(row.translation,target);layout.translation=row.translation;assert.equal(mod.project(opts),null);row.translation=layout.translation=target;
 frame.layout=[];assert.equal(mod.project(opts),null);frame.layout=[layout];
 frame.rows.push({...row});assert.equal(mod.project(opts),null);frame.rows.pop();
 const raw={...row,translation:source};frame.rows=[raw];frame.layout=[];assert.equal(mod.project(opts),null,'existing raw search row is not a mounted translation');frame.rows=[row];frame.layout=[layout];
 const currentProjection=mod.project(opts);assert.ok(currentProjection?.current());row.boxes[0][0]++;assert.equal(currentProjection.current(),false);row.boxes[0][0]--;assert.equal(currentProjection.current(),false);
 live=false;assert.equal(projected.current(),false);assert.equal(mod.project(opts),null);
});
test('actual Fo14 p3 mounted logical reviewed source recovery needs the matching current native token, never a new damaged raw key',async()=>{
 const {readAcceptedPageAssociation,readPositiveApprovedSense}=await import('../src/reviewed-accepted-page-associations.mjs'),phrasePack=JSON.parse(await readFile(new URL('../src/public-technical-phrase-pack.json',import.meta.url),'utf8')),pack=JSON.parse(await readFile(new URL('../src/public-draft-result-pack.json',import.meta.url),'utf8')),catalogue=JSON.parse(await readFile(new URL('../src/known-recovered-retained-reading-catalog.json',import.meta.url),'utf8')),edition='6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7',page=3,index=11;
 const section=structuredClone(pack.find(x=>x.rawSHA===edition).nativeSkeleton[page-1]),body={lines:section.units.map(u=>u.orig),result:section.units.map(u=>u.orig),unresolved:section.units.map((_,i)=>i===index)},source=body.lines[index],logical='The UltraSOLV® Sponge serves two critical functions:',pin=catalogue.records.find(r=>r[0]===edition&&r[1]===page&&r[2]===index),target=catalogue.targets[pin[5]],token={};assert.equal(sourceHash(source),pin[3]);assert.equal(sourceHash(logical),pin[4]);assert.equal(sourceHash(target),pin[5]);assert.equal(readAcceptedPageAssociation({edition,page,kind:'body',source}),null);
 const row={rowId:index,memberOrdinals:[index],source,translation:target,boxes:[[1,1,10,10]]},layout={page,state:'preview-only',kind:'ordinary-exact-recovered-placement',source,translation:target,previewOnly:true,saveVerified:false};let live=true;
 const frame={page,sourceSHA:edition,sourceOnly:true,saveVerified:false,rows:[row],layout:[layout],current:()=>live},doc={fileDigest:edition,sections:[null,null,section]},owners={rows:section.units.map((u,i)=>({role:'native-extraction-source-items-only',sourceSHA:sourceHash(u.orig),indices:[i]}))};
 const src=await readFile(new URL('../src/ordinary-visual-completion.mjs',import.meta.url),'utf8'),a=src.indexOf('const physicalBoxes='),b=src.indexOf('export function ordinaryVisualBodyCoverage',a);
 // The injected source-token verifier models the existing private API's
 // boundary. The catalogue digest and exact captured source are genuine;
 // no forged raw association is created by the effective publisher.
 const prepareExactRecoveredRetainedBodyReading=x=>x.token===token&&x.doc===doc&&x.page===page&&x.unit===section.units[index]&&x.current()&&!x.blocked(x.unit,logical)?{originalSourceSHA:pin[3],logicalSourceSHA:pin[4],source:logical,text:target,targetSHA:pin[5],sourceOnly:true,review:true,paintAuthority:false,saveAuthority:false,current:()=>live}:null;
 const deps={nativeItemOwnershipForPage:s=>s===section?owners:null,sourceHash,readAcceptedPageAssociation,readPositiveApprovedSense,phrasePack,prepareExactRecoveredRetainedBodyReading,captureNativeItemOwnershipRowsForDocument:(d,p,is)=>d===doc&&p===page?new Map(is.map(i=>[i,{current:()=>live}])):null,printedNumericInvariant,conditionScreen,translationIssues,projectRequiredTerminology,currentRequiredReadingEquivalent:visual.currentRequiredReadingEquivalent,captureDerivedFigure:(await import('../src/current-render-generation.mjs')).captureDerivedFigure};
 const mod=new Function(...Object.keys(deps),src.slice(src.indexOf('function ordinaryRequiredBodyUnresolved'),src.indexOf('// No source parse is needed'))+src.slice(a,b).replace(/\bexport /gu,'')+src.slice(src.indexOf('function captureVisualInspectionCurrent'),src.indexOf('// One actual page classification'))+'\nreturn {project:captureOrdinaryMountedRecoveredVisualBody};')(...Object.values(deps));
 const opts={doc,page,frame,body,terms:new Map(),current:()=>live,readings:[{page,ordinal:index,token}]};const p=mod.project(opts);assert.ok(p?.current());assert.equal(p.effective.result[index],target);assert.equal(p.effective.unresolved[index],false);assert.equal(body.result[index],source);assert.equal(body.unresolved[index],true);
 assert.equal(mod.project({...opts,readings:[]}),null);assert.equal(mod.project({...opts,readings:[{page,ordinal:index,token:{}}]}),null);assert.equal(mod.project({...opts,readings:[...opts.readings,...opts.readings]}),null);assert.equal(mod.project({...opts,blocked:s=>s===logical}),null);
 const old=row.translation;row.translation=layout.translation='無塵清潔海綿只有一種功能';assert.equal(mod.project(opts),null);row.translation=layout.translation=old;
 live=false;assert.equal(p.current(),false);assert.equal(mod.project(opts),null);
});
