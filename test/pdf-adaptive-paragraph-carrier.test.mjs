import {deferOrdinaryOptionalNativeFallback} from '../src/ordinary-native-fallback-policy.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {prepareAdaptiveParagraphCarrier,verifyAdaptiveParagraphHostPreview,verifyAdaptiveParagraphHostSave,readAdaptiveParagraphHostReceipt,matchesAdaptiveTargetReadback,prepareAdaptiveParagraphPreviewCandidate,prepareAdaptiveParagraphSaveCandidate,ensureAdaptiveParagraphPreviewScale,readAdaptiveParagraphPreviewReceipt,mergeAdaptiveParagraphHostPreview,captureAdaptiveOwnerPixelScope,bindAdaptiveCarrierSourceCurrent,matchesAdaptivePreviewLineContract} from '../src/pdf-adaptive-paragraph-carrier.mjs';
import {collectReviewedPreviewHardFootprints,mergeReviewedDamagedPreviewPixels} from '../src/native-reviewed-damaged-host.mjs';
import {readCurrentBodyOnlyPreview} from '../src/pdf-preview-scope.mjs';
import {closeAdaptivePreviewSourceSession} from '../src/adaptive-preview-source-session.mjs';
const H=v=>createHash('sha256').update(v).digest('hex');
test('unbound, stale, or wrong target/source source-proof cannot launch a renderer',async()=>{
 let calls=0;const source=new Uint8Array(16),open=()=>{calls++;throw Error('must not render');},createCanvas=open;
 const target='完整譯文',sp={sourceSha:'0'.repeat(64),targetSha:H(target),target,page:1,sourceScopes:[[1,1,8,8]],protectedScopes:[],selectedItems:[{index:0,item:['old',[1,0,0,1,1,1],2,3]}],cleanSha:H(source),cleanPdf:source.slice(),isolatedCleanPdfs:[source.slice()],baseStyle:{ink:'#000000',bold:false,italic:false},nominalSize:10,current:()=>true};
 assert.equal(await prepareAdaptiveParagraphCarrier({source,sourceProof:sp,open,createCanvas}),null);
 assert.equal(await prepareAdaptiveParagraphCarrier({source,sourceToken:sp,open,createCanvas}),null);
 assert.equal(await prepareAdaptiveParagraphCarrier({source,sourceToken:{...sp,sourceSha:H(source),targetSha:H('別的譯文')},open,createCanvas}),null);
 assert.equal(await prepareAdaptiveParagraphCarrier({source,sourceToken:{...sp,sourceSha:H(source),current:()=>false},open,createCanvas}),null);
 assert.equal(calls,0);
});
test('host cannot promote a fabricated adaptive candidate or trigger its verifier',async()=>{
 let calls=0;const source=new Uint8Array(16),fake={bytes:source.slice(),binding:{sha:H(source)},physicalAcceptance:'held'},open=()=>{calls++;throw Error('must not render');};
 assert.equal(await verifyAdaptiveParagraphHostPreview({candidate:fake,source,before:{},after:{}}),false);
 assert.equal(await verifyAdaptiveParagraphHostSave({candidate:fake,source,output:fake.bytes,open,createCanvas:open}),false);
 assert.equal(readAdaptiveParagraphHostReceipt(fake,source),null);assert.equal(calls,0);
});
test('malformed native source getter is rejected before invocation',async()=>{
 let calls=0,render=0;const source=new Uint8Array(20),open=()=>{render++;throw Error('must not render');};
 Object.defineProperty(source,'length',{get(){calls++;return 20;}});
 assert.equal(await prepareAdaptiveParagraphCarrier({source,sourceToken:{},open,createCanvas:open}),null);
 assert.equal(calls,0);assert.equal(render,0);
});
test('exact searchable readback can split a mixed-style line into multiple positioned native items',()=>{
 const lines=[{text:'完整翻譯',y:30,scope:[10,25,80,45]},{text:'繼續閱讀',y:15,scope:[10,10,80,30]}];
 const item=(text,x,y,w)=>[text,[10,0,0,10,x,y],w,10];
 const rows=[item('完整',10,30,20),item('翻譯',30,30,20),item('繼續閱讀',10,15,40)];
 assert.equal(matchesAdaptiveTargetReadback(rows,lines,'完整翻譯繼續閱讀'),true);
 assert.equal(matchesAdaptiveTargetReadback([rows[0],item('翻譯',20,30,20),rows[2]],lines,'完整翻譯繼續閱讀'),false);
 assert.equal(matchesAdaptiveTargetReadback([rows[0],item('翻譯',30,15,20),rows[2]],lines,'完整翻譯繼續閱讀'),false);
 assert.equal(matchesAdaptiveTargetReadback([rows[0],item('翻譯',30,30,undefined),rows[2]],lines,'完整翻譯繼續閱讀'),false);
 assert.equal(matchesAdaptiveTargetReadback(rows.slice(1),lines,'完整翻譯繼續閱讀'),false);
});
test('Preview-first candidate entry is separate from Save and a forged Preview cannot trigger Save or another surface',async()=>{
 assert.equal(prepareAdaptiveParagraphCarrier,prepareAdaptiveParagraphPreviewCandidate);
 let calls=0;const source=new Uint8Array(20),fake={bytes:source.slice(),binding:{sha:H(source),stage:'preview'},previewVerified:true},open=()=>{calls++;throw Error('must not render');};
 assert.equal(readAdaptiveParagraphPreviewReceipt(fake,source,'normal'),null);
 assert.equal(await prepareAdaptiveParagraphSaveCandidate({previewCandidate:fake,source,open,createCanvas:open}),null);
 assert.equal(await ensureAdaptiveParagraphPreviewScale({candidate:fake,source,scale:1.8,open,createCanvas:open}),false);
 assert.equal(await verifyAdaptiveParagraphHostSave({candidate:fake,source,output:fake.bytes,open,createCanvas:open}),false);assert.equal(calls,0);
});

test('forged composition cannot touch host canvas or invoke a caller lease',async()=>{let callbacks=0;const fail=()=>{callbacks++;throw Error('must not touch');};const fake={binding:{stage:'preview'},bytes:new Uint8Array(20)};const before={width:20,height:20,getContext:fail},after={...before};assert.equal(await mergeAdaptiveParagraphHostPreview({candidate:fake,source:fake.bytes,before,after,viewport:{scale:1},protectedBoxes:[],open:fail,createCanvas:fail,current:fail,onStage:fail}),null);assert.equal(callbacks,0);});

test('disjoint next owner preserves first exact scope; overlap or original drift revokes it permanently',()=>{
 const width=8,height=4,original=new Uint8Array(width*height*4).fill(255),after=original.slice(),transform=[1,0,0,-1,0,4];
 const paint=(x,y,v)=>{after[(y*width+x)*4]=v;};
 const read=(frame,q)=>{const out=[];for(let y=q[1];y<q[3];y++)for(let x=q[0];x<q[2];x++)out.push(...frame.slice((y*width+x)*4,(y*width+x+1)*4));return Uint8Array.from(out);};
 const bind=scopes=>captureAdaptiveOwnerPixelScope({original,expected:after,width,height,scopes,transform,readBefore:q=>read(original,q),readAfter:q=>read(after,q),current:()=>true});
 paint(1,1,10);const a=bind([[0,2,3,4]]);assert.ok(a?.current());assert.equal(a.contains(1,1),true);assert.equal(a.contains(6,2),false);
 paint(6,2,30);const b=bind([[5,0,8,2]]);assert.ok(a.current()&&b?.current());
 paint(1,1,20);assert.equal(a.current(),false);paint(1,1,10);assert.equal(a.current(),false);assert.equal(b.current(),true);
 original[(2*width+6)*4]=50;assert.equal(b.current(),false);original[(2*width+6)*4]=255;assert.equal(b.current(),false);
});

test('both retained preview owners reject prior hard halo, display, graphics and scoped pixel even when original is blank',()=>{
 const width=16,height=16,original=new Uint8Array(width*height*4).fill(255),base=original.slice(),visible=original.slice(),box=(x,y)=>[x,y,x+1,y+1],physical=(q,halo=0)=>[q[0]-halo,q[1]-halo,q[2]+halo,q[3]+halo];
 const input={stampedRegions:[box(0,0)],placements:[{boxes:[box(1,0)]}],protectedPaint:[box(2,0)],displayRows:[{scope:box(3,0),protectedScope:box(4,0)}],compositeProtected:[box(5,0)],directProtectedHalos:[box(6,2)],fo13PageRasters:[box(8,0)],mixedScopes:[box(9,0)],scoped:[{scope:box(10,0)}],scopedRanges:[box(11,0)],bands:[box(12,0),box(13,0)],physical};
 const shared=collectReviewedPreviewHardFootprints(input),old=[...input.stampedRegions.map(q=>physical(q)),...input.placements.flatMap(p=>p.boxes),...input.protectedPaint];
 for(const [x,y] of [[4,0],[5,0],[5,1],[8,0],[9,0],[10,0],[11,0],[12,0],[13,0]]){
  visible.fill(255);visible[(y*width+x)*4]=0;assert.ok(mergeReviewedDamagedPreviewPixels(original,base,visible,width,height,old),'old incomplete protection admits changed blank pixel');assert.equal(mergeReviewedDamagedPreviewPixels(original,base,visible,width,height,shared),null,'exact shared hard footprint rejects replacement');
 }
 visible.fill(255);visible[(15*width+15)*4]=0;assert.ok(mergeReviewedDamagedPreviewPixels(original,base,visible,width,height,shared));
});

