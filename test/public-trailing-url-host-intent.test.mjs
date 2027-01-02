import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import {MessageChannel} from 'node:worker_threads';
import {boundedScopedSaveWorkerRequest,createNativePdfWorkerClient,isNativeWorkerReceipt} from '../src/pdf-native-worker-boundary.mjs';
import {publicTrailingUrlRows,exactPublicTrailingUrlWireRows,verifyPublicTrailingUrlWireText,protectPublicTrailingUrlCanvas,publicTrailingUrlDiagnostic,composeTrailingUrlDefaultTiles,readTrailingUrlHostTileDiagnostic} from '../src/public-trailing-url-host-intent.mjs';
const H=b=>createHash('sha256').update(b).digest('hex'),version='f'.repeat(64);
const edition='288d7fb5a12303647d36b8100f719010ce415eb258279bc975275d7723ef76b3';
const pdf=new TextEncoder().encode('%PDF-1.7\nsynthetic structural wire only');
const output=new TextEncoder().encode('%PDF-1.7\nsynthetic output structural wire only');
const make=(edition='288d7fb5a12303647d36b8100f719010ce415eb258279bc975275d7723ef76b3',ordinaryY=150)=>{
 const rows=publicTrailingUrlRows(edition).map((r,i)=>({...r,original:'synthetic source',localized:'合成目標',current:'合成目標',boxes:[{x:20,y:i?ordinaryY:100,w:100,h:12}]}));
 return {source:pdf.slice(),sourceSha:H(pdf),trailingUrlOriginal:pdf.slice(),scopedPage:{pageNumber:2,displayRotation:0,view:[0,0,612,792],trailingUrl:{edition,layoutSHA:'a'.repeat(64),revision:1},rows}};
};
test('closed URL wire shape does not prove text or source edition',async()=>{
 const a=make();assert.ok(boundedScopedSaveWorkerRequest(a,version));assert.equal(await verifyPublicTrailingUrlWireText(edition,a.scopedPage.rows),false);
 const cases=[a=>a.scopedPage.rows[0].ownerApproved=true,a=>a.scopedPage.rows[0].boxes[0].privileged=true,a=>a.scopedPage.rows[0].kind='display',a=>a.scopedPage.rows[0].rowIndex=-1,a=>a.scopedPage.rows[0].current='不同',a=>a.scopedPage.trailingUrl.edition='b'.repeat(64),a=>a.scopedPage.trailingUrl.layoutSHA='bad',a=>delete a.trailingUrlOriginal,a=>a.scopedPage.pageNumber=1,a=>a.scopedPage.displayRotation=90,a=>a.scopedPage.trailingUrl.owner=true,a=>a.scopedPage.rows.push(a.scopedPage.rows[0]),a=>a.contextualEdition=edition,a=>a.scopedPage.rows[0].original='x'.repeat(300000),a=>a.scopedPage.rows[0].original='',a=>a.scopedPage.rows[0].original='x'.repeat(241),a=>{a.scopedPage.rows[0].localized='中'.repeat(2049);a.scopedPage.rows[0].current=a.scopedPage.rows[0].localized;},a=>{a.scopedPage.rows[0].localized=' ';a.scopedPage.rows[0].current=' ';}];
 for(const m of cases){const b=make();m(b);assert.equal(boundedScopedSaveWorkerRequest(b,version),null);}
 const long=make();long.scopedPage.rows[0].localized=long.scopedPage.rows[0].current='中'.repeat(97);assert.ok(boundedScopedSaveWorkerRequest(long,version));assert.equal(await verifyPublicTrailingUrlWireText(edition,long.scopedPage.rows),false,'wire length alone is not a quality gate; wrong content still rejected');
 let calls=0;const b=make();Object.defineProperty(b.scopedPage.rows[0],'kind',{enumerable:true,get(){calls++;return 'trailing-url-prefix';}});assert.equal(exactPublicTrailingUrlWireRows(edition,b.scopedPage.rows),false);assert.equal(calls,0);
});
test('private worker receipt structurally requires exact full-row protection, nonce/version/revision/target and one transaction',async()=>{
 async function run(mutate=()=>{},mixed=false,ordinaryY=150){
  const a=make(mixed?'5f4259f3ac252a76195ab765034c46370c07c71a645c0828a7129cd0d799f630':edition,ordinaryY),client=createNativePdfWorkerClient({version,newChannel:()=>new MessageChannel(),deadline:2000,start(){return {terminate(){},postMessage(message){
   const m=message.scopedPage.trailingUrl,scope=[20,97.36,75,110.56],protectedScope=[20,97.36,120,110.56],r=message.scopedPage.rows[0];
   const data={kind:'scoped-reviewed',version,nonce:message.nonce,bytes:output.slice(),sourceSha:message.sourceSha,finalSha:H(output),pageNumber:2,displayRotation:0,scopes:[scope],
    proofs:[1,1.5].map(scale=>({scale,removed:[20],written:[20],finalDelta:[20]})),urlProof:{edition:m.edition,layoutSHA:m.layoutSHA,revision:m.revision,transactionCount:1,carrierCount:1,sourceOnly:true,hostAdmitted:false,paintAuthority:false,
     rows:[{kind:r.kind,rowIndex:r.rowIndex,sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,scope:scope.slice(),protectedScope}]}};
   if(mixed){const q=message.scopedPage.rows[1],ordinary=[19,ordinaryY-3.5,121,ordinaryY+13];data.scopes.push(ordinary);data.urlProof.carrierCount=2;data.urlProof.rows.push({kind:q.kind,rowIndex:q.rowIndex,sourceSHA:q.sourceSHA,targetSHA:q.targetSHA,scope:ordinary.slice()});for(const p of data.proofs)for(const k of ['removed','written','finalDelta'])p[k].push(20);}
   mutate(data);message.replyPort.postMessage(data);message.replyPort.close();
  }};}});
  return client(a);
 }
 const r=await run();assert.ok(r&&isNativeWorkerReceipt(r));assert.deepEqual(r.urlReceipt.rows[0].protectedScope,[20,97.36,120,110.56]);assert.equal(isNativeWorkerReceipt({...r}),false);
 for(const m of [r=>r.nonce='0'.repeat(32),r=>r.urlProof.revision++,r=>r.urlProof.edition='0'.repeat(64),r=>r.urlProof.layoutSHA='0'.repeat(64),r=>r.urlProof.rows[0].targetSHA='0'.repeat(64),r=>r.urlProof.rows[0].protectedScope[2]=75,r=>r.urlProof.rows[0].protectedScope[2]=119,r=>r.urlProof.rows[0].ownerApproved=true,r=>r.urlProof.carrierCount=2,r=>r.urlProof.hostAdmitted=true,r=>r.urlProof.transactionCount=2,r=>r.bytes[0]^=1])assert.equal(await run(m),null);
 const valid=await run(undefined,true);assert.ok(valid&&isNativeWorkerReceipt(valid)&&valid.urlReceipt.rows.length===2);
 const changeScope=(r,q)=>{r.scopes[1]=q;r.urlProof.rows[1].scope=q.slice();};
 for(const scope of [[0,0,612,792],[20,97.36,120,110.56],[20,300,120,313],[20,148,120,158],[20,146,160,163]])assert.equal(await run(r=>changeScope(r,scope),true),null);
 // Native bounds disjoint, but outward rounding + 1px halo overlaps.
 assert.equal(await run(undefined,true,115),null);
});
test('candidate direct canvas full protected URL row and halo remain exact after later stamps',()=>{
 const pixels=new Uint8ClampedArray(12*12*4).fill(255),canvas={width:12,height:12,getContext:()=>({getImageData:(x,y,w,h)=>({data:Uint8ClampedArray.from(Array.from({length:h},(_,i)=>pixels.slice(((y+i)*12+x)*4,((y+i)*12+x+w)*4)).flatMap(a=>Array.from(a)))})})};
 const guard=protectPublicTrailingUrlCanvas(canvas,{convertToViewportPoint:(x,y)=>[x,12-y]},[2,3,9,8]);
 assert.ok(guard&&guard());pixels[(6*12+8)*4]=0;assert.equal(guard(),false);
});

