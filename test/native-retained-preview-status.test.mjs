import test from 'node:test';
import assert from 'node:assert/strict';
import {historicalBandSourceRemoval,noteRetainedNativePreview} from '../src/native-retained-preview.mjs';
test('historical band accepts exact clean white removal only, not new target ink on removed source',()=>{
 const white=[255,255,255,255],source=[10,10,10,255],bleed=[200,200,200,255];
 assert.equal(historicalBandSourceRemoval(source,white,white,0),true);
 assert.equal(historicalBandSourceRemoval(source,white,bleed,0),false);
 assert.equal(historicalBandSourceRemoval(white,white,white,0),false);
 assert.equal(historicalBandSourceRemoval(source,bleed,bleed,0),false);
});
test('visible preview remains distinct from physical unplaced export and preserves existing nonmatching issues',()=>{
 for(const existing of [false,true]){
 const issue={page:1,state:'unsupported-layout',source:'source',translation:'target'},foreign={...issue,page:2};
 const layout=existing?[issue]:[],overflow=existing?[issue,foreign]:[foreign],nativeRegion={placements:[]};
 noteRetainedNativePreview({layout,overflow,nativeRegion,page:1,ordinal:3,source:'source',translation:'target',boxes:[[1,1,2,2]]});
 assert.equal(overflow.length,2);assert.ok(overflow.includes(foreign));assert.equal(overflow.find(x=>x.page===1).state,'unsupported-layout');assert.equal(overflow.find(x=>x.page===1).previewOnly,true);
 assert.equal(layout.at(-1).state,'preview-only');assert.equal(nativeRegion.placements[0].previewOnly,true);
 }
});
test('passive preview boundary reports only closed stage names',async()=>{
 const {retainedNativePreviewStage}=await import('../src/native-retained-preview.mjs');
 for(const name of ['target-not-current','owner-held','source-owner','protected-owner-overlap','source-raster-context-held','historical-blank-held','proved'])assert.equal(retainedNativePreviewStage(name),name);
 for(const bad of [null,{},'raw-content-or-secret','data:','scope 1 2'])assert.equal(retainedNativePreviewStage(bad),'unknown');
});
test('Fo17-shaped protected source-only markers with null target do not obscure one eligible row',async()=>{
 const {collectRetainedNativePreviewCandidates,retainedNativePreviewDiagnostic}=await import('../src/native-retained-preview.mjs');
 const {readRetainedNativeUltraSolvBom}=await import('../src/supply-labels.mjs');
 const orig='• (5-7) ZX4401 or ZX4402 UltraSOLV® Wipers',tr=readRetainedNativeUltraSolvBom(orig);
 assert.ok(tr);
 const units=[{orig:'Protected primary A',tr:null},{orig:'Protected primary B',tr:null},{orig,tr}];
 const old=units.filter(u=>readRetainedNativeUltraSolvBom(u.orig)===u.tr&&u.tr!==u.orig);
 assert.equal(old.length,3);
 const {recognized,candidates}=collectRetainedNativePreviewCandidates(units);
 assert.deepEqual(recognized.map(x=>x.ordinal),[2]);assert.deepEqual(candidates.map(x=>x.ordinal),[2]);
 assert.equal(collectRetainedNativePreviewCandidates(units.slice(0,2)).candidates.length,0);
 assert.equal(collectRetainedNativePreviewCandidates([...units,{orig,tr:null}]).candidates.length,1);
 assert.equal(collectRetainedNativePreviewCandidates([...units,{orig,tr}]).candidates.length,2);
 assert.deepEqual(retainedNativePreviewDiagnostic({stage:'target-not-current',recognized:1,candidates:0,targetCurrent:false,raw:'secret'}),{stage:'target-not-current',recognized:1,candidates:0,targetCurrent:false,ownerGeometry:false,exactOwnerLedger:false,procedureCurrent:false,priorStamps:0,hardStamps:0,protectedKind:'unknown'});
});

