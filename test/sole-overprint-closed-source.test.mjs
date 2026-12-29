import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {PDFDocument,PDFName,StandardFonts} from 'pdf-lib';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {fileURLToPath} from 'node:url';
import {readNativePageResourceWitness,attestHorizontalFont} from '../src/pdf-native-resource-witness.mjs';
import {adaptiveRawFontShows,readAdaptiveAuthoredSoleOverprintScope,proveAdaptiveAuthoredShowFonts} from '../src/native-adaptive-authored-font.mjs';
import {atomicSourceProtectedGeometry} from '../src/pdf-native-atomic-removal-proof.mjs';
import {prepareAdaptiveOrdinaryExactAdvanceOmission,captureBoundedNativeLogicalOmissionTranscript} from '../src/pdf-native-scoped-omission.mjs';
const N=PDFName.of,H=b=>createHash('sha256').update(b).digest('hex');
async function fixture({extra='',symbolic=false,flags=4,last=1,group=false,secondState=false,blank='( )',embedded=false}={}){
 const doc=await PDFDocument.create({updateMetadata:false}),p=doc.addPage([200,200]),c=doc.context,font=await doc.embedFont(StandardFonts.Helvetica),gs=c.register(c.obj({Type:'ExtGState',OPM:1})),resources={Font:{F1:font.ref},ExtGState:{G:gs},ProcSet:['PDF','Text']};
 if(embedded){
 const fontBytes=await readFile(new URL('../node_modules/pdfjs-dist/standard_fonts/LiberationSans-Regular.ttf',import.meta.url));
 const u=o=>fontBytes.readUInt16BE(o),i=o=>fontBytes.readInt16BE(o),U=o=>fontBytes.readUInt32BE(o);
 const tables=Object.fromEntries(Array.from({length:u(4)},(_,k)=>[fontBytes.toString('ascii',12+k*16,16+k*16),U(20+k*16)]));
 const head=tables.head,hhea=tables.hhea,hmtx=tables.hmtx,cmap=tables.cmap,units=u(head+18),metrics=u(hhea+34),scale=n=>Math.round(1000*n/units);
 const record=Array.from({length:u(cmap+2)},(_,k)=>cmap+4+k*8).find(k=>u(k)===3&&u(k+2)===1&&u(cmap+U(k+4))===4);
 assert.ok(record&&units&&metrics);const map=cmap+U(record+4),segments=u(map+6)/2,end=map+14,start=end+segments*2+2,delta=start+segments*2,range=delta+segments*2;
 const glyph=code=>{let k=0;while(k<segments&&code>u(end+k*2))k++;assert.ok(k<segments&&code>=u(start+k*2));const x=u(range+k*2),g=x?u(range+k*2+x+2*(code-u(start+k*2))):code;return g?(g+i(delta+k*2))&65535:0;};
 const widths=Array.from({length:95},(_,k)=>scale(u(hmtx+4*Math.min(glyph(k+32),metrics-1))));
 const ctx=c;
 const descriptor=ctx.register(ctx.obj({Type:'FontDescriptor',FontName:'LiberationSans',Flags:32,FontBBox:[36,38,40,42].map(k=>scale(i(head+k))),ItalicAngle:0,Ascent:scale(i(hhea+4)),Descent:scale(i(hhea+6)),CapHeight:scale(i(hhea+4)),StemV:80,FontFile2:ctx.register(ctx.flateStream(fontBytes,{Length1:fontBytes.length}))}));
 const font=ctx.register(ctx.obj({Type:'Font',Subtype:'TrueType',BaseFont:'LiberationSans',FirstChar:32,LastChar:126,Widths:widths,Encoding:'WinAnsiEncoding',FontDescriptor:descriptor}));

resources.Font.F1=font;
}
 if(secondState)resources.ExtGState.H=c.register(c.obj({Type:'ExtGState',OP:true}));
 if(symbolic){
  const bytes=await readFile(new URL('../node_modules/pdfjs-dist/standard_fonts/LiberationSans-Regular.ttf',import.meta.url)),fontRef=c.register(c.flateStream(bytes,{Length1:bytes.length})),
   descriptor=c.register(c.obj({Type:'FontDescriptor',FontName:'ClosedForeignSymbol',Flags:flags,FontBBox:[-200,-300,1000,1000],ItalicAngle:0,Ascent:900,Descent:-200,CapHeight:700,StemV:80,FontFile2:fontRef})),
   toUnicode=c.register(c.flateStream('begincmap\n1 beginbfchar\n<01> <0041>\nendbfchar\nendcmap'));
  resources.Font.F2=c.register(c.obj({Type:'Font',Subtype:'TrueType',BaseFont:'ClosedForeignSymbol',FirstChar:1,LastChar:last,Widths:[500],FontDescriptor:descriptor,ToUnicode:toUnicode}));
 }
 p.node.set(N('Resources'),c.obj(resources));
 if(group)p.node.set(N('Group'),c.obj({Type:'Group',S:'Transparency'}));
 p.node.set(N('Contents'),c.register(c.flateStream('q /G gs 10 10 100 100 re f 1 1 m 8 1 l 8 8 l h W n 1 1 8 8 re f* BT /F1 12 Tf 20 140 Td (Synthetic row) Tj '+blank+" ' "+(symbolic?'/F2 9 Tf <01> Tj ':'')+'ET '+extra+' Q')));
 const bytes=new Uint8Array(await doc.save({useObjectStreams:false}));return {bytes,doc:await PDFDocument.load(bytes,{updateMetadata:false}),edition:H(bytes)};
}
const witness=(a,extra={})=>readNativePageResourceWitness({document:a.doc,pageNumber:1,ordered:true,scopedOriginalSha:a.edition,soleOverprintModeResources:true,...extra});
test('sole OPM direct path fill and clipping retain graph; only exact nonselected blank quote enters source SHOW ordering',async()=>{
 const a=await fixture(),w=await witness(a);assert.ok(w?.soleOverprintModeResourceClosure);assert.equal(w.foreignPreservedSymbolicFonts,undefined);
 assert.equal(adaptiveRawFontShows(w.decodedBytes,w.fonts),null,'legacy raw mapper remains strict unless authenticated sole mode');
 const rows=adaptiveRawFontShows(w.decodedBytes,w.fonts,{soleBlankNextLine:true});assert.notEqual(rows[0].kind,'blank-next-line');assert.equal(rows.length,2);assert.equal(rows[1].kind,'blank-next-line');
 const odd=await fixture({blank:'(not blank)'}),oddW=await witness(odd);assert.ok(oddW);assert.equal(adaptiveRawFontShows(oddW.decodedBytes,oddW.fonts,{soleBlankNextLine:true}),null);
 for(const options of [{extra:'/X Do'},{extra:'/Pattern cs'},{extra:'/H gs',secondState:true},{group:true}])assert.equal(await witness(await fixture(options)),null);
});
test('exact embedded symbolic single code is foreign-only, does not grant selected horizontal font, and requires explicit sole mode',async()=>{
 const a=await fixture({symbolic:true});assert.equal(await witness(a),null);
 const w=await witness(a,{preservedSymbolicFonts:true});assert.ok(w?.soleOverprintModeResourceClosure);assert.equal(w.foreignPreservedSymbolicFonts,true);
 const [alias,f]=Object.entries(w.fonts).find(([,x])=>x.foreignPreservedSymbolic===true);assert.equal(attestHorizontalFont(w.fonts,alias,{name:f.base,vertical:false,isType3Font:false,fontMatrix:[.001,0,0,.001,0,0]}),null);
 assert.equal(await readNativePageResourceWitness({document:a.doc,pageNumber:1,ordered:true,preservedSymbolicFonts:true}),null);
 for(const options of [{flags:32},{last:2}])assert.equal(await witness(await fixture({symbolic:true,...options}),{preservedSymbolicFonts:true}),null);
 const forged=Object.freeze({scope:w.soleOverprintModeResourceClosure}),targets=[{original:'Synthetic row',scope:[20,130,110,150]}];
 assert.equal(readAdaptiveAuthoredSoleOverprintScope(forged,{source:a.bytes,sourceSha:a.edition,pageNumber:1,targets,current:()=>true}),null);
 let opened=0;assert.equal(await prepareAdaptiveOrdinaryExactAdvanceOmission({source:a.bytes,sourceSha:a.edition,targets,pageNumber:1,displayRotation:0,current:()=>true,authoredSoleOverprint:forged,open:()=>{opened++;throw Error('unexpected renderer');},OPS}),null);assert.equal(opened,0);
});
test('adaptive-only enclosed orthogonal retained label is fully protected by an existing vector, never changes legacy or admits skew/reflection/uncontained',async()=>{
 const vector=[0,0,100,100],list={fnArray:[OPS.constructPath],argsArray:[[OPS.fill,[[0,0,0,1,100,0,1,100,100,1,0,100,4]],vector]]},view=[0,0,200,200],selected=new Set(),raw={items:[{str:'A',dir:'ltr',transform:[0,10,-10,0,50,35],width:15,height:10}]};
 const run=(r=raw,opt={})=>atomicSourceProtectedGeometry(r,selected,list,view,OPS,{fillGeometry:true,records:true,...opt});
 assert.equal(run(),null);const got=run(raw,{retainOrthogonalVectorText:true});assert.ok(got);assert.equal(got.filter(x=>x.kind==='native').length,1);assert.equal(got.filter(x=>x.kind==='vector'&&x.retainsOrthogonalText===true).length,1);
 for(const patch of [{transform:[0,10,-10,0,150,35]},{transform:[0,10,10,0,50,35]},{transform:[1,10,-10,0,50,35]},{dir:'rtl'},{width:0}])assert.equal(run({items:[{...raw.items[0],...patch}]},{retainOrthogonalVectorText:true}),null);
 const selectedItem=atomicSourceProtectedGeometry(raw,new Set([0]),list,view,OPS,{fillGeometry:true,records:true,retainOrthogonalVectorText:true});assert.ok(selectedItem&&!selectedItem.some(x=>x.retainsOrthogonalText));
 const source=await readFile(new URL('../src/native-ordinary-primary-adaptive-source.mjs',import.meta.url),'utf8');
 assert.match(source,/r\.retainsOrthogonalText===true&&ownPaths\.has\(r\.index\)\)\)return hold\('ordinary-primary-source-protected-overlap-held'\)/);
});

