import test from 'node:test';import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {pdfDirectSourceSession,beginPdfUploadIdentity} from '../src/pdf-preview-session.mjs';
import {readAdaptiveUploadSourcePage,createAdaptivePreviewSourceSession,acquireAdaptivePreviewSourcePage,closeAdaptivePreviewSourceSession} from '../src/adaptive-preview-source-session.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {prepareNativeLocalMultilinePreview} from '../src/pdf-local-multiline-preview.mjs';
import {readPublisherEquipmentUiRelation} from '../src/publisher-equipment-ui-relations.mjs';
import {projectRequiredTerminology} from '../src/required-chamber-terminology.mjs';
test('actual RIT numbered procedures: exact bold UI roles pass source-only ordinary preview, never strict authority',{skip:!process.env.RIT_NUMBERED_SOURCE},async()=>{
 const source=new Uint8Array(await readFile(process.env.RIT_NUMBERED_SOURCE)),edition=createHash('sha256').update(source).digest('hex');assert.equal(edition,'5b3e3c74885d505247a36a98916158e555458e61ebc71aae0d40313e8023fbe7');
 const identity=beginPdfUploadIdentity(source);assert.equal(await identity.digest,edition);
 const open=(data,extra={})=>getDocument({data:new Uint8Array(data),verbosity:VerbosityLevel.ERRORS,disableFontFace:false,fontExtraProperties:true,...extra});
 const direct=pdfDirectSourceSession({open:()=>open(source),sourceBytes:source,readEdition:()=>edition,uploadIdentity:identity.token,openSource:open});let doc;
 try{
 await direct.withDocument(async(pdf,lease)=>{const sections=Array.from({length:8},(_,i)=>({p:i+1}));doc={fileDigest:edition,sections};const a=await readAdaptiveUploadSourcePage({directLease:lease,source,edition,page:6,sections,OPS});assert.ok(a?.retained);sections[5]=a.extracted.section;doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(sections,edition);});
 await direct.withDocumentShared(async(pdf,lease)=>{const page=await pdf.getPage(6),session=createAdaptivePreviewSourceSession({doc,source,page:6,edition,open,OPS,directLease:lease,borrowedPage:page,ordinaryVisual:true});assert.ok(session);try{
 const a=await acquireAdaptivePreviewSourcePage(session,{doc,source,page:6,edition});assert.ok(a?.current());const section=doc.sections[5],v=page.getViewport({scale:1.515});
 const expected=[
 [9,'6.8.2 Go to Service, Vacuum Service','6.8.2 進入 維修服務（Service） → 真空服務（Vacuum Service）。'],
 [18,'6.9.2 Go to Chamber A (on top of the screen), Chamber Service and view the lamps temperature. The left number is the set point and the fight number is readout.','6.9.2 進入腔室 A（畫面上方）與 腔室服務（Chamber Service），查看燈管溫度。左側數字為設定值，右側數字為讀值。'],
 [25,'6.10.1 Go to Service, Vacuum Service','6.10.1 進入 維修服務（Service） → 真空服務（Vacuum Service）。'],
 [27,'6.10.3 Select Put Online for Process.','6.10.3 選取 切換為製程上線（Put Online for Process）。']];
 const outcomes=[];
 for(const [ordinal,sourceText,target] of expected){const unit=section.units[ordinal];assert.equal(unit.orig,sourceText);assert.equal(projectRequiredTerminology(sourceText,readPublisherEquipmentUiRelation(sourceText,{})),target);
 let live=true;const stages=[];const check=(ordinaryVisual,committedTarget=target,sourceOrdinal=ordinal)=>prepareNativeLocalMultilinePreview({unit,committedTarget,ordinaryVisual,sourceRoleOnly:true,source,sourceSession:session,sourceDocument:doc,sourceSection:section,sourceOrdinal,edition,page,list:a.list,OPS,before:{width:928,height:1200},target:{canvas:{width:928,height:1200}},viewport:v,current:()=>live,onStage:s=>stages.push(s),createCanvas:()=>assert.fail('source-only role proof must never render')});
 const proof=await check(true);outcomes.push({ordinal,current:!!proof?.current(),stages:stages.slice()});
 if(proof){if(sourceText.includes('Chamber Service'))assert.equal(projectRequiredTerminology(sourceText,target.replace('Chamber Service','腔室 Service')),target);assert.equal(proof.paintAuthority,false);assert.equal(proof.saveAuthority,false);assert.equal(await check(false),null);assert.equal(await check(true,target.replace('。','嗎？')),null);assert.equal(await check(true,target,ordinal-1),null);live=false;assert.equal(proof.current(),false);}
 }
 assert.deepEqual(outcomes.map(r=>r.current),[true,true,true,true],JSON.stringify(outcomes));
 }finally{await closeAdaptivePreviewSourceSession(session);}});
 }finally{await direct.close();}
});

