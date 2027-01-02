import test from 'node:test';import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';import {join} from 'node:path';import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {pdfDirectSourceSession,beginPdfUploadIdentity} from '../src/pdf-preview-session.mjs';
import {readAdaptiveUploadSourcePage,createAdaptivePreviewSourceSession,acquireAdaptivePreviewSourcePage,closeAdaptivePreviewSourceSession} from '../src/adaptive-preview-source-session.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {prepareNativeLocalMultilinePreview} from '../src/pdf-local-multiline-preview.mjs';
const ids=['foamtec-20','foamtec-22','foamtec-23','foamtec-26','foamtec-27','foamtec-31','foamtec-32','foamtec-34','tel-unity-drm'];
test('actual exact trailing literal URLs remain original while their current translated prefix can be painted',{skip:!process.env.RETAINED_SEVENTH_FIXTURES},async()=>{
 for(const id of ids){const pack=packs.find(p=>p.id===id);
 const source=new Uint8Array(await readFile(join(process.env.RETAINED_SEVENTH_FIXTURES,id+'.pdf'))),edition=createHash('sha256').update(source).digest('hex');assert.equal(edition,pack.rawSHA);
 const identity=beginPdfUploadIdentity(source);assert.equal(await identity.digest,edition);
 const open=(data,extra={})=>getDocument({data:new Uint8Array(data),verbosity:VerbosityLevel.ERRORS,disableFontFace:false,fontExtraProperties:true,...extra});
 const direct=pdfDirectSourceSession({open:()=>open(source),sourceBytes:source,readEdition:()=>edition,uploadIdentity:identity.token,openSource:open});let doc;
 try{
 await direct.withDocument(async(pdf,lease)=>{const sections=Array.from({length:pack.pages},(_,i)=>({p:i+1}));doc={fileDigest:edition,sections};const a=await readAdaptiveUploadSourcePage({directLease:lease,source,edition,page:2,sections,OPS});assert.ok(a?.retained);sections[1]=a.extracted.section;doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(sections,edition);});
 await direct.withDocumentShared(async(pdf,lease)=>{const page=await pdf.getPage(2),session=createAdaptivePreviewSourceSession({doc,source,page:2,edition,open,OPS,directLease:lease,borrowedPage:page,ordinaryVisual:true});assert.ok(session);try{
 const a=await acquireAdaptivePreviewSourcePage(session,{doc,source,page:2,edition});assert.ok(a?.current());const section=doc.sections[1],unit=section.units[4];assert.equal(unit.orig,'View “How to” instructional videos on http://www.foamtecintlwcc.com/flash/');
 const target='觀看操作教學影片：http://www.foamtecintlwcc.com/flash/';const v=page.getViewport({scale:1.515}),args={unit,committedTarget:target,ordinaryVisual:true,sourceRoleOnly:true,source,sourceSession:session,sourceDocument:doc,sourceSection:section,sourceOrdinal:4,edition,page,list:a.list,OPS,before:{width:928,height:1200},target:{canvas:{width:928,height:1200}},viewport:v,current:()=>true,createCanvas:()=>assert.fail('no render')};
 const stages=[];const proof=await prepareNativeLocalMultilinePreview({...args,onStage:s=>stages.push(s)});
 assert.ok(proof?.current(),id+": "+stages.at(-1));assert.equal(proof.paintAuthority,false);assert.equal(proof.saveAuthority,false);
 assert.equal(await prepareNativeLocalMultilinePreview({...args,committedTarget:target.replace('/flash/','/other/')}),null);
 assert.equal(await prepareNativeLocalMultilinePreview({...args,committedTarget:'其他影片：http://www.foamtecintlwcc.com/flash/'}),null);
 assert.ok((await prepareNativeLocalMultilinePreview({...args,committedTarget:'瀏覽操作教學影片：http://www.foamtecintlwcc.com/flash/'}))?.current(),id+' equivalent reading');
 }finally{await closeAdaptivePreviewSourceSession(session);}});
 }finally{await direct.close();}
 }
});
