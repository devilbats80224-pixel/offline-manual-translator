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