import {projectNumberedProcedureAuthoredStyles,readOrdinaryNumberedProcedureSpans} from '../src/native-adaptive-authored-font.mjs';
test('numbered authored emphasis maps only complete unique current control roles, never forged or wrong reading',()=>{
 const source='6.8.2 Go to Service, Vacuum Service',target='6.8.2 進入 維修服務（Service） → 真空服務（Vacuum Service）。',r=(text,bold=false)=>({text,bold,italic:false,ink:'#000000'}),runs=[r('6.8.2'),r('Go to '),r('Service',true),r(', '),r('Vacuum Service ',true)];
 const plan=projectNumberedProcedureAuthoredStyles({source,target,runs});
 assert.ok(plan);assert.deepEqual(plan.spans.map(v=>target.slice(v.start,v.end)),['維修服務（Service）','真空服務（Vacuum Service）']);
 assert.equal(projectNumberedProcedureAuthoredStyles({source,target:target.replace('Vacuum Service','Control Service'),runs}),null);
 assert.equal(projectNumberedProcedureAuthoredStyles({source,target:target.replace('6.8.2','6.8.3'),runs}),null);
 assert.equal(projectNumberedProcedureAuthoredStyles({source,target,runs:runs.map((x,i)=>i===1?{...x,bold:true}:x)}),null);
 assert.equal(projectNumberedProcedureAuthoredStyles({source,target,runs:runs.map((x,i)=>i===2?{...x,ink:'#ff0000'}:x)}),null);
 assert.equal(projectNumberedProcedureAuthoredStyles({source,target,runs:runs.map((x,i)=>i===2?{...x,text:'Servic'}:x)}),null);
 assert.equal(readOrdinaryNumberedProcedureSpans({source,target,roleProof:{roles:runs,current:()=>true}}),null);
});

test('word-wrapped verification uses the actual adjacent condition and preserves both printed bold control names',()=>{
 const source='6.6.6 You can check if this step is working by going to Wafer and Monitor Handler. If',target='6.6.6 可以進入 晶圓（Wafer） → 搬送監視（Monitor Handler） 確認此步驟是否正常。如果';
 const adjacent={source:'this step is working, numbers on each axis should be changing. When done, Completed Manual Home all Loader Axes will be displayed. Click on top banner to confirm.',target:'此步驟正常，各軸的數字應持續變動。完成時顯示 Completed Manual Home all Loader Axes（所有裝載器軸手動回原點已完成）。點選上方橫幅確認。'};
 const r=(text,bold=false)=>({text,bold,italic:false,ink:'#000000'}),runs=[r('6.6.6 You can check if this step is working by going to '),r('Wafer',true),r(' and '),r('Monitor Handler',true),r('. If')];
 const plan=projectNumberedProcedureAuthoredStyles({source,target,runs,adjacent});
 assert.ok(plan);assert.deepEqual(plan.spans.map(v=>target.slice(v.start,v.end)),['晶圓（Wafer）','搬送監視（Monitor Handler）']);
 assert.equal(projectNumberedProcedureAuthoredStyles({source,target,runs}),null);
 assert.equal(projectNumberedProcedureAuthoredStyles({source,target,runs,adjacent:{...adjacent,source:'this step is not working.'}}),null);
 assert.equal(projectNumberedProcedureAuthoredStyles({source,target:target.replace('Monitor Handler','Control Handler'),runs,adjacent}),null);
});
