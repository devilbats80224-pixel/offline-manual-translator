import test from 'node:test';import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {pdfDirectSourceSession,beginPdfUploadIdentity} from '../src/pdf-preview-session.mjs';
import {readAdaptiveUploadSourcePage,createAdaptivePreviewSourceSession,acquireAdaptivePreviewSourcePage,closeAdaptivePreviewSourceSession} from '../src/adaptive-preview-source-session.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {captureOrdinaryVisualLogicalSourceTranscript} from '../src/pdf-native-scoped-omission.mjs';
import {prepareNativeLocalMultilinePreview,resolveLocalNativeLineMembership} from '../src/pdf-local-multiline-preview.mjs';
import {readOrdinaryWhiteRenderedShowRoles,readOrdinaryFlexibleAuthoredSpans} from '../src/native-adaptive-authored-font.mjs';
import {readAcceptedPageAssociation} from '../src/reviewed-accepted-page-associations.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
test('actual Fo25 ordinary single-color six-SHOW owner uses current exact authored source without another parse or renderer',{skip:!process.env.FO25_UNIFORM_SOURCE},async()=>{
 const source=new Uint8Array(await readFile(process.env.FO25_UNIFORM_SOURCE)),edition=H(source);assert.equal(edition,'b77de5a6d48c50b209f2e2e325d121d181bf1f6c906e74eb5fbce2162891e7a3');
 const id=beginPdfUploadIdentity(source);assert.equal(await id.digest,edition);const open=(data,extra={})=>getDocument({data:new Uint8Array(data),verbosity:VerbosityLevel.ERRORS,disableFontFace:false,fontExtraProperties:true,...extra});
 const direct=pdfDirectSourceSession({open:()=>open(source),sourceBytes:source,readEdition:()=>edition,uploadIdentity:id.token,openSource:open});let doc;
 try{
 await direct.withDocument(async(pdf,lease)=>{const sections=Array.from({length:pdf.numPages},(_,i)=>({p:i+1}));doc={fileDigest:edition,sections};const a=await readAdaptiveUploadSourcePage({directLease:lease,source,edition,page:1,sections,OPS});assert.ok(a?.retained);sections[0]=a.extracted.section;doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(sections,edition);});
 await direct.withDocumentShared(async(pdf,lease)=>{const page=await pdf.getPage(1),session=createAdaptivePreviewSourceSession({doc,source,page:1,edition,open,OPS,directLease:lease,borrowedPage:page,ordinaryVisual:true});assert.ok(session);
 try{const a=await acquireAdaptivePreviewSourcePage(session,{doc,source,page:1,edition});assert.ok(a?.current());const section=doc.sections[0],ordinal=20,unit=section.units[ordinal],pair=readAcceptedPageAssociation({edition,page:1,kind:'body',source:unit.orig});assert.equal(pair?.targetSHA,'5db340dc5a886e2d97f010b3ea2a1d315bb4751e26b286d3dfd2d930cab2e7d5');
 const membership=resolveLocalNativeLineMembership({doc,section,ordinal,unit,raw:a.raw});assert.ok(membership?.current());
 const trace=captureOrdinaryVisualLogicalSourceTranscript(page,a.list,OPS,a),ids=[524,528,540,543,547,551];assert.ok(ids.every(i=>trace.out.find(r=>r.i===i)?.eligible));
 let live=true;const roles=await readOrdinaryWhiteRenderedShowRoles({source,edition,pageNumber:1,page,list:a.list,OPS,indices:ids,sourceSession:session,current:()=>live,ordinaryAuthoredInk:true});assert.ok(roles?.current());assert.ok(roles.roles.every(r=>r.ink==='#0070c0'&&r.bold===roles.roles[0].bold&&r.italic===roles.roles[0].italic));assert.equal(roles.roles.map(r=>r.text).join('').replace(/\s/gu,''),unit.orig.replace(/\s/gu,''));
 const exact=readOrdinaryFlexibleAuthoredSpans({source:unit.orig,target:pair.translation,roleProof:roles});assert.ok(exact?.current());assert.equal(exact.baseStyle.ink,'#0070c0');assert.deepEqual(exact.spans,[]);assert.equal(readOrdinaryFlexibleAuthoredSpans({source:unit.orig+' foreign',target:pair.translation,roleProof:roles}),null);assert.equal(readOrdinaryFlexibleAuthoredSpans({source:unit.orig,target:pair.translation,roleProof:{...roles}}),null);
 const vp=page.getViewport({scale:1.515}),stages=[],width=Math.ceil(vp.width),height=Math.ceil(vp.height),check=(committedTarget=pair.translation,sourceOrdinal=ordinal,ordinaryVisual=true)=>prepareNativeLocalMultilinePreview({unit,committedTarget,ordinaryVisual,sourceRoleOnly:true,source,sourceSession:session,sourceDocument:doc,sourceSection:section,sourceOrdinal,edition,page,list:a.list,OPS,before:{width,height},target:{canvas:{width,height}},viewport:vp,current:()=>live,onStage:x=>stages.push(x),createCanvas:()=>assert.fail('source-only actual role must never render')});
 const result=await check();assert.ok(result?.current(),stages.join(','));assert.ok(stages.includes('local-multiline-flexible-authored-current'));
 assert.equal(result.paintAuthority,false);assert.equal(result.saveAuthority,false);assert.equal(await check(pair.translation.replace('1 小時','2 小時')),null);assert.equal(await check(pair.translation,ordinal-1),null);assert.equal(await check(pair.translation,ordinal,false),null);
 live=false;assert.equal(result.current(),false);assert.equal(await check(),null);
 }finally{await closeAdaptivePreviewSourceSession(session);}});
 }finally{await direct.close();}
});
