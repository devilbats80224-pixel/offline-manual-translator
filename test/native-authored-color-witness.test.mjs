import assert from 'node:assert/strict';
import test from 'node:test';
import {createHash} from 'node:crypto';
import {PDFDocument,rgb} from 'pdf-lib';
import {createCanvas} from '@napi-rs/canvas';
import {getDocument,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {appendNativeLogicalRoleImageOperators} from '../src/pdf-native-chinese-carrier.mjs';
import {encodeNativeStraightAlphaPng} from '../src/native-straight-alpha-png.mjs';
import {prepareNativeAuthoredColorWitness} from '../src/native-authored-color-witness.mjs';
import {readReviewedSingletonPageAtScale,readReviewedSingletonHostPageAtScale} from '../src/pdf-native-display-replacement.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),ink='#2c2e35';
const open=(b,disableFontFace)=>getDocument({data:b,disableFontFace,useSystemFonts:true,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
async function fixture(){
 const width=240,height=64,c=createCanvas(width,height),g=c.getContext('2d',{willReadFrequently:true});g.font='48px "PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';g.fillStyle=ink;g.textBaseline='alphabetic';g.fillText('字形測試',8,49);
 const rgba=g.getImageData(0,0,width,height).data,alpha=Uint8Array.from({length:width*height},(_,i)=>rgba[i*4+3]);c.width=c.height=1;
 const d=await PDFDocument.create(),page=d.addPage([140,70]);page.drawRectangle({x:2,y:2,width:8,height:8,color:rgb(.2,.3,.4)});const clean=await d.save({useObjectStreams:false});
 const tile={width,height,x:24.25,y:27.5,drawWidth:width/4,drawHeight:height/4,ink,alpha};
 async function actual(color=ink,dx=0,source=rgba){
  const doc=await PDFDocument.load(clean,{updateMetadata:false,throwOnInvalidObject:true}),p=doc.getPage(0),png=await encodeNativeStraightAlphaPng({rgba:source,width,height,ink:color});assert.ok(png);
  const image=await doc.embedPng(png);assert.ok(appendNativeLogicalRoleImageOperators(doc,p,[{image,x:tile.x+dx,y:tile.y,width:tile.drawWidth,height:tile.drawHeight}]));
  return doc.save({useObjectStreams:false});
 }
 const actualVisible=await actual(),opts={clean,cleanSha:H(clean),actualVisible,actualVisibleSha:H(actualVisible),pageNumber:1,tiles:[tile],current:()=>true};
 return {opts,tile,actual,rgba};
}
test('actual raw image, independent authored expected and black alpha mask: decode and exact native rendering',async()=>{
 const {opts,tile}=await fixture(),proof=await prepareNativeAuthoredColorWitness(opts);assert.ok(proof);assert.equal(proof.physicalAcceptance,'held');assert.equal(proof.paintAuthority,false);assert.ok(proof.current());
 assert.ok(proof.expected.buffer!==proof.mask.buffer&&proof.expected.buffer!==opts.actualVisible.buffer);
 assert.equal(H(proof.expected),proof.expectedSha);assert.equal(H(proof.mask),proof.maskSha);assert.notEqual(proof.expectedSha,proof.actualSha);assert.notEqual(proof.expectedSha,proof.maskSha);
 assert.equal(proof.actual[0].alphaSHA,H(tile.alpha));assert.equal(proof.actual[0].alphaSHA,proof.expectedProof[0].alphaSHA);assert.equal(proof.actual[0].alphaSHA,proof.maskProof[0].alphaSHA);
 assert.equal(proof.actual[0].rgbSHA,proof.expectedProof[0].rgbSHA);assert.notEqual(proof.actual[0].rgbSHA,proof.maskProof[0].rgbSHA);
 for(const [mode,read] of [['outline',readReviewedSingletonPageAtScale],['default',readReviewedSingletonHostPageAtScale]])for(const scale of [1,1.8,2.7,4,5]){
  const pages=[];for(const b of [opts.clean,opts.actualVisible,proof.expected,proof.mask])pages.push(await read(bytes=>open(bytes,mode==='outline'),b,1,createCanvas,undefined,scale));assert.ok(pages.every(Boolean));
  const [clean,actual,expected,mask]=pages.map(x=>x.renders[0]);assert.equal(new Set([clean,actual,expected,mask].map(x=>x.pixels.buffer)).size,4);assert.deepEqual(actual.pixels,expected.pixels);
  let dark=0,changed=0;for(let i=0;i<clean.pixels.length;i+=4){const a=actual.pixels,c=clean.pixels,m=mask.pixels;if(a.subarray(i,i+4).every((v,j)=>v===c[i+j]))continue;assert.ok(c.subarray(i,i+3).every(v=>v===255));assert.equal(m[i],m[i+1]);assert.equal(m[i],m[i+2]);assert.ok(m[i]<255);if(m[i]<=63)dark++;changed++;}
  assert.ok(dark>0&&changed>0);
 }
 const originalByte=proof.mask[0];proof.mask[0]^=1;assert.equal(proof.current(),false);proof.mask[0]=originalByte;assert.equal(proof.current(),false,'reference mutation permanently revokes custody');
});
test('wrong decoded ink/alpha/matrix, changed source or stale current cannot produce a reference',async()=>{
 const {opts,tile,actual,rgba}=await fixture();
 for(const bad of [await actual('#2c2e36'),await actual(ink,.125),await actual(ink,0,Uint8ClampedArray.from(rgba,(v,i)=>i===3?128:v))]){
  assert.equal(await prepareNativeAuthoredColorWitness({...opts,actualVisible:bad,actualVisibleSha:H(bad)}),null);
 }
 for(const delta of [{ink:'#000000'},{x:tile.x+.125},{drawWidth:tile.drawWidth+.25},{alpha:new Uint8Array(tile.alpha.length)},{alpha:tile.alpha.slice(1)}])assert.equal(await prepareNativeAuthoredColorWitness({...opts,tiles:[{...tile,...delta}]}),null);
 assert.equal(await prepareNativeAuthoredColorWitness({...opts,current:()=>false}),null);
 const pending=prepareNativeAuthoredColorWitness(opts);tile.alpha[0]^=1;assert.equal(await pending,null);
});
test('typed-array own accessor/method aliases are rejected before invocation; genuine current snapshots never alias',async()=>{
 const {opts,tile}=await fixture();let calls=0;
 for(const key of ['buffer','slice','some','length','byteLength','byteOffset','constructor',Symbol.iterator]){
  for(const field of ['clean','actualVisible','alpha']){
   const source=field==='alpha'?tile.alpha:opts[field],bad=source.slice();
   Object.defineProperty(bad,key,{configurable:true,get(){calls++;return key==='buffer'?source.buffer:key==='length'?source.length:()=>bad;}});
   const change=field==='alpha'?{tiles:[{...tile,alpha:bad}]}:{[field]:bad};
   assert.equal((await prepareNativeAuthoredColorWitness({...opts,...change}))===null,true,'own '+String(key)+' on '+field+' must reject');
  }
 }
 assert.equal(calls,0,'no own accessor invoked');
 const alias=tile.alpha.slice();Object.defineProperty(alias,'slice',{value:()=>{calls++;return alias;}});
 const aliasResult=await prepareNativeAuthoredColorWitness({...opts,tiles:[{...tile,alpha:alias}]});assert.equal(aliasResult===null,true,'own slice alias must not yield a current witness');assert.equal(calls,0);
 let invoked=false;const original=tile.alpha[0];
 const altered=await prepareNativeAuthoredColorWitness({...opts,current:()=>{if(!invoked){invoked=true;tile.alpha[0]^=1;}return true;}});
 assert.equal(altered,null);tile.alpha[0]=original;
 const proof=await prepareNativeAuthoredColorWitness(opts);assert.ok(proof?.current());
 Object.defineProperty(tile.alpha,'buffer',{configurable:true,get(){calls++;return new ArrayBuffer(2);}});
 assert.equal(proof.current(),false);delete tile.alpha.buffer;assert.equal(proof.current(),false);assert.equal(calls,0);
});

test('reviewed authored currentness keeps exact sealed fixed bytes and independent graph phases',async()=>{
 const {opts,tile}=await fixture(),stages=[];
 const proof=await prepareNativeAuthoredColorWitness({...opts,onStage:s=>stages.push(s)});assert.ok(proof?.current());assert.ok(proof.exactDecodeReuseCount>=1);
 assert.deepEqual(stages,['authored-actual-decode','authored-actual-graph','authored-actual-graph-current','authored-reference-construction','authored-reference-decode','authored-reference-graph','authored-reference-current']);
 const original=opts.actualVisible.at(-1);let traversed=false;const held=await prepareNativeAuthoredColorWitness({...opts,onStage(s){if(s==='authored-actual-graph-current'){traversed=true;opts.actualVisible[opts.actualVisible.length-1]^=1;}}});assert.equal(traversed,true);assert.equal(held,null);opts.actualVisible[opts.actualVisible.length-1]=original;
 let invoked=0;Object.defineProperty(tile.alpha.buffer,'resizable',{configurable:true,get(){invoked++;return false;}});
 assert.equal(await prepareNativeAuthoredColorWitness(opts),null);assert.equal(invoked,0);delete tile.alpha.buffer.resizable;
 assert.equal(proof.current(),true); // prior witness subject unchanged and never observed invalid
 const proof2=await prepareNativeAuthoredColorWitness(opts);assert.ok(proof2?.current());const prior=tile.alpha.at(-1);tile.alpha[tile.alpha.length-1]^=1;assert.equal(proof2.current(),false);tile.alpha[tile.alpha.length-1]=prior;assert.equal(proof2.current(),false);
});

test('private exact source graph session compares each fresh independently parsed candidate and rejects stale or foreign graphs',async()=>{
 const {opts}=await fixture(),{prepareReviewedAuthoredRoleGraphSession,proveBoundedNativeRoleCarrierPreservation}=await import('../src/native-original-resource-preservation.mjs');
 let calls=0;const current=()=>{calls++;return true},common={clean:opts.clean,cleanSha:opts.cleanSha,selectedPage:1,current};
 const old=await prepareNativeAuthoredColorWitness(opts),next=await prepareNativeAuthoredColorWitness({...opts,reuseSourceGraph:true});assert.ok(old&&next);
 assert.equal(next.expectedSha,old.expectedSha);assert.equal(next.maskSha,old.maskSha);assert.equal(next.actualSha,old.actualSha);assert.ok(next.current());
 const variants=[opts.actualVisible,next.expected,next.mask],priors=[];calls=0;
 for(const candidate of variants)priors.push(await proveBoundedNativeRoleCarrierPreservation({...common,candidate}));const oldCalls=calls;assert.equal(oldCalls,15,'one current check after each independent source inventory as well as the four existing candidate boundaries');
 calls=0;const session=await prepareReviewedAuthoredRoleGraphSession(common);assert.ok(session?.originalRefs>0);
 for(const [i,candidate] of variants.entries())assert.deepEqual(await session.prove(candidate),priors[i]);
 assert.equal(calls,oldCalls,'same callback count across all three independently reopened exact candidates');
 assert.equal(await session.prove(opts.actualVisible.slice()),null);
 const foreign=await PDFDocument.load(opts.actualVisible);foreign.getPage(0).setCropBox(1,1,60,40);const foreignBytes=await foreign.save({useObjectStreams:false});
 const s=await prepareReviewedAuthoredRoleGraphSession(common);assert.equal(await s.prove(foreignBytes),null);
 const bad=await prepareReviewedAuthoredRoleGraphSession(common);opts.clean[0]^=1;assert.equal(await bad.prove(opts.actualVisible),null);opts.clean[0]^=1;assert.equal(await bad.prove(opts.actualVisible.slice()),null);
});

test('single final direct Save raw image proof independently rejects wrong color, transform and appended native stream',async()=>{
 const {opts,tile,actual}=await fixture(),{PDFName}=await import('pdf-lib'),{verifyReviewedDirectSaveImages}=await import('../src/native-authored-color-witness.mjs'),text='q Q\n';
 const append=async(bytes,suffix=text)=>{const doc=await PDFDocument.load(bytes,{updateMetadata:false,throwOnInvalidObject:true}),p=doc.getPage(0);p.node.get(PDFName.of('Contents')).push(doc.context.register(doc.context.flateStream(suffix)));return doc.save({useObjectStreams:false});};
 const output=await append(opts.actualVisible),args={clean:opts.clean,output,tiles:[tile],pageNumber:1,hiddenText:text,current:()=>true};
 assert.ok(await verifyReviewedDirectSaveImages(args));
 for(const bad of [await append(await actual('#2c2e36')),await append(await actual(ink,.125)),await append(opts.actualVisible,'q q Q Q\n'),opts.actualVisible])assert.equal(await verifyReviewedDirectSaveImages({...args,output:bad}),null);
 let calls=0;assert.equal(await verifyReviewedDirectSaveImages({...args,current:()=>{calls++;output[0]^=1;return true;}}),null);assert.equal(calls,1);output[0]^=1;
});

test('actual PDF.js Type3 trims layout spaces but exact reopened font codes retain every Unicode and advance',async()=>{
 const {opts,tile}=await fixture(),{PDFName}=await import('pdf-lib'),{verifyReviewedDirectSaveImages}=await import('../src/native-authored-color-witness.mjs'),{proveReviewedDirectSaveNativeReadback}=await import('../src/native-logical-role-physical-candidate.mjs'),N=PDFName.of,hex=(v,n)=>v.toString(16).toUpperCase().padStart(n,'0');
 const row={localized:' 字  12 nm ',advances:[250,1000,250,250,500,500,250,500,500,250],placement:{x:30,y:35,size:10}},fk=N('LocalReviewedDirectText0'),ak=N('LocalReviewedDirectAlpha0');
 let chars,names,text;const bindText=()=>{chars=Array.from(row.localized);names=chars.map((_,j)=>'g'+(j+1));text='q '+ak+' gs BT '+fk+' 10.00000 Tf 0 Tc 0 Tw 100 Tz 0 Tr 1 0 0 1 30.00000 35.00000 Tm <'+chars.map((_,j)=>hex(j+1,2)).join('')+'> Tj ET Q\n';};bindText();
 async function make({wrongCode=false,wrongWidth=false,visible=false,wrongRange=false}={}){
  const d=await PDFDocument.load(opts.actualVisible,{updateMetadata:false,throwOnInvalidObject:true}),page=d.getPage(0),res=page.node.Resources(),fonts=res.lookup(N('Font'))??d.context.obj({}),states=res.lookup(N('ExtGState'))??d.context.obj({}),widths=row.advances.slice();if(wrongWidth)widths[0]++;
  const entries=chars.map((ch,j)=>'<'+hex(j+1,2)+'> <'+hex(wrongCode&&j===1?0x4e00:ch.codePointAt(0),4)+'>').join('\n');
  const cmap=d.context.register(d.context.flateStream('/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /LocalTranslatedCjk def\n/CMapType 2 def\n1 begincodespacerange\n'+(wrongRange?'<01> <60>':'<01> <FF>')+'\nendcodespacerange\n'+chars.length+' beginbfchar\n'+entries+'\nendbfchar\nendcmap\nCMapName currentdict /CMap defineresource pop\nend\nend\n'));
  fonts.set(fk,d.context.register(d.context.obj({Type:'Font',Subtype:'Type3',FontBBox:[0,-200,1000,900],FontMatrix:[.001,0,0,.001,0,0],CharProcs:Object.fromEntries(names.map((name,j)=>[name,d.context.register(d.context.flateStream(widths[j]+' 0 0 -200 1000 900 d1 150 100 30 500 re f'))])),Encoding:{Type:'Encoding',Differences:[1,...names.map(N)]},FirstChar:1,LastChar:names.length,Widths:widths,Resources:{},ToUnicode:cmap})));
  states.set(ak,d.context.register(d.context.obj({Type:'ExtGState',ca:visible?1:0,CA:0})));res.set(N('Font'),fonts);res.set(N('ExtGState'),states);page.node.get(N('Contents')).push(d.context.register(d.context.flateStream(text)));return d.save({useObjectStreams:false});
 }
 const good=await make(),args={clean:opts.clean,output:good,tiles:[tile],pageNumber:1,hiddenText:text,searchRows:[row],current:()=>true};assert.ok(await verifyReviewedDirectSaveImages(args));
 for(const delta of [{wrongCode:true},{wrongWidth:true},{visible:true}])assert.equal(await verifyReviewedDirectSaveImages({...args,output:await make(delta)}),null);
 const task=open(good.slice(),false);try{const doc=await task.promise,page=await doc.getPage(1),actual=(await page.getTextContent()).items.filter(i=>i.str).map(i=>[i.str,i.transform,i.width,i.height]);assert.equal(actual.length,1);assert.equal(actual[0][0],'字 12 nm');assert.equal(proveReviewedDirectSaveNativeReadback([],actual,[row]),true);}finally{await task.destroy();}
 row.localized=Array.from({length:120},(_,i)=>String.fromCharCode(0x4e00+i)).join('');row.advances=Array(120).fill(25);bindText();
 const long=await make(),longArgs={...args,output:long,hiddenText:text,searchRows:[row]};assert.ok(await verifyReviewedDirectSaveImages(longArgs));
 assert.equal(await verifyReviewedDirectSaveImages({...longArgs,output:await make({wrongRange:true})}),null);
 const jt=open(long.slice(),false);try{const pg=await(await jt.promise).getPage(1),items=(await pg.getTextContent()).items;assert.equal(items.map(q=>q.str).join(''),row.localized);}finally{await jt.destroy();}

});

test('one exact tiny glyph-only PDF independently preserves optical alpha/color and final source compositing at fractional scale',async()=>{
 const {opts,tile}=await fixture(),{prepareReviewedDirectGlyphLayerPdf}=await import('../src/native-authored-color-witness.mjs'),{readReviewedVisiblePreviewPageAtScale}=await import('../src/pdf-native-display-replacement.mjs');
 const independent={...tile,alpha:tile.alpha.slice()},args={actualTiles:[tile],independentTiles:[independent],view:[0,0,140,70],current:()=>true};
 const layer=await prepareReviewedDirectGlyphLayerPdf(args);assert.ok(layer?.current());assert.equal(layer.paintAuthority,false);assert.equal(layer.saveAuthority,false);
 const read=(b,p)=>readReviewedVisiblePreviewPageAtScale(bytes=>open(bytes,false),b,p,createCanvas,undefined,1.515);
 const [clean,actual,first,second,black]=await Promise.all([read(opts.clean,1),read(opts.actualVisible,1),read(layer.bytes,1),read(layer.bytes,2),read(layer.bytes,3)]);assert.ok([clean,actual,first,second,black].every(Boolean));
 const [c,a,f,s,m]=[clean,actual,first,second,black].map(x=>x.renders[0].pixels);assert.deepEqual(f,s);let changed=0;for(let i=0;i<f.length;i+=4){const paint=f[i]!==255||f[i+1]!==255||f[i+2]!==255;if(paint){changed++;assert.ok(c[i]===255&&c[i+1]===255&&c[i+2]===255);if(m[i]===0)assert.ok([44,46,53].every((v,j)=>f[i+j]===v));}assert.ok([0,1,2,3].every(j=>a[i+j]===(paint?f:c)[i+j]));}
 assert.ok(changed>20);
 for(const bad of [{independentTiles:[tile]},{independentTiles:[{...independent,x:independent.x+.25}]},{independentTiles:[{...independent,alpha:new Uint8Array(independent.alpha.length)}]},{view:[0,0,20,20]}])assert.equal(await prepareReviewedDirectGlyphLayerPdf({...args,...bad}),null);
 independent.alpha[0]^=1;assert.equal(layer.current(),false);independent.alpha[0]^=1;assert.equal(layer.current(),false);
});

test('direct glyph layer accepts actual painter page-bound long, tall and large tiles without arbitrary area limits',async()=>{
 const {prepareReviewedDirectGlyphLayerPdf:prepare}=await import('../src/native-authored-color-witness.mjs');
 const tile=(width,height,x=10,y=20)=>{const alpha=new Uint8Array(width*height);alpha.fill(255,4,Math.min(alpha.length,44));return {width,height,x,y,drawWidth:width/4,drawHeight:height/4,ink:'#2c2e35',alpha};};
 const make=(w,h,x=10,y=20)=>({actualTiles:[tile(w,h,x,y)],independentTiles:[tile(w,h,x,y)],view:[0,0,612,792],current:()=>true});
 for(const [w,h] of [[2004,12],[24,404],[2000,151]]){const p=await prepare(make(w,h));assert.ok(p?.current());assert.equal(p.saveAuthority,false);}
 for(const [w,h,x,y,reason] of [[2450,12,0,20,'tile-axis'],[2004,12,112,20,'tile-geometry']]){let phase;assert.equal(await prepare({...make(w,h,x,y),onRefusal:r=>phase=r}),null);assert.equal(phase,reason);}
 const v=make(2004,12);v.independentTiles[0].alpha[4]=0;let phase;assert.equal(await prepare({...v,onRefusal:r=>phase=r}),null);assert.equal(phase,'independent-alpha');
});

test('actual tiny authored background layer independently reproduces light ink on dark fill and protects foreign art',async()=>{
 const {prepareReviewedDirectGlyphLayerPdf:prepare}=await import('../src/native-authored-color-witness.mjs'),{readReviewedVisiblePreviewPageAtScale}=await import('../src/pdf-native-display-replacement.mjs'),{reviewedRawBackgroundGlyphColorPixel:colorProof}=await import('../src/native-logical-role-physical-candidate.mjs');
 const bg=[44,46,53],box=[14,12,126,58],backgrounds=[{box,ink:'#2c2e35'}],w=240,h=64,alpha=new Uint8Array(w*h),rgba=new Uint8ClampedArray(w*h*4);
 for(let y=8;y<54;y++)for(let x=10;x<230;x++){const i=y*w+x;alpha[i]=x>15&&x<225&&y>12&&y<50?255:((x+y)%5+1)*40;}
 for(let i=0;i<alpha.length;i++)rgba.set([255,255,255,alpha[i]],i*4);
 const tile={width:w,height:h,x:24.25,y:27.5,drawWidth:w/4,drawHeight:h/4,ink:'#ffffff',alpha},args={actualTiles:[tile],independentTiles:[{...tile,alpha:alpha.slice()}],view:[0,0,140,70],backgrounds,current:()=>true};
 const tiny=await prepare(args);assert.ok(tiny?.current());assert.equal(tiny.saveAuthority,false);
 const d=await PDFDocument.create(),p=d.addPage([140,70]);p.drawRectangle({x:2,y:2,width:8,height:8,color:rgb(.2,.3,.4)});p.drawRectangle({x:box[0],y:box[1],width:box[2]-box[0],height:box[3]-box[1],color:rgb(...bg.map(v=>v/255))});const clean=await d.save({useObjectStreams:false});
 const f=await PDFDocument.load(clean,{updateMetadata:false}),png=await encodeNativeStraightAlphaPng({rgba,width:w,height:h,ink:'#ffffff'});assert.ok(png);const image=await f.embedPng(png);assert.ok(appendNativeLogicalRoleImageOperators(f,f.getPage(0),[{image,x:tile.x,y:tile.y,width:tile.drawWidth,height:tile.drawHeight}]));const final=await f.save({useObjectStreams:false});
 const read=(b,p)=>readReviewedVisiblePreviewPageAtScale(bytes=>open(bytes,false),b,p,createCanvas,undefined,1.515),frames=[];for(const [b,n] of [[clean,1],[final,1],[tiny.bytes,1],[tiny.bytes,2],[tiny.bytes,3],[tiny.bytes,4]])frames.push(await read(b,n));assert.ok(frames.every(Boolean));
 const [c,a,x,y,m,blank]=frames.map(q=>q.renders[0].pixels);assert.deepEqual(x,y);let changed=0;
 for(let i=0;i<c.length;i+=4){const paint=[0,1,2].some(j=>x[i+j]!==blank[i+j]);if(paint){changed++;assert.ok(bg.every((v,j)=>c[i+j]===v&&blank[i+j]===v));assert.ok(m[i]<255);assert.ok(colorProof(m[i],[255,255,255],bg,[...Array.from({length:3},()=>[x[i],x[i+1],x[i+2]])],2));}assert.ok([0,1,2,3].every(j=>a[i+j]===(paint?x[i+j]:c[i+j])));}
 assert.ok(changed>20);
 assert.equal(await prepare({...args,backgrounds:[{box,ink:'#2c2e35'},{box:[20,20,90,50],ink:'#112233'}]}),null);
 assert.equal(await prepare({...args,backgrounds:[{box:[-1,12,126,58],ink:'#2c2e35'}]}),null);
 backgrounds[0].box[0]++;assert.equal(tiny.current(),false);
});

test('actual native source solid underlay proposal retains unrelated overlaid vector and never grants pixels',async()=>{
 const {StandardFonts}=await import('pdf-lib'),{OPS}=await import('pdfjs-dist/legacy/build/pdf.mjs'),{extractNativePdfPageText}=await import('../src/native-page-text.mjs'),{reviewedLogicalRoleGeometryCensus:census}=await import('../src/native-logical-role-clip-geometry.mjs');
 const run=async foreign=>{const d=await PDFDocument.create(),p=d.addPage([140,70]),font=await d.embedFont(StandardFonts.Helvetica);p.drawRectangle({x:15,y:20,width:110,height:25,color:rgb(44/255,46/255,53/255)});p.drawText('TEST',{x:30,y:28,size:12,font,color:rgb(1,1,1)});if(foreign)p.drawRectangle({x:35,y:30,width:8,height:8,color:rgb(1,0,0)});
  const bytes=await d.save({useObjectStreams:false}),task=getDocument({data:bytes,disableFontFace:true,fontExtraProperties:true,useSystemFonts:true,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});try{const pdf=await task.promise,pg=await pdf.getPage(1),raw=await pg.getTextContent(),list=await pg.getOperatorList(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:1,OPS}),operators=list.fnArray.flatMap((n,i)=>n===OPS.showText?[i]:[]),base={section,raw,list,OPS,memberOrdinals:[0],annotationCount:0};
   assert.ok(census(base)?.conflicts.length);const before=JSON.stringify(list.fnArray),next=census({...base,selectedOperators:operators});assert.equal(JSON.stringify(list.fnArray),before);assert.ok(next);assert.equal(next.paintAuthority,false);assert.equal(next.physicalAcceptance,'held');if(foreign){assert.ok(next.conflicts.length);assert.equal(next.background,undefined);}else {assert.equal(next.conflicts.length,0);assert.equal(next.background.ink,'#2c2e35');assert.equal(next.background.foreground,'#ffffff');assert.equal(census({...base,selectedOperators:[0]})?.background,undefined);}
  }finally{await task.destroy();}};
 await run(false);await run(true);
});

test('exact equal independent glyph planes compress once, separate reopened raw references still refuse corruption',async()=>{
 const {prepareReviewedDirectGlyphLayerPdf:prepare}=await import('../src/native-authored-color-witness.mjs');
 const {PDFContext,PDFRawStream,PDFName}=await import('pdf-lib'),N=PDFName.of;
 const tile=(j)=>{const width=1000,height=100,alpha=new Uint8Array(width*height);for(let i=0;i<alpha.length;i++)if((i+j)%47<12)alpha[i]=(i*71+j)%255+1;return {width,height,x:40,y:50+j*45,drawWidth:width/4,drawHeight:height/4,ink:'#2c2e35',alpha};};
 const actualTiles=[tile(0),tile(1)],independentTiles=actualTiles.map(t=>({...t,alpha:t.alpha.slice()})),args={actualTiles,independentTiles,view:[0,0,612,792],current:()=>true};
 const compress=PDFContext.prototype.flateStream,register=PDFContext.prototype.register;let count=0;
 try{
  PDFContext.prototype.flateStream=function(input,...rest){if(input instanceof Uint8Array&&input.length>1000)count++;return compress.call(this,input,...rest);};
  const proof=await prepare(args);assert.ok(proof?.current());assert.equal(proof.saveAuthority,false);assert.equal(count,6); // old 24: 3 planes x 2 streams x creation/reopen x 2 tiles
  const reopened=await PDFDocument.load(proof.bytes,{updateMetadata:false,throwOnInvalidObject:true}),refs=new Set();
  for(const page of reopened.getPages())for(const name of page.node.Resources().lookup(N('XObject')).keys()){
   const ref=page.node.Resources().lookup(N('XObject')).get(name),img=reopened.context.lookup(ref),mask=img.dict.get(N('SMask'));assert.ok(!refs.has(ref)&&!refs.has(mask));refs.add(ref);refs.add(mask);
  }
  assert.equal(refs.size,12);
  let masks=0;PDFContext.prototype.register=function(obj){
   if(obj instanceof PDFRawStream&&String(obj.dict.get(N('ColorSpace')))==='/DeviceGray'&&String(obj.dict.get(N('Subtype')))==='/Image'&&++masks===3)obj.getContents()[4]^=1;
   return register.call(this,obj);
  };
  let phase;assert.equal(await prepare({...args,onRefusal:r=>phase=r}),null);assert.equal(phase,'image-raw');assert.ok(masks>=3);
 }finally{PDFContext.prototype.flateStream=compress;PDFContext.prototype.register=register;}
});

test('one sealed tiny glyph parse produces all four actual independent Canvas readbacks and rejects drift/aliases',async()=>{
 const {prepareReviewedDirectGlyphLayerPdf:prepare}=await import('../src/native-authored-color-witness.mjs');
 const {readReviewedVisiblePreviewPageAtScale:oldRead,readReviewedVisibleGlyphLayerPagesAtScale:shared}=await import('../src/pdf-native-display-replacement.mjs');
 const alpha=new Uint8Array(240*64);for(let i=0;i<alpha.length;i++)if(i%23<6)alpha[i]=200;
 const tile={width:240,height:64,x:24.25,y:27.5,drawWidth:60,drawHeight:16,ink,alpha},layer=await prepare({actualTiles:[tile],independentTiles:[{...tile,alpha:alpha.slice()}],view:[0,0,140,70],current:()=>true});assert.ok(layer);
 let opens=0,canvases=0,closes=0;const opener=b=>{opens++;const task=open(b,false);return {promise:task.promise,destroy:async()=>{closes++;await task.destroy();}};},factory=(w,h)=>{canvases++;return createCanvas(w,h);};
 const prior=[];for(const number of [1,2,2,3])prior.push(await oldRead(opener,layer.bytes,number,factory,undefined,1.515));assert.equal(opens,4);assert.equal(closes,4);assert.equal(canvases,4);assert.ok(prior.every(Boolean));
 opens=closes=canvases=0;const args={open:opener,bytes:layer.bytes,createCanvas:factory,scale:1.515,current:()=>layer.current()},result=await shared(args);assert.ok(result);assert.equal(opens,1);assert.equal(closes,1);assert.equal(canvases,4);
 assert.equal(new Set(result.map(q=>q.renders[0].pixels.buffer)).size,4);
 for(const [i,q] of result.entries()){assert.deepEqual(q.renders[0].pixels,prior[i].renders[0].pixels);assert.deepEqual(q.renders[0].viewportTransform,prior[i].renders[0].viewportTransform);assert.deepEqual(q.rawItems,prior[i].rawItems);}
 const coloredLayer=await prepare({actualTiles:[{...tile,ink:'#ffffff'}],independentTiles:[{...tile,ink:'#ffffff',alpha:alpha.slice()}],view:[0,0,140,70],backgrounds:[{box:[20,20,100,50],ink:'#2c2e35'}],current:()=>true});assert.ok(coloredLayer);
 const oldColored=[];for(const number of [1,2,2,3,4])oldColored.push(await oldRead(opener,coloredLayer.bytes,number,factory,undefined,1.515));assert.ok(oldColored.every(Boolean));opens=closes=canvases=0;
 const newColored=await shared({...args,bytes:coloredLayer.bytes,colored:true,current:()=>coloredLayer.current()});assert.ok(newColored);assert.equal(opens,1);assert.equal(closes,1);assert.equal(canvases,5);assert.equal(new Set(newColored.map(q=>q.renders[0].pixels.buffer)).size,5);for(const [i,q] of newColored.entries())assert.deepEqual(q.renders[0].pixels,oldColored[i].renders[0].pixels);
 let alias;opens=closes=0;assert.equal(await shared({...args,createCanvas:(w,h)=>{if(!alias)alias=createCanvas(w,h);else {alias.width=w;alias.height=h;}return alias;}}),null);assert.equal(opens,1);assert.equal(closes,1);
 let checks=0;opens=closes=0;assert.equal(await shared({...args,current:()=>++checks<3}),null);assert.equal(opens,1);assert.equal(closes,1);
 const foreign=layer.bytes.slice();let changed=false;opens=closes=0;assert.equal(await shared({...args,bytes:foreign,current:()=>{if(!changed){changed=true;foreign[0]^=1;}return true;}}),null);assert.equal(opens,0);assert.equal(closes,0);
});