test('only exact live committed stamp identity changes coarse crop overlap to prior pixel protection',async()=>{
 const {partitionRetainedPreviewStampOwners,retainedPreviewHardConflict,retainedPriorOwnerPixelOverlap}=await import('../src/native-retained-preview.mjs');
 const stamp=[10,20,30,40],box=[10,20,30,40],painted=[box],units=[{orig:'prior',tr:'先前'}],placements=[{rowId:0,source:'prior',translation:'先前',boxes:painted}],receipts=new WeakMap([[stamp,{painted,box}]]),args={stamps:[stamp],receipts,project:q=>q.slice(),placements,units,selectedOrdinal:1};
 const crop=[[25,35,50,55]];assert.equal(retainedPreviewHardConflict(crop,[box],[]),'fixed'); // old held
 const classified=partitionRetainedPreviewStampOwners(args);assert.deepEqual(classified,{hard:[],prior:[box]});
 assert.equal(retainedPreviewHardConflict(crop,[],[{kind:'stamp-unknown',boxes:classified.hard}]),null);
 assert.equal(retainedPriorOwnerPixelOverlap(classified.prior,28,38),true); // actual target/source delta must hold
 assert.equal(retainedPriorOwnerPixelOverlap(classified.prior,31,41),false);
 for(const bad of [{receipts:new WeakMap()},{placements:[{...placements[0],boxes:[box.slice()]}]},{units:[{orig:'prior',tr:'不同'}]},{selectedOrdinal:0},{placements:[placements[0],placements[0]]},{protectedPaint:[box]},{stamps:[stamp,stamp.slice()]}]){
  const r=partitionRetainedPreviewStampOwners({...args,...bad});assert.equal(r.prior.length,0);assert.equal(retainedPreviewHardConflict(crop,[],[{kind:'stamp-unknown',boxes:r.hard}]),'stamp-unknown');
 }
 assert.equal(retainedPreviewHardConflict(crop,[],[{kind:'protected-paint',boxes:[box]}]),'protected-paint');
 assert.equal(retainedPreviewHardConflict(crop,[],[{kind:'halo',boxes:[box]}]),'halo');
 assert.equal(retainedPreviewHardConflict(crop,[],[{kind:'foreign-private-data',boxes:[box]}]),'unknown');
});