test('auth-bound mixed no-op typed count diagnostic cannot mint receipt or include arbitrary fields',async()=>{
 const pixel={reason:'clean-not-white',scale:1.5,rows:2,counts:{visibleFinalChanged:0,nonWhiteClean:7,nonNeutralOriginal:0,nonNeutralVisible:0,exteriorChanged:0},delta:{removed:[50,60],written:[40,50],finalDelta:[40,50],darkRemoved:[20,30],darkWritten:[20,30]}};
 async function run(mutate,mixed=true){const a=make(mixed?'5f4259f3ac252a76195ab765034c46370c07c71a645c0828a7129cd0d799f630':edition);const got=[];a.onStage=(stage,detail)=>got.push({stage,detail});const client=createNativePdfWorkerClient({version,newChannel:()=>new MessageChannel(),deadline:2000,start(){return {terminate(){},postMessage(m){const d={kind:'scoped-no-op',version,nonce:m.nonce,sourceSha:m.sourceSha,pageNumber:2,stage:'mixed-joint-pixels',urlPixelFailure:structuredClone(pixel)};mutate?.(d);m.replyPort.postMessage(d);m.replyPort.close();}};}});assert.equal(await client(a),null);return got[0];}
 const valid=await run();assert.deepEqual(valid,{stage:'mixed-joint-pixels',detail:pixel});
 const base={page:2,expected:2,intent:2,enabled:true,stage:'worker-held',placed:0,fallback:false,workerStage:valid.stage,workerPixel:valid.detail};assert.deepEqual(publicTrailingUrlDiagnostic(base).workerPixel,pixel);
 for(const m of [d=>d.nonce='f'.repeat(32),d=>d.urlPixelFailure.raw='secret',d=>d.urlPixelFailure.counts.nonWhiteClean=-1,d=>d.urlPixelFailure.rows=1,d=>d.stage='source-page'])assert.equal((await run(m)).detail,null);
 const larger=await run(d=>d.urlPixelFailure.counts.nonWhiteClean=2_000_001);assert.equal(larger.detail?.counts.nonWhiteClean,2_000_001);
 assert.equal(publicTrailingUrlDiagnostic({...base,workerPixel:{...pixel,raw:'secret'}}).workerPixel,undefined);
 const structural={reason:'rows-shape',scale:null,rows:0,counts:null,delta:null};
 const empty={reason:'ink-count',scale:1,rows:0,counts:Object.fromEntries(Object.keys(pixel.counts).map(k=>[k,0])),delta:Object.fromEntries(Object.keys(pixel.delta).map(k=>[k,[]]))};
 const standalone={...pixel,rows:1,delta:Object.fromEntries(Object.entries(pixel.delta).map(([k,v])=>[k,v.slice(0,1)]))};
 for(const detail of [pixel,standalone,structural])assert.equal((await run(d=>d.urlPixelFailure=detail,false)).detail,null);
 for(const detail of [empty,{...pixel,scale:null},{...pixel,counts:null,delta:null},{...pixel,counts:{...pixel.counts,nonWhiteClean:0}},{...structural,scale:1},{...structural,reason:'ink-count'},{...pixel,reason:'halo-overlap'}]){
  assert.equal((await run(d=>d.urlPixelFailure=detail)).detail,null);assert.equal(publicTrailingUrlDiagnostic({...base,workerPixel:detail}).workerPixel,undefined);
 }
 assert.deepEqual((await run(d=>d.urlPixelFailure=structural)).detail,structural);
 assert.deepEqual(publicTrailingUrlDiagnostic({...base,workerPixel:structural}).workerPixel,structural);
 assert.equal(publicTrailingUrlDiagnostic({...base,expected:1,intent:1,workerPixel:standalone}).workerPixel,undefined);

});

