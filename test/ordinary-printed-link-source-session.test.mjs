import test from 'node:test';import assert from 'node:assert/strict';
import {PDFDocument,StandardFonts,PDFName,PDFString} from 'pdf-lib';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {createHash} from 'node:crypto';
import {pdfDirectSourceSession,beginPdfUploadIdentity} from '../src/pdf-preview-session.mjs';
import {readAdaptiveUploadSourcePage,createAdaptivePreviewSourceSession,acquireAdaptivePreviewSourcePage,closeAdaptivePreviewSourceSession} from '../src/adaptive-preview-source-session.mjs';
import {readOrdinarySourceSceneGeometry} from '../src/ordinary-source-scene-geometry.mjs';
import {captureOrdinarySourceLinkScopes,capturePassivePreviewLinkScopes} from '../src/passive-preview-link-scope.mjs';
test('ordinary original upload owns the real distant printed URI at first lease, strict native path remains held',async()=>{
 const d=await PDFDocument.create({updateMetadata:false}),p=d.addPage([612,792]),font=await d.embedFont(StandardFonts.Helvetica),ctx=d.context;
 p.node.set(PDFName.of('Resources'),ctx.obj({Font:{F1:font.ref}}));
 p.node.set(PDFName.of('Contents'),ctx.register(ctx.flateStream('BT /F1 12 Tf 1 0 0 1 303.3 557.76 Tm (HT5790S) Tj ET\nBT /F1 12 Tf 1 0 0 1 387.48 250 Tm (Synthetic caption) Tj ET')));
 const uri='https://example.com/source-item';p.node.set(PDFName.of('Annots'),ctx.obj([ctx.register(ctx.obj({Type:'Annot',Subtype:'Link',F:4,Rect:[303.3,555.276,351.258,570.168],Border:[0,0,0],A:{S:'URI',URI:PDFString.of(uri)}}))]));
 const source=new Uint8Array(await d.save()),edition=createHash('sha256').update(source).digest('hex'),identity=beginPdfUploadIdentity(source);assert.equal(await identity.digest,edition);
 const open=(data,extra={})=>getDocument({data:new Uint8Array(data),verbosity:VerbosityLevel.ERRORS,disableFontFace:false,fontExtraProperties:true,...extra});
 const direct=pdfDirectSourceSession({open:()=>open(source),sourceBytes:source,readEdition:()=>edition,uploadIdentity:identity.token,openSource:open});let doc,retained,rawReads=0;
 try{await direct.withDocument(async(pdf,lease)=>{const sections=[{p:1}];doc={fileDigest:edition,sections};const page=await pdf.getPage(1),read=page.getTextContent.bind(page);page.getTextContent=(...a)=>{rawReads++;return read(...a);};
 const a=await readAdaptiveUploadSourcePage({directLease:lease,source,edition,page:1,sections,OPS});assert.ok(a);sections[0]=a.extracted.section;retained=a;
 const originalReads=rawReads;
 assert.equal(a.annotations[0].overlaidText,'HT5790S');assert.equal(capturePassivePreviewLinkScopes(a.annotations,a.view.viewBox),null);assert.ok(captureOrdinarySourceLinkScopes(a.annotations,a.view.viewBox,a.raw.items)?.current());
 assert.ok(a.retained,'source-only ordinary lease retains protected actual flags4 URI');
 const ordinary=createAdaptivePreviewSourceSession({doc,source,page:1,edition,open,OPS,directLease:lease,borrowedPage:page,ordinaryVisual:true});
 try{const scene=await acquireAdaptivePreviewSourcePage(ordinary,{doc,source,page:1,edition});assert.ok(scene?.current());assert.equal(scene.raw,a.raw);assert.equal(scene.annotations,a.annotations);assert.equal(rawReads,originalReads);
 const i=scene.raw.items.findIndex(x=>x.str==='Synthetic caption'),geometry=readOrdinarySourceSceneGeometry(scene,new Set([i]),scene.view.viewBox,OPS);assert.ok(geometry?.current());assert.equal(geometry.links.disjoint([[387,248,530,270]]),true);assert.equal(geometry.links.disjoint([a.annotations[0].rect]),false);
 }finally{await closeAdaptivePreviewSourceSession(ordinary);}
 const strict=createAdaptivePreviewSourceSession({doc,source,page:1,edition,open,OPS,directLease:lease,borrowedPage:page});try{assert.equal(await acquireAdaptivePreviewSourcePage(strict,{doc,source,page:1,edition}),null);assert.equal(rawReads,originalReads);}finally{await closeAdaptivePreviewSourceSession(strict);}
 });}finally{await direct.close();}
});
