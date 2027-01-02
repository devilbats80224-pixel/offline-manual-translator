import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {currentFo13FigureBodyRepairs,currentFo13FigureWholeSource,isAuditOnlyIncompleteFo13FigureFrame,fo13FigureEdition} from '../src/current-fo13-figure-source.mjs';
import {readAcceptedPageAssociation,readPositiveApprovedSense} from '../src/reviewed-accepted-page-associations.mjs';
import {hasCurrentClosedNativeWholeRecipe} from '../src/public-reconstructed-body-reading.mjs';
test('exact native archived Fig6 continuation and distinct Fig4 labels, old false-complete frame is audit only',()=>{
 const d=new URL('../src/',import.meta.url),name=readdirSync(d).find(n=>n.startsWith('public-draft-first-preview-plbdpk'));
 const f=JSON.parse(readFileSync(new URL(name,d))).find(r=>r.page===3),hash=createHash('sha256').update(JSON.stringify(f)).digest('hex'),r=f.rows.filter(q=>[11,12,14].includes(q.rowId)),scope={edition:fo13FigureEdition,page:3,kind:'body'};
 assert.ok(isAuditOnlyIncompleteFo13FigureFrame(f,hash));assert.equal(isAuditOnlyIncompleteFo13FigureFrame({...f,page:4},hash),false);assert.equal(isAuditOnlyIncompleteFo13FigureFrame(f,'a'.repeat(64)),false);
 for(const x of r.slice(0,2)){assert.equal(readAcceptedPageAssociation({...scope,source:x.source}),null);assert.notEqual(readPositiveApprovedSense(x.source,scope)?.status,'approved-sense');}
 const whole=r.slice(0,2).map(x=>x.source).join(' ');assert.equal(currentFo13FigureWholeSource(whole,fo13FigureEdition,3),r[0].translation);assert.equal(currentFo13FigureWholeSource(whole,fo13FigureEdition,4),null);assert.equal(currentFo13FigureWholeSource(r[0].source,fo13FigureEdition,3),null);
 const section={p:3,units:r.slice(0,2).map(x=>({orig:x.source,text:x.source}))};assert.ok(hasCurrentClosedNativeWholeRecipe(section,fo13FigureEdition));assert.equal(hasCurrentClosedNativeWholeRecipe(section,'a'.repeat(64)),false);
 const label=readAcceptedPageAssociation({...scope,source:r[2].source});assert.equal(label?.targetSHA,'10b8ee495be80f16460a3207640a45ab0ba37fcdbb1406f07a9ad00a60e9cf11');assert.equal(label?.translation,'電源線\n訊號線\n歧管');assert.equal(label?.paintAuthority,false);const repairs=currentFo13FigureBodyRepairs({edition:scope.edition,page:scope.page,lines:[r[2].source],targets:[r[2].translation]});assert.deepEqual(repairs,[{ordinals:[0],targets:['電源線\n訊號線\n歧管']}]);assert.deepEqual(currentFo13FigureBodyRepairs({edition:scope.edition,page:4,lines:[r[2].source],targets:[r[2].translation]}),[]);assert.equal(readPositiveApprovedSense(r[2].source,scope)?.status,'approved-sense');assert.equal(readPositiveApprovedSense(r[2].source,scope)?.targetSHA,label.targetSHA,'current source-only approval is available, retired incomplete figure frame is not');assert.equal(readAcceptedPageAssociation({...scope,page:4,source:r[2].source}),null);
});
test('restored historical body repairs the exact original adjacent caption and three labels before ordinary paint', async()=>{
 const {ordinaryRequiredBodyRepairPlan}=await import('../src/ordinary-visual-completion.mjs'),d=new URL('../src/',import.meta.url),name=readdirSync(d).find(n=>n.startsWith('public-draft-first-preview-plbdpk'));
 const f=JSON.parse(readFileSync(new URL(name,d))).find(r=>r.page===3),rows=f.rows.filter(r=>[11,12,14].includes(r.rowId)),body={lines:rows.map(r=>r.source),result:rows.map(r=>r.translation),unresolved:rows.map(()=>false)},terms=new Map(),args={body,terms,edition:fo13FigureEdition,page:3};
 const changes=ordinaryRequiredBodyRepairPlan(args);
 assert.deepEqual(changes.map(r=>r.ordinal),[0,1,2]);assert.deepEqual(changes[0].atomicGroup,[0,1]);assert.deepEqual(changes[1].atomicGroup,[0,1]);assert.equal(changes[0].target+changes[1].target,rows[0].translation);assert.equal(changes[2].target,'電源線\n訊號線\n歧管');
 assert.ok(!ordinaryRequiredBodyRepairPlan({...args,page:4}).some(r=>r.atomicGroup));assert.ok(!ordinaryRequiredBodyRepairPlan({...args,blocked:(_s,n)=>n===1}).some(r=>r.atomicGroup));const custom=new Map();Object.defineProperty(custom,'userKeys',{value:new Set(['swab'])});assert.ok(!ordinaryRequiredBodyRepairPlan({...args,terms:custom}).some(r=>r.atomicGroup));
});

