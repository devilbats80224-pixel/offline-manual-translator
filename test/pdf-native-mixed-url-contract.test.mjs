import test from 'node:test';
import assert from 'node:assert/strict';
import {proveMixedTrailingUrlPixels,readMixedTrailingUrlPixelFailure,verifyMixedTrailingUrlTranscript,matchMixedTrailingUrlTransaction,mixedTrailingUrlScopeContract,verifyMixedTrailingUrlBoundBytes} from '../src/pdf-native-mixed-url-contract.mjs';
const url='https://example.com';
const rows=()=>[
 {kind:'trailing-url-prefix',rowIndex:2,nativeIndex:0,original:'Watch the video: '+url,target:'觀看影片：'+url,prefixTarget:'觀看影片：',url,urlX:28,urlEnd:43,scope:[4,12,24,24],protectedScope:[4,12,43,24],sourceSHA:'a'.repeat(64),targetSHA:'b'.repeat(64),carrier:['觀看影片：','ltr',[8,0,0,8,5,15],18,8]},
 {kind:'display',rowIndex:6,nativeIndex:2,original:'A label',target:'標籤',scope:[4,1,24,9],sourceSHA:'c'.repeat(64),targetSHA:'d'.repeat(64),carrier:['標籤','ltr',[8,0,0,8,5,3],12,6]}
];
function frame(scale){const w=48*scale,h=36*scale;return {w,h,pixels:new Uint8ClampedArray(w*h*4).fill(255),point:(x,y)=>[x*scale,h-y*scale]};}
function fill(f,l,t,r,b,c){for(let y=Math.floor(t);y<Math.ceil(b);y++)for(let x=Math.floor(l);x<Math.ceil(r);x++)f.pixels.set([...c,255],(y*f.w+x)*4);}
function sample(scale){
 const original=frame(scale),clean=frame(scale),visible=frame(scale),final=frame(scale),n=x=>x*scale;
 for(const f of [original,clean,visible,final]){
  fill(f,n(28),n(16),n(43),n(20),[0,112,192]);
  fill(f,n(29),n(27),n(37),n(30),[0,0,0]);
 }
 fill(original,n(7),n(15),n(15),n(19),[0,0,0]);
 fill(original,n(6),n(29),n(12),n(34),[0,0,0]);
 for(const f of [visible,final]){
  fill(f,n(8),n(16),n(20),n(21),[0,0,0]);
  fill(f,n(10),n(29),n(20),n(34),[0,0,0]);
 }
 return {scale,original,clean,visible,final};
}
const proof=()=>({rows:rows(),scales:[sample(1),sample(1.5)]});
test('one joint physical transaction independently protects URL and other native row at both scales',()=>{
 const a=proof(),p=proveMixedTrailingUrlPixels(a);
 assert.ok(p);assert.deepEqual(p.proofs.map(x=>x.scale),[1,1.5]);
 assert.equal(p.hostAdmitted,false);assert.equal(p.paintAuthority,false);
 for(const s of p.proofs)for(const k of ['removed','written','finalDelta'])assert.ok(s[k].length===2&&s[k].every(n=>n>=20));
});
test('joint proof rejects URL, rounded neighbor, exterior, color, fit, alpha, duplicate, scale and privileged owner mutations',()=>{
 const cases=[
  a=>fill(a.scales[0].clean,28,16,29,17,[255,255,255]),
  a=>fill(a.scales[1].visible,42,24,43,25,[255,255,255]),
  a=>fill(a.scales[0].final,29,27,30,28,[255,255,255]),
  a=>fill(a.scales[0].clean,8,15,9,16,[1,1,1]),
  a=>fill(a.scales[0].original,8,15,9,16,[0,112,192]),
  a=>fill(a.scales[0].visible,8,16,9,17,[255,0,0]),
  a=>a.scales[0].final.pixels[0]=1,
  a=>a.scales[0].visible.pixels.set(a.scales[0].clean.pixels),
  a=>a.scales[0].original.pixels[(15*a.scales[0].original.w+8)*4+3]=100,
  a=>a.rows[1].scope=[26,12,35,24],
  a=>a.rows[1].scope=[4,1,24,11.5],
  a=>a.rows[1].rowIndex=a.rows[0].rowIndex,
  a=>a.rows[1].kind='public-bom',
  a=>a.rows[1].kind='tel-composite',
  a=>a.rows[1].kind='fo17-compact',
  a=>a.rows[0].target='觀看影片：https://example.org',
  a=>a.rows[0].target+=' '+url,
  a=>a.rows[0].protectedScope[2]=40,
  a=>a.scales[0].scale=1.5,
  a=>a.scales[0].final.point=(x,y)=>[x+1,36-y],
  a=>delete a.scales[1],
 ];
 for(const [i,mutate] of cases.entries()){const a=proof();mutate(a);assert.equal(proveMixedTrailingUrlPixels(a),null,'negative '+i);}
});
function transcript(){
 const r=rows(),before=[
 [r[0].original,'ltr',[10,0,0,10,4,15],39,10],
 ['protected native','ltr',[10,0,0,10,30,3],9,10],
 [r[1].original,'ltr',[8,0,0,8,5,3],15,6]
 ],clean=[[url,'ltr',[10,0,0,10,28,15],15,10],before[1]];
 return {rows:r,before,clean,visible:structuredClone(clean),final:[...structuredClone(clean),...r.map(x=>structuredClone(x.carrier))]};
}
test('exact native transcript proves URL native location and keeps all other nonselected source; one ordered CJK carrier per row',()=>{
 assert.equal(verifyMixedTrailingUrlTranscript(transcript()),true);
 const cases=[
 a=>a.clean[0][2][4]++,a=>a.clean[0][0]=url+'x',a=>a.visible[1][0]='stale',a=>a.final.push(a.final[2]),
 a=>a.before.push(a.before[0]),a=>a.rows[1].nativeIndex=0,a=>a.final[3][0]='別字',a=>a.final[2][2][4]=40,
 a=>a.before[2][0]='foreign',a=>a.final.reverse(),a=>delete a.final[2]
 ];
 for(const [i,m] of cases.entries()){const a=transcript();m(a);assert.equal(verifyMixedTrailingUrlTranscript(a),false,'negative '+i);}
});
function wire(){
 const request={rows:rows(),sourceSha:'1'.repeat(64),edition:'2'.repeat(64),layoutSHA:'3'.repeat(64),version:'4'.repeat(64),nonce:'5'.repeat(32),pageNumber:2,revision:8,displayRotation:0};
 const {rows:r,...rest}=request;
 const reply={...rest,rows:r.map(({kind,rowIndex,sourceSHA,targetSHA,scope,protectedScope})=>({kind,rowIndex,sourceSHA,targetSHA,scope:[...scope],...(protectedScope?{protectedScope:[...protectedScope]}:{})})),proofs:proveMixedTrailingUrlPixels(proof()).proofs,finalSha:'6'.repeat(64),carrierCount:2,transactionCount:1,sourceOnly:true,hostAdmitted:false,paintAuthority:false};
 return {request,reply};
}
test('ordered wire contract fences nonce, version, source, edition, layout, target, revision, output and one transaction; no host authority',()=>{
 const a=wire();assert.equal(mixedTrailingUrlScopeContract(a.request.rows),true);assert.equal(matchMixedTrailingUrlTransaction(a.request,a.reply),true);
 const cases=[
 a=>a.reply.nonce='7'.repeat(32),a=>a.reply.version='7'.repeat(64),a=>a.reply.layoutSHA='7'.repeat(64),a=>a.reply.sourceSha='7'.repeat(64),a=>a.reply.edition='7'.repeat(64),
 a=>a.reply.revision++,a=>a.reply.finalSha=a.request.sourceSha,a=>a.reply.finalSha='bad',a=>a.reply.rows[0].targetSHA='7'.repeat(64),a=>a.reply.rows[0].protectedScope.pop(),a=>a.reply.rows.reverse(),
 a=>a.reply.carrierCount=1,a=>a.reply.transactionCount=2,a=>a.reply.hostAdmitted=true,a=>a.reply.paintAuthority=true,
 a=>delete a.reply.rows[1],a=>delete a.reply.proofs[0].written[1],a=>a.reply.proofs[1].scale=1
 ];
 for(const [i,m] of cases.entries()){const a=wire();m(a);assert.equal(matchMixedTrailingUrlTransaction(a.request,a.reply),false,'negative '+i);}
});

