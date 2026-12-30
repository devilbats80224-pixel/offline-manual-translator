import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readEarlyBundledDraft,readBundledCompletedVisualFrame} from '../src/reviewed-results-pack.mjs';
import * as route from '../src/ordinary-archive-mount-route.mjs';
test('Fo07 real completed p4 to p10 selects exact frame before lazy native source replacement; stale or changed selection cannot mount',async()=>{
 const p=packs.find(x=>x.id==='foamtec-07'),prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),sections=p.nativeSkeleton.map(s=>structuredClone(s)),frames=new Map();let live=true,selected=4;
 for(const page of [4,10]){
  const section=sections[page-1],f=await readBundledCompletedVisualFrame(prior,page,{current:()=>live&&sections[page-1]===section});assert.ok(f?.current());
  frames.set(page,Object.freeze({page,png:f.after,originalPNG:f.before,pngSHA:f.afterSHA,originalPNGSHA:f.beforeSHA,canvasWidth:f.width,canvasHeight:f.height,rows:f.rows,layout:f.layout,overflow:f.overflow,current:f.current,archiveReceipt:f,reusedArchive:true,saveVerified:false,sourceOnly:true}));
 }
 const queue={generation:{current:()=>live},frames,complete:new Set([4,10])},input=page=>({queue,page,body:prior.body[page-1],image:prior.images[page-1],current:()=>selected===page&&live});
 assert.equal(route.canMountCompletedArchiveBeforeNativeHydration(input(4)),true);
 selected=10;assert.equal(route.canMountCompletedArchiveBeforeNativeHydration(input(10)),true);assert.equal(route.canMountCompletedArchiveBeforeNativeHydration(input(4)),false);
 assert.equal(route.canMountCompletedArchiveBeforeNativeHydration({...input(10),body:{...prior.body[9]}}),false);
 assert.equal(route.canMountCompletedArchiveBeforeNativeHydration({...input(10),image:prior.images[3]}),false);
 const incomplete={...queue,complete:new Set([4])};assert.equal(route.canMountCompletedArchiveBeforeNativeHydration({...input(10),queue:incomplete}),false);
 // Source extraction replaces a lazy skeleton section, invalidating the
 // exact already captured page-generation closure. Actual p10 must mount
 // before this operation rather than reconstruct from the native route.
 sections[9]=structuredClone(sections[9]);
 assert.equal(frames.get(10).current(),false);assert.equal(route.canMountCompletedArchiveBeforeNativeHydration(input(10)),false);
 live=false;assert.equal(route.canMountCompletedArchiveBeforeNativeHydration(input(4)),false);
});
