import test from 'node:test';
import assert from 'node:assert/strict';
import {prepareGraphicDraftPreview,bindGraphicDraftPreview,readGraphicDraftPreview,graphicDraftExteriorScopes,exactGraphicDraftDelta,verifiedGraphicProcedureDraftCurrent,prepareGraphicDraftPreviewWithReason,graphicDraftInwardHostFrame,graphicDraftBindingObservation,graphicDraftPhysicalObservation} from '../src/graphic-draft-preview.mjs';
import {imagePlacementDisposition} from '../src/image-review.mjs';
const label=(text='Clean roller 5 mm')=>({kind:'label',confidence:95,text,rect:{x:10,y:10,w:40,h:15},box:[10,10,50,25],figure:[0,0,100,100]});
const target=(text='清潔滾輪 5 mm')=>({text,review:false,caution:false});
test('new exact current screen-clear graphic reading becomes private preview-only candidate, not trusted approval',()=>{
 const entry=label(),draft=target(),labels=[entry],source=entry.text;
 assert.equal(imagePlacementDisposition(entry,draft,null,0),'unverified');
 const token=prepareGraphicDraftPreview({entry,draft,labels,ordinal:0,maintenance:true,current:()=>true});assert.ok(token);
 const notes={lines:[source],result:[draft.text],unresolved:[false],labelBoxes:[]};
 assert.equal(bindGraphicDraftPreview(notes,[token]),true);assert.equal(readGraphicDraftPreview(notes).rows.length,1);assert.deepEqual(notes.labelBoxes,[]);assert.equal(readGraphicDraftPreview(JSON.parse(JSON.stringify(notes))),null);
 notes.result[0]='錯誤';assert.equal(readGraphicDraftPreview(notes),null);notes.result[0]=draft.text;assert.equal(readGraphicDraftPreview(notes),null);
});
test('unknown ownership, source/target/literal/geometry conflict and observed restore hold',()=>{
 const entry=label(),draft=target(),labels=[entry],args={entry,draft,labels,ordinal:0,maintenance:true,current:()=>true};
 assert.equal(prepareGraphicDraftPreview({...args,draft:target('清潔滾輪 6 mm')}),null);
 assert.equal(prepareGraphicDraftPreview({...args,draft:{...draft,review:true}}),null);
 assert.equal(prepareGraphicDraftPreview({...args,entry:{...entry,confidence:81}}),null);
 assert.equal(prepareGraphicDraftPreview({...args,labels:[entry,label('other')]}),null);
 let live=true;const token=prepareGraphicDraftPreview({...args,current:()=>live});assert.ok(token);live=false;
 const notes={lines:[entry.text],result:[draft.text],unresolved:[false],labelBoxes:[]};assert.equal(bindGraphicDraftPreview(notes,[token]),false);live=true;assert.equal(bindGraphicDraftPreview(notes,[token]),false);
});

test('exact actual full RGBA delta only inside owned rect, exterior unchanged',()=>{
 const before=new Uint8ClampedArray(5*5*4),after=before.slice(),region=[1,1,4,4];
 after[(2*5+2)*4]=17;assert.equal(exactGraphicDraftDelta(before,after,5,5,region),true);
 after[0]=1;assert.equal(exactGraphicDraftDelta(before,after,5,5,region),false);
 assert.equal(exactGraphicDraftDelta(before,before,5,5,region),false);
 assert.equal(graphicDraftExteriorScopes(5,5,[0,0,5,5]),null);
});