test('real adaptive layout loop refuses exterior drift occurring during next owner preparation before merge',async()=>{
 const {isCurrentFo13SeparateFigureLabelOwner}=await import('../src/current-fo13-figure-source.mjs');
 const {readFile}=await import('node:fs/promises'),code=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const begin=code.indexOf('          const acceptedAdaptive=[];'),end=code.indexOf("          if(acceptedAdaptive.length){adaptiveNote('adaptive-owner-accepted');const terminal=",begin);assert.ok(begin>=0&&end>begin);
 const priorDeclaration=code.match(/const priorVectorOwners=\[\];/u)?.[0];assert.ok(priorDeclaration);
 const arrowOwner=code.match(/const requiresSeparateArrowRows=ordinal=>[^;]+;/u)?.[0];assert.ok(arrowOwner);
 const run=Object.getPrototypeOf(async function(){}).constructor('state','readCurrentBodyOnlyPreview','closeAdaptivePreviewSourceSession','deferOrdinaryOptionalNativeFallback','isCurrentFo13SeparateFigureLabelOwner',`
 const {nativeRegion,adaptiveCover,artworkControl,canvasViewport,directCanvases,s,layout,overflow,sourceOwnerDocument,stampedRegions,physical}=state;
 // This scenario has neither a borrowed original reader nor a retained
 // body-only frame. Keep the actual private null-session teardown/lookup.
 const direct=true,explicitSave=false,ordinaryAdaptiveOperation=null,backgroundOrdinaryVisual=false,releaseOrdinaryAdaptiveSession=closeAdaptivePreviewSourceSession,directOriginalLease=null,uiCheckpoint=null,separatedFooterRows=new Set(),provedInlineOwners=new Set(),offeredSupplementMembers=new Set(),atomicSupplement=false,authoredInlineRouteOwns=()=>false;
 ${priorDeclaration}
 const exactEdition='synthetic-no-figure-label';
 ${arrowOwner}
 const publishOrdinaryProgress=async()=>{},pendingCurrent=()=>true,artwork={stopped:()=>false},retainedPreviewHardBoxes=()=>[],retainedPreviewProtectedCurrent=()=>true,adaptiveNote=()=>{},staleProcedure='stale',rejected='rejected';
 ${code.slice(begin,end)}
 return 'accepted';`);
 let merges=0,exterior=true,drift=true;
 const state={nativeRegion:{placements:[],protectedPaint:[]},stampedRegions:[],physical:q=>q,adaptiveCover:{current:()=>true,surface:'normal',rows:[{ordinal:0,source:'a',target:'甲'},{ordinal:1,source:'b',target:'乙'}]},artworkControl:{},canvasViewport:{scale:1},directCanvases:[{},{}],s:{p:1,units:[{orig:'a'},{orig:'b'}]},layout:[],overflow:[]};
 const doc={prepareOrdinaryAdaptiveParagraphPreview:async({ordinal,sourceSession})=>{assert.equal(sourceSession,null);if(ordinal===1&&drift)exterior=false;return {mergeInto:async()=>{merges++;return {wholePageComposed:true,current:()=>ordinal===0?exterior:true,scopeCurrent:()=>true,pixelScopes:[[ordinal,0,ordinal+1,1]]};},previewReceipt:()=>({wholePageComposed:true,target:ordinal===0?'甲':'乙',current:()=>true,binding:{sourceLineCount:2,targetLineCount:1}})};}};
 state.sourceOwnerDocument=doc;assert.equal(await run(state,readCurrentBodyOnlyPreview,closeAdaptivePreviewSourceSession,deferOrdinaryOptionalNativeFallback,isCurrentFo13SeparateFigureLabelOwner),'stale');assert.equal(merges,1,'next merge cannot snapshot an already drifted ordinary plate');
 drift=false;exterior=true;merges=0;
 const intact={...state,nativeRegion:{placements:[],protectedPaint:[]},layout:[],overflow:[]};
 assert.equal(await run(intact,readCurrentBodyOnlyPreview,closeAdaptivePreviewSourceSession,deferOrdinaryOptionalNativeFallback,isCurrentFo13SeparateFigureLabelOwner),'accepted');assert.equal(merges,2,'unchanged earlier owner permits exact next merge');assert.equal(intact.nativeRegion.placements.length,2);
});

import {bindAdaptiveSourceOperationsFilter,bindAdaptiveAlphaPaintFilter,prepareAdaptiveSourceCrop,prepareAdaptiveSourceBaselineViewport,prepareAdaptiveAuthoredSourceFilterSession,verifyAdaptiveFullSourceExterior,prepareAdaptiveOrdinaryHostRasterPair,composeAdaptiveOpticalImage,copyAdaptiveOpticalImagePage} from '../src/pdf-native-display-replacement.mjs';
test('source filtered rendering suppresses only exact selected native show operator indices exactly once',()=>{
 const list={fnArray:[1,44,7,44,8]};const f=bindAdaptiveSourceOperationsFilter([1,3],5,44);
 assert.equal(f.complete(),false);assert.deepEqual(list.fnArray.map((_,i)=>f.filter(i,list)),[true,false,true,false,true]);assert.equal(f.complete(),true);assert.equal(f.filter(1,list),false);assert.equal(f.complete(),false);
 const bad=bindAdaptiveSourceOperationsFilter([2],5,44);assert.equal(bad.filter(2,list),false);assert.equal(bad.complete(),false);
 assert.equal(bindAdaptiveSourceOperationsFilter([3,1],5,44),null);
 assert.equal(bindAdaptiveSourceOperationsFilter([],5,44),null);const empty=bindAdaptiveSourceOperationsFilter([],5,44,true);assert.ok(empty);assert.equal(list.fnArray.every((_,i)=>empty.filter(i,list)),true);assert.equal(empty.complete(),true);
 const incomplete=bindAdaptiveSourceOperationsFilter([1,3],5,44);incomplete.filter(1,list);incomplete.filter(3,list);assert.equal(incomplete.complete(),false,'must observe all original operations');
});

test('selected native alpha suppression runs every original operator and restores exact graphics alpha before the next',()=>{
 const list={fnArray:[1,44,7,44,8]},ctx={globalAlpha:1},f=bindAdaptiveAlphaPaintFilter([1,3],5,44,ctx),states=[];
 for(let i=0;i<5;i++){assert.equal(f.filter(i,list),true);states.push(ctx.globalAlpha);}
 assert.deepEqual(states,[1,0,1,0,1]);assert.equal(f.complete(),true);assert.equal(ctx.globalAlpha,1);
 const wrong=bindAdaptiveAlphaPaintFilter([2],5,44,ctx);wrong.filter(0,list);wrong.filter(1,list);assert.equal(wrong.filter(2,list),false);assert.equal(ctx.globalAlpha,1);wrong.filter(3,list);wrong.filter(4,list);assert.equal(wrong.complete(),false);
 const changed=bindAdaptiveAlphaPaintFilter([1],5,44,ctx);changed.filter(0,list);changed.filter(1,list);ctx.globalAlpha=.5;assert.equal(changed.filter(2,list),false);assert.equal(changed.complete(),false);assert.equal(ctx.globalAlpha,1);
});

test('actual viewport crop requires exact unfiltered baseline, then copies original exterior byte-for-byte',()=>{
 const original={w:20,h:20,pixels:new Uint8ClampedArray(1600).fill(255),point:(x,y)=>[x,20-y]},crop=prepareAdaptiveSourceCrop({original,scopes:[[3,13,10,16],[4,9,8,12]]});
 assert.ok(crop);assert.deepEqual(crop.transform,[1,0,0,1,-3,-4]);assert.equal(crop.width,7);assert.equal(crop.height,7);
 const baseline=new Uint8ClampedArray(crop.width*crop.height*4).fill(255),bad=baseline.slice();bad[0]=254;
 assert.equal(crop.compose(baseline),null);assert.deepEqual(crop.extract(original.pixels),baseline);assert.equal(crop.extract(baseline),null);assert.equal(crop.verifyBaseline(baseline),true);const foreign=original.pixels.slice();foreign[0]=254;assert.equal(crop.verifyExterior(original.pixels),true);assert.equal(crop.verifyExterior(foreign),false);
 const changed=baseline.slice();changed[0]=0;const full=crop.compose(changed);assert.ok(full);assert.equal(full.pixels[(4*20+3)*4],0);
 assert.equal(full.pixels.every((v,i)=>i===(4*20+3)*4||v===original.pixels[i]),true);
 const rejected=prepareAdaptiveSourceCrop({original,scopes:[[3,13,10,16],[4,9,8,12]]});assert.equal(rejected.verifyBaseline(bad),false);assert.equal(rejected.verifyBaseline(baseline),false);
 let reads=0;const getter={...original};Object.defineProperty(getter,'pixels',{get(){reads++;return original.pixels;}});assert.equal(prepareAdaptiveSourceCrop({original:getter,scopes:[[3,13,10,16]]}),null);assert.equal(reads,0);
});

test('independent image-only renderer requires uniform exterior and exact vacant clean pixels before composition',()=>{
 const frame=()=>({w:20,h:20,pixels:new Uint8ClampedArray(1600).fill(255),point:(x,y)=>[x,20-y]}),a=frame(),b=frame(),q=[3,10,12,16],bg=[255,255,255,255];
 for(let y=5;y<10;y++)for(let x=4;x<9;x++)b.pixels.set([0,0,0,255],(y*20+x)*4);
 const out=composeAdaptiveOpticalImage({isolated:b,clean:a,scope:q,background:bg});assert.ok(out);assert.equal(out.pixels[(5*20+4)*4],0);
 b.pixels[0]=254;assert.equal(composeAdaptiveOpticalImage({isolated:b,clean:a,scope:q,background:bg}),null);b.pixels[0]=255;
 a.pixels[(5*20+4)*4]=254;assert.equal(composeAdaptiveOpticalImage({isolated:b,clean:a,scope:q,background:bg}),null);
});

