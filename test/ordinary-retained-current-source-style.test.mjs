import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';
import {PDFDocument,PDFName,StandardFonts,rgb} from 'pdf-lib';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {pdfDirectSourceSession,beginPdfUploadIdentity} from '../src/pdf-preview-session.mjs';
import {readAdaptiveUploadSourcePage,createAdaptivePreviewSourceSession,acquireAdaptivePreviewSourcePage,closeAdaptivePreviewSourceSession,currentOrdinaryVisualOperatorScene} from '../src/adaptive-preview-source-session.mjs';
import {bindNativeItemOwnershipDocument,nativeOwnedPrimaryLineIndicesForDocument} from '../src/native-item-ownership.mjs';
import {captureOrdinaryVisualLogicalSourceTranscript,ordinaryVisualSelectedModeZeroShowsDisjoint} from '../src/pdf-native-scoped-omission.mjs';
import {matchOrdinaryRecoveredLatinLine,readOrdinaryRetainedShiftedStyle} from '../src/ordinary-exact-recovered-visual.mjs';
import {readOrdinaryWhiteRenderedShowRoles} from '../src/native-adaptive-authored-font.mjs';
test('ordinary exact unshifted current source may read actual renderer roles when native style transcript lacks embedded font witness',async()=>{
 const d=await PDFDocument.create({updateMetadata:false}),p=d.addPage([240,120]),font=await d.embedFont(StandardFonts.Helvetica);
 p.drawText('Clean chamber.',{x:18,y:90,size:12,font,color:rgb(0,0,0)});p.drawText('Inspect cover.',{x:18,y:50,size:12,font,color:rgb(0.5,0,0)});
 await font.embed();const fd=d.context.lookup(font.ref);fd.set(PDFName.of('FontMatrix'),d.context.obj([.001,0,0,.001,0,0]));fd.set(PDFName.of('FontDescriptor'),d.context.register(d.context.obj({Type:'FontDescriptor',FontName:'Helvetica',Flags:32,FontBBox:[-166,-225,1000,931],ItalicAngle:0,Ascent:718,Descent:-207,CapHeight:718,StemV:88})));
 const source=new Uint8Array(await d.save()),edition=createHash('sha256').update(source).digest('hex'),identity=beginPdfUploadIdentity(source);assert.equal(await identity.digest,edition);
 const open=(data,extra={})=>getDocument({data:new Uint8Array(data),verbosity:VerbosityLevel.ERRORS,disableFontFace:false,fontExtraProperties:true,...extra});
 const direct=pdfDirectSourceSession({open:()=>open(source),sourceBytes:source,readEdition:()=>edition,uploadIdentity:identity.token,openSource:open});let doc;
 try{await direct.withDocument(async(pdf,lease)=>{const sections=[{p:1}];doc={fileDigest:edition,sections};const a=await readAdaptiveUploadSourcePage({directLease:lease,source,edition,page:1,sections,OPS});assert.ok(a?.retained);sections[0]=a.extracted.section;doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(sections,edition);});
 await direct.withDocumentShared(async(pdf,lease)=>{const page=await pdf.getPage(1),section=doc.sections[0],session=createAdaptivePreviewSourceSession({doc,source,page:1,edition,open,OPS,directLease:lease,borrowedPage:page,ordinaryVisual:true});assert.ok(session);try{
 const scene=await acquireAdaptivePreviewSourcePage(session,{doc,source,page:1,edition});assert.ok(currentOrdinaryVisualOperatorScene(scene,{page,list:scene.list}));const trace=captureOrdinaryVisualLogicalSourceTranscript(page,scene.list,OPS,scene);assert.ok(trace);
 const ordinal=section.units.findIndex(u=>u.orig==='Clean chamber.'),unit=section.units[ordinal],box=unit.boxes[0],lines=nativeOwnedPrimaryLineIndicesForDocument(doc,1,ordinal);assert.ok(lines?.current());const q=[box.x,box.y-box.h*.22,box.x+box.w,box.y+box.h*.88],matched=matchOrdinaryRecoveredLatinLine(trace.out,q,box.text);assert.equal(matched.length,1);const actual=matched[0].map(n=>trace.out[n]),ids=actual.map(r=>r.i);assert.ok(ordinaryVisualSelectedModeZeroShowsDisjoint(trace,ids));assert.ok(actual.every(r=>r.eligible));assert.ok(actual.some(r=>!r.style),'real unembedded standard font lacks strict embedded style');
 const proof=await readOrdinaryWhiteRenderedShowRoles({source,pageNumber:1,page,list:scene.list,OPS,indices:ids,edition,sourceSession:session,current:scene.current,ordinaryAuthoredInk:true});assert.ok(proof?.current());assert.ok(readOrdinaryRetainedShiftedStyle(proof,[{ids}]));
 const code=readFileSync(new URL('../src/ordinary-exact-recovered-visual.mjs',import.meta.url),'utf8'),expression=code.match(/const needsSourceRole=([^;]+);/u)?.[1];assert.ok(expression);const decide=new Function('scene','shifted','actual','return '+expression);
 assert.equal(decide(scene,null,actual),true,'exact current unshifted selected SHOW must reach existing role proof instead of show-style hold');assert.equal(decide(null,null,actual),false,'strict unleased path cannot use the ordinary renderer role fallback');
 assert.equal(readOrdinaryRetainedShiftedStyle({...proof,roles:[]},[{ids}]),null);assert.equal(readOrdinaryRetainedShiftedStyle({...proof,roles:proof.roles.map(r=>({...r,index:r.index+1}))},[{ids}]),null);
 }finally{await closeAdaptivePreviewSourceSession(session);}});}finally{await direct.close();}
});