test("complete current verified procedure can use private graphics Preview only, not trusted labels or durable scope",()=>{
 const entry=label(),raw={...target(),verifiedProcedure:true},draft={...raw},labels=[entry],current=()=>verifiedGraphicProcedureDraftCurrent(entry,raw,draft,true),args={entry,draft,labels,ordinal:0,maintenance:true,current};
 assert.equal(imagePlacementDisposition(entry,draft,null,0),"unverified");
 assert.equal(current(),true);
 const token=prepareGraphicDraftPreview(args);assert.ok(token);
 const notes={lines:[entry.text],result:[draft.text],unresolved:[false],labelBoxes:[]};assert.equal(bindGraphicDraftPreview(notes,[token]),true);assert.deepEqual(notes.labelBoxes,[]);
 for(const k of ["sourceOnlyCandidate","privateReviewedSlot","pageBoundRecovery","typedOccurrenceOnly","publicTechnicalToken","nativeClosedLabelGroup","primaryOnly","review","sourceConflict","issue"]){assert.equal(verifiedGraphicProcedureDraftCurrent(entry,{...raw,[k]:true},draft,true),false);assert.equal(verifiedGraphicProcedureDraftCurrent(entry,raw,{...draft,[k]:true},true),false);}
 assert.equal(verifiedGraphicProcedureDraftCurrent(entry,raw,{...draft,text:"清潔滾輪 6 mm"},true),false);
 assert.equal(verifiedGraphicProcedureDraftCurrent({...entry,readingOnly:true},raw,draft,true),false);
 raw.text="清潔滾輪 6 mm";assert.equal(readGraphicDraftPreview(notes),null);raw.text=draft.text;assert.equal(readGraphicDraftPreview(notes),null);
});
test('actual app Preview dispatch no longer strands a clean current verified procedure behind the dictionary-only gate',async()=>{
 const {readFile}=await import('node:fs/promises'),app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const sourceStart=app.indexOf('const ordinaryFigureSource='),sourceEnd=app.indexOf('const numericRepair=',sourceStart),dispatchStart=app.indexOf('const maintenance=maintenanceContext(localLines);',app.indexOf('const placementDecision=imagePlacementDecision(')),dispatchEnd=app.indexOf('if(draft){draftPreviewLabels.push',dispatchStart);
 assert.ok(sourceStart>0&&sourceEnd>sourceStart&&dispatchStart>sourceEnd&&dispatchEnd>dispatchStart);
 const x=label(),rawDraft={...target(),verifiedProcedure:true},tr={...rawDraft};
 const binding={x,rawDraft,tr,vectorOwner:null,conflict:null,domainReading:null,approvedEquipment:null,remembered:null,cursorReading:null,lexicalLabel:null,j:{},terms:new Map(),bulkClaimOverride:()=>false,maintenanceContext:()=>true,localLines:[],trusted:null,labelBoxes:[],draftPreviewLabels:[],alternateSourceCurrent:()=>true,focus:null,data:{labels:[x]},lines:[],draftCurrent:()=>true,verifiedGraphicProcedureDraftCurrent,prepareGraphicDraftPreviewWithReason,graphicDraftInwardHostFrame,previewReason:null,graphicRepairDraft:null};
 const invoke=b=>new Function(...Object.keys(b),app.slice(sourceStart,sourceEnd)+app.slice(dispatchStart,dispatchEnd)+'return {draft,previewReason};')(...Object.values(b));
 assert.ok(invoke(binding).draft);assert.equal(invoke({...binding,rawDraft:{...rawDraft,sourceOnlyCandidate:true},tr:{...tr,sourceOnlyCandidate:true}}).draft,null);
 assert.equal(invoke({...binding,alternateSourceCurrent:()=>false}).previewReason,"draft-current-held");let checks=0;const focus={...binding,focus:true,alternateSourceCurrent:()=>{checks++;return false;}};assert.equal(invoke(focus).previewReason,"draft-current-held");assert.equal(checks,1);assert.equal(invoke({...focus,labelBoxes:Array(30).fill({})}).previewReason,"draft-current-held");assert.equal(checks,2);assert.ok(invoke({...binding,labelBoxes:Array(30).fill({})}).draft);
});

test("protected preview closed rejection reason never grants source or target authority",()=>{
 const entry=label(),draft=target(),args={entry,draft,labels:[entry],ordinal:0,maintenance:true,current:()=>true};
 assert.equal(prepareGraphicDraftPreviewWithReason({...args,draft:target("清潔滾輪 6 mm")}).reason,"draft-semantic-held");
 assert.equal(prepareGraphicDraftPreviewWithReason({...args,labels:[entry,label("other")]}).reason,"draft-geometry-held");
 assert.equal(prepareGraphicDraftPreviewWithReason({...args,current:()=>false}).reason,"draft-current-held");
 assert.equal(prepareGraphicDraftPreviewWithReason(args).reason,"draft-candidate");
});