test('exact PNG image and optional mask copy contains one isolated image and no source page graphics',async()=>{
 const {PDFDocument,PDFName}=await import('pdf-lib'),doc=await PDFDocument.create(),page=doc.addPage([100,100]),png=Uint8Array.from(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=','base64')),image=await doc.embedPng(png);
 page.drawText('not copied');page.drawImage(image,{x:10,y:10,width:.25,height:.25});const re=await PDFDocument.load(await doc.save({useObjectStreams:false}),{updateMetadata:false}),x=re.getPage(0).node.Resources().lookup(PDFName.of('XObject')),name=x.keys()[0];
 const result=await copyAdaptiveOpticalImagePage(re,x.get(name),name,{box:[10,10,10.25,10.25],width:1,height:1},[0,0,100,100]);
 assert.ok(result);assert.equal(result.signature.width,1);assert.equal(result.signature.height,1);assert.equal(result.paintAuthority,false);
 const isolated=await PDFDocument.load(result.bytes,{updateMetadata:false}),resources=isolated.getPage(0).node.Resources();assert.equal(resources.lookup(PDFName.of('Font')),undefined);assert.equal(resources.lookup(PDFName.of('XObject')).keys().length,1);
});

test('adaptive source baseline recovers host crop rasterization mismatch ONLY through exact original full viewport',async()=>{
 const original={w:20,h:20,pixels:new Uint8ClampedArray(1600).fill(255),point:(x,y)=>[x,20-y]},vp={width:20,height:20},scopes=[[3,13,10,16],[4,9,8,12]];
 const mk=(fullMismatch=false,mutate=false)=>{
  const stages=[],calls=[],canvases=[],crop=prepareAdaptiveSourceCrop({original,scopes});
  const createCanvas=(w,h)=>{let bytes=new Uint8ClampedArray(w*h*4).fill(255);const ctx={fillRect(){},getContextAttributes:()=>({alpha:true,colorSpace:'srgb'}),getImageData:()=>({data:bytes})},canvas={width:w,height:h,getContext:()=>ctx,change(){bytes[0]=254;}};canvases.push(canvas);return canvas;};
  const page={render({canvas,transform}){calls.push(transform?'crop':'full');if(transform||fullMismatch)canvas.change();if(mutate)original.pixels[8]=254;return {promise:Promise.resolve()};}};
  return {crop,stages,calls,canvases,run:()=>prepareAdaptiveSourceBaselineViewport({page,vp,createCanvas,original,crop,current:()=>true,stage:s=>(stages.push(s),true)})};
 };
 const pass=mk(),baseline=await pass.run();assert.equal(baseline?.full,true);assert.deepEqual(pass.calls,['crop','full']);assert.equal(baseline.current(),true);assert.deepEqual(pass.stages,['filtered-source-crop-baseline','filtered-source-crop-mismatch-held','filtered-source-full-baseline','filtered-source-full-current']);assert.ok(pass.canvases.every(c=>c.width===1&&c.height===1));
 const bad=mk(true);assert.equal(await bad.run(),null);assert.equal(bad.stages.at(-1),'filtered-source-full-mismatch-held');
 const stale=mk(false,true);assert.equal(await stale.run(),null);original.pixels[8]=255;assert.deepEqual(stale.calls,['crop']);assert.equal(stale.crop.current(),false);
});

test('full source fallback exact raw exterior excludes unrelated and protected pixel changes before any host clip',()=>{
 const original={w:20,h:20,pixels:new Uint8ClampedArray(1600).fill(255),point:(x,y)=>[x,20-y]},scopes=[[3,13,10,16],[4,9,8,12]];
 const selected=original.pixels.slice();selected[(4*20+3)*4]=0;assert.equal(verifyAdaptiveFullSourceExterior({original,scopes,index:0,pixels:selected}),true);
 selected[0]=254;assert.equal(verifyAdaptiveFullSourceExterior({original,scopes,index:0,pixels:selected}),false);
 selected[0]=255;selected[(8*20+4)*4]=254;assert.equal(verifyAdaptiveFullSourceExterior({original,scopes,index:0,pixels:selected}),false);
 assert.equal(verifyAdaptiveFullSourceExterior({original,scopes,index:0,pixels:new Uint8ClampedArray(1)}),false);
});

test('full source session returns privately sealed exterior across terminal stage mutation',async()=>{
 const {reviewedSingletonSelectedRawSHAs}=await import('../src/pdf-native-scoped-omission.mjs'),source=new Uint8Array([1,2,3]),sourceSha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',source)),n=>n.toString(16).padStart(2,'0')).join('');
 const original={w:20,h:20,pixels:new Uint8ClampedArray(1600).fill(255),point:(x,y)=>[x,20-y]},vp={width:20,height:20},scopes=[[3,13,10,16]],list={fnArray:[1,44,7],argsArray:[[],[[{unicode:'a',fontChar:'a',width:500,isSpace:false}]],[]]},groups=[[1]],sourceShowHashes=reviewedSingletonSelectedRawSHAs(list,{showText:44},groups);
 assert.ok(sourceShowHashes);let filteredRaw,closed=0,currentCalls=0,mutateSource=false;
 const createCanvas=(width,height)=>{const data=new Uint8ClampedArray(width*height*4).fill(255),ctx={globalAlpha:1,fillRect(){},getContextAttributes:()=>({alpha:true,colorSpace:'srgb'}),getImageData:()=>({data})};return {width,height,data,getContext:()=>ctx};};
 const page={rotate:0,view:[0,0,20,20],getTextContent:async()=>({items:[]}),getOperatorList:async()=>list,getViewport:()=>vp,cleanup(){},render({canvas,transform,operationsFilter}){
  if(transform)canvas.data[0]=254;if(operationsFilter){for(let i=0;i<list.fnArray.length;i++)assert.equal(operationsFilter(i,list),true);filteredRaw=canvas.data;filteredRaw[(4*20+3)*4]=0;}return {promise:Promise.resolve()};}};
 const open=()=>({promise:Promise.resolve({numPages:1,getPage:async()=>page}),destroy:async()=>{closed++;}}),stage=s=>{if(s==='filtered-source-current'){filteredRaw[0]=254;if(mutateSource)source[0]^=1;}};
 const session=await prepareAdaptiveAuthoredSourceFilterSession({open,source,pageNumber:1,createCanvas,scale:1,proof:{sourceSha,sourceShowGroups:groups,sourceShowHashes,sourceOperatorCount:3,sourceShowOpCode:44},expected:{pages:1,rotation:0,view:page.view,items:[],renders:[original]},sourceScopes:scopes,current:()=>{currentCalls++;return true;},onStage:stage});
 assert.ok(session);try{currentCalls=0;const frame=await session.read(0);assert.ok(frame);assert.equal(frame.pixels[(4*20+3)*4],0);assert.equal(filteredRaw[0],254);assert.equal(frame.pixels[0],255);assert.notEqual(frame.pixels.buffer,filteredRaw.buffer);assert.equal(currentCalls,7,'one exact host current policy per source/stage/async checkpoint');mutateSource=true;assert.equal(await session.read(0),null);source[0]^=1;assert.equal(session.current(),false,'observed source drift at terminal stage remains sticky');}finally{await session.close();}assert.equal(closed,1);
});

test('same private source crop reuses exact per-line exterior geometry and rejects drift or foreign pixels',()=>{
 const original={w:120,h:120,pixels:new Uint8ClampedArray(120*120*4).fill(255),point:(x,y)=>[x,120-y]},scopes=[[3,103,10,106],[4,99,8,102]],crop=prepareAdaptiveSourceCrop({original,scopes});
 assert.ok(crop);const first=original.pixels.slice();first[(14*120+3)*4]=0;
 assert.equal(crop.verifyLineExterior(0,first),true);
 assert.equal(crop.verifyLineExterior(1,first),false,'another line is exterior');
 first[0]=254;assert.equal(crop.verifyLineExterior(0,first),false);first[0]=255;
 first[(18*120+4)*4]=254;assert.equal(crop.verifyLineExterior(0,first),false);first[(18*120+4)*4]=255;
 assert.equal(crop.verifyLineExterior(0,first),true);
 const unaligned=new Uint8ClampedArray(new ArrayBuffer(first.length+1),1,first.length);unaligned.set(first);assert.equal(crop.verifyLineExterior(0,unaligned),true);unaligned[1]=254;assert.equal(crop.verifyLineExterior(0,unaligned),false);
 const bad=original.pixels[0];original.pixels[0]=254;assert.equal(crop.verifyLineExterior(0,first),false);original.pixels[0]=bad;assert.equal(crop.verifyLineExterior(0,first),false,'observed source ABA held');
 let shift=0;const moved={...original,point:(x,y)=>[x+shift,120-y]},stable=prepareAdaptiveSourceCrop({original:moved,scopes});assert.ok(stable);shift=1;assert.equal(stable.verifyLineExterior(0,first),false);shift=0;assert.equal(stable.verifyLineExterior(0,first),false,'observed projection ABA held');
});

test('one immutable typed carrier source owner boundary stays exact and sticky across byte/geometry/current mutations',async()=>{
 const {captureOrdinaryAdaptiveSourceBytes}=await import('../src/native-ordinary-primary-adaptive-source.mjs');
 const make=mutate=>{const source=new Uint8Array(32),cleanPdf=new Uint8Array(32),sourceLease=captureOrdinaryAdaptiveSourceBytes(source),originalBytes=sourceLease.read(),cleanBytes=cleanPdf.slice(),scope=[1,2,3,4];let calls=0;const proof=Object.freeze({cleanPdf,sourceScopes:[scope],current(){calls++;mutate?.({source,cleanPdf,scope,calls});return true;}});const current=bindAdaptiveCarrierSourceCurrent({source,sourceLease,sourceProof:proof,originalBytes,cleanBytes});return {current,source,cleanPdf,scope,calls:()=>calls};};
 const sound=make();assert.equal(sound.current(),true);assert.equal(sound.current(),true);assert.equal(sound.calls(),2,'one genuine owner current per exact synchronous fence');
 for(const [mutate,restore] of [[({source})=>source[0]=1,x=>x.source[0]=0],[({cleanPdf})=>cleanPdf[0]=1,x=>x.cleanPdf[0]=0],[({scope})=>scope[0]=9,x=>x.scope[0]=1]]){
  const stale=make(mutate);assert.equal(stale.current(),false);restore(stale);assert.equal(stale.current(),false);assert.equal(stale.calls(),1);
 }
});

test('selected actual ordinary direct branch initializes both alpha-backed host contexts before PDF.js default no-alpha render; unrelated/fallback unchanged',async()=>{
 const {readFile}=await import('node:fs/promises'),code=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const begin=code.indexOf('            const cover=basePreviewOnly?null:artworkControl.nativeOrdinaryAdaptiveCover;'),end=code.indexOf('          }\n          nativeRegion={page:s.p',begin);assert.ok(begin>=0&&end>begin,'selected ordinary host context must precede first PDF.js render');
 const execute=Object.getPrototypeOf(async function(){}).constructor('state','prepareAdaptiveOrdinaryHostRasterPair',`
 const {before,after,cover:coverState,notes,damage=null,basePreviewOnly=false}=state,damageRetainedEligible=damage?.eligible===true,damagedIntent=damage?.intent,damageCurrent=()=>damage?.current()===true,artworkControl={nativeOrdinaryAdaptiveCover:coverState},s={p:5},pendingCurrent=()=>true,artwork={stopped:()=>false},adaptiveNote=x=>notes.push(x),canvasViewport={scale:1};
 let target,adaptiveHostContextHeld=false,rendered=false;
 // Same PDF.js pinned InternalRenderTask CanvasFactory first
 // getNoAlphaContext request; Canvas options are immutable after creation.
 const originalPage={render({canvas}){canvas.getContext('2d',{alpha:false});rendered=true;return {promise:Promise.resolve()};}};
 ${code.slice(begin,end)}
 return {adaptiveHostContextHeld,rendered};`);
 const canvas=()=>{let context=null;return {width:20,height:20,getContext(_kind,options={}){if(!context){const attrs={alpha:options.alpha!==false,colorSpace:options.colorSpace??'srgb'};context={getContextAttributes:()=>attrs,fillRect(){},drawImage(){}};}return context;}};};
 const state=cover=>({before:canvas(),after:canvas(),cover,notes:[]}),attrs=c=>c.getContext('2d').getContextAttributes();
 const selected=state({page:5,current:()=>true}),good=await execute(selected,prepareAdaptiveOrdinaryHostRasterPair);assert.equal(good.adaptiveHostContextHeld,false);assert.equal(good.rendered,true);assert.equal(attrs(selected.before).alpha,true);assert.equal(attrs(selected.after).alpha,true);assert.deepEqual(selected.notes,['adaptive-host-context-current']);
 const baseOnly=state({page:5,current:()=>true});baseOnly.basePreviewOnly=true;assert.equal((await execute(baseOnly,prepareAdaptiveOrdinaryHostRasterPair)).rendered,true);assert.equal(attrs(baseOnly.before).alpha,false);assert.deepEqual(baseOnly.notes,[]);
 const ordinary=state({page:4,current:()=>true});assert.equal((await execute(ordinary,prepareAdaptiveOrdinaryHostRasterPair)).rendered,true);assert.equal(attrs(ordinary.before).alpha,false);assert.deepEqual(ordinary.notes,[]);
 const existing=state({page:5,current:()=>true});existing.before.getContext('2d',{alpha:false});const held=await execute(existing,prepareAdaptiveOrdinaryHostRasterPair);assert.equal(held.adaptiveHostContextHeld,true);assert.equal(held.rendered,true);assert.equal(attrs(existing.before).alpha,false);assert.deepEqual(existing.notes,['adaptive-host-context-held']);
 const stale=state({page:5,current:()=>false});assert.equal((await execute(stale,prepareAdaptiveOrdinaryHostRasterPair)).adaptiveHostContextHeld,true);assert.equal(attrs(stale.before).alpha,false);
 const retained=state(null);retained.damage={eligible:true,intent:{page:5},current:()=>true};assert.equal((await execute(retained,prepareAdaptiveOrdinaryHostRasterPair)).rendered,true);assert.equal(attrs(retained.before).alpha,true);assert.equal(attrs(retained.after).alpha,true);
 for(const damage of [{eligible:false,intent:{page:5},current:()=>true},{eligible:true,intent:{page:4},current:()=>true},{eligible:true,intent:{page:5},current:()=>false}]){const denied=state(null);denied.damage=damage;assert.equal((await execute(denied,prepareAdaptiveOrdinaryHostRasterPair)).rendered,true);assert.equal(attrs(denied.before).alpha,false);}
 const opaque=state(null);opaque.before.getContext('2d',{alpha:false});opaque.damage=retained.damage;assert.equal((await execute(opaque,prepareAdaptiveOrdinaryHostRasterPair)).rendered,true);assert.equal(attrs(opaque.before).alpha,false);
 assert.ok(code.includes('if(direct&&!adaptiveHostContextHeld&&!exactOwnerLedger'),'incompatible initial context must hold only adaptive route, not ordinary fallback');
});

test('independent retained authored render is the exact full viewport source baseline, with one-use page custody',async()=>{
 const {readRetainedAdaptiveAuthoredSourcePageAtScale,releaseRetainedAdaptiveAuthoredReadback}=await import('../src/pdf-native-display-replacement.mjs'),{reviewedSingletonSelectedRawSHAs}=await import('../src/pdf-native-scoped-omission.mjs');
 const source=new Uint8Array([1,2,3]),sourceSha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',source)),n=>n.toString(16).padStart(2,'0')).join(''),scopes=[[3,13,10,16]],list={fnArray:[1,44,7],argsArray:[[],[[{unicode:'a',fontChar:'a',width:500,isSpace:false}]],[]]},groups=[[1]],sourceShowHashes=reviewedSingletonSelectedRawSHAs(list,{showText:44},groups),proof={sourceSha,sourceShowGroups:groups,sourceShowHashes,sourceOperatorCount:3,sourceShowOpCode:44};
 let opens=0,closed=0,renders=0,textReads=0,operatorReads=0,foreign=false,mutate=false,mutateList=false,lateStage=null,mutateDuringRender=false;const stages=[];
 const current=()=>true;
 const createCanvas=(width,height)=>{const data=new Uint8ClampedArray(width*height*4).fill(255),ctx={globalAlpha:1,fillRect(){},getContextAttributes:()=>({alpha:true,colorSpace:'srgb'}),getImageData:()=>({data})};return {width,height,data,getContext:()=>ctx};};
 const vp={width:20,height:20,transform:[1,0,0,-1,0,20],convertToViewportPoint:(x,y)=>[x,20-y],convertToPdfPoint:(x,y)=>[x,20-y]};
 const page={rotate:0,view:[0,0,20,20],getTextContent:async()=>{textReads++;return {items:[]};},getOperatorList:async()=>{operatorReads++;return list;},getViewport:()=>vp,recordedBBoxes:{length:3,isEmpty:()=>false,minX:()=>.15,minY:()=>.2,maxX:()=>.5,maxY:()=>.35},cleanup(){},render({canvas,operationsFilter,recordOperations,transform}){
  renders++;assert.equal(transform,undefined,'no second crop or full baseline render');
  if(recordOperations)canvas.data[(4*20+3)*4]=0;
  if(operationsFilter){for(let i=0;i<list.fnArray.length;i++)assert.equal(operationsFilter(i,list),true);if(foreign)canvas.data[0]=254;if(mutateDuringRender)list.argsArray[0].push(123);}
  return {promise:Promise.resolve()};
 }};
 const open=()=>{opens++;return {promise:Promise.resolve({numPages:1,getPage:async()=>page}),destroy:async()=>{closed++;}}};
 let expected;
 const onStage=s=>{stages.push(s);if(mutate&&s==='filtered-source-retained-full-current')expected.renders[0].pixels[0]=254;if(mutateList&&s==='filtered-source-bound'||lateStage===s)list.argsArray[0].push(123);};
 const start=async()=>{expected=await readRetainedAdaptiveAuthoredSourcePageAtScale(open,source,1,createCanvas,undefined,1,proof,current,onStage);assert.ok(expected);return {open,source,pageNumber:1,createCanvas,scale:1,proof,expected,sourceScopes:scopes,current,onStage};};
 const args=await start();assert.equal(opens,1);assert.equal(renders,1);assert.equal(textReads,1);assert.equal(operatorReads,1);
 const session=await prepareAdaptiveAuthoredSourceFilterSession(args);assert.ok(session);assert.equal(opens,1);assert.equal(renders,1);assert.equal(textReads,1,'same actual retained page must not open another native text stream');assert.equal(operatorReads,1,'same actual retained operator list must not be requeried');assert.ok(stages.includes('filtered-source-retained-full-current'));
 const row=await session.read(0);assert.ok(row);assert.equal(row.pixels[(4*20+3)*4],255);assert.equal(renders,2);
 foreign=true;assert.equal(await session.read(0),null);foreign=false;
 await session.close();await releaseRetainedAdaptiveAuthoredReadback(expected);assert.equal(closed,1);assert.equal(await prepareAdaptiveAuthoredSourceFilterSession(args),null);assert.equal(opens,1);
 const stale=await start();expected.renders[0].pixels[0]=254;assert.equal(await prepareAdaptiveAuthoredSourceFilterSession(stale),null);assert.equal(closed,2);
 expected.renders[0].pixels[0]=255;assert.equal(await prepareAdaptiveAuthoredSourceFilterSession(stale),null);
 const race=await start();mutate=true;assert.equal(await prepareAdaptiveAuthoredSourceFilterSession(race),null);assert.equal(closed,3);mutate=false;
 const abandoned=await start();await releaseRetainedAdaptiveAuthoredReadback(abandoned.expected);await releaseRetainedAdaptiveAuthoredReadback(abandoned.expected);assert.equal(closed,4);assert.equal(await prepareAdaptiveAuthoredSourceFilterSession(abandoned),null);
 const changed=await start();const original=list.argsArray[1][0][0].width;list.argsArray[1][0][0].width=original+1;
 assert.equal(await prepareAdaptiveAuthoredSourceFilterSession(changed),null);assert.equal(closed,5);list.argsArray[1][0][0].width=original;
 assert.equal(await prepareAdaptiveAuthoredSourceFilterSession(changed),null,'observed operator drift consumes retained source and cannot replay ABA');
 const terminal=await start();mutateList=true;assert.equal(await prepareAdaptiveAuthoredSourceFilterSession(terminal),null);assert.equal(closed,6);mutateList=false;list.argsArray[0].pop();
 assert.equal(await prepareAdaptiveAuthoredSourceFilterSession(terminal),null,'observed nonselected operator drift in stage callback is terminal');
 const accessor=await start();const desc=Object.getOwnPropertyDescriptor(list,'argsArray');let getterCalls=0;Object.defineProperty(list,'argsArray',{configurable:true,enumerable:true,get(){getterCalls++;return desc.value;}});
 assert.equal(await prepareAdaptiveAuthoredSourceFilterSession(accessor),null);assert.equal(getterCalls,0);assert.equal(closed,7);Object.defineProperty(list,'argsArray',desc);
 const baselineLate=await start();lateStage='filtered-source-retained-full-current';assert.equal(await prepareAdaptiveAuthoredSourceFilterSession(baselineLate),null,'late retained baseline stage must check nonselected list');lateStage=null;list.argsArray[0].pop();assert.equal(closed,8);
 for(const phase of ['filtered-source-render','filtered-source-current']){
  const late=await start(),s=await prepareAdaptiveAuthoredSourceFilterSession(late);assert.ok(s);
  lateStage=phase;assert.equal(await s.read(0),null,'late phase '+phase+' cannot accept observed list drift');lateStage=null;list.argsArray[0].pop();
  assert.equal(s.current(),false,'restore after observed operator drift cannot revive session');await s.close();
 }
 const renderRace=await start(),renderSession=await prepareAdaptiveAuthoredSourceFilterSession(renderRace);assert.ok(renderSession);
 mutateDuringRender=true;assert.equal(await renderSession.read(0),null,'actual filtered render must independently fence full retained list after await');mutateDuringRender=false;list.argsArray[0].pop();
 assert.equal(renderSession.current(),false);await renderSession.close();assert.equal(closed,11);
});

test('actual host merge reads fresh host and consumes private optical frame once, preserving prior pixels and rollback',async()=>{
 const {readFile}=await import('node:fs/promises'),code=await readFile(new URL('../src/pdf-adaptive-paragraph-carrier.mjs',import.meta.url),'utf8'),
  {reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes}=await import('../src/native-reviewed-fixed-bytes.mjs'),
  {clipAdaptivePreviewFrame}=await import('../src/pdf-paragraph-reflow.mjs'),
  {readRecoveredAuthoredInkPolicy}=await import('../src/pdf-adaptive-paragraph-style.mjs');
 const start=code.indexOf('async function rebindRetainedAdaptiveHostFrame'),mergeStart=code.indexOf('export async function mergeAdaptiveParagraphHostPreview'),end=code.indexOf('// Actual Save host',mergeStart);
 assert.ok(mergeStart>=0&&end>mergeStart);
 // Extract only the real host merge and its private rebind helper, with an
 // explicitly controlled private record. This tests merge custody, not
 // source/target admission (the production WeakMap is never exported).
 const receiptStart=code.indexOf('export function readAdaptiveParagraphPreviewReceipt'),receiptEnd=code.indexOf('\n}',receiptStart)+2;
 const carrierBytes=code.slice(code.indexOf('const eqBytes=equalReviewedFixedBytes;'),code.indexOf('function currentRecord(candidate,source)'));
 const snippet=(carrierBytes+code.slice(start>=0?start:mergeStart,end)+code.slice(receiptStart,receiptEnd)).replaceAll('export async function ','async function ').replaceAll('export function ','function ');
 const width=12,height=10,scale=1,transform=[1,0,0,-1,0,height],point=(x,y)=>[x,height-y],source=new Uint8Array(16),scope=[2,2,7,7],idx=(4*width+3)*4,prior=0,sourceText='synthetic source body',targetText='synthetic target body',sourceHash=H(sourceText),targetHash=H(targetText);
 const original=new Uint8Array(width*height*4).fill(255),raw=original.slice();raw[idx]=raw[idx+1]=raw[idx+2]=0;
 const base=original.slice();base[prior]=124;
 const canvas=initial=>{let pixels=new Uint8ClampedArray(initial);const extract=(x,y,w,h)=>{const out=new Uint8ClampedArray(w*h*4);for(let r=0;r<h;r++)out.set(pixels.subarray(((y+r)*width+x)*4,((y+r)*width+x+w)*4),r*w*4);return out;};
  const ctx={getContextAttributes:()=>({alpha:true,colorSpace:'srgb'}),getImageData:(x,y,w,h)=>({data:extract(x,y,w,h)}),createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:img=>pixels=new Uint8ClampedArray(img.data)};
  return {width,height,getContext:()=>ctx,read:()=>new Uint8Array(pixels),alter:()=>{pixels[prior]=99;}};
 };
 const make=({badHash=false,postCommit=()=>true,protectedBoxes=[],stale=false,group=false,cache=true,directRetained=false}={})=>{
  const before=canvas(original),after=canvas(base),want={w:width,h:height,originalSHA:H(original),candidateSHA:H(raw),rawCandidateSHA:badHash?'0'.repeat(64):H(raw)},token={binding:{sourceScopes:[scope],targetScopes:[scope],pageNumber:1,sourceSha:'a'.repeat(64),targetSha:targetHash,...(group?{ownerRole:'reviewed-native-paragraph-v1',members:[4,5],sourceGroupSha:sourceHash}:{})}};
  const r={source,stage:'preview',valid:true,bytes:source,sourceProof:{protectedScopes:[],sourceSha:'a'.repeat(64),sourceRowSha:sourceHash,sourceOrdinal:4,sourceAnchorSha:'d'.repeat(64),targetSha:targetHash,page:1,...(group?{ownerRole:'reviewed-native-paragraph-v1',members:[4,5],sourceGroupSha:sourceHash}:{})},target:targetText,expectedHost:new Map([[scale,want]]),hostFrames:new Map([[scale,{want,transform:transform.slice(),rawPixels:raw.slice(),provedPixels:raw.slice()}]]),previewSurfaces:new Set(),composedSurfaces:new Set()};
  if(directRetained){assert.equal(badHash,false);r.direct=true;r.hostFrames.set(scale,Object.freeze({want,transform:Object.freeze(transform.slice()),originalPixels:original.slice(),rawPixels:raw.slice(),provedPixels:raw.slice()}));}
  const candidates=new WeakMap([[token,r]]),stablePriors=new WeakMap();let oldLease=!stale;r.originalBytes=source.slice();token.bytes=source.slice();const currentRecord=(t,s)=>{const q=candidates.get(t);return q&&s===source&&(t===token?oldLease:q.current()===true)?q:null;};
  let hostHashes=0;const hashPrivate=async v=>{hostHashes++;return H(v);},pixelSHA=async f=>H(f.pixels),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),viewport={scale,transform:transform.slice(),convertToViewportPoint:point};
  let opens=0,scratch=0;const open=()=>{opens++;return {promise:Promise.resolve({getPage:async()=>({rotate:0,getViewport:()=>({...viewport,width,height}),render:({canvas})=>{canvas.getContext('2d').putImageData({data:raw});return {promise:Promise.resolve()};},cleanup(){}})}),destroy:async()=>{}};};
  const makeMerge=new Function('recoveredProtectedCurrent','readStableBodyCarryData','ownData','candidates','adaptivePlacementProofs','adaptivePlacementFrames','adaptiveGroupPlacementProofs','adaptiveGroupPlacementFrames','hash','boundedSourceSHA256','currentRecord','reviewedFixedBytes','copyReviewedFixedBytes','equalReviewedFixedBytes','hashPrivate','pixelSHA','same','clipAdaptivePreviewFrame','mergeReviewedDamagedPreviewPixels','captureAdaptiveOwnerPixelScope','ensureAdaptiveParagraphPreviewScale','prepareReviewedSingletonHostRasterContext','matchesIsolatedAdaptivePreview','readRecoveredAuthoredInkPolicy',snippet+'return {merge:mergeAdaptiveParagraphHostPreview,bind:bindAdaptivePlacementObservation,read:readAdaptivePlacementObservation,bindGroup:bindAdaptiveGroupPlacementObservation,readGroup:readAdaptiveGroupPlacementObservation,carry:carryAdaptiveBodyPreviewOwner};');
  const recoverySource=code.slice(code.indexOf('function recoveredProtectedCurrent('),code.indexOf('async function prepareAdaptiveDirectParagraphPreview('));
  const recovery=new Function('reviewedFixedBytes','copyReviewedFixedBytes','equalReviewedFixedBytes',recoverySource+'return recoveredProtectedCurrent;')(reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes);
  const api=makeMerge(recovery,p=>stablePriors.get(p)??null,(o,k)=>Object.getOwnPropertyDescriptor(o??{},k)?.value,candidates,new WeakMap(),new WeakMap(),new WeakMap(),new WeakMap(),v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v),v=>H(v),currentRecord,reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes,hashPrivate,pixelSHA,same,clipAdaptivePreviewFrame,mergeReviewedDamagedPreviewPixels,captureAdaptiveOwnerPixelScope,async()=>true,()=>true,async()=>true,readRecoveredAuthoredInkPolicy);
  const run=()=>api.merge({candidate:token,source,before,after,viewport,protectedBoxes,open,createCanvas:()=>{scratch++;return canvas(original);},current:()=>!stale,postCommit,retainBodyPatch:cache});
  return {run,before,after,r,api,viewport,stablePriors,retire:()=>{oldLease=false;},counts:()=>[opens,scratch],hostHashes:()=>hostHashes};
 };
 const good=make(),result=await good.run();assert.ok(result?.wholePageComposed);assert.equal(result.previewOnly,true);assert.deepEqual(good.counts(),[0,0]);assert.equal(good.r.hostFrames.size,0);
 assert.equal(good.after.read()[prior],124);assert.equal(good.after.read()[idx],0);assert.equal(good.before.read()[idx],255);assert.equal(result.current(),true);assert.equal(result.scopeCurrent(),true);
 const args={before:good.before,after:good.after,edition:'a'.repeat(64),page:1};
 assert.equal(good.api.read(args),null);assert.equal(good.api.bind({...args,proofs:[Object.freeze({...result})]}),false);
 assert.equal(good.api.bind({...args,edition:'e'.repeat(64),proofs:[result]}),false);
 assert.equal(good.api.bind({...args,page:2,proofs:[result]}),false);
 assert.equal(good.api.bind({...args,proofs:[result,result]}),false);
 assert.equal(good.api.bind({...args,proofs:[result]}),true);
 const observation=good.api.read(args);assert.equal(observation.schema,'adaptive-owner-preview-placement-v1');assert.equal(observation.rows.length,1);
 assert.deepEqual(Object.keys(observation.rows[0]).sort(),['afterRegionSha','anchorSha','beforeRegionSha','changedPixels','geometrySha','kind','ordinal','previewOnly','saveVerified','sourceLines','sourceSha','targetLines','targetSha'].sort());
 assert.equal(observation.rows[0].sourceSha,sourceHash);assert.equal(observation.rows[0].targetSha,targetHash);assert.equal(observation.rows[0].ordinal,4);assert.notEqual(observation.rows[0].beforeRegionSha,observation.rows[0].afterRegionSha);
 assert.equal(good.api.read({...args,after:make().after}),null);
 assert.equal(good.api.read({...args,before:make().before}),null);
 // Real previously merged private owner proof; new figure differs only
 // outside the owner scope. The original and new base remain independent.
 const figure=(9*width+11)*4,newBase=base.slice();newBase[figure]=40;
 const oldPrior={before:good.before,after:good.after,current:()=>!!good.api.read(args)},owner={ordinal:4,source:sourceText,target:targetText};
 const mk=()=>({before:canvas(original),after:canvas(newBase)}),upgrade=mk();
 const carry=({before,after,...extra})=>good.api.carry({prior:oldPrior,before,after,edition:args.edition,page:1,owner,viewport:good.viewport,protectedBoxes:[[11,9,12,10]],surface:'normal',current:()=>true,postCommit:()=>true,...extra});
 const applied=await carry(upgrade);assert.ok(applied?.proof?.wholePageComposed);assert.equal(upgrade.after.read()[idx],0);assert.equal(upgrade.after.read()[figure],40);assert.equal(upgrade.after.read()[prior],124);assert.equal(good.api.bind({...upgrade,edition:args.edition,page:1,proofs:[applied.proof],terminal:applied.proof}),true);
 const copied=good.api.read({...upgrade,edition:args.edition,page:1});assert.equal(copied.rows[0].beforeRegionSha,observation.rows[0].beforeRegionSha);assert.equal(copied.rows[0].afterRegionSha,observation.rows[0].afterRegionSha);assert.notEqual(copied.rows[0].geometrySha,observation.rows[0].geometrySha);
 const overlap=mk(),overlapBase=newBase.slice();overlapBase[idx]=23;overlap.after=canvas(overlapBase);assert.equal(await carry(overlap),null);assert.deepEqual(overlap.after.read(),overlapBase);
 const protectedFigure=mk();assert.equal(await carry({...protectedFigure,protectedBoxes:[[3,4,4,5]]}),null);assert.deepEqual(protectedFigure.after.read(),newBase);
 const wrongTarget=mk();assert.equal(await carry({...wrongTarget,owner:{...owner,target:'changed'}}),null);assert.deepEqual(wrongTarget.after.read(),newBase);
 const foreign=mk();foreign.before.alter();assert.equal(await carry(foreign),null);assert.deepEqual(foreign.after.read(),newBase);
 const copiedPrior=mk();assert.equal(await carry({...copiedPrior,prior:{before:canvas(original),after:canvas(good.after.read()),current:()=>true}}),null);assert.deepEqual(copiedPrior.after.read(),newBase);
 const held=mk();assert.equal(await carry({...held,postCommit:()=>false}),null);assert.deepEqual(held.after.read(),newBase);
 const changing=mk(),boxes=[[11,9,12,10]];assert.equal(await carry({...changing,protectedBoxes:boxes,current:()=>{boxes[0][0]=3;return true;}}),null);assert.deepEqual(changing.after.read(),newBase);
 const viewDrift=mk(),mutableView={...good.viewport,transform:good.viewport.transform.slice()};let viewCalls=0;assert.equal(await carry({...viewDrift,viewport:mutableView,current:()=>{viewCalls++;mutableView.transform.push(1);return true;}}),null);mutableView.transform.pop();assert.equal(viewCalls,1);assert.deepEqual(viewDrift.after.read(),newBase);
 const ownerDrift=mk(),mutableOwner={...owner};assert.equal(await carry({...ownerDrift,owner:mutableOwner,current:()=>{mutableOwner.target='changed';return true;}}),null);assert.deepEqual(ownerDrift.after.read(),newBase);
 const late=mk();await assert.rejects(carry({...late,postCommit:()=>{late.after.alter();return true;}}),/adaptive-preview-prior-frame-drift/u);assert.deepEqual(late.after.read(),newBase);
 const oldCallback=mk();await assert.rejects(carry({...oldCallback,prior:{...oldPrior,current:()=>{oldCallback.after.alter();return true;}}}),/adaptive-preview-prior-frame-drift/u);assert.equal(oldCallback.after.read()[idx],255);
 // The newly admitted current frame owns its own source/region proof and
 // does not depend on the obsolete mounted old Canvas pixels.
 good.after.alter();assert.ok(good.api.read({...upgrade,edition:args.edition,page:1}));
 // Actual stable artifact branch: retired broad cover is not a new
 // layout. Controlled private brand and source lease remain exact.
 const stableHost=make(),stableProof=await stableHost.run(),sa={before:stableHost.before,after:stableHost.after,edition:args.edition,page:1};
 let bodyLive=true;assert.ok(stableProof);assert.ok(stableHost.api.bind({...sa,proofs:[stableProof],bodyInputCurrent:()=>bodyLive}));
 const sp={before:sa.before,after:sa.after,current:()=>!!stableHost.api.read(sa)};
 let bodyStill=true;stableHost.stablePriors.set(sp,{bodyCurrent:()=>bodyStill=bodyStill&&bodyLive});stableHost.retire();assert.equal(stableHost.api.read(sa),null);
 const stableNew=mk();const carried=await stableHost.api.carry({prior:sp,...stableNew,edition:sa.edition,page:1,owner,viewport:stableHost.viewport,protectedBoxes:[[11,9,12,10]],surface:'normal',current:()=>true,postCommit:()=>true});
 assert.ok(carried?.proof?.wholePageComposed);assert.equal(stableNew.after.read()[idx],0);assert.equal(stableNew.after.read()[figure],40);
 assert.ok(stableHost.api.bind({...stableNew,edition:sa.edition,page:1,proofs:[carried.proof],terminal:carried.proof}));assert.ok(stableHost.api.read({...stableNew,edition:sa.edition,page:1}));
 // Independent private pixel latch survives broad cover retirement;
 // observed old actual owner region drift cannot be restored into reuse.
 const observed=make(),observedProof=await observed.run(),oa={before:observed.before,after:observed.after,edition:args.edition,page:1};
 assert.ok(observedProof);assert.ok(observed.api.bind({...oa,proofs:[observedProof],bodyInputCurrent:()=>true}));
 const op={...oa,current:()=>!!observed.api.read(oa)};observed.stablePriors.set(op,{bodyCurrent:()=>true});
 const oldPixels=observed.after.read(),badPixels=oldPixels.slice();badPixels[idx]=77;observed.after.getContext('2d').putImageData({data:badPixels});
 assert.equal(observedProof.scopeCurrent(),false);observed.after.getContext('2d').putImageData({data:oldPixels});observed.retire();
 const refused=mk();assert.equal(await observed.api.carry({prior:op,...refused,edition:oa.edition,page:1,owner,viewport:observed.viewport,protectedBoxes:[],surface:'normal',current:()=>true,postCommit:()=>true}),null);assert.deepEqual(refused.after.read(),newBase);
 const blocked=mk();assert.equal(await stableHost.api.carry({prior:sp,...blocked,edition:sa.edition,page:1,owner,viewport:stableHost.viewport,protectedBoxes:[[3,4,4,5]],surface:'normal',current:()=>true,postCommit:()=>true}),null);assert.deepEqual(blocked.after.read(),newBase);
 bodyLive=false;const drifted=mk();assert.equal(await stableHost.api.carry({prior:sp,...drifted,edition:sa.edition,page:1,owner,viewport:stableHost.viewport,protectedBoxes:[],surface:'normal',current:()=>true,postCommit:()=>true}),null);bodyLive=true;
 assert.equal(await stableHost.api.carry({prior:sp,...mk(),edition:sa.edition,page:1,owner,viewport:stableHost.viewport,protectedBoxes:[],surface:'normal',current:()=>true,postCommit:()=>true}),null);
 const noCache=make({cache:false}),noPatch=await noCache.run(),ncargs={before:noCache.before,after:noCache.after,edition:args.edition,page:1};assert.ok(noPatch);assert.equal(noCache.api.bind({...ncargs,proofs:[noPatch]}),true);const ncp={before:noCache.before,after:noCache.after,current:()=>!!noCache.api.read(ncargs)},ncn=mk();assert.equal(await noCache.api.carry({prior:ncp,...ncn,edition:args.edition,page:1,owner,viewport:noCache.viewport,protectedBoxes:[],surface:'normal',current:()=>true,postCommit:()=>true}),null);assert.deepEqual(ncn.after.read(),newBase);
 const grouped=make({group:true}),whole=await grouped.run(),gargs={before:grouped.before,after:grouped.after,edition:args.edition,page:1};assert.ok(whole);assert.equal(grouped.api.bindGroup({...gargs,proofs:[whole],terminal:whole}),true);
 const gowner={...owner,group:{role:'reviewed-native-paragraph-v1',ordinals:[4,5]}},gnew=mk(),gprior={before:grouped.before,after:grouped.after,current:()=>!!grouped.api.readGroup(gargs)};
 const gcarry=await grouped.api.carry({prior:gprior,...gnew,edition:args.edition,page:1,owner:gowner,viewport:grouped.viewport,protectedBoxes:[[11,9,12,10]],surface:'normal',current:()=>true,postCommit:()=>true});
 assert.ok(gcarry?.proof?.wholePageComposed);assert.equal(grouped.api.bindGroup({...gnew,edition:args.edition,page:1,proofs:[gcarry.proof],terminal:gcarry.proof}),true);assert.deepEqual(grouped.api.readGroup({...gnew,edition:args.edition,page:1}).groups[0].members,[4,5]);assert.equal(gnew.after.read()[figure],40);
 good.after.alter();assert.equal(good.api.read(args),null);assert.equal(good.api.read(args),null);
 const direct=make({directRetained:true}),directResult=await direct.run();assert.ok(directResult?.wholePageComposed);assert.equal(direct.hostHashes(),0);assert.deepEqual(direct.after.read(),good.after.read().map((v,i)=>i===prior?124:v));assert.deepEqual(direct.counts(),[0,0]);
 const wrongOriginal=make({directRetained:true});wrongOriginal.before.alter();assert.equal(await wrongOriginal.run(),null);assert.equal(wrongOriginal.r.hostFrames.size,0);wrongOriginal.before.getContext('2d').putImageData({data:original});assert.equal(await wrongOriginal.run(),null);assert.deepEqual(wrongOriginal.after.read(),base);
 const directProtected=make({directRetained:true,protectedBoxes:[[3,4,4,5]]});assert.equal(await directProtected.run(),null);assert.deepEqual(directProtected.after.read(),base);
 const hashHeld=make({badHash:true});assert.equal(await hashHeld.run(),null);assert.deepEqual(hashHeld.after.read(),base);assert.equal(hashHeld.r.hostFrames.size,0);
 const protectedHeld=make({protectedBoxes:[[3,4,4,5]]});assert.equal(await protectedHeld.run(),null);assert.deepEqual(protectedHeld.after.read(),base);
 const rollback=make({postCommit:()=>false});assert.equal(await rollback.run(),null);assert.deepEqual(rollback.after.read(),base);assert.equal(rollback.r.composedSurfaces.size,0);assert.equal(rollback.api.read({before:rollback.before,after:rollback.after,edition:"a".repeat(64),page:1}),null);
 const stale=make({stale:true});assert.equal(await stale.run(),null);assert.deepEqual(stale.after.read(),base);
});