test('actual Fo13 p4 English step references are repaired in exact current source reading without altering numbered owners',async()=>{
 const {ordinaryRequiredBodyRepairPlan}=await import('../src/ordinary-visual-completion.mjs'),{default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),p=packs.find(x=>x.rawSHA===fo13FigureEdition);
 const body=structuredClone(p.body[3]),args={body,terms:new Map(),edition:fo13FigureEdition,page:4};
 assert.equal(body.lines[6],'Step 5:');assert.equal(body.lines[8],'Step 6:');assert.equal(body.result[11],'清潔出口時，重複 Step 5 與 Step 6 的相同操作。');
 const changes=ordinaryRequiredBodyRepairPlan(args),r=changes.find(q=>q.ordinal===11);
 assert.equal(r?.target,'清潔出口時，重複步驟 5 與步驟 6 的相同操作。');
 assert.ok(!ordinaryRequiredBodyRepairPlan({...args,page:5}).some(q=>q.ordinal===11));assert.ok(!ordinaryRequiredBodyRepairPlan({...args,blocked:(_s,i)=>i===11}).some(q=>q.ordinal===11));
 const custom=new Map();Object.defineProperty(custom,'userKeys',{value:new Set(['Step'])});assert.ok(!ordinaryRequiredBodyRepairPlan({...args,terms:custom}).some(q=>q.ordinal===11));
 const d=new URL('../src/',import.meta.url),name=readdirSync(d).find(n=>n.startsWith('public-draft-first-preview-plbdpk')),f=JSON.parse(readFileSync(new URL(name,d))).find(r=>r.page===4),hash=createHash('sha256').update(JSON.stringify(f)).digest('hex');
 assert.ok(isAuditOnlyIncompleteFo13FigureFrame(f,hash));assert.equal(isAuditOnlyIncompleteFo13FigureFrame({...f,afterSHA:'a'.repeat(64)},hash),false);
 const {readEarlyBundledDraft}=await import('../src/reviewed-results-pack.mjs'),{currentFo13Page4SourceOwnerMatches}=await import('../src/current-fo13-figure-source.mjs');
 const draft=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});assert.equal(draft.body[3].result[11],r.target);assert.equal(draft.completedFramePages.includes(4),false);assert.ok(draft.completedFramePages.includes(6));
 const changed=structuredClone(p);changed.nativeSkeleton[3].units[11].boxes[0].x+=1;assert.equal(currentFo13Page4SourceOwnerMatches(changed),false);

});