test("fresh local image target repair survives normal committed OCR completion but not stale/cancelled source",async()=>{
 const {tryTargetRepair,recordImageCoverage,captureImageCoverageContext}=await import("../src/upload-coverage.mjs"),{printedNumericInvariant}=await import("../src/printed-literal-policy.mjs");
 const entry=label(),source=entry.text,prior={text:source,untranslated:true,caution:false},target="清潔滾輪 5 mm",labels=[entry];let transient=true,durable=true;
 const input={source,draft:prior,maintenance:true,eligible:true,current:()=>transient,alternate:async()=>({text:target,issue:"native-image-reading-draft"}),accept:text=>printedNumericInvariant(source,text).exact};
 const native={p:1,units:[{text:"Clean panel",orig:"Clean panel",x:1,y:2,w:3,h:4,boxes:[{x:1,y:2,w:3,h:4}]}]},doc={fileDigest:"current-source",sections:[native],scanIllustrations(){}},revision=["terms","correction bytes"],context=captureImageCoverageContext(doc,1,revision);
 const owner={entry,labels,ordinal:0,durableCurrent:()=>durable,doc,page:1,context,outputOrdinal:0},ordinary=await tryTargetRepair(input),repaired=await tryTargetRepair({...input,previewGraphicRepair:owner});
 assert.equal(repaired.text,target);assert.equal(repaired.review,true);assert.equal(repaired.issue,"native-image-reading-draft");
 const args={entry,draft:{...repaired},labels,ordinal:0,maintenance:true,current:()=>durable};
 assert.equal(prepareGraphicDraftPreview(args),null);assert.equal(prepareGraphicDraftPreview({...args,repairDraft:ordinary}),null);
 const token=prepareGraphicDraftPreview({...args,repairDraft:repaired});assert.ok(token);
 const makeNotes=()=>({label:"PDF 第 1 頁 · 圖片辨識待校（1 段）",lines:[source],result:[target],unresolved:[false],labelBoxes:[],imageReview:{images:1,labels:1,uncertain:0,untranslated:0}});
 const commit=(notes,repairDraft,owner)=>recordImageCoverage(doc,1,notes,[{ordinal:0,source,target,ownerBound:true,placement:"preview-draft-candidate",unresolved:false}],{context,revision,diagnostics:{empty:null,uncertainRows:0,sourceHeld:0,untranslated:0},graphicRepairCommits:[{repairDraft,entry:owner.entry,labels:owner.labels,ordinal:0}]});
 const notes=makeNotes();assert.equal(bindGraphicDraftPreview(notes,[token]),false,"not yet actual committed image ledger");
 assert.equal(prepareGraphicDraftPreview({...args,ordinal:1,repairDraft:repaired}),null);
 const foreignDoc={...doc,sections:[{...native}]},foreignContext=captureImageCoverageContext(foreignDoc,1,revision),foreignNote=makeNotes();
 const row={ordinal:0,source,target,ownerBound:true,placement:"preview-draft-candidate",unresolved:false};
 const comm={repairDraft:repaired,entry,labels,ordinal:0};
 assert.equal(recordImageCoverage(foreignDoc,1,foreignNote,[row],{context:foreignContext,revision,diagnostics:{empty:null,uncertainRows:0,sourceHeld:0,untranslated:0},graphicRepairCommits:[comm]}),true);
 assert.equal(bindGraphicDraftPreview(foreignNote,[token]),false);
 const wrong=makeNotes();wrong.lines.unshift("Other label");wrong.result.unshift("其他標籤");wrong.unresolved.unshift(false);wrong.imageReview.labels=2;
 const wrongRows=[{ordinal:0,source:"Other label",target:"其他標籤",ownerBound:false,placement:"reading-only",unresolved:false},{...row,ordinal:1}];
 assert.equal(recordImageCoverage(doc,1,wrong,wrongRows,{context,revision,diagnostics:{empty:null,uncertainRows:0,sourceHeld:0,untranslated:0},graphicRepairCommits:[{...comm,ordinal:1}]}),true);
 assert.equal(bindGraphicDraftPreview(wrong,[token]),false);
 assert.equal(commit(notes,repaired,owner),true);assert.equal(bindGraphicDraftPreview(notes,[token]),true);assert.deepEqual(notes.labelBoxes,[]);
 transient=false;assert.ok(readGraphicDraftPreview(notes),"normal transient OCR finally is not source staleness");
 assert.equal(prepareGraphicDraftPreview({...args,repairDraft:repaired,draft:{...args.draft,text:"清潔滾輪 6 mm"}}),null);
 assert.equal(prepareGraphicDraftPreview({...args,repairDraft:{...repaired}}),null);const foreign=label(source);foreign.box=[12,12,52,27];assert.equal(prepareGraphicDraftPreview({...args,entry:foreign,labels:[foreign],repairDraft:repaired}),null);assert.equal(prepareGraphicDraftPreview({...args,labels:[entry],repairDraft:repaired}),null);
 const other=makeNotes(),otherToken=prepareGraphicDraftPreview({...args,repairDraft:repaired});assert.ok(otherToken);assert.equal(bindGraphicDraftPreview(other,[otherToken]),false,"same text cannot transfer to another section");
 durable=false;assert.equal(readGraphicDraftPreview(notes),null);durable=true;assert.equal(readGraphicDraftPreview(notes),null);
 // A successful reading alone does not survive cancellation before ledger commit.
 transient=true;const cancelled=await tryTargetRepair({...input,previewGraphicRepair:owner}),ct=prepareGraphicDraftPreview({...args,draft:{...cancelled},repairDraft:cancelled});assert.ok(ct);
 transient=false;const cn=makeNotes();assert.equal(commit(cn,cancelled,owner),true);assert.equal(bindGraphicDraftPreview(cn,[ct]),false);transient=true;assert.equal(bindGraphicDraftPreview(cn,[ct]),false);
 // Same-value owner geometry replacement during the actual awaited repair is
 // not the initially captured source and cannot mint Preview provenance.
 const replaced=label(source),replacementLabels=[replaced],replacementOwner={entry:replaced,labels:replacementLabels,ordinal:0,durableCurrent:()=>durable,doc,page:1,context,outputOrdinal:0};
 const rr=await tryTargetRepair({...input,previewGraphicRepair:replacementOwner,alternate:async()=>{replaced.box=replaced.box.slice();return {text:target,issue:"native-image-reading-draft"};}});
 assert.equal(rr.text,target);assert.equal(prepareGraphicDraftPreview({entry:replaced,labels:replacementLabels,draft:{...rr},repairDraft:rr,ordinal:0,maintenance:true,current:()=>durable}),null);
});

