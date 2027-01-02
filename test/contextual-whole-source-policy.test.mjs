import {completeVerifiedRelationSource} from '../src/verified-relation-source.mjs';
import {captureLocalNativeActionOwner} from '../src/local-native-action-source.mjs';
import {currentNativeWholeContextualLearningRows} from '../src/translation-time-association.mjs';
import test from 'node:test';import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';
import {parseGlossary} from '../src/core.mjs';import {defaultTerms} from '../src/glossary.mjs';
import {maintenanceContext,translationIssues} from '../src/translation-quality.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {admitsDomainSentence} from '../src/domain-candidate-admission.mjs';
const H=s=>createHash('sha256').update(s).digest('hex'),source='MiraWIPES® are the key step for defect reduction and improved tool recovery',target='使用高纖無塵布（MiraWIPES®）是減少缺陷並改善復機的關鍵步驟。';
const parts=['MiraWIPES® are the key step','for defect reduction and improved tool recovery'];
const read=name=>readFile(new URL('../src/'+name,import.meta.url),'utf8');
test('exact supplementary whole owner partition is source-only, no competing raw/native ownership',async()=>{
 const code=await read('public-reconstructed-body-reading.mjs'),start=code.indexOf('function reconstructedSupplementalWholeBridge('),end=code.indexOf('export async function preparePublicReconstructedBodyReading',start);
 const section={},owners=parts.map((t,i)=>({role:'native-extraction-source-items-only',sourceSHA:H(t),indices:[i],geometrySHA:H('geometry'+i),lineItemSHAs:[H('line'+i)]}));
 const all={rows:[...owners,null]},nativeRows=[...parts.map(t=>[t]),['foreign']],ctx={section,nativeRows};
 const fn=new Function('nativeItemOwnershipForPage','boundedSourceSHA256',code.slice(start,end)+'return reconstructedSupplementalWholeBridge;')(()=>all,H);
 const prior={source,sourceSHA:H(source),target,targetSHA:H(target),sourceOnly:true,paintAuthority:false,automaticStore:false};
 const q={reading:prior,affected:parts.map((t,index)=>({index,sourceSHA:H(t)}))};
 let valid=true;const current=()=>valid;
 const bridge=fn(ctx,[q],current,null,[],null);assert.ok(bridge?.current());const group=bridge.groups[0];
 assert.deepEqual(group.ordinals,[0,1]);assert.equal(group.source,source);assert.equal(group.exactSupplementalWhole,true);assert.equal(group.automaticStore,false);assert.equal(group.paintAuthority,false);assert.equal(group.requestOwner.orig,source);
 assert.equal(fn(ctx,[q,q],current,null,[],null),null);
 assert.equal(fn(ctx,[q],current,null,[{rows:[{index:0}]}],null),null);
 all.rows[2]={...owners[0]};assert.equal(bridge.current(),false);all.rows[2]=null;assert.equal(bridge.current(),false,'observed competing owner remains held');
 assert.equal(fn(ctx,[{...q,reading:{...prior,source:'unrelated'}}],current,null,[],null),null);
});
test('whole contextual source key only exact current group, independent deterministic semantic proof and committed receipt',async()=>{
 const code=(await read('verified-contextual-memory.mjs')).replace(/^import .*;$/gm,'').replaceAll('export async function ','async function ').replaceAll('export function ','function ');
 const proof={},body={},profile='fab',terms=parseGlossary(defaultTerms(profile)),section={p:1,view:{rotation:0},units:[{orig:'Previous maintenance context.',text:'Previous maintenance context.'},...parts.map(t=>({orig:t,text:t})),{orig:'Next maintenance context.',text:'Next maintenance context.'}]};
 const doc={fileDigest:'a'.repeat(64),sections:[section],renderComparison(){throw Error('no paint');},publicReconstructedBodyReadingAt:()=>proof};
 const lines=section.units.map(u=>u.orig),context={nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:section.units,nativePageView:section.view,nativePageRotation:0,documentDigest:doc.fileDigest,sourcePage:1,nativePageLines:lines,nativeDocumentLines:lines,nativeAdjacentPageLines:{prev:null,next:null},maintenanceContext:maintenanceContext(lines),documentMaintenanceContext:maintenanceContext(lines),documentScope:'fab:synthetic',automaticMemoryScope:'fab:synthetic',chamberScope:null,cassetteFeedContext:null};
 let alive=true,semantic=true,provider=false,calls=0,nativeCensusCalls=0,mutate=()=>{};const group={source,sourceSHA:H(source),ordinals:[1,2],exactSupplementalWhole:true,current:()=>alive};
 const committed={...group,target,current:()=>alive},sourceProof={};
 const actual=new Function('completeSource','renderText','parseGlossary','verifyAutomaticRelation','defaultTerms','translationIssues','maintenanceContext','admitsDomainSentence','printedNumericInvariant','nativeItemOwnershipForDocument','pageSourceContextCurrent','translationAssociationContextualLearningCurrent','detectDocumentProfile','readPublicReconstructedFullRawGroups','readCommittedExactSupplementalWhole','currentNativeWholeContextualLearningRows','captureLocalNativeActionOwner',code+'return {prepareVerifiedContextualGroupLearning,lookupVerifiedContextualGroupMemory,readVerifiedContextualLearning,groupContextBytes};')(
  completeVerifiedRelationSource,async(s,map,deny)=>{calls++;mutate();if(provider)return deny(s);return {text:target,verifiedProcedure:semantic,review:false};},parseGlossary,()=>false,defaultTerms,translationIssues,maintenanceContext,admitsDomainSentence,printedNumericInvariant,()=>null,
  (token,d,p,rev)=>token===sourceProof&&d===doc&&p===1&&rev[0]===1,()=>false,()=>profile,(p,{doc:d,page})=>p===proof&&d===doc&&page===1?[group]:[],({doc:d,body:b,ordinals:o})=>d===doc&&b===body&&o.join(',')==='1,2'?committed:null,(...args)=>{nativeCensusCalls++;return currentNativeWholeContextualLearningRows(...args);},captureLocalNativeActionOwner);
 const input={doc,page:1,ordinals:[1,2],source,profile,terms,context,sourceProof,readRevision:()=>[1],current:()=>true,blocked:()=>false};
 assert.equal(await actual.prepareVerifiedContextualGroupLearning(input,{body:{},target}),null);
 semantic=false;assert.equal(await actual.prepareVerifiedContextualGroupLearning(input,{body,target}),null,'model/screen-only is not verified');
 semantic=true;provider=true;assert.equal(await actual.prepareVerifiedContextualGroupLearning(input,{body,target}),null,'no provider in verified relation');
 provider=false;const beforeCensus=nativeCensusCalls;const token=await actual.prepareVerifiedContextualGroupLearning(input,{body,target});assert.ok(token);assert.equal(nativeCensusCalls,beforeCensus,'genuine exact supplemental owner is authoritative before unrelated whole-native census');const record=actual.readVerifiedContextualLearning(token);assert.ok(record&&record.text===target);
 const stored=[{key:record.key,translation:target}],hit=await actual.lookupVerifiedContextualGroupMemory(stored,input);assert.ok(hit?.current());assert.equal(hit.text,target);
 assert.equal(await actual.lookupVerifiedContextualGroupMemory([{key:record.key,translation:'不正確的譯文'}],input),null);
 for(const blocked of [true,'held',{},1])assert.equal(await actual.lookupVerifiedContextualGroupMemory([{key:record.key,translation:target,blocked}],input),null);
 const drifting=[{key:record.key,translation:target}];let changed=false;mutate=()=>{if(!changed){drifting[0].translation='不正確的譯文';changed=true;}else drifting[0].translation=target;};
 assert.equal(await actual.lookupVerifiedContextualGroupMemory(drifting,input),null);assert.equal(changed,true);drifting[0].translation=target;mutate=()=>{};
 const stable=[{key:record.key,translation:target}],lease=await actual.lookupVerifiedContextualGroupMemory(stable,input);assert.ok(lease?.current());
 const row=stable[0];stable[0]={...row};assert.equal(lease.current(),false);stable[0]=row;assert.equal(lease.current(),false);

 assert.equal(await actual.lookupVerifiedContextualGroupMemory(stored,{...input,ordinals:[1]}),null);
 const keyBytes=actual.groupContextBytes(doc,1,[1,2],source,context,profile,'[]');assert.match(keyBytes.key,/verified-contextual-complete-group-v1/u);
 alive=false;assert.equal(hit.current(),false);assert.equal(actual.readVerifiedContextualLearning(token),null);alive=true;assert.equal(hit.current(),false);assert.equal(actual.readVerifiedContextualLearning(token),null);assert.ok(calls>=4);
});

