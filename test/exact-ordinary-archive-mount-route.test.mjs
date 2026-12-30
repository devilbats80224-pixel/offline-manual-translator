import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readEarlyBundledDraft,readBundledCompletedVisualFrame} from '../src/reviewed-results-pack.mjs';
import * as routes from '../src/ordinary-archive-mount-route.mjs';
test('explicit ordinary Fo29 page/tab selection retains exact source-derived visual target, not strict native original-only route',async()=>{
 const p=packs.find(p=>p.id==='foamtec-29'),prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});let live=true;
 const f=await readBundledCompletedVisualFrame(prior,2,{current:()=>live});assert.ok(f?.current());
 const frame=Object.freeze({page:2,png:f.after,originalPNG:f.before,pngSHA:f.afterSHA,originalPNGSHA:f.beforeSHA,canvasWidth:f.width,canvasHeight:f.height,rows:f.rows,layout:f.layout,overflow:f.overflow,current:f.current,archiveReceipt:f,reusedArchive:true,saveVerified:false,sourceOnly:true});
 const input={frame,page:2,body:prior.body[1],image:prior.images[1],explicitSelection:true};
 assert.equal(routes.resolveOrdinaryArchiveMountRoute(input),'source-derived-archive');
 assert.equal(routes.resolveOrdinaryArchiveMountRoute({...input,explicitSelection:false}),'source-derived-archive');
 assert.equal(routes.resolveOrdinaryArchiveMountRoute({...input,nativeProofRequested:true}),'strict-native-probe');
 assert.equal(routes.resolveOrdinaryArchiveMountRoute({...input,frame:{...frame,archiveReceipt:{...f}}}),'strict-native-probe');
 assert.equal(routes.resolveOrdinaryArchiveMountRoute({...input,frame:{...frame,png:f.before}}),'strict-native-probe');
 assert.equal(routes.resolveOrdinaryArchiveMountRoute({...input,body:{...input.body}}),'strict-native-probe');
 assert.equal(routes.resolveOrdinaryArchiveMountRoute({...input,page:7}),'stale');
 assert.equal(routes.resolveOrdinaryArchiveMountRoute({...input,frame:{...frame,archiveReceipt:undefined}}),'strict-native-probe');
 live=false;assert.equal(routes.resolveOrdinaryArchiveMountRoute(input),'stale');
});