test("current graphic preferred margin adapts only inside actual owner and adjacent observed text",()=>{
 const entry=label(),draft=target();entry.figure=[9,9,100,100];
 const next=label("Adjacent label");next.box=[51,10,91,25];next.rect={x:51,y:10,w:40,h:15};
 const args={entry,draft,labels:[entry,next],ordinal:0,maintenance:true,current:()=>true};
 const token=prepareGraphicDraftPreview(args);assert.ok(token);assert.deepEqual(token.frame,[9,9,51,26.6]);
 const notes={lines:[entry.text],result:[draft.text],unresolved:[false],labelBoxes:[]};
 assert.equal(bindGraphicDraftPreview(notes,[token]),true);assert.deepEqual(readGraphicDraftPreview(notes).rows[0].frame,token.frame);
 next.rect.x=49;assert.equal(readGraphicDraftPreview(notes),null);next.rect.x=51;assert.equal(readGraphicDraftPreview(notes),null);
 assert.equal(prepareGraphicDraftPreview({...args,labels:[entry,{...next,rect:undefined}]}),null);
 assert.equal(prepareGraphicDraftPreview({...args,labels:[entry,{...next,box:[49,10,91,25]}]}),null);
});

test("actual host pixel frame cannot paint a straddling owner pixel or clip recognized source",()=>{
 const view={scale:1.5,rotation:0,convertToViewportPoint:(x,y)=>[x*1.5,(100-y)*1.5],convertToPdfPoint:(x,y)=>[x/1.5,100-y/1.5]};
 const actual=graphicDraftInwardHostFrame([10.1,10.1,50.9,25.9],[11,11,50,25],view);assert.ok(actual);assert.deepEqual(actual.pixel,[16,112,76,134]);
 assert.equal(graphicDraftInwardHostFrame([10.1,10.1,50.9,25.9],[10.15,11,50,25],view),null);
 assert.equal(graphicDraftInwardHostFrame([10.1,10.1,50.9,25.9],[11,11,50,25],{...view,rotation:90}),null);
});

test("actual graphic bind/lease and physical refusal observation grants no new authority",()=>{
 const entry=label(),draft=target(),token=prepareGraphicDraftPreview({entry,draft,labels:[entry],ordinal:2,maintenance:true,current:()=>true});
 const bad={lines:["other"],result:["其他"],unresolved:[false]};assert.equal(bindGraphicDraftPreview(bad,[token]),false);
 assert.deepEqual(graphicDraftBindingObservation(bad),{ordinals:[3],binding:"held",lease:"not-current"});
 const notes={lines:["a","b",entry.text],result:["甲","乙",draft.text],unresolved:[false,false,false],labelBoxes:[]};
 assert.equal(bindGraphicDraftPreview(notes,[token]),true);
 const lease=readGraphicDraftPreview(notes),binding=graphicDraftBindingObservation(notes,lease);
 assert.deepEqual(binding,{ordinals:[3],binding:"bound",lease:"current"});
 assert.equal(graphicDraftPhysicalObservation(binding,[{ordinal:4,reason:"placed"}]),null);
 assert.equal(graphicDraftPhysicalObservation(graphicDraftBindingObservation(notes),[{ordinal:3,reason:"placed"}]),null);
 assert.deepEqual(graphicDraftPhysicalObservation(binding,[{ordinal:3,reason:"flat-backdrop",backdrop:"edge",outer:"held"}]),{ordinals:[3],binding:"bound",lease:"current",attempts:[{ordinal:3,reason:"flat-backdrop",backdrop:"edge",outer:"held",conflictingStamp:false}],observationalOnly:true});
 assert.equal(graphicDraftBindingObservation({...notes},lease),null);
 const painted={ordinal:3,reason:"placed",sourceMask:{kind:"raster",mode:"varied",pixels:17}};
 const measured=graphicDraftPhysicalObservation(binding,[painted]);assert.deepEqual(measured.attempts[0].sourceMask,painted.sourceMask);
 assert.equal(graphicDraftPhysicalObservation(binding,[{...painted,reason:"flat-backdrop"}]).attempts[0].sourceMask,undefined);
 assert.equal(graphicDraftPhysicalObservation(binding,[{...painted,sourceMask:{...painted.sourceMask,kind:"foreign"}}]).attempts[0].sourceMask,undefined);
});