test('corrected Fo13 p4 source and existing strict native descriptor pin same current text; historical English seed is not effective',async()=>{
 const {default:p}=await import('../src/public-technical-phrase-pack.json',{with:{type:'json'}}),{fo13Page4Target,fo13Page4Source,exactFo13Page4Request}=await import('../src/public-fo13-native-binding.mjs'),{isSupersededCurrentNativeBodyTarget}=await import('../src/reviewed-accepted-page-associations.mjs');
 const scope=p.find(r=>r.edition===fo13FigureEdition&&r.page===4).rows[0],source='Repeat the same step, Step 5, and Step 6 on the outlet cleaning.';
 assert.equal(scope.sourceSHA,fo13Page4Source);assert.equal(scope.targetSHA,fo13Page4Target);assert.equal(scope.target,'清潔出口時，重複步驟 5 與步驟 6 的相同操作。');
 const request={pageNumber:4,view:[0,0,612,792],displayRotation:0,rows:[{kind:'fo13-page4',rowIndex:11,original:source,localized:scope.target,current:scope.target,boxes:[{x:117.00719999999998,y:99.94128,w:361.8404160000001,h:11.04}]}]};
 assert.ok(exactFo13Page4Request(fo13FigureEdition,request,fo13FigureEdition));const old=structuredClone(request);old.rows[0].localized=old.rows[0].current='清潔出口時，重複 Step 5 與 Step 6 的相同操作。';assert.equal(exactFo13Page4Request(fo13FigureEdition,old,fo13FigureEdition),false);
 const targetSHA='77a9b943aaf75d997c94fcf5c3a8924c2b86a33b0f6bd3c81fae98b62ed8a94d';assert.ok(isSupersededCurrentNativeBodyTarget({edition:fo13FigureEdition,page:4,source,targetSHA}));assert.equal(isSupersededCurrentNativeBodyTarget({edition:fo13FigureEdition,page:5,source,targetSHA}),false);
});
test('actual closed Fo13 Fig6 whole source recipe remains current without an older installed proof or partial target',async()=>{
 const {default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),p=packs.find(x=>x.rawSHA===fo13FigureEdition),b=structuredClone(p.body[2]),source=b.lines.slice(11,13).join(' '),target=currentFo13FigureWholeSource(source,p.rawSHA,3);
 const mod=await import('../src/ordinary-complete-supplement-source.mjs'),read=mod.currentClosedFo13SupplementReading??(()=>false);
 const group={source,sourceSHA:createHash('sha256').update(source).digest('hex'),ordinals:[11,12],expectedTarget:target,currentClosedSemantic:true,plainTermsRole:'fo13-figure-caption',sourceOnly:true,paintAuthority:false,automaticStore:false,exactSupplementalWhole:true,prior:null,current:()=>true};
 const args={group,edition:p.rawSHA,page:3,target,terms:new Map()};
 assert.equal(read(args),true);
 assert.equal(read({...args,page:4}),false);assert.equal(read({...args,target:target+'其他'}),false);
 assert.equal(read({...args,group:{...group,current:()=>false}}),false);
 assert.equal(read({...args,group:{...group,source:source.replace('head','unit')}}),false);
 assert.equal(read({...args,group:{...group,expectedTarget:b.result[12]}}),false);
 const custom=new Map();Object.defineProperty(custom,'userKeys',{value:new Set(['swab'])});assert.equal(read({...args,terms:custom}),false);
});
test('actual Fo13 closed Fig6 owner keeps proven authored bold run-in prefix instead of rejecting mixed current style',async()=>{
 const {default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),p=packs.find(x=>x.rawSHA===fo13FigureEdition),b=p.body[2],source=b.lines.slice(11,13).join(' '),target=currentFo13FigureWholeSource(source,p.rawSHA,3),units=p.nativeSkeleton[2].units.slice(11,13);
 const native=units.flatMap(u=>u.boxes.flatMap(b=>b.styleRuns));
 // Same actual native source topology from the retained skeleton: first Fig
 // label uses a distinct authored face, every following caption run one face.
 assert.equal(native[0].text,'Fig 6');assert.notEqual(native[0].fontName,native[1].fontName);assert.ok(native.slice(1).every(r=>r.fontName===native[1].fontName));
 const roles=native.map((r,i)=>({text:r.text,bold:i===0,italic:false,ink:'#000000'}));
 const {currentClosedFo13CaptionStylePlan:read}=await import('../src/ordinary-complete-supplement-source.mjs');
 const args={edition:p.rawSHA,page:3,source,target,roles};const plan=read?.(args);
 assert.ok(plan);assert.equal(target.slice(plan.styles[0].start,plan.styles[0].end),'圖 6');
 assert.equal(read({...args,page:4}),null);assert.equal(read({...args,target:target.replace('圖 6','圖 7')}),null);
 const changed=structuredClone(roles);changed[2].bold=true;assert.equal(read({...args,roles:changed}),null);
});