test('actual retained clean render matches original existing raster context, never substitutes original or accepts unsupported mismatch',async()=>{
 const {readFile}=await import('node:fs/promises'),api=await import('../src/native-retained-preview.mjs');
 const src=await readFile(new URL('../src/native-retained-preview.mjs',import.meta.url),'utf8'),start=src.indexOf('const render=async()=>'),end=src.indexOf('stage("independent-render")',start);assert.ok(start>=0&&end>start);
 const body=src.slice(start,end)+'return render;';
 const attrs={alpha:false,colorSpace:'srgb',colorType:'unorm8',desynchronized:false,willReadFrequently:true};
 const canvas=(initial=null,forced=null)=>{let current=initial&&{...initial},context;const c={width:10,height:10,requests:[],getContext(_kind,options){c.requests.push(options);if(!context){current={...attrs,...options,...(forced??{})};context={canvas:c,getContextAttributes:()=>({...current}),fillRect(){},fillStyle:''};}return context;},mutate(x){Object.assign(current,x);}};if(initial){context={canvas:c,getContextAttributes:()=>({...current}),fillRect(){throw Error('original changed');}};}return c;};
 for(const mode of ['opaque','alpha','tone-standard','mismatch-create','mismatch-after','original-context-drift','unsupported','foreign-colorspace','unknown-attribute','missing-attribute','legacy-unorm8']){
  const original={...attrs,alpha:mode==='alpha',...(mode==='tone-standard'?{toneMapping:{mode:'standard'}}:mode==='unsupported'?{colorType:'float16'}:mode==='foreign-colorspace'?{colorSpace:'display-p3'}:mode==='unknown-attribute'?{futureMode:true}:{})};if(mode==='missing-attribute')delete original.desynchronized;if(mode==='legacy-unorm8')delete original.colorType;
  const before=canvas(original),after=canvas(original),clean=canvas(null,mode==='mismatch-create'?{alpha:!original.alpha}:null),m=canvas(),canvases=[];
  if(mode==='legacy-unorm8'){const g=clean.getContext;clean.getContext=(kind,opts)=>{const result=g(kind,opts);const read=result.getContextAttributes;result.getContextAttributes=()=>{const a=read();delete a.colorType;return a;};return result;};}let renders=0,destroyed=0;
  const p={getTextContent:async()=>({items:[]}),render({canvas:c}){renders++;assert.equal(c,clean);if(mode==='mismatch-after')c.mutate({alpha:!original.alpha});if(mode==='original-context-drift')before.mutate({alpha:!original.alpha});return {promise:Promise.resolve()};}};
  const env={proof:{bytes:new Uint8Array([1])},open:()=>({promise:Promise.resolve({getPage:async()=>p}),destroy:async()=>destroyed++}),pageNumber:1,w:10,h:10,createCanvas:()=>clean,canvases,viewport:{},before,after,m,frame:c=>({attrs:c.getContext('2d').getContextAttributes()}),onRenderedSourceDiagnostic:undefined,prepareRetainedSourceRasterContext:api.prepareRetainedSourceRasterContext,stage:()=>{},live:()=>true};
  const result=await new Function(...Object.keys(env),body)(...Object.values(env))();
  if(['alpha','opaque','legacy-unorm8','tone-standard'].includes(mode)){assert.deepEqual(result?.attrs,original);assert.equal(renders,1);}else{assert.equal(result,null);assert.equal(renders,['mismatch-after','original-context-drift'].includes(mode)?1:0);}
  assert.equal(destroyed,1);assert.deepEqual(before.getContext('2d').getContextAttributes(),mode==='original-context-drift'?{...original,alpha:!original.alpha}:original);assert.equal(before.requests.every(x=>x===undefined),true);
 }
});

test('Chromium 145 default tone mapping is semantic standard own-data only; closed first refusal and sticky drift',async()=>{
 const {prepareRetainedSourceRasterContext,retainedNativePreviewStage}=await import('../src/native-retained-preview.mjs');
 const attrs={alpha:false,colorSpace:'srgb',colorType:'unorm8',desynchronized:false,willReadFrequently:true};
 function surfaces(sourceTone,cleanTone){let original=sourceTone,derived=cleanTone,requested,make=(read)=>{const c={width:10,height:10,getContext(_kind,options){if(options)requested=options;return ctx;}};const ctx={canvas:c,getContextAttributes:()=>({...attrs,toneMapping:read()})};return c;};const before=make(()=>typeof original==='function'?original():original),after=make(()=>typeof derived==='function'?derived():derived);return {before,after,requested:()=>requested,setSource:x=>original=x,setClean:x=>derived=x};}
 const stages=[],report=s=>stages.push(s);
 // Both spellings express the same default according to the exact browser IDL.
 for(const [source,clean] of [[()=>({mode:'standard'}),()=>({mode:'standard'})],[()=>({}),()=>({mode:'standard'})],[()=>({mode:'standard'}),()=>({})]]){
  const r=surfaces(source,clean),proof=prepareRetainedSourceRasterContext(r.before,r.after,report);assert.ok(proof);assert.deepEqual(r.requested(),{...attrs,toneMapping:{mode:'standard'}});assert.equal(proof.current(),true);
  r.setClean({mode:'extended'});assert.equal(proof.current(),false);assert.deepEqual(stages.splice(0),['source-raster-context-tone-held']);r.setClean({mode:'standard'});assert.equal(proof.current(),false);assert.deepEqual(stages,[]);
 }
 let access=0;const getter=Object.defineProperty({},'mode',{get(){access++;return 'standard';},enumerable:true});
 for(const bad of [{mode:'extended'},{mode:'standard',unknown:true},{mode:1},null,[],getter,Object.create({mode:'standard'})]){const r=surfaces(bad,{mode:'standard'});assert.equal(prepareRetainedSourceRasterContext(r.before,r.after,report),null);assert.deepEqual(stages.splice(0),['source-raster-context-tone-held']);}
 assert.equal(access,0);const wrong=surfaces({mode:'standard'},{mode:'extended'});assert.equal(prepareRetainedSourceRasterContext(wrong.before,wrong.after,report),null);assert.deepEqual(stages.splice(0),['source-raster-context-tone-held']);
 for(const k of ['attributes','unknown','tone','identity','mismatch','geometry','exception'])assert.equal(retainedNativePreviewStage('source-raster-context-'+k+'-held'),'source-raster-context-'+k+'-held');
 assert.equal(retainedNativePreviewStage('source-raster-context-foreign-content-held'),'unknown');
});

