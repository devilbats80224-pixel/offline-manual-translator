import test from 'node:test';import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {pdfDirectSourceSession,beginPdfUploadIdentity} from '../src/pdf-preview-session.mjs';
import {readAdaptiveUploadSourcePage,createAdaptivePreviewSourceSession,acquireAdaptivePreviewSourcePage,closeAdaptivePreviewSourceSession} from '../src/adaptive-preview-source-session.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {prepareNativeLocalMultilinePreview} from '../src/pdf-local-multiline-preview.mjs';
import {readOrdinaryWhiteRenderedShowRoles,readOrdinaryExactSkuInkSpans} from '../src/native-adaptive-authored-font.mjs';
const cases=[
 {env:'FO32_SAFETY_SOURCE',edition:'3b4c5d049ec50a503afe9a433796409d278b45cea4843f46334073a5c8fe1db4',page:2,ordinal:6,ids:[130,135,144,149,153],expected:[['安全規範']],original:'Using proper procedures and safety guidelines, properly shutdown and vent entire Metal ETCH chamber',targets:['依照正確的操作程序及安全規範，將整個金屬蝕刻腔室停機並解除真空。']},
 {env:'FO18_WIPE_SOURCE',edition:'5964baa3d9536310530967c455013af7833e6d3edd608b4b9112623cdd044931',page:5,ordinal:12,ids:[631,636,640,645,650,655,661,665,670,675,679,683,686,688,695],expected:[['HT5790S','HT1790','徹底且有效地最終擦拭'],['HT5790S','HT1790','徹底且有效地','最終擦拭']],original:'Using 100% IPA, dampen the HT5790S MiraWIPES® along with the HT1790 UltraSOLV® Swabs and perform a THOROUGH AND EFFECTIVE FINAL WIPE-DOWN of the TxZ® Chamber, chamber lid, o’ring grooves and all sealing surfaces.',targets:['使用 100% IPA 沾濕 HT5790S MiraWIPES® 高纖無塵布與 HT1790 UltraSOLV® Swabs 無塵泡棉清潔棉棒，徹底且有效地最終擦拭 TxZ® 腔室、腔室上蓋、O-ring 溝槽及所有密封面。','使用 100% IPA 沾濕 HT5790S MiraWIPES® 高纖無塵布與 HT1790 UltraSOLV® 無塵泡棉清潔棉棒（Swabs），徹底且有效地對 TxZ® 腔室、腔室上蓋、O-ring 溝槽及所有密封面進行最終擦拭。']}
];
for(const item of cases)test('actual source role '+item.env+' permits exact current authored emphasis without granting paint or save',{skip:!process.env[item.env]},async()=>{
 const source=new Uint8Array(await readFile(process.env[item.env])),edition=createHash('sha256').update(source).digest('hex');assert.equal(edition,item.edition);
 const identity=beginPdfUploadIdentity(source);assert.equal(await identity.digest,edition);
 const open=(data,extra={})=>getDocument({data:new Uint8Array(data),verbosity:VerbosityLevel.ERRORS,disableFontFace:false,fontExtraProperties:true,...extra});
 const direct=pdfDirectSourceSession({open:()=>open(source),sourceBytes:source,readEdition:()=>edition,uploadIdentity:identity.token,openSource:open});let doc;
 try{
 await direct.withDocument(async(pdf,lease)=>{const sections=Array.from({length:pdf.numPages},(_,i)=>({p:i+1}));doc={fileDigest:edition,sections};const a=await readAdaptiveUploadSourcePage({directLease:lease,source,edition,page:item.page,sections,OPS});assert.ok(a?.retained);sections[item.page-1]=a.extracted.section;doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(sections,edition);});
 await direct.withDocumentShared(async(pdf,lease)=>{const page=await pdf.getPage(item.page),session=createAdaptivePreviewSourceSession({doc,source,page:item.page,edition,open,OPS,directLease:lease,borrowedPage:page,ordinaryVisual:true});assert.ok(session);try{
 const a=await acquireAdaptivePreviewSourcePage(session,{doc,source,page:item.page,edition});assert.ok(a?.current());const section=doc.sections[item.page-1],unit=section.units[item.ordinal];assert.equal(unit.orig,item.original);
 const v=page.getViewport({scale:1.515});let live=true;const stages=[];const check=(committedTarget,ordinaryVisual=true,sourceOrdinal=item.ordinal)=>prepareNativeLocalMultilinePreview({unit,committedTarget,ordinaryVisual,sourceRoleOnly:true,source,sourceSession:session,sourceDocument:doc,sourceSection:section,sourceOrdinal,edition,page,list:a.list,OPS,before:{width:928,height:1200},target:{canvas:{width:928,height:1200}},viewport:v,current:()=>live,onStage:s=>stages.push(s),createCanvas:()=>assert.fail('no render')});
 const roles=await readOrdinaryWhiteRenderedShowRoles({source,edition,pageNumber:item.page,page,list:a.list,OPS,indices:item.ids,sourceSession:session,current:()=>live,ordinaryAuthoredInk:true});assert.ok(roles?.current());
 const outcomes=[];for(const [i,target] of item.targets.entries()){const plan=readOrdinaryExactSkuInkSpans({source:item.original,target,roleProof:roles});assert.ok(plan);assert.deepEqual(plan.spans.map(x=>target.slice(x.start,x.end)),item.expected[i]);assert.equal(readOrdinaryExactSkuInkSpans({source:item.original,target,roleProof:{...roles}}),null);const proof=await check(target);outcomes.push({current:!!proof?.current(),stages:stages.slice()});if(proof){assert.equal(proof.paintAuthority,false);assert.equal(proof.saveAuthority,false);assert.equal(await check(target,false),null);const bad=target.replace(/安全規範|徹底且有效地/,'一般');assert.equal(await check(bad),null);assert.equal(readOrdinaryExactSkuInkSpans({source:item.original,target:bad,roleProof:roles}),null);assert.equal(await check(target,true,item.ordinal-1),null);}}
 assert.deepEqual(outcomes.map(o=>o.current),item.targets.map(()=>true),JSON.stringify(outcomes));live=false;assert.equal(await check(item.targets[0]),null);
 }finally{await closeAdaptivePreviewSourceSession(session);}});
 }finally{await direct.close();}
});
