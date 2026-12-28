import test from 'node:test';
import assert from 'node:assert/strict';
import {prepareGraphicDraftPreview,bindGraphicDraftPreview,readGraphicDraftPreview,graphicDraftExteriorScopes,exactGraphicDraftDelta,verifiedGraphicProcedureDraftCurrent,prepareGraphicDraftPreviewWithReason} from '../src/graphic-draft-preview.mjs';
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
 const sourceStart=app.indexOf('const ordinaryFigureSource='),sourceEnd=app.indexOf('const numericRepair=',sourceStart),dispatchStart=app.indexOf('const maintenance=maintenanceContext(localLines);',app.indexOf('let placement=imagePlacementDisposition(')),dispatchEnd=app.indexOf('if(draft){draftPreviewLabels.push',dispatchStart);
 assert.ok(sourceStart>0&&sourceEnd>sourceStart&&dispatchStart>sourceEnd&&dispatchEnd>dispatchStart);
 const x=label(),rawDraft={...target(),verifiedProcedure:true},tr={...rawDraft};
 const binding={x,rawDraft,tr,conflict:null,domainReading:null,approvedEquipment:null,remembered:null,cursorReading:null,lexicalLabel:null,j:{},terms:new Map(),bulkClaimOverride:()=>false,maintenanceContext:()=>true,localLines:[],trusted:null,labelBoxes:[],draftPreviewLabels:[],alternateSourceCurrent:()=>true,focus:null,data:{labels:[x]},lines:[],draftCurrent:()=>true,verifiedGraphicProcedureDraftCurrent,prepareGraphicDraftPreviewWithReason,previewReason:null};
 const invoke=b=>new Function(...Object.keys(b),app.slice(sourceStart,sourceEnd)+app.slice(dispatchStart,dispatchEnd)+'return {draft,previewReason};')(...Object.values(b));
 assert.ok(invoke(binding).draft);assert.equal(invoke({...binding,rawDraft:{...rawDraft,sourceOnlyCandidate:true},tr:{...tr,sourceOnlyCandidate:true}}).draft,null);
 assert.equal(invoke({...binding,alternateSourceCurrent:()=>false}).previewReason,"draft-current-held");let checks=0;const focus={...binding,focus:true,alternateSourceCurrent:()=>{checks++;return false;}};assert.equal(invoke(focus).previewReason,"draft-current-held");assert.equal(checks,1);assert.equal(invoke({...focus,labelBoxes:Array(24).fill({})}).previewReason,"draft-budget-held");assert.equal(checks,1);
});

test("protected preview closed rejection reason never grants source or target authority",()=>{
 const entry=label(),draft=target(),args={entry,draft,labels:[entry],ordinal:0,maintenance:true,current:()=>true};
 assert.equal(prepareGraphicDraftPreviewWithReason({...args,draft:target("清潔滾輪 6 mm")}).reason,"draft-semantic-held");
 assert.equal(prepareGraphicDraftPreviewWithReason({...args,labels:[entry,label("other")]}).reason,"draft-geometry-held");
 assert.equal(prepareGraphicDraftPreviewWithReason({...args,current:()=>false}).reason,"draft-current-held");
 assert.equal(prepareGraphicDraftPreviewWithReason(args).reason,"draft-candidate");
});