test('Fo13 Fig4 exact original three separate physical source labels cannot flatten, change owner or inherit old missing manifold',async()=>{
 const {default:pack}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),{prepareCurrentFo13SeparateFigureLabels}=await import('../src/current-fo13-figure-source.mjs'),d=pack.find(q=>q.rawSHA===fo13FigureEdition),doc={fileDigest:d.rawSHA,sections:structuredClone(d.nativeSkeleton)},section=doc.sections[2],ordinal=14,unit=section.units[ordinal],source=unit.orig,approved=readAcceptedPageAssociation({edition:d.rawSHA,page:3,kind:'body',source});
 const membership={lines:[[46],[48],[50]],current:()=>true},args={doc,section,ordinal,unit,source,target:approved.translation,approved,membership},proof=prepareCurrentFo13SeparateFigureLabels(args);
 assert.ok(proof?.current());assert.deepEqual(proof.targets,['電源線','訊號線','歧管']);assert.equal(proof.paintAuthority,false);
 assert.equal(prepareCurrentFo13SeparateFigureLabels({...args,target:'電源線信號電纜'}),null);
 assert.equal(prepareCurrentFo13SeparateFigureLabels({...args,ordinal:13}),null);
 assert.equal(prepareCurrentFo13SeparateFigureLabels({...args,membership:{lines:[[46],[50],[48]],current:()=>true}}),null);
 const prior=unit.boxes[1].y;unit.boxes[1].y+=1;assert.equal(proof.current(),false);unit.boxes[1].y=prior;assert.equal(proof.current(),false);
 const code=readFileSync(new URL('../src/pdf-local-multiline-preview.mjs',import.meta.url),'utf8');assert.match(code,/separate\?reflowOrdinaryDistinctSourceRows/u);assert.match(code,/natural.lines.length!==separate.targets.length/u);
 const layout=readFileSync(new URL('../src/layout.mjs',import.meta.url),'utf8');assert.match(layout,/ordinaryLocalVisual&&!separateFigureLabelOwner&&!lateLocalLedger/u);assert.match(layout,/separateLabelTargets:prepared.separateLabelTargets/u);
});

test('actual Fo13 current three labels are reserved for distinct rows before generic shared white and adaptive layout',async()=>{
 const {isCurrentFo13SeparateFigureLabelOwner}=await import('../src/current-fo13-figure-source.mjs');
 const {default:pack}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),d=pack.find(q=>q.rawSHA===fo13FigureEdition),section=d.nativeSkeleton[2],owner=section.units[14];
 assert.equal(isCurrentFo13SeparateFigureLabelOwner({edition:d.rawSHA,page:3,ordinal:14,source:owner.orig}),true);
 assert.equal(isCurrentFo13SeparateFigureLabelOwner({edition:d.rawSHA,page:3,ordinal:13,source:section.units[13].orig}),false);
 const layout=readFileSync(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const local=readFileSync(new URL('../src/pdf-local-multiline-preview.mjs',import.meta.url),'utf8');
 assert.match(layout,/const requiresSeparateArrowRows\s*=/u);
 assert.match(layout,/if\(requiresSeparateArrowRows\(reading\.ordinal\)\)\{\s*await paintLocalReading\(reading,sourceBytes,sourceSession\);/u);
 assert.match(layout,/if\(group\.some\(r=>requiresSeparateArrowRows\(r\.ordinal\)\)\)continue;/u);
 assert.match(layout,/const fastRows=adaptiveCover\.rows\.filter\(r=>!requiresSeparateArrowRows\(r\.ordinal\)/u);
 assert.match(local,/if\(readings\.some\(r=>isCurrentFo13SeparateFigureLabelOwner\(/u);
});
