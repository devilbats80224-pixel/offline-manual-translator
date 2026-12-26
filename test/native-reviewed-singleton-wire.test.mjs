import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {reviewedSingletonWireRequest,reviewedSingletonWorkerReply} from '../src/native-reviewed-singleton-wire.mjs';
import {boundedScopedSaveWorkerRequest,createNativePdfWorkerClient,isNativeWorkerReceipt} from '../src/pdf-native-worker-boundary.mjs';
import {verifyReviewedSingletonHostCarrier,reviewedSingletonHostPreviewMatches,verifyReviewedSingletonComposedSave,reviewedSingletonComposedPixels} from '../src/native-reviewed-singleton-carrier.mjs';
const H=b=>createHash('sha256').update(b).digest('hex'),pdf=s=>new TextEncoder().encode('%PDF-1.7\n'+s),version='a'.repeat(64),nonce='b'.repeat(32);
function fixture(){
 const source=pdf('source-only test'),clean=pdf('clean-only test'),visible=pdf('visible-only test'),bytes=pdf('final-only test'),sourceSha=H(source),scopes=[[2,2,30,12],[2,15,30,25]],rows=scopes.map((q,i)=>({ordinal:i+2,sourceSHA:H('s'+i),targetSHA:H('t'+i),styleSHA:H('style'+i),rawSHA:H('raw'+i),scopes:[q]}));
 const scopedPage={pageNumber:1,view:[0,0,80,40],displayRotation:0,nativeSingleton:{edition:sourceSha,revision:1,cleanSHA:H(clean),rows}};
 const input={source,sourceSha,scopedPage},binding={sourceSha,cleanSha:H(clean),visibleSHA:H(visible),finalSha:H(bytes),pageNumber:1,scopes,used:[true,true],proofs:[1,1.8,2.7,4,5].map(scale=>({mode:'outline',scale,removed:[8,8],added:[8,8],omitted:[20,20],written:[20,20],unused:0,exteriorChanged:0,protectedChanged:0})),sourceOnly:true,paintAuthority:false,physicalAcceptance:'held-until-host-default',ordinals:[2,3],targetSHAs:rows.map(r=>r.targetSHA)};
 return {input,reply:{kind:'singleton-scoped-reviewed',version,nonce,sourceSha,pageNumber:1,bytes,clean,visible,binding}};
}
test('joint original hash-only request and outline reply reject incomplete, foreign, or getter-backed data',()=>{
 const x=fixture(),request=boundedScopedSaveWorkerRequest(x.input,version);assert.ok(request);assert.ok(reviewedSingletonWorkerReply(x.reply,request,nonce,version));
 assert.deepEqual(reviewedSingletonWireRequest(x.input.sourceSha,x.input.scopedPage),x.input.scopedPage);
 for(const change of [
  r=>r.binding.targetSHAs[0]='f'.repeat(64),r=>r.binding.cleanSha='f'.repeat(64),r=>r.binding.used[0]=false,
  r=>r.binding.proofs[0].removed[0]=7,r=>r.binding.proofs[2].scale=1.5,r=>r.binding.proofs[0].protectedChanged=1,
  r=>r.binding.proofs[4].written[1]=19,r=>r.binding.physicalAcceptance='host-default-proved',
  r=>r.nonce='c'.repeat(32),r=>r.clean=r.visible,r=>r.binding.extra=true,
 ]){const y=fixture();change(y.reply);assert.equal(reviewedSingletonWorkerReply(y.reply,request,nonce,version),null);}
 let calls=0;const bad=structuredClone(x.input.scopedPage);Object.defineProperty(bad.nativeSingleton.rows[0],'targetSHA',{get(){calls++;return 'f'.repeat(64);},enumerable:true});assert.equal(reviewedSingletonWireRequest(x.input.sourceSha,bad),null);assert.equal(calls,0);
});
test('private worker channel binds all three immutable PDF digests but receipt remains host-held',async()=>{
 let channel,request;const x=fixture(),client=createNativePdfWorkerClient({version,newChannel:()=>channel={port1:{start(){},close(){}},port2:{close(){}}},start:()=>({terminate(){},postMessage(r){request=r;}})});
 const pending=client(x.input);await Promise.resolve();assert.equal(request.kind,'scoped-review');assert.ok(request.scopedPage.nativeSingleton);
 channel.port1.onmessage({data:{...x.reply,nonce:request.nonce}});
 const r=await pending;assert.ok(isNativeWorkerReceipt(r));assert.equal(r.nativeSingleton.physicalAcceptance,'held-until-host-default');assert.equal(r.nativeSingleton.paintAuthority,false);assert.equal(H(r.read()),x.reply.binding.finalSha);assert.equal(H(r.readSingletonLayers().clean),x.reply.binding.cleanSha);assert.equal(H(r.readSingletonLayers().visible),x.reply.binding.visibleSHA);
 let calls=0;assert.equal(await verifyReviewedSingletonHostCarrier({input:{},source:x.input.source,receipt:r,open(){calls++;},createCanvas(){calls++;}}),null);assert.equal(calls,0);
 const y=fixture(),again=client(y.input);await Promise.resolve();y.reply.clean[14]^=1;channel.port1.onmessage({data:{...y.reply,nonce:request.nonce}});assert.equal(await again,null);
});