test('structural wire proof alone cannot bind changed byte source/output/layout/text or late revision',async()=>{
 const enc=x=>new TextEncoder().encode(x),digest=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),n=>n.toString(16).padStart(2,'0')).join('');
 const make=async()=>{
  const {request,reply}=wire(),source=enc('sealed synthetic original'),output=enc('sealed synthetic joint output'),layoutBytes=enc('exact synthetic graph');
  request.sourceSha=reply.sourceSha=await digest(source);request.edition=reply.edition=request.sourceSha;
  request.layoutSHA=reply.layoutSHA=await digest(layoutBytes);reply.finalSha=await digest(output);
  for(const [i,r] of request.rows.entries()){r.sourceSHA=reply.rows[i].sourceSHA=await digest(enc(r.original));r.targetSHA=reply.rows[i].targetSHA=await digest(enc(r.target));}
  return {request,reply,source,output,layoutBytes,current:()=>true};
 };
 const a=await make();assert.equal(await verifyMixedTrailingUrlBoundBytes(a),true);
 for(const m of [a=>a.source[0]^=1,a=>a.output[0]^=1,a=>a.layoutBytes[0]^=1,a=>a.request.rows[1].target='外來',a=>a.current=()=>false,a=>a.originalSource=a.source]){
  const b=await make();m(b);assert.equal(await verifyMixedTrailingUrlBoundBytes(b),false);
 }
 const late=await make();const pending=verifyMixedTrailingUrlBoundBytes(late);late.output[0]^=1;assert.equal(await pending,false);
 // Initial callback runs before the first digest; it must not be able to
 // replace a closed data property with a getter or substitute another
 // otherwise structurally valid nonce/source/target graph.
 let getterCalls=0,callbackCalls=0;
 const initial=await make();initial.current=()=>{
  if(!callbackCalls++)Object.defineProperty(initial.reply,'nonce',{enumerable:true,get(){getterCalls++;return initial.request.nonce;}});
  return true;
 };
 assert.equal(await verifyMixedTrailingUrlBoundBytes(initial),false);assert.equal(getterCalls,0);
 const foreignNonce=await make();foreignNonce.current=()=>{foreignNonce.request.nonce=foreignNonce.reply.nonce='9'.repeat(32);return true;};
 assert.equal(await verifyMixedTrailingUrlBoundBytes(foreignNonce),false);
 const domainDrift=await make();domainDrift.current=()=>{domainDrift.request.edition=domainDrift.reply.edition='9'.repeat(64);return true;};
 assert.equal(await verifyMixedTrailingUrlBoundBytes(domainDrift),false);
 const after=await make();let polls=0;after.current=()=>{
  if(++polls===2)Object.defineProperty(after.reply,'nonce',{enumerable:true,get(){getterCalls++;return after.request.nonce;}});
  return true;
 };
 assert.equal(await verifyMixedTrailingUrlBoundBytes(after),false);assert.equal(getterCalls,0);

 const chained=await make(),originalSource=enc('different original edition');chained.originalSource=originalSource;chained.request.edition=chained.reply.edition=await digest(originalSource);
 assert.equal(await verifyMixedTrailingUrlBoundBytes(chained),true);originalSource[0]^=1;assert.equal(await verifyMixedTrailingUrlBoundBytes(chained),false);
});
test('nonlinear point callbacks, colored ordinary underlay and unauthorized wire properties are rejected',()=>{
 // Previous contract agreed with all frames and only checked the basis.
 const a=proof();
 for(const s of a.scales)for(const f of [s.original,s.clean,s.visible,s.final]){
  const original=f.point;f.point=(x,y)=>{const p=original(x,y);return [p[0]+(x>=2?1:0),p[1]];};
 }
 assert.equal(proveMixedTrailingUrlPixels(a),null);
 // The previous prefix-specific clean check ignored colored ordinary underlay.
 const b=proof();
 fill(b.scales[0].clean,8,30,9,31,[255,0,0]);
 assert.equal(proveMixedTrailingUrlPixels(b),null);
 const c=proof();fill(c.scales[0].original,8,30,9,31,[0,112,192]);
 assert.equal(proveMixedTrailingUrlPixels(c),null);
 const d=proof();fill(d.scales[0].visible,12,30,13,31,[255,0,0]);
 fill(d.scales[0].final,12,30,13,31,[255,0,0]);assert.equal(proveMixedTrailingUrlPixels(d),null);
 const cases=[
  a=>a.reply.ownerApproved=true,a=>a.reply.rows[0].paintAuthority=true,a=>a.request.rows[0].privileged=true,
  a=>a.request.ownerApproved=true,a=>a.reply.proofs[0].ownerApproved=true,
  a=>a.request.rows[1].carrier.toJSON=()=>[],
  a=>a.reply.rows[1].scope.toJSON=()=>[],
 ];
 for(const m of cases){const x=wire();m(x);assert.equal(matchMixedTrailingUrlTransaction(x.request,x.reply),false);}
 // Own accessors are rejected without invocation, including on a known key.
 let calls=0;const e=wire();
 Object.defineProperty(e.reply,'nonce',{enumerable:true,get(){calls++;return e.request.nonce;}});
 assert.equal(matchMixedTrailingUrlTransaction(e.request,e.reply),false);assert.equal(calls,0);
 const f=wire();Object.defineProperty(f.request.rows[0],'kind',{enumerable:true,get(){calls++;return 'trailing-url-prefix';}});
 assert.equal(matchMixedTrailingUrlTransaction(f.request,f.reply),false);assert.equal(calls,0);
 const g=wire();Object.defineProperty(g.reply.rows[0],'targetSHA',{enumerable:true,get(){calls++;return g.request.rows[0].targetSHA;}});
 assert.equal(matchMixedTrailingUrlTransaction(g.request,g.reply),false);assert.equal(calls,0);
});

