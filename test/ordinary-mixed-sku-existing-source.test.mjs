import test from 'node:test';import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {pdfDirectSourceSession,beginPdfUploadIdentity} from '../src/pdf-preview-session.mjs';
import {readAdaptiveUploadSourcePage,createAdaptivePreviewSourceSession,acquireAdaptivePreviewSourcePage,closeAdaptivePreviewSourceSession} from '../src/adaptive-preview-source-session.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {prepareNativeLocalMultilinePreview} from '../src/pdf-local-multiline-preview.mjs';
test('Fo03 original exact mixed SKU complete reading can defer shortened legacy carrier before rendering',{skip:!process.env.FO03_MIXED_SOURCE},async()=>{
 const source=new Uint8Array(await readFile(process.env.FO03_MIXED_SOURCE)),edition=createHash('sha256').update(source).digest('hex');assert.equal(edition,'7aa52f4996f7c78b6d61d3768cba3408fa5bb1f2b7af23d18c473ad967b6c451');
 const identity=beginPdfUploadIdentity(source);assert.equal(await identity.digest,edition);
 const open=(data,extra={})=>getDocument({data:new Uint8Array(data),verbosity:VerbosityLevel.ERRORS,disableFontFace:false,fontExtraProperties:true,...extra});
 const direct=pdfDirectSourceSession({open:()=>open(source),sourceBytes:source,readEdition:()=>edition,uploadIdentity:identity.token,openSource:open});let doc;
 try{
 await direct.withDocument(async(pdf,lease)=>{const sections=Array.from({length:9},(_,i)=>({p:i+1}));doc={fileDigest:edition,sections};const a=await readAdaptiveUploadSourcePage({directLease:lease,source,edition,page:1,sections,OPS});assert.ok(a?.retained);sections[0]=a.extracted.section;doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(sections,edition);});
 await direct.withDocumentShared(async(pdf,lease)=>{const page=await pdf.getPage(1),session=createAdaptivePreviewSourceSession({doc,source,page:1,edition,open,OPS,directLease:lease,borrowedPage:page,ordinaryVisual:true});assert.ok(session);try{
 const a=await acquireAdaptivePreviewSourcePage(session,{doc,source,page:1,edition});assert.ok(a?.current());const section=doc.sections[0],unit=section.units[32];assert.equal(unit.orig,'• (2) HT4790-5 UltraSOLV® Wipers (10 wipers)');
 const target='• (2) HT4790-5 無塵泡棉擦拭片（UltraSOLV® Wipers）（10 片）';const v=page.getViewport({scale:1.515});
 const proof=await prepareNativeLocalMultilinePreview({unit,committedTarget:target,ordinaryVisual:true,sourceRoleOnly:true,source,sourceSession:session,sourceDocument:doc,sourceSection:section,sourceOrdinal:32,edition,page,list:a.list,OPS,before:{width:928,height:1200},target:{canvas:{width:928,height:1200}},viewport:v,current:()=>true,createCanvas:()=>assert.fail('no render')});
 assert.ok(proof?.current());assert.equal(proof.paintAuthority,false);assert.equal(proof.saveAuthority,false);
 }finally{await closeAdaptivePreviewSourceSession(session);}});
 }finally{await direct.close();}
});