test('independent authored source filter suppresses only exact owned decoration and preserves every other operator',async()=>{
 const {reviewedSingletonSelectedRawSHAs}=await import('../src/pdf-native-scoped-omission.mjs'),source=new Uint8Array([1,2,3]),sourceSha=H(source),list={fnArray:[1,44,7,7],argsArray:[[],[[{unicode:'a',fontChar:'a',width:500,isSpace:false}]],[],[]]},groups=[[1]],decor=[[2]],sourceShowHashes=reviewedSingletonSelectedRawSHAs(list,{showText:44},groups),sourceUnderlineHashes=reviewedSingletonSelectedRawSHAs(list,{showText:7},decor);
 const original={w:20,h:20,pixels:new Uint8ClampedArray(1600).fill(255),point:(x,y)=>[x,20-y]},vp={width:20,height:20},scopes=[[3,13,10,16]];
 let visits=[],renders=0;
 const createCanvas=(width,height)=>{const data=new Uint8ClampedArray(width*height*4).fill(255),ctx={globalAlpha:1,fillRect(){},getContextAttributes:()=>({alpha:true,colorSpace:'srgb'}),getImageData:()=>({data})};return {width,height,data,getContext:()=>ctx};};
 const page={rotate:0,view:[0,0,20,20],getTextContent:async()=>({items:[]}),getOperatorList:async()=>list,getViewport:()=>vp,cleanup(){},render({canvas,transform,operationsFilter}){renders++;if(transform)canvas.data[0]=254;if(operationsFilter)for(let i=0;i<list.fnArray.length;i++)visits.push(operationsFilter(i,list));return {promise:Promise.resolve()};}};
 const proof={sourceSha,sourceShowGroups:groups,sourceShowHashes,sourceOperatorCount:4,sourceShowOpCode:44,sourceUnderlineGroups:decor,sourceUnderlineHashes,sourceUnderlineOpCode:7},args={open:()=>({promise:Promise.resolve({numPages:1,getPage:async()=>page}),destroy:async()=>{}}),source,pageNumber:1,createCanvas,scale:1,proof,expected:{pages:1,rotation:0,view:page.view,items:[],renders:[original]},sourceScopes:scopes,current:()=>true};
 const session=await prepareAdaptiveAuthoredSourceFilterSession(args);assert.ok(session);try{assert.ok(await session.read(0));assert.deepEqual(visits,[true,true,false,true]);}finally{await session.close();}
 renders=0;assert.equal(await prepareAdaptiveAuthoredSourceFilterSession({...args,proof:{...proof,sourceUnderlineHashes:[['0'.repeat(64)]]}}),null);assert.equal(renders,0);
});