test('exact mixed URL direct preview tiles explain only measured alpha baseline drift and preserve default exterior',async()=>{
 const {scopedDirectCanvasWitness}=await import('../src/pdf-native-scoped-layout.mjs');
 const w=40,h=30,viewport={width:w,height:h,scale:1,transform:[1,0,0,-1,0,h],convertToViewportPoint:(x,y)=>[x,h-y]};
 function canvas(alpha){const pixels=new Uint8ClampedArray(w*h*4).fill(255),state={writes:0};const ctx={getContextAttributes:()=>({alpha,colorSpace:'srgb'}),createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)}),getImageData(x,y,W,H){const data=new Uint8ClampedArray(W*H*4);for(let i=0;i<H;i++)data.set(pixels.subarray(((y+i)*w+x)*4,((y+i)*w+x+W)*4),i*W*4);return {data,width:W,height:H};},putImageData(image,x,y,l=0,t=0,W=image.width,H=image.height){state.writes++;for(let yy=t;yy<t+H;yy++)for(let xx=l;xx<l+W;xx++){const i=(yy*image.width+xx)*4,k=((y+yy)*w+x+xx)*4;pixels.set(image.data.subarray(i,i+4),k);}}};return {width:w,height:h,getContext:()=>ctx,pixels,state};}
 const fill=(c,L,T,R,B,color)=>{for(let y=T;y<B;y++)for(let x=L;x<R;x++)c.pixels.set([...color,255],(y*w+x)*4);};
 function fixture(){const before=canvas(false),after=canvas(false),alphaBefore=canvas(true),alphaAfter=canvas(true),scopes=[[2,18,12,26],[2,3,12,10]],protectedScopes=[[2,18,25,26],[2,3,12,10]];
  for(const c of [before,alphaBefore]){fill(c,3,5,11,10,c===before?[12,25,40]:[25,25,25]);fill(c,3,21,11,26,c===before?[10,30,50]:[30,30,30]);}
  fill(before,17,6,23,10,[0,112,192]);fill(alphaBefore,17,6,23,10,[0,110,190]);fill(before,30,12,35,16,[10,30,50]);fill(alphaBefore,30,12,35,16,[30,30,30]);
  alphaAfter.pixels.set(alphaBefore.pixels);fill(alphaAfter,2,4,12,12,[255,255,255]);fill(alphaAfter,2,20,12,27,[255,255,255]);fill(alphaAfter,4,6,9,11,[0,0,0]);fill(alphaAfter,5,21,10,26,[0,0,0]);after.pixels.set(alphaAfter.pixels);
  return {before,after,alphaBefore,alphaAfter,scopes,protectedScopes,urlX:16,viewport};}
 const a=fixture(),reports=[],base=a.before.pixels.slice(),rawCandidate=a.after.pixels.slice();assert.equal(scopedDirectCanvasWitness(a.before,a.after,a.scopes,viewport),null,'old direct default witness must hold');
 const accepted=composeTrailingUrlDefaultTiles({...a,onDiagnostic:r=>reports.push(r)});assert.ok(accepted);assert.equal(accepted.paintAuthority,false);assert.equal(reports[0].reason,'composed');assert.ok(reports[0].defaultOutside>0&&reports[0].alphaOutside===0&&reports[0].foreignOutside===0);assert.equal(a.after.state.writes,1);assert.deepEqual(a.before.pixels,base);assert.ok(scopedDirectCanvasWitness(a.before,a.after,a.scopes,viewport));
 const url=(6*w+17)*4;assert.notDeepEqual(rawCandidate.slice(url,url+4),base.slice(url,url+4));assert.deepEqual(a.after.pixels.slice(url,url+4),base.slice(url,url+4));
 for(const [reason,mutate] of [['foreign-exterior',x=>fill(x.after,31,12,32,13,[77,88,99])],['alpha-exterior',x=>fill(x.alphaAfter,31,12,32,13,[77,88,99])],['geometry',x=>x.scopes[0]=[0,0,w,h]],['geometry',x=>x.urlX=12],['geometry',x=>x.protectedScopes[1]=[2,17,12,25]],['row-ink',x=>{x.alphaAfter.pixels.set(x.alphaBefore.pixels);x.after.pixels.set(x.alphaBefore.pixels);}]]){
  const q=fixture(),seen=[];mutate(q);const before=q.before.pixels.slice(),after=q.after.pixels.slice();assert.equal(composeTrailingUrlDefaultTiles({...q,onDiagnostic:r=>seen.push(r)}),null);assert.equal(seen[0].reason,reason);assert.equal(q.after.state.writes,0);assert.deepEqual(q.before.pixels,before);assert.deepEqual(q.after.pixels,after);
 }
 const stale=fixture();let checks=0;assert.equal(composeTrailingUrlDefaultTiles({...stale,current:()=>++checks<2}),null);assert.equal(stale.after.state.writes,0);
 // Prior implementation wrote the entire default baseline before this
 // third live check, then returned null with a changed candidate. The
 // complete detached buffer now reaches this check without any writes.
 const late=fixture(),lateOriginal=late.before.pixels.slice(),lateCandidate=late.after.pixels.slice();checks=0;
 assert.equal(composeTrailingUrlDefaultTiles({...late,current:()=>++checks<3}),null);assert.equal(late.after.state.writes,0);assert.deepEqual(late.before.pixels,lateOriginal);assert.deepEqual(late.after.pixels,lateCandidate);
 const callbackStale=fixture(),callbackCandidate=callbackStale.after.pixels.slice();let live=true;
 assert.equal(composeTrailingUrlDefaultTiles({...callbackStale,current:()=>live,onDiagnostic:d=>{if(d.reason==='composed')live=false;}}),null);assert.equal(callbackStale.after.state.writes,0);assert.deepEqual(callbackStale.after.pixels,callbackCandidate);

 const d=reports[0];assert.equal(readTrailingUrlHostTileDiagnostic({...d,foreignOutside:1},2),null);assert.equal(publicTrailingUrlDiagnostic({page:2,expected:2,intent:2,enabled:true,stage:'worker-verified',placed:2,fallback:false,hostTile:d}).hostTile.reason,'composed');
});

test('same-page current URL owner stays independent of legacy Save bytes and only enters mounted Preview after actual source/host proof',async()=>{
 const {readFile}=await import('node:fs/promises'),src=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const from=src.indexOf('async function attachIndependentUrl('),to=src.indexOf('if(prior?.scoped||prior?.review)',from);assert.ok(from>=0&&to>from);
 const wire=src.slice(from,to);
 assert.match(wire,/!independentPreview/);assert.match(wire,/new Uint8Array\(documentBuffer.slice\(0\)\)/);
 assert.match(wire,/source:original,sourceSha:contextualEdition/);
 assert.match(wire,/isNativeWorkerReceipt\(receipt\)/);assert.match(wire,/saveVerified:false/);
 assert.doesNotMatch(wire,/current=receipt.read\(\)/);
 assert.match(src,/const combined=await composeUrl\(\)/);
 assert.match(src,/combined.previewOnly===true&&combined.saveVerified===false&&combined.check\(\)/);
 assert.match(src,/owners:\[primary,secondary\]/);
 assert.match(src,/legacySingleStart,legacyMultiStart,direct&&scopedPreview,joinedFo13\)/);
});
