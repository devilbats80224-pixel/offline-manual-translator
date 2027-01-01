import test from 'node:test';import assert from 'node:assert/strict';
import {beginProtectedOwnerCanvas,scopedDirectCanvasWitness,beginProtectedOwnerPdf,attemptProtectedOwnerPdf} from '../src/pdf-native-scoped-layout.mjs';
const canvas=(width,height)=>{
 const pixels=new Uint8ClampedArray(width*height*4).fill(255);
 const c={width,height};const ctx={canvas:c,globalAlpha:1,globalCompositeOperation:'source-over',imageSmoothingEnabled:true,imageSmoothingQuality:'low',getContextAttributes:()=>({alpha:true,colorSpace:'srgb'}),getTransform:()=>({a:1,b:0,c:0,d:1,e:0,f:0}),
 getImageData:()=>({data:pixels.slice()}),putImageData:r=>pixels.set(r.data)};
 c.getContext=()=>ctx;return c;
};
const put=(ctx,x,y,v)=>{const p=ctx.getImageData();p.data[(y*ctx.canvas.width+x)*4]=v;ctx.putImageData(p);};
test('independent owner scratch protects exact physical halo, rolls back only conflict, retains earlier disjoint owner and old final witness',()=>{
 const target=canvas(12,12).getContext(),protectedBox=[[3,3,6,6]];let live=true,verifyCount=0,forceFinal=false;
 const verify=()=>{verifyCount++;const p=target.getImageData().data;return p[(4*12+4)*4]===255&&(!forceFinal||p[(9*12+9)*4]===255);};
 const start=()=>beginProtectedOwnerCanvas({target,createCanvas:canvas,footprints:protectedBox,current:()=>live,verify});
 const first=start();put(first.context,1,1,0);assert.equal(first.finish(),'committed');
 const baseline=target.getImageData().data;
 const conflict=start();put(conflict.context,4,4,0);put(conflict.context,2,2,0);
 assert.deepEqual(target.getImageData().data,baseline);assert.equal(conflict.finish(),'held');assert.deepEqual(target.getImageData().data,baseline);
 const geometry=start();put(geometry.context,1,5,0);assert.equal(geometry.finish({conflictingStamp:true}),'held');assert.deepEqual(target.getImageData().data,baseline);
 const later=start();put(later.context,8,8,0);assert.equal(later.finish(),'committed');
 const retained=target.getImageData().data;assert.equal(retained[(1*12+1)*4],0);assert.equal(retained[(8*12+8)*4],0);
 forceFinal=true;const legacy=start();put(legacy.context,9,9,0);assert.equal(legacy.finish(),'held');assert.deepEqual(target.getImageData().data,retained);
 const stale=start();put(stale.context,10,10,0);live=false;assert.equal(stale.finish(),'stale');assert.deepEqual(target.getImageData().data,retained);
 assert.ok(verifyCount>8);
});
import {readFileSync} from 'node:fs';
test('actual layout routes each generic body owner into detached target and reverts only its metadata on held protected paint',()=>{
 const source=readFileSync(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const start=source.indexOf('const protectBodyOwners='),end=source.indexOf('const retainedSourcePlanes=',start),body=source.slice(start,end);
 assert.match(body,/const protectBodyOwners=direct&&displayRows\.length>0&&!!scopedDirect;/);
 assert.match(body,/if\(protectBodyOwners&&!atomicOrdinaryCandidate&&!verifyProtectedOwners\(\)\)/);
 assert.match(body,/uiLayoutPhase\('ui-layout-ordinary-remainder-start'\);[\s\S]*?atomicOrdinaryCandidate\?inspectAtomicOrdinaryProtectedBoundary\(\{[^}]*verifyProtectedOwners,[^}]*\}\):null;[\s\S]*?if\(atomicBoundary&&!atomicBoundary\.protectedCurrent\)/);
 assert.match(body,/target=ownerTransaction\.context;[\s\S]*?try\{/);
 assert.match(body,/finally\{[\s\S]*?if\(ownerTransaction\)\{\s+target=ownerTarget;/);
 assert.match(body,/ownerTransaction\.finish\(\{cancel:ownerFailed,conflictingStamp,onCommit:ownerCommitProof\(ownerLengths\)\}\)/);
 assert.match(body,/result==='held'[\s\S]*?ownerArrays\.forEach\(\(a,i\)=>\{a\.length=ownerLengths\[i\];\}\)[\s\S]*?native-protected-owner-conflict/);
 assert.match(source.slice(end),/if\(!scopedDirect\?\.check\(\)\|\|compositePage&&!telProtectedPixels\?\.\(\)\|\|urlProtectedPixels\.some/);
});
test('actual pre-body image owner wrapper atomically commits only proved disjoint owner and does not leave partial tile metadata',async()=>{
 const source=readFileSync(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const start=source.indexOf('async function runProtectedImageOwner(paint,onOutcome=null)'),end=source.indexOf('let whiteProof,embeddedProof',start);
 assert.ok(start>=0&&end>start);
 const run=new Function('env','beginProtectedOwnerCanvas','put',`
  let {target,layout,overflow,stampedRegions,committedCaptions,nativeRegion,directCanvases,document}=env;
  const ownerCommitProof=()=>undefined,protectSavedOwners=false,protectBodyOwners=true,ownerFootprints=[[3,3,6,6]],displayRows=[{scope:[3,3,6,6]}],compositeProtected=[];
  const pendingCurrent=()=>true,artwork={stopped:()=>false},verifyProtectedOwners=()=>directCanvases[1].getContext().getImageData().data[(4*12+4)*4]===255;
  const overlapsNativeReview=(a,b)=>Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]);
  const dualBomProtectedBand=()=>[0,0,1,1],fo17CompactProtectedBand=()=>[0,0,1,1];
  ${source.slice(source.indexOf('const ownerStampScopes='),source.indexOf('const protectSavedOwners='))}
  ${source.slice(start,end)}
  return (async()=>{
   const first=await runProtectedImageOwner(async()=>{put(target,1,1,0);layout.push('first');stampedRegions.push([1,1,2,2]);return true;});
   const conflict=await runProtectedImageOwner(async()=>{put(target,2,2,0);put(target,4,4,0);layout.push('conflict');stampedRegions.push([2,2,3,3]);nativeRegion.protectedPaint.push('must-rollback');return true;});
   const partial=await runProtectedImageOwner(async()=>{put(target,8,8,0);layout.push('partial');return false;});
   const later=await runProtectedImageOwner(async()=>{put(target,10,10,0);layout.push('later');return true;});
   return {first,conflict,partial,later};
  })();`);
 const c=canvas(12,12),env={target:c.getContext(),layout:[],overflow:[],stampedRegions:[],committedCaptions:[],nativeRegion:{placements:[],protectedPaint:[]},directCanvases:[null,c],document:{createElement:()=>{const tile=canvas(12,12);return tile;}}};
 assert.deepEqual(await run(env,beginProtectedOwnerCanvas,put),{first:true,conflict:false,partial:false,later:true});
 assert.deepEqual(env.layout,['first','later']);assert.deepEqual(env.nativeRegion.protectedPaint,[]);assert.deepEqual(env.stampedRegions,[[1,1,2,2]]);
 const pixels=env.target.getImageData().data;for(const [x,y,n] of [[1,1,0],[10,10,0],[2,2,255],[4,4,255],[8,8,255]])assert.equal(pixels[(y*12+x)*4],n);
 for(const call of ['runProtectedImageOwner(()=>stampRasterWordmark','runProtectedImageOwner(async()=>{','runProtectedImageOwner(()=>paintNearCaption','runProtectedImageOwner(()=>replaceFlatOcrLabel','runProtectedImageOwner(()=>stamp(canvas'])assert.ok(source.includes(call));
});
import {attemptProtectedOwnerPaint} from '../src/pdf-native-scoped-layout.mjs';
import {nativeNamedSupplyTailAttemptKind} from '../src/pdf-style.mjs';
test('actual extracted caught body paint strategy must rollback the first tile before a second throws or declines; earlier and later disjoint owners remain',async()=>{
 const source=readFileSync(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const declaration=source.match(/const tryOwnerPaint=\(paint,catchFailure=true\)=>[^;]+;/u)?.[0];
 const actual=source.match(/if\(nativeNamedSupplyTailAttemptKind\(t,originalPage\.rotate\)&&await tryOwnerPaint\(\(\)=>paintNativeNamedSupplyTail\(t,rowId\)\)\)continue;/u)?.[0];
 assert.ok(declaration&&actual);
 const run=new Function('c','attemptProtectedOwnerPaint','nativeNamedSupplyTailAttemptKind',`
   return (async()=>{const {ownerTransaction,ownerArrays,paintNativeNamedSupplyTail,fallback}=c;const pdfOwner=null,originalPage={rotate:0};
     ${declaration}
     for(const [rowId,t] of [[0,{orig:'HT1234 MiraWIPE®',boxes:[{}]}]]){ ${actual} await fallback(); }
   })();`);
 const target=canvas(12,12).getContext(),arrays=[[],[],[],[],[],[]],verify=()=>true;
 let later=0;
 const tx=()=>beginProtectedOwnerCanvas({target,createCanvas:canvas,footprints:[[3,3,6,6]],current:()=>true,verify});
 const first=tx();put(first.context,1,1,0);assert.equal(first.finish(),'committed');
 for(const throwing of [true,false]){
  const owner=tx();
  const partial=async()=>{put(owner.context,2,2,0);arrays[0].push({state:'adjusted'});arrays[2].push([2,2,3,3]);if(throwing)throw Error('second stamp failed');return false;};
  await run({ownerTransaction:owner,ownerArrays:arrays,paintNativeNamedSupplyTail:partial,fallback:async()=>{later++;assert.equal(owner.context.getImageData().data[(2*12+2)*4],255);assert.equal(arrays[0].length,0);assert.equal(arrays[2].length,0);put(owner.context,8,8,0);}},attemptProtectedOwnerPaint,nativeNamedSupplyTailAttemptKind);
  assert.equal(owner.finish(),'committed');assert.equal(target.getImageData().data[(2*12+2)*4],255);
 }
 assert.equal(later,2);assert.equal(target.getImageData().data[(1*12+1)*4],0);assert.equal(target.getImageData().data[(8*12+8)*4],0);
 const untouched=tx();arrays[0].push({state:'unsupported-layout'});
 assert.equal(await attemptProtectedOwnerPaint({context:untouched.context,arrays,paint:async()=>false}),false);assert.equal(arrays[0].length,1);
 assert.equal(await attemptProtectedOwnerPaint({context:untouched.context,arrays,paint:async()=>{put(untouched.context,9,9,0);return true;}}),true);assert.equal(untouched.finish(),'committed');
 // The former actual catch-only expression would leave this first tile.
 const old=tx();const oldRun=new Function('paintNativeNamedSupplyTail','return (async()=>{await paintNativeNamedSupplyTail().catch(()=>false)})();');
 await oldRun(async()=>{put(old.context,2,2,0);throw Error('second stamp');});assert.equal(old.context.getImageData().data[(2*12+2)*4],0);old.finish({cancel:true});
});

test('actual Save owner routes queue conflict before PDF mutation, preserve disjoint owners and cancel incomplete strategies',async()=>{
 const source=readFileSync(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const start=source.indexOf('async function runProtectedImageOwner(paint,onOutcome=null)'),end=source.indexOf('let whiteProof,embeddedProof',start);
 assert.ok(start>=0&&end>start);
 const run=new Function('beginProtectedOwnerPdf','attemptProtectedOwnerPdf',`
  const protectSavedOwners=true,layout=[],overflow=[],stampedRegions=[],committedCaptions=[],procedureGuards=[],applied=[];
  let savedOwner=null;
  const savedScopes=[[3,3,6,6]],savedCurrent=()=>true,viewports=[1,1.5].map(s=>({convertToViewportPoint:(x,y)=>[x*s,-y*s]}));
  const beginSavedOwner=()=>beginProtectedOwnerPdf({protectedScopes:savedScopes,viewports,current:savedCurrent});
  const overlapsNativeReview=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
  const rollbackOwner=(arrays,lengths)=>arrays.forEach((a,i)=>a.length=lengths[i]);
  ${source.slice(start,end)}
  const stamp=(id,box)=>{savedOwner.add(box,()=>applied.push(id));stampedRegions.push(box);layout.push(id);};
  return (async()=>{
   const first=await runProtectedImageOwner(async()=>{stamp('first',[20,20,22,22]);return true;});
   const conflict=await runProtectedImageOwner(async()=>{stamp('unrelated-in-same-owner',[30,30,32,32]);stamp('conflict',[4,4,5,5]);return true;});
   const halo=await runProtectedImageOwner(async()=>{stamp('halo',[6.1,4,7,5]);return true;});
   const partial=await runProtectedImageOwner(async()=>{stamp('partial',[40,40,42,42]);return false;});
   const later=await runProtectedImageOwner(async()=>{stamp('later',[50,50,52,52]);return true;});
   const tx=beginSavedOwner(),arrays=[layout,overflow,stampedRegions,committedCaptions,procedureGuards];savedOwner=tx;
   await attemptProtectedOwnerPdf({transaction:tx,arrays,paint:async()=>{stamp('partial2',[60,60,62,62]);throw Error('second tile');}});
   stamp('later2',[70,70,72,72]);savedOwner=null;const state=tx.finish();
   return {first,conflict,halo,partial,later,applied,layout,state,stamps:stampedRegions.length};
  })();`);
 assert.deepEqual(await run(beginProtectedOwnerPdf,attemptProtectedOwnerPdf),{first:true,conflict:false,halo:false,partial:false,later:true,applied:['first','later','later2'],layout:['first','later','later2'],state:'committed',stamps:3});
 assert.match(source,/const tryOwnerPaint=\(paint,catchFailure=true\)=>pdfOwner\?attemptProtectedOwnerPdf/);
 assert.match(source,/deferredSavePaint\(saveBounds\((?:rect|actual)\),\(\)=>/);
 assert.match(source,/if\(pdfOwner\)\{\s+savedOwner=null;[\s\S]*?pdfOwner.finish/);
 assert.match(source,/verifyDisplayNativeAfterPaint\(\{candidate:payload,output/);
});
test('PDF owner stale or append failure never claims commit',()=>{
 let current=true,applied=0;
 const start=()=>beginProtectedOwnerPdf({protectedScopes:[[3,3,6,6]],viewports:[1,1.5].map(s=>({convertToViewportPoint:(x,y)=>[x*s,-y*s]})),current:()=>current});
 const stale=start();stale.add([20,20,22,22],()=>applied++);current=false;assert.equal(stale.finish(),'stale');assert.equal(applied,0);current=true;
 const bad=start();bad.add([20,20,22,22],()=>{throw Error('append');});assert.equal(bad.finish(),'invalid');assert.equal(bad.finish(),'invalid');
});

test('unrelated upright native display layouts use the same two-scale queue, all protected owners remain disjoint',()=>{
 const viewports=[1,1.5].map(scale=>({convertToViewportPoint:(x,y)=>[(x-9)*scale,(100-y)*scale]}));
 const protectedScopes=[[25,31,30,36],[47,52,57,61],[78,12,90,18]];
 const effects=[];
 const start=()=>beginProtectedOwnerPdf({protectedScopes,viewports,current:()=>true});
 for(const box of [[25,32,26,33],[56.9,54,60,55],[78,10.9,79,11.9]]){
  const tx=start();tx.add([100,80,105,85],()=>effects.push('same-owner-disjoint'));tx.add(box,()=>effects.push('protected'));assert.equal(tx.finish(),'held');
 }
 const tx=start();tx.add([12,80,18,85],()=>effects.push('left'));tx.add([60,72,65,76],()=>effects.push('right'));assert.equal(tx.finish(),'committed');assert.deepEqual(effects,['left','right']);
});

test('generic direct native display proof enables independent owner rollback even without a document-specific halo',()=>{
 const source=readFileSync(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const start=source.indexOf('const protectBodyOwners='),end=source.indexOf('const protectSavedOwners=',start);
 assert.ok(start>=0&&end>start);
 const admission=new Function('direct','displayRows','scopedDirect','directProtectedHalos','compositeProtected','dualBomProtectedBand','fo17CompactProtectedBand','overlapsNativeReview',source.slice(start,end)+'\nreturn protectBodyOwners;');
 const admit=(d,r,w)=>admission(d,r,w,[],[],()=>[0,0,1,1],()=>[0,0,1,1],()=>false);
 for(const kind of ['display','contextual','public-bom','fo17-compact','tel-composite']){
  const rows=[{kind,scope:[3,3,6,6]}],witness={ranges:[[3,3,6,6]],check:()=>true};
  assert.equal(admit(true,rows,witness),true,kind);
  assert.equal(admit(true,rows,null),false,kind);
 }
 assert.equal(admit(false,[{kind:'display'}],{}),false);
 assert.equal(admit(true,[],{}),false);
 const rotatedStart=source.indexOf('if((originalPage.rotate??0)!==0){'),rotatedEnd=source.indexOf('const base=originalPage.getViewport',rotatedStart);assert.ok(rotatedStart>=0&&rotatedEnd>rotatedStart);
 const guard=source.slice(rotatedStart,rotatedEnd).match(/if\((!backgroundOrdinaryVisual[^\n]+)\)return null;/)?.[1];assert.ok(guard);
 const rotatedAdmit=new Function('backgroundOrdinaryVisual','explicitSave','accepted','scoped','displayRows','genericPageToken','directOriginalLease','artworkControl','return !('+guard+');');
 const ordinary=[true,false,null,[],[],null,{}, {nativeRetainedOrdinaryBody:[]}];assert.equal(rotatedAdmit(...ordinary),true);
 for(const [i,value] of [[0,false],[1,true],[2,{}],[3,[{}]],[4,[{}]],[5,{}],[6,null],[7,{}]]){const v=ordinary.slice();v[i]=value;assert.equal(rotatedAdmit(...v),false);}
 const next=source.indexOf('const atomicScale=',rotatedEnd),rotated=source.slice(rotatedEnd,next);assert.match(rotated,/prepareRotatedOrdinarySourcePlan/);assert.match(rotated,/prepareRotatedOrdinaryVisualPreview/);assert.match(rotated,/previewOnly:true,saveVerified:false/);
});


test('native display and contextual owner isolation uses the actual proved frame at varied source positions and scales',()=>{
 const source=readFileSync(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const declaration=source.slice(source.indexOf('const protectBodyOwners='),source.indexOf('const protectSavedOwners='));
 const overlaps=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
 const plan=new Function('direct','displayRows','scopedDirect','directProtectedHalos','compositeProtected','dualBomProtectedBand','fo17CompactProtectedBand','overlapsNativeReview',declaration+'\nreturn {enabled:protectBodyOwners,conflict:ownerStampConflict};');
 for(const [kind,scope,scale] of [['display',[3,4,9,10],1],['contextual',[12,9,20,17],1.5],['display',[5,17,15,25],2]]){
  const width=64,height=64,v={scale,convertToViewportPoint:(x,y)=>[x*scale,height-y*scale]};
  const b=canvas(width,height),a=canvas(width,height),[l,t]=v.convertToViewportPoint(scope[0],scope[3]),[r,n]=v.convertToViewportPoint(scope[2],scope[1]);
  const rect=[Math.floor(l),Math.floor(t),Math.ceil(r),Math.ceil(n)];let ink=0;
  for(let y=rect[1];y<rect[3];y++)for(let x=rect[0];x<rect[2];x++){if(ink<20)put(a.getContext(),x,y,0);ink++;}
  const witness=scopedDirectCanvasWitness(b,a,[scope],v);assert.ok(witness);assert.deepEqual(witness.ranges,[rect]);
  const rows=[{kind,scope}],admission=plan(true,rows,witness,[],[],()=>[0,0,1,1],()=>[0,0,1,1],overlaps);assert.equal(admission.enabled,true);
  assert.equal(admission.conflict([scope]),true);assert.equal(admission.conflict([[0,0,1,1]]),false);
  const tx=()=>beginProtectedOwnerCanvas({target:a.getContext(),createCanvas:canvas,footprints:witness.ranges,current:()=>true,verify:witness.check});
  let owner=tx();put(owner.context,1,1,0);assert.equal(owner.finish(),'committed');const retained=a.getContext().getImageData().data;
  owner=tx();put(owner.context,rect[0],rect[1],77);assert.equal(owner.finish(),'held');assert.deepEqual(a.getContext().getImageData().data,retained);
  owner=tx();put(owner.context,62,62,0);assert.equal(owner.finish(),'committed');assert.equal(witness.check(),true);
 }
});

test('actual protected owner transaction does not dispatch overrideable per-byte methods; tampered RGBA custody is held',async()=>{
 const original=canvas(12,12),target=original.getContext('2d'),nativeRead=target.getImageData;
 target.getImageData=()=>{const data=nativeRead().data;Object.defineProperty(data,'every',{value:()=>true});return {data};};
 assert.equal(beginProtectedOwnerCanvas({target,createCanvas:canvas,footprints:[[3,3,6,6]],current:()=>true,verify:()=>true}),null);
 const honest=canvas(12,12).getContext('2d'),owner=beginProtectedOwnerCanvas({target:honest,createCanvas:canvas,footprints:[[3,3,6,6]],current:()=>true,verify:()=>true});assert.ok(owner);
 const read=owner.context.getImageData;let first=true;
 owner.context.getImageData=()=>{const data=read().data;if(first){first=false;Object.defineProperty(data,'some',{value:()=>false});}return {data};};
 await assert.rejects(()=>attemptProtectedOwnerPaint({context:owner.context,arrays:[[],[],[]],paint:async()=>false}),/owner attempt frame custody held/);
});