// Pinned exact complete target readings from actual Cornell p2 group2/p5.
import {reviewedNativeParagraphPins} from '../src/reviewed-native-paragraph-pins.mjs';
import {planAdaptivePdfParagraph} from '../src/pdf-paragraph-reflow.mjs';
test('current whole targets retain their exact separator at natural optical wrap; no content or owner authority inferred',()=>{
 const hashes=['636346311b86f951e13bad9be2d105db771d6484c7081f0dd5b6bdd7913cf8a3','e83aaaae209303eb26ef0b80ef7606cdf8972b0a34a227c42b60476bbc5a534a'];
 const measure=(t,size)=>{const w=Array.from(t).reduce((n,ch)=>n+(ch.codePointAt(0)>127?size:size*.5),0);return {width:w,left:0,right:w,ascent:size*.8,descent:size*.2};};
 for(const sha of hashes){
  const pin=reviewedNativeParagraphPins.find(p=>p.targetSHA===sha);assert.ok(pin);assert.equal(H(pin.target),sha);
  let plan;for(let width=90;width<=500;width+=5){
   const p=planAdaptivePdfParagraph({target:pin.target,sourceScopes:[[10,10,width,710]],page:[0,0,600,800],nominalSize:10,measure,baseStyle:{ink:'#000000',bold:false,italic:false},isVacant:()=>true,current:()=>true});
   if(p&&p.lines.some(l=>l.text.endsWith(' '))){plan=p;break;}
  }
  assert.ok(plan);assert.equal(plan.lines.map(l=>l.text).join(''),pin.target);assert.equal(plan.paintAuthority,false);
  assert.equal(plan.lines.some(l=>l.text!==l.text.trim()),true); // prior gate RED
  assert.equal(matchesAdaptivePreviewLineContract(plan.lines,pin.target),true);
  const clone=()=>structuredClone(plan.lines),which=plan.lines.findIndex(l=>l.text.endsWith(' '));
  const omit=clone();omit[which].text=omit[which].text.trimEnd();assert.equal(matchesAdaptivePreviewLineContract(omit,pin.target),false);
  const duplicate=clone();duplicate[which].runs[0].text+=' ';assert.equal(matchesAdaptivePreviewLineContract(duplicate,pin.target),false);
  const wrong=clone();wrong[which].runs[0].ink='#112233';assert.equal(matchesAdaptivePreviewLineContract(wrong,pin.target),false);
  const shifted=clone();shifted[which].start++;assert.equal(matchesAdaptivePreviewLineContract(shifted,pin.target),false);
  assert.equal(matchesAdaptivePreviewLineContract(plan.lines,pin.target+'。'),false);
 }
});