test('actual invented native black-owner pre-first-render route removes simulated LCD fringe without relaxing any pixel gate',async()=>{
 const {makeIndependentRetainedLiteralSyntheticSource}=await import('./native-retained-synthetic-source-fixture.mjs');
 const pdf=await import('pdfjs-dist/legacy/build/pdf.mjs'),{extractNativePdfPageText}=await import('../src/native-page-text.mjs'),{nativeItemOwnershipForPage}=await import('../src/native-item-ownership.mjs'),{readRetainedNativeUltraSolvBom}=await import('../src/supply-labels.mjs');
 const {prepareRetainedInitialPreviewPair,prepareRetainedSourceRasterContext,reserveRetainedPreviewOwner,retainedPreviewOwnerRoute}=await import('../src/native-retained-preview.mjs'),{proveNativeLogicalRoleSourceInkRenderScale}=await import('../src/native-paragraph-physical-runtime.mjs');
 const w=40,h=30,point=(x,y)=>[x,y],scopes=[[2,2,25,15]],protectedSource=[[20,2,24,15]],used=[true];
 function canvas(forced={}){
  const pixels=new Uint8ClampedArray(w*h*4).fill(255),events=[];let attributes,ctx;
  const c={width:w,height:h,events,getContext(_kind,options){if(!ctx){attributes={alpha:false,colorSpace:'srgb',colorType:'unorm8',desynchronized:false,willReadFrequently:true,...options,...forced};ctx={canvas:c,getContextAttributes:()=>({...attributes}),fillRect(){events.push('white');pixels.fill(255);}};events.push('initialize');}return ctx;},render(role){const g=c.getContext('2d',{alpha:false});events.push('render');let x=role==='source'?4:12;if(role!=='clean')for(let y=3;y<8;y++)for(let i=x;i<x+5;i++)pixels.set([0,0,0,255],(y*w+i)*4);if(role==='source'&&!g.getContextAttributes().alpha)pixels.set([32,5,0,255],(3*w+4)*4);},frame:()=>({w,h,point,pixels:pixels.slice()})};return c;
 }
 async function withPage(foreignEditedInk,run){
  const source=await makeIndependentRetainedLiteralSyntheticSource({foreignEditedInk}),task=pdf.getDocument({data:new Uint8Array(source),useSystemFonts:false,verbosity:pdf.VerbosityLevel.ERRORS});
  try{const page=await(await task.promise).getPage(1),raw=await page.getTextContent(),{section}=await extractNativePdfPageText({pg:page,raw,view:page.getViewport({scale:1}),p:1,OPS:pdf.OPS});
   const ordinal=section.units.findIndex(u=>readRetainedNativeUltraSolvBom(u.orig)),unit=section.units[ordinal],owner=nativeItemOwnershipForPage(section)?.rows[ordinal];assert.ok(owner);
   await run({page,ordinal,unit,section,expectedSource:unit.orig,target:readRetainedNativeUltraSolvBom(unit.orig),ownerGeometrySHA:owner.geometrySHA,OPS:pdf.OPS,current:()=>true});
  }finally{await task.destroy();}
 }
 function compare(before,clean,why){
  const expected=canvas(),candidate=canvas();expected.render('target');candidate.render('target');
  return proveNativeLogicalRoleSourceInkRenderScale({original:before.frame(),clean:clean.frame(),expected:expected.frame(),candidate:candidate.frame(),scopes,protectedSource,used},['#000000'],r=>why.push(r));
 }
 await withPage(false,async args=>{
  const old=canvas(),oldClean=canvas(),why=[];old.render('source');assert.ok(prepareRetainedSourceRasterContext(old,oldClean));oldClean.render('clean');assert.equal(compare(old,oldClean,why),null);assert.equal(why.at(-1),'source-ink-mixture');
  const before=canvas(),after=canvas(),clean=canvas();
  const prepared=await prepareRetainedInitialPreviewPair({...args,before,after});assert.equal(prepared,true);
  const {contiguousUniformBomGroups}=await import('../src/layout-report.mjs');
  const {unit,section,ordinal,target}=args;unit.tr=target;
  const oldGroups=contiguousUniformBomGroups(section.units);
  assert.deepEqual(oldGroups.flatMap(g=>g.map(r=>r.unit)),[unit],'actual invented source is the one early competing counted stamp');
  let live=true;const receipt=reserveRetainedPreviewOwner({prepared,units:section.units,ordinal,unit,current:()=>live});
  assert.ok(receipt);
  assert.deepEqual(contiguousUniformBomGroups(section.units.map((u,i)=>retainedPreviewOwnerRoute(receipt,u,i)==='reserved'?null:u)),[],'same owner must not be prepainted as generic counted group');
  assert.equal(retainedPreviewOwnerRoute(receipt,unit,ordinal),'reserved');
  assert.equal(retainedPreviewOwnerRoute(receipt,{orig:'foreign',tr:'旁邊'},ordinal+1),'ordinary');
  assert.equal(reserveRetainedPreviewOwner({prepared:false,units:section.units,ordinal,unit,current:()=>true}),null);
  unit.tr='其他';assert.equal(retainedPreviewOwnerRoute(receipt,unit,ordinal),'stale');unit.tr=target;
  live=false;assert.equal(retainedPreviewOwnerRoute(receipt,unit,ordinal),'stale');
  before.render('source');assert.ok(prepareRetainedSourceRasterContext(before,clean));clean.render('clean');
  assert.deepEqual(compare(before,clean,[])?.removed,[25]);assert.deepEqual(before.events,['initialize','white','render']);
  assert.equal(before.getContext('2d').getContextAttributes().alpha,true);
  assert.equal(await prepareRetainedInitialPreviewPair({...args,before:canvas({alpha:false}),after:canvas()}),null);
  assert.equal(await prepareRetainedInitialPreviewPair({...args,before:canvas({futureMode:true}),after:canvas()}),null);
  for(const bad of [{ownerGeometrySHA:'a'.repeat(64)},{target:'錯誤'},{current:()=>false}]){
   const unrelated=canvas(),other=canvas();assert.equal(await prepareRetainedInitialPreviewPair({...args,...bad,before:unrelated,after:other}),false);assert.deepEqual(unrelated.events,[]);assert.deepEqual(other.events,[]);
  }
 });
 await withPage(true,async args=>{const before=canvas(),after=canvas();assert.equal(await prepareRetainedInitialPreviewPair({...args,before,after}),false);assert.deepEqual(before.events,[]);assert.deepEqual(after.events,[]);});
 // Actual production paths and packaged independent verifier must both
 // bind the same source plane before their only initial source render.
 const {readFile}=await import('node:fs/promises'),layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8'),host=await readFile(new URL('./native-retained-independent-preview.mjs',import.meta.url),'utf8');
 const start=layout.indexOf('if(scopedPreview&&!accepted&&!scoped.length&&displayRows.every'),end=layout.indexOf('if(accepted&&fractional)',start);assert.ok(start>=0&&end>start);
 assert.match(layout.slice(start,end),/collectRetainedNativePreviewCandidates\(s\.units\)[\s\S]*?owner\?\.role==='native-extraction-source-items-only'[\s\S]*?await prepareRetainedInitialPreviewPair\(\{page:originalPage,[\s\S]*?if\(prepared===null\)return rejected;if\(!current\(\)\)return staleProcedure;/u);
 assert.match(layout,/if\(prepared===true&&!explicitSave\)retainedPreviewReservation=reserveRetainedPreviewOwner/u);
 assert.match(layout,/contiguousUniformBomGroups\(s\.units\.map\(\(u,i\)=>retainedPreviewOwnerRoute\(retainedPreviewReservation,u,i\)==='reserved'\?null:u\)\)/u);
 assert.match(layout,/const retainedRoute=retainedPreviewOwnerRoute\(retainedPreviewReservation,t,rowId\);if\(retainedRoute==='stale'\)return staleProcedure;if\(retainedRoute==='reserved'\)/u);
 assert.match(host,/await prepareRetainedInitialPreviewPair\(\{page:pg,[^\n]*\n const sourceRender=pg\.render\(\{canvas:before,viewport,background:'white'\}\);/u);
});

test('retained Fo17 connector uses geometry-bounded nearest clear baseline, not one device pixel',async()=>{
 const {alignRetainedPreviewAwayFromBand}=await import('../src/native-retained-preview.mjs');
 const {alignAuthenticatedRetainedPreviewRow,planAuthenticatedNativeRetainedTextOutline}=await import('../src/pdf-native-chinese-carrier.mjs');
 // Exact independently proved source connector scope from Fo17 p1 owner24;
 // a controlled neighboring protected band at a supported display scale.
 const row={localized:'或',box:[193.5360061035156,229.40010314941406,210.3899987792969,244.30008544921876],placement:{x:194.2860061035156,y:232.8601,size:11.75},ink:'#000000',traits:{bold:false,italic:false},retainedNativeLiteral:true};
 const transform=[4,0,0,-4,0,3168],aligned=alignAuthenticatedRetainedPreviewRow(row,transform);assert.ok(aligned);
 const hull=r=>{const p=planAuthenticatedNativeRetainedTextOutline(r);assert.ok(p);const x=[],y=[];for(const g of p.outlines){const a=g.path.match(/[-+]?(?:\d+(?:\.\d*)?|\.\d+)/gu).map(Number);for(let i=0;i<a.length;i+=2){x.push(transform[0]*(g.x+a[i]*g.scale));y.push(transform[3]*(g.y-a[i+1]*g.scale)+transform[5]);}}return [Math.floor(Math.min(...x)),Math.floor(Math.min(...y)),Math.ceil(Math.max(...x)),Math.ceil(Math.max(...y))];};
 const [L,T,R,B]=hull(aligned),band=[L,T-2,R,T+2],other=[L,T+2,R,B+5];
 const placed=alignRetainedPreviewAwayFromBand(row,transform,[band]);assert.ok(placed,'two-pixel clearance stays inside authenticated native source scope');
 assert.equal(placed.placement.x,aligned.placement.x);assert.equal(placed.placement.size,aligned.placement.size);assert.equal(placed.placement.y,aligned.placement.y+2/transform[3]);assert.ok(hull(placed)[1]>=band[3]);
 const tinyCandidate=alignRetainedPreviewAwayFromBand(row,transform,[band,other]);if(tinyCandidate){assert.ok(tinyCandidate.placement.size<row.placement.size);assert.equal(tinyCandidate.localized,row.localized);assert.ok(planAuthenticatedNativeRetainedTextOutline(tinyCandidate));}
 const [sx0,sy0,sx1,sy1]=row.box,whole=[Math.floor(sx0*transform[0]),Math.floor(transform[5]+sy1*transform[3]),Math.ceil(sx1*transform[0]),Math.ceil(transform[5]+sy0*transform[3])];
 assert.equal(alignRetainedPreviewAwayFromBand(row,transform,[whole]),null,'no genuinely unoccupied authenticated source scope remains at any measured size');
 assert.equal(alignRetainedPreviewAwayFromBand(row,transform,[[whole[0]-1,whole[1]-20,whole[2]+1,whole[3]+20]]),null,'cannot move outside authenticated geometry');
 assert.equal(alignRetainedPreviewAwayFromBand(row,transform,[[L,T,R,NaN]]),null,'unreadable protected region fails closed');
 assert.equal(alignRetainedPreviewAwayFromBand({...row,retainedNativeLiteral:false},transform,[band]),null,'unauthenticated owner cannot be placed');
 assert.deepEqual(alignRetainedPreviewAwayFromBand(row,transform,[[R+1,T,R+4,B]]),aligned);
});

test('actual verified Fo17 terminal source row at current mounted scale fits complete approved outline away from the true retained band',async()=>{
 const {alignRetainedPreviewAwayFromBand}=await import('../src/native-retained-preview.mjs'),{alignAuthenticatedRetainedPreviewRow,planAuthenticatedNativeRetainedTextOutline}=await import('../src/pdf-native-chinese-carrier.mjs'),{fo17CompactProtectedBand}=await import('../src/public-fo17-compact-descriptor.mjs');
 // Existing actual independently verified Fo17 p1 owner24 source plan,
 // with authentic whole terminal group and measured 13pt nominal fit.
 const row={localized:'UltraSOLV® 無塵泡棉擦拭片',box:[256.2059981689453,230.22000061035158,423.92400122070313,245.40249645233155],placement:{x:256.9559981689453,y:232.8601,size:13.00000000000001},ink:'#000000',traits:{bold:false,italic:false},retainedNativeLiteral:true};
 const scale=1200/792,transform=[scale,0,0,-scale,0,1200],p=fo17CompactProtectedBand(),band=[Math.floor(p[0]*scale),Math.floor(1200-p[3]*scale),Math.ceil(p[2]*scale),Math.ceil(1200-p[1]*scale)];
 const hull=r=>{const p=planAuthenticatedNativeRetainedTextOutline(r);if(!p)return null;const x=[],y=[];for(const g of p.outlines){const a=g.path.match(/[-+]?(?:\d+(?:\.\d*)?|\.\d+)/gu).map(Number);for(let i=0;i<a.length;i+=2){x.push(scale*(g.x+a[i]*g.scale));y.push(-scale*(g.y-a[i+1]*g.scale)+1200);}}return [Math.floor(Math.min(...x)),Math.floor(Math.min(...y)),Math.ceil(Math.max(...x)),Math.ceil(Math.max(...y))];};
 const overlap=(a,b)=>a&&a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
 const initial=alignAuthenticatedRetainedPreviewRow(row,transform);assert.ok(initial&&overlap(hull(initial),band));
 const actual=alignRetainedPreviewAwayFromBand(row,transform,[band]);assert.ok(actual);assert.equal(actual.localized,row.localized);assert.equal(actual.placement.size,12.50000000000001);assert.deepEqual(actual.box,row.box);assert.ok(!overlap(hull(actual),band));assert.ok(planAuthenticatedNativeRetainedTextOutline(actual));
 const foreign=[Math.floor(row.box[0]*scale),Math.floor(1200-row.box[3]*scale),Math.ceil(row.box[2]*scale),Math.ceil(1200-row.box[1]*scale)];assert.equal(alignRetainedPreviewAwayFromBand(row,transform,[band,foreign]),null);
});