test("word geometry from exact current OCR projects within selected graphic source",()=>{
 const entry=label(),draft=target();entry.sourceWordRects=Object.freeze([Object.freeze([10,10,28,25]),Object.freeze([30,10,50,25])]);
 const args={entry,draft,labels:[entry],ordinal:0,maintenance:true,current:()=>true},token=prepareGraphicDraftPreview(args);assert.ok(token);assert.deepEqual(token.words,[[10,10,28,25],[30,10,50,25]]);
 const notes={lines:[entry.text],result:[draft.text],unresolved:[false],labelBoxes:[]};assert.equal(bindGraphicDraftPreview(notes,[token]),true);
 entry.sourceWordRects=entry.sourceWordRects.slice();assert.equal(readGraphicDraftPreview(notes),null);
});

test('current trusted exact label reuses physical preview owner, retains independent legacy label and rejects foreign trusted proof',()=>{
 const box=[12,12,45,24],figure=[0,0,70,60],entry={kind:'label',text:'Roller',confidence:96,box,figure,rect:{x:12,y:36,w:33,h:12}},labels=[entry],draft={text:'滾輪',review:true},trusted={i:0,box,figure};
 let live=true;const args={entry,draft,labels,ordinal:0,maintenance:[],current:()=>live,trustedPreview:{row:trusted,target:'滾輪'}};
 const r=prepareGraphicDraftPreviewWithReason(args);assert.ok(r.token);assert.equal(r.reason,'draft-candidate');
 const section={lines:['Roller'],result:['滾輪'],unresolved:[false],labelBoxes:[trusted]};
 assert.equal(bindGraphicDraftPreview(section,[r.token]),true);assert.equal(section.labelBoxes[0],trusted);
 const proof=readGraphicDraftPreview(section);assert.ok(proof.current());assert.equal(proof.rows.length,1);assert.equal(proof.rows[0].i,0);
 live=false;assert.equal(proof.current(),false);live=true;assert.equal(proof.current(),false);
 assert.equal(prepareGraphicDraftPreviewWithReason({...args,trustedPreview:{row:trusted,target:'轉輪'}}).token,null);
 const other={i:0,box:box.slice(),figure:figure.slice()};assert.equal(prepareGraphicDraftPreviewWithReason({...args,trustedPreview:{row:other,target:'滾輪'}}).token,null);
 const second=prepareGraphicDraftPreviewWithReason(args).token;assert.ok(second);
 assert.equal(bindGraphicDraftPreview({...section,labelBoxes:[other]},[second]),false);
});

import {captureVectorGraphicOwner,readVectorGraphicOwner,sealVectorGraphicOwners,readVectorGraphicSourceReason} from '../src/graphic-vector-ocr-owner.mjs';
import {graphicSourceBinding} from '../src/source-graphic-inventory.mjs';