test('ordinary direct glyph layer refuses foreign ink and exact old-source claim cannot retry legacy',async()=>{
 const {composeAdaptiveWhiteGlyphLayer}=await import('../src/pdf-adaptive-paragraph-carrier.mjs'),{readFile}=await import('node:fs/promises');
 const clean={w:2,h:1,pixels:new Uint8ClampedArray([255,255,255,255,255,255,255,255]),point:(x,y)=>[x,y],viewportTransform:[1,0,0,-1,0,1]},layer={...clean,pixels:new Uint8ClampedArray([50,50,50,255,255,255,255,255])};
 assert.deepEqual(Array.from(composeAdaptiveWhiteGlyphLayer(clean,layer).pixels),[50,50,50,255,255,255,255,255]);const dirty={...clean,pixels:new Uint8ClampedArray([255,0,255,255,255,255,255,255])};assert.equal(composeAdaptiveWhiteGlyphLayer(dirty,layer),null);
 const wrong={...layer,pixels:new Uint8ClampedArray([50,0,50,255,255,255,255,255])};assert.equal(composeAdaptiveWhiteGlyphLayer(clean,wrong),null);
 const app=await readFile(new URL('../src/pdf-adaptive-paragraph-carrier.mjs',import.meta.url),'utf8'),start=app.indexOf('const directAttempt={sourceClaimed:false}'),end=app.indexOf('const paint=rows=>',start);assert.ok(start>=0&&end>start);
 const args=Object.fromEntries('source originalBytes cleanBytes sourceProof plan rows original clean cleanClip sourceScopes authoredBackground open createCanvas signal previewScale current stage'.split(' ').map(k=>[k,k==='current'||k==='stage'?()=>true:k==='sourceProof'?{draftOnly:false}:undefined]));
 const attempt=async(claimed,accepted,recoveredRows=null,neighborSupport=null,vectorSupport=null)=>{let legacy=0;const bind={...args,recoveredRows,neighborSupport,vectorSupport,prepareAdaptiveDirectParagraphPreview:async({attempt,recoveredRows:rows,neighborSupport:neighbor,vectorSupport:vector,ordinaryDraftSourceToken})=>{assert.equal(rows,recoveredRows);assert.equal(neighbor,neighborSupport);assert.equal(vector,vectorSupport);assert.equal(ordinaryDraftSourceToken,null);attempt.sourceClaimed=claimed;return accepted?{direct:true}:null;},legacy:()=>{legacy++;return {legacy:true};}};
 const result=await new Function(...Object.keys(bind),'return (async()=>{'+app.slice(start,end)+'return legacy();})()')(...Object.values(bind));return {result,legacy};};
 assert.deepEqual(await attempt(true,false),{result:null,legacy:0});assert.deepEqual(await attempt(false,false),{result:{legacy:true},legacy:1});assert.deepEqual(await attempt(true,true),{result:{direct:true},legacy:0});assert.deepEqual(await attempt(true,false,Object.freeze({}),Object.freeze({}),Object.freeze({})),{result:null,legacy:0});
});