test('mandatory hosted singleton fixture invokes actual packaged private worker and default host split, with strict joint/Poppler gates',async()=>{
 const {readFile}=await import('node:fs/promises'),source=await readFile(new URL('./native-reviewed-singleton-packaged-split.mjs',import.meta.url),'utf8'),runner=await readFile(new URL('./native-reviewed-singleton-hosted-carrier.mjs',import.meta.url),'utf8');
 assert.match(source,/data-native-pdf-worker/);
 assert.match(source,/localFullSopBundle\(html\.toString\('utf8'\),\{verifiedHostPreview:true\}\)/u);
 assert.match(source,/dispatch=beginReviewedSingletonHostDispatch\(input,source,wire\.nativeSingleton\.revision\+1\)/u);
 assert.match(source,/const native=embeddedNativePdfWorker\(version\)/u);
 assert.match(source,/await native\(\{source,sourceSha,scopedPage:dispatch\.wire,directPreview:false/u);
 assert.match(source,/await verifyReviewedSingletonHostCarrier\(\{dispatch,input,source,receipt,open,createCanvas/u);
 assert.match(source,/stale=beginReviewedSingletonHostDispatch\(input,source,wire\.nativeSingleton\.revision\)/u);
 assert.match(source,/if\(replay\|\|wrongCalls\)/u);
 assert.match(runner,/assert\.equal\(counts\.jointPhysical,lanes\);assert\.equal\(counts\.jointPoppler,lanes\)/u);
 assert.match(runner,/assert\.equal\(counts\.splitSingleVerified,lanes\);assert\.equal\(counts\.splitJointVerified,lanes\)/u);
 assert.match(runner,/assert\.equal\(counts\.splitSinglePoppler,lanes\);assert\.equal\(counts\.splitJointPoppler,lanes\)/u);
});


test('normal output reproof protects all selected source/unused slots and halo, allows only attributable disjoint changes',async()=>{
 const frame=()=>({w:20,h:20,pixels:new Uint8ClampedArray(20*20*4).fill(255),point:(x,y)=>[x,20-y]}),a=frame(),b=frame(),scope=[[4,4,10,10]],stamps=[[12,12,17,17]];
 const ink=(f,x,y)=>{f.pixels[(y*f.w+x)*4]=f.pixels[(y*f.w+x)*4+1]=f.pixels[(y*f.w+x)*4+2]=0;};
 ink(b,14,5);assert.equal(reviewedSingletonComposedPixels(a,b,scope,stamps),true);
 for(const [x,y] of [[4,10],[3,10],[11,2]]){const bad=frame();ink(bad,14,5);ink(bad,x,y);assert.equal(reviewedSingletonComposedPixels(a,bad,scope,stamps),false);}
 const halo=frame();ink(halo,10,10);assert.equal(reviewedSingletonComposedPixels(a,halo,scope,[[10,8,12,11]]),false);
 const alpha=frame();alpha.pixels[3]=0;assert.equal(reviewedSingletonComposedPixels(a,alpha,scope,stamps),false);
 assert.equal(reviewedSingletonComposedPixels(a,a,scope,[]),false);assert.equal(reviewedSingletonComposedPixels(a,b,scope,[]),false);
 let calls=0;assert.equal(await reviewedSingletonHostPreviewMatches({},null,null),false);
 assert.equal(await verifyReviewedSingletonComposedSave({host:{},output:new Uint8Array(),stampedScopes:[],current:()=>true,open(){calls++;},createCanvas(){calls++;}}),false);assert.equal(calls,0);
});
test('actual normal UI singleton route is mandatory and uses current read, branded reply, exact direct frame, all-five Save proof',async()=>{
 const {readFile}=await import('node:fs/promises');
 const layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8'),app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),runner=await readFile(new URL('./native-reviewed-singleton-hosted-carrier.mjs',import.meta.url),'utf8'),ui=await readFile(new URL('./native-reviewed-singleton-packaged-split.mjs',import.meta.url),'utf8');
 assert.match(app,/doc\.registerNativeSingletonReadings\?\.\(entry,sealed\)/u);
 assert.match(layout,/beginReviewedSingletonHostDispatch\(input,source,intent.revision,intent.current\)/u);
 assert.match(layout,/reviewedSingletonHostPreviewMatches\(displayPage.reviewedSingleton,before,after\)/u);
 assert.match(layout,/verifyReviewedSingletonComposedSave\(\{host:singletonPage.reviewedSingleton,output,stampedScopes:singletonStamps/u);
 assert.match(ui,/setInputFiles\(\{name:'public-reviewed-singleton.pdf'/u);
 assert.match(ui,/type:'sop:full-open:v1'/u);
 assert.match(ui,/view.locator\('#save'\).click/u);assert.match(ui,/view.locator\('#pdf-compare-open'\).click/u);
 assert.match(ui,/a.binding.finalSha!==b.binding.finalSha/u);
 assert.match(runner,/assert\.equal\(counts.uiSingleVerified,lanes\);assert\.equal\(counts.uiJointVerified,lanes\)/u);
 assert.match(runner,/assert\.equal\(counts.uiSinglePoppler,lanes\);assert\.equal\(counts.uiJointPoppler,lanes\)/u);
});