test('actual authored sole source lease refuses selection of blank, wrong scope, and observed source or operator ABA',async()=>{
 const a=await fixture({embedded:true}),open=b=>getDocument({data:new Uint8Array(b),disableFontFace:false,fontExtraProperties:true,verbosity:VerbosityLevel.ERRORS,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url))}),task=open(a.bytes);
 try{
  const pdf=await task.promise,page=await pdf.getPage(1),list=await page.getOperatorList(),trace=captureBoundedNativeLogicalOmissionTranscript(page,list,OPS),owner=trace?.out.find(x=>x.text==='Synthetic row'),blank=trace?.out.find(x=>x.text===' ');
  assert.ok(owner&&blank&&owner.eligible===true,JSON.stringify({trace:!!trace,shows:trace?.out?.length,owner:!!owner,eligible:owner?.eligible,blank:!!blank}));
  const mint=(options={})=>proveAdaptiveAuthoredShowFonts({source:a.bytes,sourceSha:a.edition,pageNumber:1,page,list,OPS,indices:[owner.i],retainOriginalMode:false,retainOriginalTargets:[{original:owner.text,scope:owner.bounds.slice()}],current:()=>true,...options});
  const targets=[{original:owner.text,scope:owner.bounds.slice()}],args={source:a.bytes,sourceSha:a.edition,pageNumber:1,targets,current:()=>true};
  assert.equal(await mint({indices:[blank.i]}),null);
  const p1=await mint();assert.ok(p1);
  const scope=readAdaptiveAuthoredSoleOverprintScope(p1,args);assert.ok(scope?.sourceOnly&&!scope.paintAuthority);
  assert.equal(readAdaptiveAuthoredSoleOverprintScope(p1,{...args,pageNumber:2}),null);
  assert.equal(readAdaptiveAuthoredSoleOverprintScope(p1,{...args,targets:[{...targets[0],original:'Other row'}]}),null);
  assert.equal(readAdaptiveAuthoredSoleOverprintScope(p1,args),scope);
  const old=a.bytes[0];a.bytes[0]^=1;assert.equal(readAdaptiveAuthoredSoleOverprintScope(p1,args),null);a.bytes[0]=old;assert.equal(readAdaptiveAuthoredSoleOverprintScope(p1,args),null,'observed actual source drift is sticky');
  const p2=await mint();assert.ok(p2);assert.ok(readAdaptiveAuthoredSoleOverprintScope(p2,args));
  const glyph=list.argsArray[owner.i][0].find(x=>typeof x==='object'),width=glyph.width;glyph.width=width+1;assert.equal(readAdaptiveAuthoredSoleOverprintScope(p2,args),null);glyph.width=width;assert.equal(readAdaptiveAuthoredSoleOverprintScope(p2,args),null,'operator mutation permanently retires the exact owner lease');
  const p3=await mint();assert.ok(p3);const scope3=readAdaptiveAuthoredSoleOverprintScope(p3,args);assert.ok(scope3);
  assert.equal(readAdaptiveAuthoredSoleOverprintScope(p3,{...args,current:()=>{a.bytes[0]^=1;return false;}}),null);a.bytes[0]=old;assert.equal(readAdaptiveAuthoredSoleOverprintScope(p3,args),null,'a rejecting caller callback cannot conceal observed source mutation');

 }finally{await task.destroy();}
});