test('immutable actual carrier metadata eliminates repeated shape serialization but retains byte and mutable fences',async()=>{
 const {captureOrdinaryAdaptiveSourceBytes}=await import('../src/native-ordinary-primary-adaptive-source.mjs');
 const source=new Uint8Array(32),cleanPdf=new Uint8Array(32),sourceLease=captureOrdinaryAdaptiveSourceBytes(source),originalBytes=sourceLease.read(),cleanBytes=cleanPdf.slice();
 const scope=Object.freeze([1,2,3,4]),sourceScopes=Object.freeze([scope]);let calls=0;
 const proof=Object.freeze({cleanPdf,sourceScopes,current(){calls++;return true;}});
 const old=JSON.stringify;let strings=0;JSON.stringify=(...a)=>{strings++;return old(...a);};
 try{
  const current=bindAdaptiveCarrierSourceCurrent({source,sourceLease,sourceProof:proof,originalBytes,cleanBytes});
  for(let i=0;i<20;i++)assert.equal(current(),true);
  assert.equal(calls,20);assert.equal(strings,0);
  cleanPdf[0]=1;assert.equal(current(),false);cleanPdf[0]=0;assert.equal(current(),false);
  const mutable=[1,2,3,4],mutableProof=Object.freeze({cleanPdf,sourceScopes:[mutable],current(){mutable[0]=2;return true;}});
  const fallback=bindAdaptiveCarrierSourceCurrent({source,sourceLease,sourceProof:mutableProof,originalBytes,cleanBytes});
  assert.ok(strings>0);assert.equal(fallback(),false);mutable[0]=1;assert.equal(fallback(),false);
 }finally{JSON.stringify=old;}
});