test('actual whole native OCR plan needs every exact source owner line, no foreign crop or raw overlap',async()=>{
 const code=await read('native-ocr-line-duplicate.mjs'),start=code.indexOf('const exact='),end=code.indexOf('const finished=',start);
 assert.ok(start>=0&&end>start);
 const box=(text,y)=>({x:10,y,w:100,h:10,text,orig:text,noOverlay:false}),units=parts.map((text,i)=>({text,orig:text,boxes:[box(text,70-i*15)]})),section={p:1,units,view:{rotation:0}};
 const owners=parts.map((t,i)=>({role:'native-extraction-source-items-only',sourceSHA:H(t),geometrySHA:H('geometry'+i),indices:[i],lineItemSHAs:[H('line'+i)]}));
 const raster=[],inventory={vector:true,annotationUnknown:false,annotation:false,unboundRaster:false,rasterCount:0};
 const doc={fileDigest:'a'.repeat(64),sections:[section],rasterAt:()=>raster,graphicInventoryAt:()=>inventory,publicReconstructedBodyReadingAt:()=>({})};
 const view={rotation:0,convertToViewportPoint:(x,y)=>[x,100-y]},label={text:source,confidence:95,kind:'label',readingOnly:true,rect:{x:9,y:19,w:102,h:29}};
 let wholeCurrent=true;const whole={source,sourceSHA:H(source),text:target,targetSHA:H(target),ordinals:[0,1],current:()=>wholeCurrent};
 const nativeGraph=s=>s.units.map(u=>[u.orig,u.boxes.map(b=>[b.x,b.y,b.w,b.h,b.text,b.orig,b.noOverlay])]);
 const actual=new Function('sha','nativeItemOwnershipForDocument','nativeSourceGraph','nativeAssociationGraphOwn','readPublicReconstructedPrimaryWholeReading',code.slice(start,end)+'return linePlan;')(H,()=>({rows:owners}),nativeGraph,()=>true,(_p,{source:s})=>s===source?whole:null);
 const plan=actual(doc,1,label,view,[],inventory);assert.ok(plan?.live());assert.equal(plan.wholeReading,whole);assert.deepEqual(plan.rows,[0,1]);
 assert.equal(actual(doc,1,{...label,rect:{x:9,y:19,w:102,h:12}},view,[],inventory),null,'partial source cannot inherit the whole target');
 const foreign={text:'foreign',orig:'foreign',boxes:[box('foreign',60)]};units.push(foreign);
 assert.equal(actual(doc,1,label,view,[],inventory),null,'foreign ink in crop remains held');assert.equal(plan.live(),false);units.pop();assert.equal(plan.live(),false);
 owners[1].indices=[0];assert.equal(actual(doc,1,label,view,[],inventory),null,'shared raw owner held');owners[1].indices=[1];
 const second=actual(doc,1,label,view,[],inventory);assert.ok(second?.live());wholeCurrent=false;assert.equal(second.live(),false);wholeCurrent=true;assert.equal(second.live(),false);
});
