import test from 'node:test';
import assert from 'node:assert/strict';
import {PDFDocument,PDFName} from 'pdf-lib';
import {adaptiveRawFontShows,attestAdaptiveAuthoredFont,proveAdaptiveAuthoredShowFonts} from '../src/native-adaptive-authored-font.mjs';
const N=PDFName.of;
async function fixture({base='Tahoma-Bold',descriptorName=base,embedded=false,renderedName=base,missingFile=true,kind='TrueType',encoding='WinAnsiEncoding',matrix=[.001,0,0,.001,0,0],bold=true}={}){
 const doc=await PDFDocument.create(),ctx=doc.context;
 const descriptor=ctx.obj({Type:'FontDescriptor',FontName:descriptorName});
 if(embedded)descriptor.set(N('FontFile2'),ctx.register(ctx.flateStream('fake font')));
 const font=ctx.obj({Type:'Font',Subtype:kind,BaseFont:base,Encoding:encoding,FontDescriptor:ctx.register(descriptor)}),ref=ctx.register(font),resources=ctx.obj({Font:ctx.obj({TT1:ref})});
 const fonts={'/TT1':{name:'/TT1',ref:String(ref),base,kind:'/'+kind,encoding:'/'+encoding}};
 const rendered={name:renderedName,loadedName:'task-local-renderer-font',vertical:false,isType3Font:false,fontMatrix:matrix,missingFile,bold,italic:false};
 return {fonts,resources,alias:'/TT1',rendered};
}
test('raw WinAnsi source resources bind show ordinal across changing Tf and restored state',()=>{
 const fonts={'/TT1':{},'/TT2':{}},bytes=new TextEncoder().encode('q BT /TT1 12 Tf (one) Tj q /TT2 12 Tf [(two) -10 (words)] TJ Q (three) Tj ET Q');
 const r=adaptiveRawFontShows(bytes,fonts);assert.deepEqual(r.map(v=>[v.alias,v.size,v.kind]),[['/TT1',12,'Tj'],['/TT2',12,'TJ'],['/TT1',12,'Tj']]);
 assert.equal(adaptiveRawFontShows(new TextEncoder().encode('BT /UNKNOWN 12 Tf (A) Tj ET'),fonts),null);
 assert.equal(adaptiveRawFontShows(new TextEncoder().encode("BT /TT1 12 Tf (A) ' ET"),fonts),null);
});
test('genuine nonembedded TrueType WinAnsi authored font face is attested without task alias dependence',async()=>{
 const a=await fixture();const r=attestAdaptiveAuthoredFont(a);
 assert.ok(r?.nonembedded);assert.equal(r.raw.base,'Tahoma-Bold');assert.deepEqual(r.traits,{bold:true,italic:false});
 a.rendered.loadedName='other-task-local-renderer-font';
 assert.ok(attestAdaptiveAuthoredFont(a)?.nonembedded);
 const normal=await fixture({base:'Tahoma',bold:false});assert.deepEqual(attestAdaptiveAuthoredFont(normal)?.traits,{bold:false,italic:false});
});
test('missing-file alone never permits a different font, embedded missing file, descriptor, encoding or matrix',async()=>{
 for(const options of [{renderedName:'Other-Bold'},{descriptorName:'Other-Bold'},{embedded:true},{kind:'Type1'},{encoding:'Identity-H'},{matrix:[.002,0,0,.001,0,0]},{base:'ABCDEF+Tahoma-Bold'}]){
  assert.equal(attestAdaptiveAuthoredFont(await fixture(options)),null,JSON.stringify(options));
 }
 const wrongRole=await fixture({base:'Tahoma',bold:true});assert.equal(attestAdaptiveAuthoredFont(wrongRole),null);
});
test('malformed original fixed source does not dispatch its own getter or caller current',async()=>{
 const source=new Uint8Array(20);let getter=0,currentCalls=0;
 Object.defineProperty(source,'length',{get(){getter++;return 20;}});
 assert.equal(await proveAdaptiveAuthoredShowFonts({source,current:()=>{currentCalls++;return true;}}),null);
 assert.equal(getter,0);assert.equal(currentCalls,0);
});
test('authored font proof seals selected indices and original bytes before caller callbacks',async()=>{
 const source=new Uint8Array(20).fill(3),page={pageNumber:1,rotate:0},indices=[1];let getter=0,currentCalls=0;
 Object.defineProperty(indices,'0',{get(){getter++;return 1;}});
 assert.equal(await proveAdaptiveAuthoredShowFonts({source,sourceSha:'0'.repeat(64),pageNumber:1,page,OPS:{},indices,current:()=>{currentCalls++;return true;}}),null);
 assert.equal(getter,0);assert.equal(currentCalls,0);
 source[0]=4;
 assert.equal(await proveAdaptiveAuthoredShowFonts({source,sourceSha:'0'.repeat(64),pageNumber:1,page,OPS:{},indices:[1],current:()=>{currentCalls++;source[0]=3;return true;}}),null);
 assert.equal(currentCalls,1);
});