test('independently sourced mounted scale beyond the old limit and actual PDF page beyond the old page count remain admissible',async()=>{
 const {readFile}=await import('node:fs/promises'),code=await readFile(new URL('../src/pdf-adaptive-paragraph-carrier.mjs',import.meta.url),'utf8'),start=code.indexOf('export async function ensureAdaptiveParagraphPreviewScale('),end=code.indexOf('\n// Actual ordinary Preview host',start);
 const source=new Uint8Array(8*1024*1024+1),owner={},scale=2.3,record={stage:'preview',expectedHost:new Map([[scale,{verified:true}]])};
 // A private already independently verified scale must be reusable even
 // beyond the old numeric gate; the actual public function refuses forgery.
 const ensure=new Function('currentRecord',code.slice(start,end).replace('export async','async')+';return ensureAdaptiveParagraphPreviewScale;')((candidate,bytes)=>candidate===owner&&bytes===source?record:null);
 const unused=()=>{throw Error('must reuse already verified scale');};
 assert.equal(await ensure({candidate:owner,source,scale,open:unused,createCanvas:unused}),true);
 assert.equal(await ensure({candidate:{},source,scale,open:unused,createCanvas:unused}),false);
 assert.equal(await ensureAdaptiveParagraphPreviewScale({candidate:owner,source,scale,open:unused,createCanvas:unused}),false);
 assert.equal(await ensure({candidate:owner,source,scale:Infinity,open:unused,createCanvas:unused}),false);
 const {PDFDocument,StandardFonts,PDFName}=await import('pdf-lib'),{getDocument}=await import('pdfjs-dist/legacy/build/pdf.mjs'),{createCanvas}=await import('@napi-rs/canvas');
 const {readReviewedVisiblePreviewPageAtScale}=await import('../src/pdf-native-display-replacement.mjs');
 const pdf=await PDFDocument.create();for(let n=1;n<25;n++)pdf.addPage([30,30]);const page=pdf.addPage([30,30]),font=await pdf.embedFont(StandardFonts.Helvetica);page.drawText('A',{x:4,y:10,size:8,font});
 pdf.catalog.set(PDFName.of('FixturePadding'),pdf.context.register(pdf.context.stream(new Uint8Array(8*1024*1024+1))));
 const raw=new Uint8Array(await pdf.save()),open=bytes=>getDocument({data:bytes,useSystemFonts:true});assert.ok(raw.length>8*1024*1024);
 const r=await readReviewedVisiblePreviewPageAtScale(open,raw,25,createCanvas,null,scale);
 assert.ok(r);assert.equal(r.pages,25);assert.equal(r.renders[0].w,Math.ceil(30*scale));assert.ok(r.items.some(x=>x[0]==='A'));
});

test('independently isolated exact current target image is not rejected for a small real visible native footprint',()=>{
 const frame=()=>({w:20,h:20,pixels:new Uint8ClampedArray(1600).fill(255),point:(x,y)=>[x,20-y]}),a=frame(),b=frame(),q=[3,10,12,16],bg=[255,255,255,255],index=(5*20+4)*4;
 assert.equal(composeAdaptiveOpticalImage({isolated:b,clean:a,scope:q,background:bg}),null);
 b.pixels.fill(0,index,index+3);assert.ok(composeAdaptiveOpticalImage({isolated:b,clean:a,scope:q,background:bg}));
 b.pixels[0]=0;assert.equal(composeAdaptiveOpticalImage({isolated:b,clean:a,scope:q,background:bg}),null);b.pixels[0]=255;
 a.pixels[index]=0;assert.equal(composeAdaptiveOpticalImage({isolated:b,clean:a,scope:q,background:bg}),null);
});