test('mixed physical failures retain exact strict rejection and typed invariant counts only',()=>{
 const cases=[
  ['visible-final-change','visibleFinalChanged',a=>fill(a.scales[0].final,29,27,30,28,[255,255,255])],
  ['clean-not-white','nonWhiteClean',a=>fill(a.scales[0].clean,8,15,9,16,[1,1,1])],
  ['original-not-neutral','nonNeutralOriginal',a=>fill(a.scales[0].original,8,15,9,16,[0,112,192])],
  ['visible-not-neutral','nonNeutralVisible',a=>{fill(a.scales[0].visible,8,16,9,17,[255,0,0]);fill(a.scales[0].final,8,16,9,17,[255,0,0]);}],
  ['exterior-change','exteriorChanged',a=>fill(a.scales[0].clean,28,16,29,17,[255,255,255])]
 ];
 for(const [reason,key,mutate] of cases){const a=proof(),reports=[];mutate(a);assert.equal(proveMixedTrailingUrlPixels(a,r=>reports.push(r)),null);assert.equal(reports.length,1);const r=reports[0];assert.equal(r.reason,reason);assert.equal(r.scale,1);assert.equal(r.rows,2);assert.equal(r.counts[key],1);assert.ok(r.delta.removed.length===2);assert.deepEqual(readMixedTrailingUrlPixelFailure(r),r);assert.equal(readMixedTrailingUrlPixelFailure({...r,raw:'PRIVATE SENTINEL'}),null);}
 const a=proof(),reports=[];a.scales[0].final.point=(x,y)=>[x+1,36-y];assert.equal(proveMixedTrailingUrlPixels(a,r=>reports.push(r)),null);assert.equal(reports[0].reason,'affine-geometry');assert.equal(reports[0].counts,null);
 const valid=[];assert.ok(proveMixedTrailingUrlPixels(proof(),r=>valid.push(r)));assert.equal(valid.length,0);
});

test('mixed source proof accepts actual neutral source ink regardless of strong black count, but no missing source',()=>{
 const a=proof(),reports=[];fill(a.scales[0].original,7,15,15,19,[100,100,100]);fill(a.scales[0].original,7,15,14,16,[0,0,0]);assert.ok(proveMixedTrailingUrlPixels(a,r=>reports.push(r)));assert.equal(reports.length,0);fill(a.scales[0].original,7,15,15,19,[255,255,255]);assert.equal(proveMixedTrailingUrlPixels(a,r=>reports.push(r)),null);assert.equal(reports[0].reason,'ink-count');assert.equal(reports[0].delta.removed[0],0);
});
