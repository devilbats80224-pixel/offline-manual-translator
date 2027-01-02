import test from 'node:test';
import assert from 'node:assert/strict';
import {PDFDocument,StandardFonts,PDFName} from 'pdf-lib';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {createHash} from 'node:crypto';
import {pdfDirectSourceSession,beginPdfUploadIdentity} from '../src/pdf-preview-session.mjs';
import {readAdaptiveUploadSourcePage,createAdaptivePreviewSourceSession,acquireAdaptivePreviewSourcePage,closeAdaptivePreviewSourceSession} from '../src/adaptive-preview-source-session.mjs';
import {readOrdinarySourceSceneGeometry} from '../src/ordinary-source-scene-geometry.mjs';
import {readRetainedOrdinaryProtectedGeometry} from '../src/ordinary-exact-recovered-visual.mjs';
import {atomicSourceProtectedGeometry} from '../src/pdf-native-atomic-removal-proof.mjs';
test('actual source scene protects a foreign skewed italic label, independent ordinary source owner can proceed',async()=>{
 const d=await PDFDocument.create({updateMetadata:false}),p=d.addPage([480,300]),font=await d.embedFont(StandardFonts.Helvetica),ctx=d.context;
 p.node.set(PDFName.of('Resources'),ctx.obj({Font:{F1:font.ref}}));p.node.set(PDFName.of('Contents'),ctx.register(ctx.flateStream('BT /F1 12 Tf 1 0 0 1 50 70 Tm (Clean chamber) Tj ET\nBT /F1 12 Tf 1 0 .342008 1 220 200 Tm (Precision PM Technique) Tj ET')));
 const source=new Uint8Array(await d.save()),edition=createHash('sha256').update(source).digest('hex'),identity=beginPdfUploadIdentity(source);assert.equal(await identity.digest,edition);
 const open=(data,extra={})=>getDocument({data:new Uint8Array(data),verbosity:VerbosityLevel.ERRORS,disableFontFace:false,fontExtraProperties:true,...extra});
 const direct=pdfDirectSourceSession({open:()=>open(source),sourceBytes:source,readEdition:()=>edition,uploadIdentity:identity.token,openSource:open});let doc;
 try{await direct.withDocument(async(pdf,lease)=>{const sections=[{p:1}];doc={fileDigest:edition,sections};const a=await readAdaptiveUploadSourcePage({directLease:lease,source,edition,page:1,sections,OPS});assert.ok(a?.retained);sections[0]=a.extracted.section;});
 await direct.withDocumentShared(async(pdf,lease)=>{const page=await pdf.getPage(1),token=createAdaptivePreviewSourceSession({doc,source,page:1,edition,open,OPS,directLease:lease,borrowedPage:page,ordinaryVisual:true});try{
 const scene=await acquireAdaptivePreviewSourcePage(token,{doc,source,page:1,edition});assert.ok(scene?.current());
 const i=scene.raw.items.findIndex(r=>r.str==='Clean chamber'),j=scene.raw.items.findIndex(r=>r.str==='Precision PM Technique');assert.ok(i>=0&&j>=0);
 const r=scene.raw.items[j];assert.ok(r.transform[2]>0);const opts={fillGeometry:true,records:true,retainOrthogonalVectorText:true};
 assert.equal(atomicSourceProtectedGeometry(scene.raw,new Set([i]),scene.list,scene.view.viewBox,OPS,opts),null,'strict original native gate remains held');
 const actual=readOrdinarySourceSceneGeometry(scene,new Set([i]),scene.view.viewBox,OPS);assert.ok(actual?.current(),'ordinary foreign sheared geometry must not block independent owner');
 const q=actual.native.find(p=>p.index===j)?.scope;assert.ok(q&&q[0]<r.transform[4]&&q[1]<r.transform[5]&&q[2]>r.transform[4]+r.width&&q[3]>r.transform[5]+r.height*.8);
 assert.equal(actual.native.some(p=>p.kind==='native'&&p.index===i),false);
 const args={scene,raw:scene.raw,selected:new Set([i]),list:scene.list,view:scene.view.viewBox,OPS,annotations:scene.annotations};
 const retained=readRetainedOrdinaryProtectedGeometry(args);assert.ok(retained?.current());assert.deepEqual(retained.geometry,actual.native);assert.deepEqual(retained.raster,actual.raster);
 assert.equal(readRetainedOrdinaryProtectedGeometry({...args,selected:new Set([j])}),null,'selected shear remains held');assert.equal(readRetainedOrdinaryProtectedGeometry({...args,raw:{...scene.raw}}),null,'wrong raw custody');
 assert.equal(readRetainedOrdinaryProtectedGeometry({...args,scene:null}),null,'legacy strict gate still held');assert.equal(readOrdinarySourceSceneGeometry(scene,new Set([j]),scene.view.viewBox,OPS),null,'no sheared target authoring authority');
 const refused=[];const onRefusal=reason=>refused.push(reason);
 assert.equal(readOrdinarySourceSceneGeometry({...scene},new Set([i]),scene.view.viewBox,OPS,{onRefusal}),null,'forged scene cannot admit foreign geometry');
 assert.equal(readOrdinarySourceSceneGeometry(scene,new Set([j]),scene.view.viewBox,OPS,{onRefusal}),null);
 assert.deepEqual(refused,['scene-current','selected-shear']);
 }finally{await closeAdaptivePreviewSourceSession(token);}});}finally{await direct.close();}
});