test('genuine current vector OCR words have distinct private source owner, no fake raster or Save label',()=>{
 const view={rotation:0,scale:1,viewBox:[0,0,120,100],transform:[1,0,0,-1,0,100],convertToPdfPoint:(x,y)=>[x,100-y]},inventory={vector:true,unboundRaster:false},section={p:1,units:[],view},binding=graphicSourceBinding(section,inventory),geometry={inventory},doc={sections:[section]};
 const entry={kind:'label',confidence:96,text:'Roller',rect:{x:10,y:20,w:35,h:12},box:[10,68,45,80],sourceWordRects:[[10,20,45,32]]},textRegions=[{x:60,y:20,w:20,h:12}],imageRegions=[{x:70,y:60,w:30,h:30}];let current=true;
 const args={doc,page:1,section,binding,inventory,geometry,view,textRegions,imageRegions,current:()=>current};
 const owner=captureVectorGraphicOwner(entry,args);assert.ok(owner&&owner.previewOnly&&!owner.paintAuthority);assert.equal(entry.figure,undefined);
 const draft={text:'滾輪',review:false,caution:false},labels=[entry];assert.equal(readVectorGraphicOwner(entry),null);assert.equal(sealVectorGraphicOwners(doc,1,labels),true);assert.equal(readVectorGraphicOwner(entry,{doc:{sections:[section]},page:1,labels}),null);assert.equal(readVectorGraphicOwner(entry,{doc,page:1,labels:[entry]}),null);const token=prepareGraphicDraftPreview({entry,draft,labels,ordinal:0,maintenance:true,current:()=>current});assert.ok(token);
 const notes={lines:[entry.text],result:[draft.text],unresolved:[false],labelBoxes:[]};assert.equal(bindGraphicDraftPreview(notes,[token]),true);
 assert.equal(readGraphicDraftPreview(notes).rows[0].sourceKind,'vector');assert.deepEqual(notes.labelBoxes,[]);
 const oldConverter=view.convertToPdfPoint;let getterCalls=0;Object.defineProperty(view,"convertToPdfPoint",{configurable:true,get(){getterCalls++;return oldConverter;}});assert.equal(readVectorGraphicOwner(entry),null);assert.equal(getterCalls,0);Object.defineProperty(view,"convertToPdfPoint",{configurable:true,writable:true,value:oldConverter});assert.equal(readVectorGraphicOwner(entry),null);assert.equal(readGraphicDraftPreview(notes),null);
 const other={...entry},otherLabels=[other];assert.ok(captureVectorGraphicOwner(other,args));assert.equal(sealVectorGraphicOwners(doc,1,otherLabels),true);view.transform[4]=1;assert.equal(readVectorGraphicOwner(other),null);view.transform[4]=0;assert.equal(readVectorGraphicOwner(other),null);
 const third={...entry},thirdLabels=[third];assert.ok(captureVectorGraphicOwner(third,args));assert.equal(sealVectorGraphicOwners(doc,1,thirdLabels),true);current=false;assert.equal(readVectorGraphicOwner(third),null);current=true;assert.equal(readVectorGraphicOwner(third),null);
 const foreign={...entry};assert.equal(captureVectorGraphicOwner(foreign,{...args,textRegions:[{x:10,y:20,w:1,h:1}]}),null);assert.equal(readVectorGraphicSourceReason(foreign),'vector-native-overlap');
 const missing={...entry,sourceWordRects:[]};assert.equal(captureVectorGraphicOwner(missing,args),null);assert.equal(readVectorGraphicSourceReason(missing),'vector-word-held');
 const raster={...entry};assert.equal(captureVectorGraphicOwner(raster,{...args,imageRegions:[{x:10,y:20,w:1,h:1}]}),null);assert.equal(readVectorGraphicSourceReason(raster),'vector-raster-overlap');
 const low={...entry,confidence:78};assert.equal(captureVectorGraphicOwner(low,args),null);assert.equal(readVectorGraphicSourceReason(low),'vector-confidence-held');

});
test('legacy trusted row can coexist with independent current screen-clean target, not advisory unverified alternate',()=>{
 const box=[12,12,45,24],figure=[0,0,70,60],entry={kind:'label',text:'Roller',confidence:96,box,figure,rect:{x:12,y:36,w:33,h:12}},labels=[entry],draft={text:'滾輪',review:false},row={i:0,box,figure};
 const args={entry,draft,labels,ordinal:0,maintenance:true,current:()=>true,trustedPreview:{row,target:'轉輪',allowCurrentScreenDraft:true}};
 assert.equal(prepareGraphicDraftPreview({...args,trustedPreview:{row,target:'轉輪'}}),null);
 const token=prepareGraphicDraftPreview(args);assert.ok(token);
 const note={lines:['Roller'],result:['滾輪'],unresolved:[false],labelBoxes:[row]};assert.ok(bindGraphicDraftPreview(note,[token]));assert.equal(note.labelBoxes[0],row);
 assert.equal(prepareGraphicDraftPreview({...args,draft:{...draft,review:true}}),null);
 assert.equal(prepareGraphicDraftPreview({...args,draft:{...draft,sourceConflict:true}}),null);
});

test('actual trusted candidate dispatch reports precise first reason and attempts independently screen-clean target',async()=>{
 const {readFile}=await import('node:fs/promises'),app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),start=app.indexOf("if(placement==='candidate'){"),end=app.indexOf("\n          else{\n           // Novel current",start);assert.ok(start>0&&end>start);
 const x=label('Roller'),tr={text:'滾輪',review:false},doc={},stamp={};
 const run=extra=>{const bind={placement:'candidate',previewReason:'not-attempted',x,tr,trusted:'轉輪',lines:[],labelBoxes:[],draftPreviewLabels:[],focus:false,alternateSourceCurrent:()=>true,j:{doc},coverageDoc:doc,stamp,index:1,activeGlossary:()=>stamp,pageSourceContextCurrent:()=>true,coverageContext:null,coverageRevision:()=>null,ocrSourceContextCurrent:()=>true,ocrContext:null,data:{labels:[x]},maintenanceContext:()=>true,localLines:[],prepareGraphicDraftPreviewWithReason,...extra};return new Function(...Object.keys(bind),app.slice(start,end)+'return {previewReason,placement,labelBoxes,draftPreviewLabels};')(...Object.values(bind));};
 const ready=run({});assert.equal(ready.placement,'preview-draft-candidate');assert.equal(ready.previewReason,'draft-candidate');assert.equal(ready.labelBoxes.length,1);assert.equal(ready.draftPreviewLabels.length,1);
 const previous=Array.from({length:32},(_,i)=>({i}));const beyond=run({labelBoxes:previous.slice(),lines:Array(32).fill('old')});assert.equal(beyond.previewReason,'draft-candidate');assert.equal(beyond.labelBoxes.length,33);
 assert.equal(run({focus:true}).previewReason,'draft-role-held');assert.equal(run({trusted:{}}).previewReason,'draft-trusted-kind-held');assert.equal(run({alternateSourceCurrent:()=>false}).previewReason,'draft-current-held');assert.equal(run({tr:{...tr,review:true}}).previewReason,'draft-trusted-current-target-held');
});

