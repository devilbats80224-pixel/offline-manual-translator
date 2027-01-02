import test from 'node:test';import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';import {fileURLToPath} from 'node:url';
import {PDFDocument,PDFName,StandardFonts} from 'pdf-lib';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {pdfDirectSourceSession} from '../src/pdf-preview-session.mjs';
import {readAdaptiveUploadSourcePage,createAdaptivePreviewSourceSession,acquireAdaptivePreviewSourcePage,closeAdaptivePreviewSourceSession,currentOrdinaryVisualOperatorScene} from '../src/adaptive-preview-source-session.mjs';
import {adjacentOperatorSnapshot} from '../src/rotated-native-frame.mjs';
const H=b=>createHash('sha256').update(b).digest('hex');
test('a genuine oversized graphic operand retains the complete ordinary original source graph without any strict native grant',async()=>{
 const d=await PDFDocument.create({updateMetadata:false}),p=d.addPage([240,140]),font=await d.embedFont(StandardFonts.Helvetica),N=PDFName.of,ctx=d.context;
 p.node.set(N('Resources'),ctx.obj({Font:{F1:font.ref}}));
 // Actual PDF path, not a manufactured PDF.js operator graph. A single
 // graphic operand contains many vertices; native authored text is separate.
 const vertices=Array.from({length:24000},(_,i)=>`${20+i%120} ${20+(i%2)*10} l`).join('\n');
 p.node.set(N('Contents'),ctx.register(ctx.flateStream('0 0 0 RG 1 w 20 20 m\n'+vertices+'\nS\nBT /F1 12 Tf 20 110 Td (Synthetic native source row) Tj ET')));
 const source=new Uint8Array(await d.save({useObjectStreams:false})),edition=H(source),doc={fileDigest:edition,sections:[]};
 const open=(bytes,opts={})=>getDocument({data:new Uint8Array(bytes),disableFontFace:false,fontExtraProperties:true,useSystemFonts:false,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),verbosity:VerbosityLevel.ERRORS,...opts});
 const direct=pdfDirectSourceSession({sourceBytes:source,readEdition:()=>edition,open:()=>open(source),openSource:open});
 try{await direct.withDocumentShared(async(pdf,lease)=>{
  const uploaded=await readAdaptiveUploadSourcePage({directLease:lease,source,edition,page:1,sections:doc.sections,OPS});assert.ok(uploaded?.extracted?.section);doc.sections.push(uploaded.extracted.section);
  const list=uploaded.list,at=list.fnArray.findIndex((n,i)=>n===OPS.constructPath&&list.argsArray[i]?.[1]?.some?.(v=>ArrayBuffer.isView(v)&&v.length>65536));assert.ok(at>=0,'actual original graphic operand exceeds old single typed-array cap');assert.equal(adjacentOperatorSnapshot({fnArray:[list.fnArray[at]],argsArray:[list.argsArray[at]]},{retainCurrent:true}),null,'legacy size guard refuses true graphic');
  assert.equal(uploaded.retained,true,'exact ordinary source scene must not reject an unrelated large graphic operand');
  const page=uploaded.page,session=createAdaptivePreviewSourceSession({doc,source,page:1,edition,open,OPS,directLease:lease,borrowedPage:page,ordinaryVisual:true});assert.ok(session);
  try{const a=await acquireAdaptivePreviewSourcePage(session,{doc,source,page:1,edition});assert.ok(a?.current());assert.equal(a.raw,uploaded.raw);assert.equal(a.list,list);assert.ok(a.ordinarySceneOnly);assert.equal(currentOrdinaryVisualOperatorScene(a,{page,list}),a);assert.equal(currentOrdinaryVisualOperatorScene({...a},{page,list}),null);
   const strict=createAdaptivePreviewSourceSession({doc,source,page:1,edition,open,OPS,directLease:lease,borrowedPage:page});try{assert.equal(await acquireAdaptivePreviewSourcePage(strict,{doc,source,page:1,edition}),null,'ordinary graph is not a strict native artifact');}finally{await closeAdaptivePreviewSourceSession(strict);}
   const path=list.argsArray[at][1].find(v=>ArrayBuffer.isView(v)&&v.length>65536),old=path[25];path[25]+=1;assert.equal(a.terminal(),false,'changed genuine graphic operand revokes scene');path[25]=old;assert.equal(a.terminal(),false,'restoring observed mutation cannot grant source authority');
  }finally{await closeAdaptivePreviewSourceSession(session);}
 });}finally{await direct.close();}
});
