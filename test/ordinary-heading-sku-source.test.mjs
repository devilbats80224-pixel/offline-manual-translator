import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import {PDFDocument,PDFName} from 'pdf-lib';
import {readFile} from 'node:fs/promises';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {pdfDirectSourceSession,beginPdfUploadIdentity} from '../src/pdf-preview-session.mjs';
import {readAdaptiveUploadSourcePage,createAdaptivePreviewSourceSession,acquireAdaptivePreviewSourcePage,closeAdaptivePreviewSourceSession,currentOrdinaryVisualOperatorScene} from '../src/adaptive-preview-source-session.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {captureOrdinaryVisualLogicalSourceTranscript} from '../src/pdf-native-scoped-omission.mjs';
import {resolveLocalNativeLineMembership} from '../src/pdf-local-multiline-preview.mjs';
import {readOrdinaryWhiteRenderedShowRoles,readOrdinaryExactSkuInkSpans} from '../src/native-adaptive-authored-font.mjs';
test('actual synthetic native source has one complete colored SKU and a large authored title',async()=>{
 const d=await PDFDocument.create({updateMetadata:false}),p=d.addPage([480,300]),ctx=d.context,N=PDFName.of;
 const makeFont=async(style)=>{const fontBytes=await readFile(new URL('../node_modules/pdfjs-dist/standard_fonts/LiberationSans-'+style+'.ttf',import.meta.url));
 const u=o=>fontBytes.readUInt16BE(o),i=o=>fontBytes.readInt16BE(o),U=o=>fontBytes.readUInt32BE(o);
 const tables=Object.fromEntries(Array.from({length:u(4)},(_,k)=>[fontBytes.toString('ascii',12+k*16,16+k*16),U(20+k*16)]));
 const head=tables.head,hhea=tables.hhea,hmtx=tables.hmtx,cmap=tables.cmap,units=u(head+18),metrics=u(hhea+34),fontScale=n=>Math.round(1000*n/units);
 const record=Array.from({length:u(cmap+2)},(_,k)=>cmap+4+k*8).find(k=>u(k)===3&&u(k+2)===1&&u(cmap+U(k+4))===4);assert.ok(record&&units&&metrics);
 const map=cmap+U(record+4),segments=u(map+6)/2,end=map+14,start=end+segments*2+2,delta=start+segments*2,range=delta+segments*2;
 const glyph=code=>{let k=0;while(k<segments&&code>u(end+k*2))k++;assert.ok(k<segments&&code>=u(start+k*2));const x=u(range+k*2);if(!x)return (code+i(delta+k*2))&65535;const g=u(range+k*2+x+2*(code-u(start+k*2)));return g?(g+i(delta+k*2))&65535:0;};
 const widths=Array.from({length:95},(_,k)=>fontScale(u(hmtx+4*Math.min(glyph(k+32),metrics-1))));
 const name=style==='Bold'?'LiberationSans-Bold':'LiberationSans';
 const descriptor=ctx.register(ctx.obj({Type:'FontDescriptor',FontName:name,Flags:32,FontBBox:[36,38,40,42].map(k=>fontScale(i(head+k))),ItalicAngle:0,Ascent:fontScale(i(hhea+4)),Descent:fontScale(i(hhea+6)),CapHeight:fontScale(i(hhea+4)),StemV:style==='Bold'?120:80,FontFile2:ctx.register(ctx.flateStream(fontBytes,{Length1:fontBytes.length}))}));
 return ctx.register(ctx.obj({Type:'Font',Subtype:'TrueType',BaseFont:name,FirstChar:32,LastChar:126,Widths:widths,Encoding:'WinAnsiEncoding',FontDescriptor:descriptor}));};
 const font=await makeFont('Regular');p.node.set(N('Resources'),ctx.obj({Font:{F1:font}}));
 p.node.set(N('Contents'),ctx.register(ctx.flateStream('BT /F1 22 Tf 50 230 Td (AMAT CMP) Tj ET\nBT /F1 12 Tf 50 150 Td (Clean ) Tj 0 .439215686 .752941177 rg (HT1700) Tj 0 0 0 rg ( after use.) Tj ET')));
 const source=new Uint8Array(await d.save()),edition=createHash('sha256').update(source).digest('hex'),identity=beginPdfUploadIdentity(source);assert.equal(await identity.digest,edition);
 const open=(data,extra={})=>getDocument({data:new Uint8Array(data),verbosity:VerbosityLevel.ERRORS,disableFontFace:false,fontExtraProperties:true,...extra});
 const direct=pdfDirectSourceSession({open:()=>open(source),sourceBytes:source,readEdition:()=>edition,uploadIdentity:identity.token,openSource:open});let doc;
 try{
 await direct.withDocument(async(pdf,lease)=>{const sections=[{p:1}];doc={fileDigest:edition,sections};const a=await readAdaptiveUploadSourcePage({directLease:lease,source,edition,page:1,sections,OPS});assert.ok(a?.retained);sections[0]=a.extracted.section;doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(sections,edition);});
 await direct.withDocumentShared(async(pdf,lease)=>{const page=await pdf.getPage(1),session=createAdaptivePreviewSourceSession({doc,source,page:1,edition,open,OPS,directLease:lease,borrowedPage:page,ordinaryVisual:true});assert.ok(session);try{
 const a=await acquireAdaptivePreviewSourcePage(session,{doc,source,page:1,edition});assert.ok(a?.current()); const scene=currentOrdinaryVisualOperatorScene(a,{page,list:a.list});assert.ok(scene);
 const section=doc.sections[0],hd=section.units.find(u=>u.orig==='AMAT CMP'),row=section.units.find(u=>u.orig==='Clean HT1700 after use.');assert.ok(hd&&row);assert.ok(hd.boxes[0].h>20);assert.ok(resolveLocalNativeLineMembership({doc,section,ordinal:section.units.indexOf(hd),unit:hd,raw:a.raw})?.current());
 const trace=captureOrdinaryVisualLogicalSourceTranscript(page,a.list,OPS,a);assert.ok(trace);
 const indices=trace.out.filter(q=>q.bounds?.[1]<170&&q.bounds?.[3]>140).map(q=>q.i);const roleProof=await readOrdinaryWhiteRenderedShowRoles({source,edition,pageNumber:1,page,list:a.list,OPS,indices,sourceSession:session,current:()=>true,ordinaryAuthoredInk:true});assert.ok(roleProof?.current());
 const target='使用後清潔 HT1700。',r=readOrdinaryExactSkuInkSpans({source:row.orig,target,roleProof});assert.ok(r,'complete single colored SKU must not require a second SKU');assert.deepEqual(r.spans.map(s=>target.slice(s.start,s.end)),['HT1700']);
 assert.equal(readOrdinaryExactSkuInkSpans({source:row.orig,target:target.replace('HT1700','HT1701'),roleProof}),null);assert.equal(readOrdinaryExactSkuInkSpans({source:row.orig,target,roleProof:{...roleProof}}),null);
 const {prepareNativeLocalMultilinePreview,ordinaryLocalSourceLineHeightAllowed}=await import('../src/pdf-local-multiline-preview.mjs');
 const inspectLate=async ordinaryVisual=>{const stages=[],before={width:480,height:300},target={canvas:{width:480,height:300}};let live=true;
 await prepareNativeLocalMultilinePreview({unit:hd,committedTarget:'AMAT CMP（化學機械研磨）',ordinaryVisual,source,sourceSession:session,sourceDocument:doc,sourceSection:section,sourceOrdinal:section.units.indexOf(hd),edition,page,list:a.list,OPS,before,target,viewport:page.getViewport({scale:1}),current:()=>live,createCanvas:()=>assert.fail('source-only regression must not render'),onStage:stage=>{stages.push(stage);if(stage==='local-multiline-source-lines-current')live=false;}});
 return stages;};
 assert.ok((await inspectLate(true)).includes('local-multiline-source-lines-current'),'actual ordinary late owner must reach exact source SHOW binding before any rendering');
 assert.ok((await inspectLate(false)).includes('local-multiline-semantic-held'),'strict native still rejects height');assert.equal(ordinaryLocalSourceLineHeightAllowed(hd.boxes[0],scene),true);assert.equal(ordinaryLocalSourceLineHeightAllowed(hd.boxes[0],null),false);assert.equal(ordinaryLocalSourceLineHeightAllowed({...hd.boxes[0],h:1.02},scene),false);
 }finally{await closeAdaptivePreviewSourceSession(session);}});
 }finally{await direct.close();}
});