test('renderer metadata absent in default PDF.js export never authorizes source; exact metadata source route requests extra font properties only',async()=>{
 const a=await fixture();delete a.rendered.name;assert.equal(attestAdaptiveAuthoredFont(a),null);
 const exact=await fixture();assert.ok(attestAdaptiveAuthoredFont(exact));
 const {readFile}=await import('node:fs/promises'),source=await readFile(new URL('../src/native-ordinary-primary-adaptive-source.mjs',import.meta.url),'utf8'),carrier=await readFile(new URL('../src/pdf-adaptive-paragraph-carrier.mjs',import.meta.url),'utf8');
 assert.match(source,/task=open\(copyReviewedFixedBytes\(sealed\),\{disableFontFace:true,fontExtraProperties:true\}\);const pdf=await task.promise,pg=await pdf.getPage\(page\)/u);
 assert.match(carrier,/disableFontFace:false,fontExtraProperties:true/u,'visible renderer retains normal font-face behavior');
});

test('actual tiny raw original resource IR removes one original PDF-lib parse only; both independent derivative proofs remain exact',async()=>{
 const {StandardFonts}=await import('pdf-lib');
 const {getDocument,OPS,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const {fileURLToPath}=await import('node:url'),{createHash}=await import('node:crypto');
 const {prepareDisplayBoundPageOmission,captureBoundedNativeLogicalOmissionTranscript}=await import('../src/pdf-native-scoped-omission.mjs');
 const {hasAdaptiveAuthoredOriginalWitness,takeAdaptiveAuthoredOriginalWitness}=await import('../src/native-adaptive-authored-font.mjs');
 const doc=await PDFDocument.create({updateMetadata:false}),page=doc.addPage([240,120]),font=await doc.embedFont(StandardFonts.Helvetica);
 page.drawText('Keep the sample clean.',{x:20,y:80,size:12,font});
 page.drawText('INDEPENDENT NEIGHBOR',{x:20,y:30,size:12,font});
 const source=await doc.save({useObjectStreams:false}),H=b=>createHash('sha256').update(b).digest('hex'),sourceSha=H(source);
 const fontDir=fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url));
 const open=(data,extra={})=>getDocument({data,disableFontFace:true,useSystemFonts:false,fontExtraProperties:true,isEvalSupported:false,standardFontDataUrl:fontDir,verbosity:VerbosityLevel.ERRORS,...extra});
 const task=open(source.slice());let current=true;
 const live=()=>current;
 try{
  const pg=await (await task.promise).getPage(1),list=await pg.getOperatorList(),trace=captureBoundedNativeLogicalOmissionTranscript(pg,list,OPS);
  assert.ok(trace);const show=trace.out.find(r=>r.text==='Keep the sample clean.');assert.ok(show?.eligible);
  const targets=[{scope:show.bounds.slice(),original:show.text}],args={source,sourceSha,pageNumber:1,displayRotation:0,targets,open,OPS,current:live};
  const make=mode=>proveAdaptiveAuthoredShowFonts({source,sourceSha,pageNumber:1,page:pg,list,OPS,indices:[show.i],retainOriginalMode:mode,retainOriginalTargets:targets,current:live});
  let proof=await make(false);assert.ok(proof);assert.ok(hasAdaptiveAuthoredOriginalWitness(proof,false));
  assert.equal(takeAdaptiveAuthoredOriginalWitness({...proof},{source,sourceSha,pageNumber:1,mode:false,targets,current:live}),null);
  assert.equal(takeAdaptiveAuthoredOriginalWitness(proof,{source,sourceSha,pageNumber:2,mode:false,targets,current:live}),null);
  assert.equal(takeAdaptiveAuthoredOriginalWitness(proof,{source,sourceSha,pageNumber:1,mode:true,targets,current:live}),null);
  assert.equal(takeAdaptiveAuthoredOriginalWitness(proof,{source,sourceSha,pageNumber:1,mode:false,targets:[{...targets[0],original:'FOREIGN NEIGHBOR'}],current:live}),null);
  const originalLoad=PDFDocument.load;let originalOpens=0,derivativeOpens=0;
  PDFDocument.load=async function(bytes,...rest){if(H(bytes)===sourceSha)originalOpens++;else derivativeOpens++;return originalLoad.call(this,bytes,...rest);};
  try{
   const old=await prepareDisplayBoundPageOmission(args);assert.ok(old);const oldCount=originalOpens,oldDerivatives=derivativeOpens;
   originalOpens=derivativeOpens=0;
   const next=await prepareDisplayBoundPageOmission({...args,authoredOriginal:proof});assert.ok(next);
   assert.equal(originalOpens,oldCount-1);assert.equal(derivativeOpens,oldDerivatives);
   assert.deepEqual(next.binding,old.binding);assert.deepEqual(next.bytes,old.bytes);
   assert.equal(hasAdaptiveAuthoredOriginalWitness(proof,false),false);
   assert.equal(await prepareDisplayBoundPageOmission({...args,authoredOriginal:proof}),null,'consumed IR cannot authorize another derivative');
  }finally{PDFDocument.load=originalLoad;}
  proof=await make(false);assert.ok(proof);
  const foreign=source.slice();foreign[0]^=1;
  assert.equal(takeAdaptiveAuthoredOriginalWitness(proof,{source:foreign,sourceSha,pageNumber:1,mode:false,targets,current:live}),null);
  assert.equal(takeAdaptiveAuthoredOriginalWitness(proof,{source,sourceSha,pageNumber:1,mode:false,targets,current:live}),null,'observed foreign byte mismatch retires token');
  proof=await make(false);assert.ok(proof);current=false;
  assert.equal(takeAdaptiveAuthoredOriginalWitness(proof,{source,sourceSha,pageNumber:1,mode:false,targets,current:live}),null);current=true;
  assert.equal(takeAdaptiveAuthoredOriginalWitness(proof,{source,sourceSha,pageNumber:1,mode:false,targets,current:live}),null,'observed stale ABA rejected');
  proof=await make(false);assert.ok(proof);const oldOperator=list.fnArray[show.i];list.fnArray[show.i]=OPS.endText;
  assert.equal(takeAdaptiveAuthoredOriginalWitness(proof,{source,sourceSha,pageNumber:1,mode:false,targets,current:live}),null);list.fnArray[show.i]=oldOperator;
  assert.equal(takeAdaptiveAuthoredOriginalWitness(proof,{source,sourceSha,pageNumber:1,mode:false,targets,current:live}),null,'observed original renderer-list ABA rejected');
 }finally{await task.destroy();}
});

test('exact historical edition-specific omission retains its original resource route rather than admitting a reusable IR',async()=>{
 const {adaptiveAuthoredOriginalWitnessEligible}=await import('../src/native-adaptive-authored-font.mjs');
 const {fo13NativeEdition}=await import('../src/public-fo13-native-binding.mjs');
 for(const page of [4,5])assert.equal(adaptiveAuthoredOriginalWitnessEligible(fo13NativeEdition,page),false);
 assert.equal(adaptiveAuthoredOriginalWitnessEligible(fo13NativeEdition,3),true);
 assert.equal(adaptiveAuthoredOriginalWitnessEligible('a'.repeat(64),4),true);
 assert.equal(adaptiveAuthoredOriginalWitnessEligible('a'.repeat(64),25),false);
});
