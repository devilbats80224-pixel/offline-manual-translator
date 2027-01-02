import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {PDFDocument,PDFName,PDFString} from 'pdf-lib';
import {proveAdaptiveAuthoredShowFonts,hasAdaptiveAuthoredOriginalWitness,takeAdaptiveAuthoredOriginalWitness} from '../src/native-adaptive-authored-font.mjs';
import {captureBoundedNativeLogicalOmissionTranscript} from '../src/pdf-native-scoped-omission.mjs';
import {readAdaptiveUploadSourcePage,createAdaptivePreviewSourceSession,acquireAdaptivePreviewSourcePage,closeAdaptivePreviewSourceSession} from '../src/adaptive-preview-source-session.mjs';
import {pdfDirectSourceSession} from '../src/pdf-preview-session.mjs';
const H=b=>createHash('sha256').update(b).digest('hex'),N=PDFName.of;
test('actual authored native source roles accept only existing complete sole inert overprint proof without omission custody',async()=>{
 const {getDocument,OPS,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const {readFile}=await import('node:fs/promises'),{fileURLToPath}=await import('node:url');
 async function make(kind){
 const fontBytes=await readFile(new URL('../node_modules/pdfjs-dist/standard_fonts/LiberationSans-Regular.ttf',import.meta.url));
 const u=o=>fontBytes.readUInt16BE(o),i=o=>fontBytes.readInt16BE(o),U=o=>fontBytes.readUInt32BE(o);
 const tables=Object.fromEntries(Array.from({length:u(4)},(_,k)=>[fontBytes.toString('ascii',12+k*16,16+k*16),U(20+k*16)]));
 const head=tables.head,hhea=tables.hhea,hmtx=tables.hmtx,cmap=tables.cmap,units=u(head+18),metrics=u(hhea+34),fontScale=n=>Math.round(1000*n/units);
 const record=Array.from({length:u(cmap+2)},(_,k)=>cmap+4+k*8).find(k=>u(k)===3&&u(k+2)===1&&u(cmap+U(k+4))===4);
 assert.ok(record&&units&&metrics);const map=cmap+U(record+4),segments=u(map+6)/2,end=map+14,start=end+segments*2+2,delta=start+segments*2,range=delta+segments*2;
 const glyph=code=>{let k=0;while(k<segments&&code>u(end+k*2))k++;assert.ok(k<segments&&code>=u(start+k*2));const x=u(range+k*2),g=x?u(range+k*2+x+2*(code-u(start+k*2))):code;return g?(g+i(delta+k*2))&65535:0;};
 const widths=Array.from({length:95},(_,k)=>fontScale(u(hmtx+4*Math.min(glyph(k+32),metrics-1))));
 const d=await PDFDocument.create({updateMetadata:false}),p=d.addPage([240,120]),ctx=d.context;
 const descriptor=ctx.register(ctx.obj({Type:'FontDescriptor',FontName:'LiberationSans',Flags:32,FontBBox:[36,38,40,42].map(k=>fontScale(i(head+k))),ItalicAngle:0,Ascent:fontScale(i(hhea+4)),Descent:fontScale(i(hhea+6)),CapHeight:fontScale(i(hhea+4)),StemV:80,FontFile2:ctx.register(ctx.flateStream(fontBytes,{Length1:fontBytes.length}))}));
 const font=ctx.register(ctx.obj({Type:'Font',Subtype:'TrueType',BaseFont:'LiberationSans',FirstChar:32,LastChar:126,Widths:widths,Encoding:'WinAnsiEncoding',FontDescriptor:descriptor}));

  const state=ctx.register(ctx.obj(kind==='nonneutral'?{Type:'ExtGState',OPM:1,OP:true}:kind==='wrong-mode'?{Type:'ExtGState',OPM:0}:kind==='unknown-field'?{Type:'ExtGState',OPM:1,Unknown:1}:{Type:'ExtGState',OPM:1}));
  p.node.set(N('Resources'),ctx.obj({Font:{F1:font},ExtGState:{GS1:state},ProcSet:['PDF','Text']}));
  if(kind==='annotated')p.node.addAnnot(ctx.register(ctx.obj({Type:'Annot',Subtype:'Text',Rect:[180,5,190,15],F:2,Contents:PDFString.of('Synthetic annotation')})));
  p.node.set(N('Contents'),ctx.register(ctx.flateStream('q /GS1 gs BT /F1 12 Tf 20 80 Td (Synthetic native font role) Tj ET Q\n'+(kind==='standard-path'?'20 10 m 50 10 l S\n':kind==='foreign-operator'?'0.5 g 20 10 m 50 10 l S\n':''))));
  return new Uint8Array(await d.save({useObjectStreams:false}));
 }
 const open=(bytes,extra={})=>getDocument({data:new Uint8Array(bytes),disableFontFace:true,fontExtraProperties:true,useSystemFonts:false,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),verbosity:VerbosityLevel.ERRORS,...extra});
 async function proofFor(source,pg,list,sourceSession=null){
  const sourceSha=H(source),trace=captureBoundedNativeLogicalOmissionTranscript(pg,list,OPS),show=trace?.out.find(x=>x.text==='Synthetic native font role');
  assert.ok(show?.eligible,'actual native text operator selected');
  const stages=[],targets=[{scope:show.bounds.slice(),original:show.text}];
  const proof=await proveAdaptiveAuthoredShowFonts({source,sourceSha,pageNumber:1,page:pg,list,OPS,indices:[show.i],retainOriginalMode:false,retainOriginalTargets:targets,sourceSession,current:()=>true,onStage:x=>stages.push(x)});
  return {proof,stages,targets,sourceSha};
 }
 const source=await make('sole'),direct=pdfDirectSourceSession({open:()=>open(source),sourceBytes:source,readEdition:()=>H(source),openSource:open});
 try{
  const doc={fileDigest:H(source),sections:[]};
  await direct.withDocument(async(pdf,lease)=>{const uploaded=await readAdaptiveUploadSourcePage({directLease:lease,source,edition:doc.fileDigest,page:1,sections:doc.sections,OPS});assert.ok(uploaded?.retained);doc.sections.push(uploaded.extracted.section);});
  await direct.withDocument(async(pdf,lease)=>{
   const pg=await pdf.getPage(1),token=createAdaptivePreviewSourceSession({doc,source,page:1,edition:doc.fileDigest,open,OPS,directLease:lease,borrowedPage:pg});assert.ok(token);
   try{
    const a=await acquireAdaptivePreviewSourcePage(token,{source,page:1,edition:doc.fileDigest,doc});assert.ok(a);
    for(const shared of [null,token]){
     const result=await proofFor(source,a.page,a.list,shared);assert.ok(result.proof?.sourceOnly===true&&result.proof?.paintAuthority===false,'existing strict sole overprint source roles must be available');
     assert.ok(result.stages.includes('authored-font-sole-overprint-source-current'));
     assert.equal(result.proof.roles.length,1);assert.equal(hasAdaptiveAuthoredOriginalWitness(result.proof,false),false);
     assert.equal(takeAdaptiveAuthoredOriginalWitness(result.proof,{source,sourceSha:result.sourceSha,pageNumber:1,mode:false,targets:result.targets,current:()=>true}),null,'sole source mode cannot be reused as different omission mode');
    }
   }finally{await closeAdaptivePreviewSourceSession(token);}
  });
 }finally{await direct.close();}
 const standard=await make('standard-path'),standardTask=open(standard);
 try{const pg=await (await standardTask.promise).getPage(1),list=await pg.getOperatorList(),r=await proofFor(standard,pg,list);assert.ok(r.proof?.sourceOnly===true&&r.proof?.paintAuthority===false);assert.equal(hasAdaptiveAuthoredOriginalWitness(r.proof,false),false);assert.ok(r.stages.includes('authored-font-sole-overprint-source-current'));}finally{await standardTask.destroy();}
 for(const kind of ['nonneutral','wrong-mode','unknown-field','annotated','foreign-operator']){
  const b=await make(kind),task=open(b);
  try{const pg=await (await task.promise).getPage(1),list=await pg.getOperatorList(),r=await proofFor(b,pg,list);assert.equal(r.proof,null,kind+' cannot use sole source invariant');}finally{await task.destroy();}
 }
});
