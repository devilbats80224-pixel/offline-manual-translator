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
 const prior=new TextEncoder().encode('q /TT1 12 Tf BT (one) Tj ET q /TT2 8 Tf BT [(two)] TJ ET Q BT (three) Tj ET Q');
 assert.deepEqual(adaptiveRawFontShows(prior,fonts)?.map(v=>[v.alias,v.size,v.kind]),[['/TT1',12,'Tj'],['/TT2',8,'TJ'],['/TT1',12,'Tj']]);
 for(const malformed of ['/TT1 12 Tf (A) Tj','/TT1 0 Tf BT (A) Tj ET','/TT1 -12 Tf BT (A) Tj ET','/UNKNOWN 12 Tf BT (A) Tj ET','/TT1 12 Tf BT (A) Tj','/TT1 12 Tf BT BT (A) Tj ET'])assert.equal(adaptiveRawFontShows(new TextEncoder().encode(malformed),fonts),null);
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
