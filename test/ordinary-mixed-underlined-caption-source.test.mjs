import test from 'node:test';import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';import {join} from 'node:path';import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {pdfDirectSourceSession,beginPdfUploadIdentity} from '../src/pdf-preview-session.mjs';
import {readAdaptiveUploadSourcePage,createAdaptivePreviewSourceSession,acquireAdaptivePreviewSourcePage,closeAdaptivePreviewSourceSession} from '../src/adaptive-preview-source-session.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {prepareNativeLocalMultilinePreview} from '../src/pdf-local-multiline-preview.mjs';
test('Fo02 actual underlined figure identifier and colored SKU are current exact source roles',{skip:!process.env.FO02_MIXED_CAPTION_SOURCE},async()=>{
 const source=new Uint8Array(await readFile(process.env.FO02_MIXED_CAPTION_SOURCE)),edition=createHash('sha256').update(source).digest('hex');assert.equal(edition,'0aa5585ccffa3e70552d4dbcc369b586236a35f64cf7c2db72a8575f43b1ff5a');
 const identity=beginPdfUploadIdentity(source);assert.equal(await identity.digest,edition);
 const open=(data,extra={})=>getDocument({data:new Uint8Array(data),verbosity:VerbosityLevel.ERRORS,disableFontFace:false,fontExtraProperties:true,...extra});
 const direct=pdfDirectSourceSession({open:()=>open(source),sourceBytes:source,readEdition:()=>edition,uploadIdentity:identity.token,openSource:open});let doc;
 try{
 await direct.withDocument(async(pdf,lease)=>{const sections=Array.from({length:4},(_,i)=>({p:i+1}));doc={fileDigest:edition,sections};const a=await readAdaptiveUploadSourcePage({directLease:lease,source,edition,page:4,sections,OPS});assert.ok(a?.retained);sections[3]=a.extracted.section;doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(sections,edition);});
 await direct.withDocumentShared(async(pdf,lease)=>{const page=await pdf.getPage(4),session=createAdaptivePreviewSourceSession({doc,source,page:4,edition,open,OPS,directLease:lease,borrowedPage:page,ordinaryVisual:true});assert.ok(session);try{
 const a=await acquireAdaptivePreviewSourcePage(session,{doc,source,page:4,edition});assert.ok(a?.current());const section=doc.sections[3],unit=section.units[14];assert.equal(unit.orig,'Fig 6b: Particles picked up using HT5790S MiraWIPES® after completely wiping with current fab wiper');
 const target='圖 6b：廠內原有的擦拭布擦完後，再用 HT5790S MiraWIPES® 高纖無塵布擦下的微粒。';const v=page.getViewport({scale:1.515});
 const proof=await prepareNativeLocalMultilinePreview({unit,committedTarget:target,ordinaryVisual:true,sourceRoleOnly:true,source,sourceSession:session,sourceDocument:doc,sourceSection:section,sourceOrdinal:14,edition,page,list:a.list,OPS,before:{width:928,height:1200},target:{canvas:{width:928,height:1200}},viewport:v,current:()=>true,createCanvas:()=>assert.fail('no render')});
 assert.ok(proof?.current());assert.equal(proof.paintAuthority,false);assert.equal(proof.saveAuthority,false);
 }finally{await closeAdaptivePreviewSourceSession(session);}});
 }finally{await direct.close();}
});

const additional=[['amat-wxp-wxz-correct',6,15],['foamtec-06',6,9],['foamtec-10',6,13],['foamtec-22',6,16],['foamtec-23',6,12],['foamtec-28',4,15],['foamtec-29',6,21],['foamtec-31',4,11],['foamtec-33',11,14],['foamtec-34',9,18],['tel-rie-pc',7,11]];
test('eleven other actual held same-role captions only use current private source, exact identifier and SKU',{skip:!process.env.RETAINED_SEVENTH_FIXTURES},async()=>{
 for(const [id,n,ordinal] of additional){const p=packs.find(x=>x.id===id),source=new Uint8Array(await readFile(join(process.env.RETAINED_SEVENTH_FIXTURES,id+'.pdf'))),edition=createHash('sha256').update(source).digest('hex');assert.equal(edition,p.rawSHA);
 const identity=beginPdfUploadIdentity(source);assert.equal(await identity.digest,edition);const open=(data,extra={})=>getDocument({data:new Uint8Array(data),verbosity:VerbosityLevel.ERRORS,disableFontFace:false,fontExtraProperties:true,...extra});
 const direct=pdfDirectSourceSession({open:()=>open(source),sourceBytes:source,readEdition:()=>edition,uploadIdentity:identity.token,openSource:open});let doc;
 try{await direct.withDocument(async(pdf,lease)=>{const sections=Array.from({length:p.pages},(_,i)=>({p:i+1}));doc={fileDigest:edition,sections};const a=await readAdaptiveUploadSourcePage({directLease:lease,source,edition,page:n,sections,OPS});assert.ok(a?.retained,id);sections[n-1]=a.extracted.section;doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(sections,edition);});
 await direct.withDocumentShared(async(pdf,lease)=>{const page=await pdf.getPage(n),session=createAdaptivePreviewSourceSession({doc,source,page:n,edition,open,OPS,directLease:lease,borrowedPage:page,ordinaryVisual:true});assert.ok(session);try{
 const a=await acquireAdaptivePreviewSourcePage(session,{doc,source,page:n,edition});assert.ok(a?.current());const section=doc.sections[n-1],sourceTitle=p.nativeSkeleton[n-1].units[ordinal].orig,fig=sourceTitle.match(/^Fig (\d+b): Particles picked up using HT5790S MiraWIPES® after completely wiping with current fab wiper$/iu)?.[1];assert.ok(fig,id);
 // The same exact printed figure/part owner may move ordinal when the
 // source parser joins adjacent authored fragments. Bind the unique actual
 // source in the current page, never the historical row count or width.
 const owner=section.units.flatMap((u,i)=>u.orig===sourceTitle?[i]:[]);assert.equal(owner.length,1,id+' unique current source owner');const currentOrdinal=owner[0],unit=section.units[currentOrdinal];const target='圖 '+fig+'：廠內原有的擦拭布擦完後，再用 HT5790S MiraWIPES® 高纖無塵布擦下的微粒。',v=page.getViewport({scale:1.515});const stages=[];
 const args={unit,committedTarget:target,ordinaryVisual:true,sourceRoleOnly:true,source,sourceSession:session,sourceDocument:doc,sourceSection:section,sourceOrdinal:currentOrdinal,edition,page,list:a.list,OPS,before:{width:928,height:1200},target:{canvas:{width:928,height:1200}},viewport:v,current:()=>true,onStage:x=>stages.push(x),createCanvas:()=>assert.fail('no render')};const proof=await prepareNativeLocalMultilinePreview(args);
 assert.ok(proof?.current(),id+':'+n+' '+stages.at(-1));assert.equal(proof.paintAuthority,false);assert.equal(proof.saveAuthority,false);assert.equal(await prepareNativeLocalMultilinePreview({...args,sourceOrdinal:currentOrdinal-1}),null,id+' wrong current owner');
 }finally{await closeAdaptivePreviewSourceSession(session)}});}finally{await direct.close()}
 }
});