test('actual in-place raster branch routes wide current labels to measured source masks, not fixed flat geometry',async()=>{
 const {readFile}=await import('node:fs/promises'),src=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const start=src.indexOf('const outsideLegacyFlatSize='),end=src.indexOf('const nativePageLines=',start);
 assert.ok(start>0&&end>start);
 const gate=new Function('source','translation','sourceKind','w','h','draftCurrent','reject','exactSourceFragment',src.slice(start,end)+'return {measuredDraftSize};');
 const args=['DEGAS HEATER','除氣加熱器','raster',200,22],reject=reason=>({reason});
 assert.deepEqual(gate(...args,null,reject),{measuredDraftSize:false});
 assert.deepEqual(gate('DEGAS HEATER','除氣加熱器','raster',0,22,()=>true,reject),{reason:'flat-source-size'});
 assert.deepEqual(gate(...args,()=>true,reject),{measuredDraftSize:true});
 assert.deepEqual(gate(...args.slice(0,4),29,()=>true,reject),{measuredDraftSize:true});
 assert.deepEqual(gate('DEGAS HEATER','除氣\n加熱器','raster',200,22,()=>true,reject),{reason:'flat-source-size'});
 const route=src.match(/if\(!expanded&&draftCurrent&&\(measuredDraftSize[^\n]+\)\)\{/u)?.[0];
 assert.ok(route,'actual measured branch must directly use the tight source mask path');
 assert.match(src,/const highPlane=maskFor\(context,pv,\[x,y,X0,Y0\]\),hostPlane=maskFor\(sourceCanvas\.getContext\('2d',\{willReadFrequently:true\}\),canvasViewport,region\)/u);
 assert.match(src,/const masks=reused\?null:proveOwnedGraphicMaskPair\(\{high:highPlane,host:hostPlane,sourceBox:box,wordBoxes:draftWords,frameBox:rect,current:pairCurrent\}\)/u);
 assert.match(src,/const high=masks\?\{\.\.\.masks\.high,current:highPlane\.current\}:null,host=masks\?\{\.\.\.masks\.host,current:hostPlane\.current\}:null/u);
 assert.match(src,/graphicOwnerReuse\.read\(\{key:graphicKey,region,high:highPlane\.args\.pixels,current:pairCurrent,after:ownerTarget\.canvas\}\)/u);
 assert.match(src,/reused\?reused\.rebind\(tx,durable\):captureNativeVectorPriorOwner/u);
 assert.match(src,/composeOwnedTightGraphicTarget\(\{host:host.value,translation/u);
 assert.match(src,/if\(!reused&&!composed\|\|!sourceCurrent\(\)\)return reject\('flat-tight-target-held'\)/u);
});

 test('actual screened natural reading retains review-only provenance and can enter exact graphic preview',async()=>{
 const {renderText,readScreenedWholeDraft}=await import('../src/core.mjs');
 const source='Green indicator at 5 mm',entry=label(source),labels=[entry];let calls=0;
 const raw=await renderText(source,new Map(),async s=>{calls++;assert.equal(s,source);return '綠色指示燈位於 5 mm';},{authoredWholeSource:true});
 assert.equal(calls,1);assert.equal(raw.review,true);assert.equal(raw.untranslated,false);assert.equal(raw.verifiedProcedure,false);assert.equal(raw.retryKind,'whole-source-reading-primary');
 const draft={...raw};assert.equal(readScreenedWholeDraft(raw,draft,source),true);
 const args={entry,draft,labels,ordinal:0,maintenance:true,current:()=>true};
 assert.equal(prepareGraphicDraftPreview(args),null);assert.equal(prepareGraphicDraftPreview({...args,screenedDraft:{...raw}}),null);
 assert.equal(prepareGraphicDraftPreview({...args,draft:{...draft,text:'綠色指示燈位於 6 mm'},screenedDraft:raw}),null);
 const token=prepareGraphicDraftPreview({...args,screenedDraft:raw});assert.ok(token);
 const notes={lines:[source],result:[draft.text],unresolved:[false],labelBoxes:[]};assert.equal(bindGraphicDraftPreview(notes,[token]),true);assert.equal(readGraphicDraftPreview(notes).rows.length,1);assert.deepEqual(notes.labelBoxes,[]);
 raw.text='錯誤';assert.equal(readGraphicDraftPreview(notes),null);raw.text=draft.text;assert.equal(readGraphicDraftPreview(notes),null);
 });

test('current raster label with dense upright source glyphs reaches the existing dual owned mask, never a foreign stroke',async()=>{
 const {readFile}=await import('node:fs/promises'),review=await import('../src/ocr-flat-label-layout.mjs'),layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const start=layout.indexOf('if(!expanded&&draftCurrent&&(measuredDraftSize'),end=layout.indexOf('{',start),predicate=layout.slice(start+3,end).trim().slice(0,-1);
 assert.ok(start>0&&end>start);
 const W=48,H=20,pixels=new Uint8ClampedArray(W*H*4).fill(255),put=(x,y)=>pixels.set([0,0,0,255],(y*W+x)*4);
 for(const x of [8,16,24,32])for(let y=3;y<17;y++)for(let i=0;i<3;i++)put(x+i,y);
 let low;const colors=review.ocrFlatLabelBackdrop(pixels,W,H,x=>low=x);assert.equal(colors,null);assert.equal(low,'ink-density-or-contrast');
 const values={expanded:false,draftCurrent:()=>true,measuredDraftSize:false,sourceKind:'raster',colors,lowReason:low,occludedRaster:false,redVectorCandidates:[],previousCaptionOverlap:false,draftWords:[[6,3,42,17]]};
 const route=v=>new Function(...Object.keys(v),'return '+predicate)(...Object.values(v));
 assert.equal(Boolean(route(values)),true);assert.equal(Boolean(route({...values,draftCurrent:null})),false);assert.equal(Boolean(route({...values,draftWords:[]})),false);assert.equal(Boolean(route({...values,sourceKind:'unknown'})),false);
 const args={pixels,width:W,height:H,frame:[0,0,W,H],source:[6,3,42,17],words:[[6,3,42,17]]};
 const pair=()=>review.proveOwnedGraphicMaskPair({high:{args},host:{args},current:()=>true});assert.equal(pair().high.value.count,168);assert.equal(pair().host.value.count,168);
 put(8,2);assert.equal(pair().high.refusal,'connected-foreign');assert.equal(pair().host.value,null);assert.equal(review.proveOwnedGraphicMaskPair({high:{args},host:{args},current:()=>false}),null);
});

test('current independent graphic owner candidates are retained beyond 24 in bounded cohorts, with unchanged stale and foreign rejection',()=>{
 const notes={lines:[],result:[],unresolved:[],labelBoxes:[]},tokens=[];let live=true;
 for(let i=0;i<51;i++){const entry=label(),draft=target();entry.box=[i*120+10,10,i*120+50,25];entry.figure=[i*120,0,i*120+100,100];
  const token=prepareGraphicDraftPreview({entry,draft,labels:[entry],ordinal:i,maintenance:true,current:()=>live});assert.ok(token);tokens.push(token);notes.lines.push(entry.text);notes.result.push(draft.text);notes.unresolved.push(false);}
 assert.equal(bindGraphicDraftPreview({...notes},[...tokens,tokens[0]]),false);
 assert.equal(bindGraphicDraftPreview(notes,tokens),true);const lease=readGraphicDraftPreview(notes);assert.equal(lease.rows.length,51);assert.deepEqual(lease.cohorts.map(c=>c.length),[24,24,3]);
 assert.deepEqual(lease.cohorts.flat(),lease.rows);assert.ok(lease.cohorts.every(Object.isFrozen));
 const observation=graphicDraftBindingObservation(notes,lease);assert.equal(observation.ordinals.length,51);assert.equal(graphicDraftPhysicalObservation(observation,[{ordinal:51,reason:'placed'}]).attempts[0].ordinal,51);
 assert.equal(graphicDraftPhysicalObservation(observation,[{ordinal:52,reason:'placed'}]),null);
 notes.result[50]='錯誤';assert.equal(lease.current(),false);notes.result[50]='清潔滾輪 5 mm';assert.equal(lease.current(),false);
});

test('a whole dense original label can enter independent measured geometry without character or candidate count gates',()=>{
 const source='Clean the roller and inspect the entire surface for any remaining particles before continuing.',text='清潔滾輪並檢查整個表面是否有殘留微粒，再繼續操作。';
 const entry=label(source),draft=target(text),args={entry,draft,labels:[entry],ordinal:0,maintenance:true,current:()=>true};
 assert.ok(source.length>85);assert.ok(prepareGraphicDraftPreview(args));
 assert.equal(prepareGraphicDraftPreview({...args,labels:[entry,label('foreign')]}),null);
});
