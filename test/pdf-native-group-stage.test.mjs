import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {stageVerifiedNativeInkGroup,stageNativeInkGroupWithPdfJs,takeNativeFractionalReferences,releaseNativeFractionalReferences} from '../src/pdf-native-group-stage.mjs';
const hash=x=>createHash('sha256').update(x).digest('hex');
const raw='BT /Courier 12 Tf 0 Tc 0 Tw 100 Tz 1 0 0 1 30 85 Tm (ABC) Tj (DE) Tj (FO) Tj ET\n31 83 10 .5 re f\nBT /Courier 12 Tf 1 0 0 1 30 70 Tm (GH) Tj (IJ) Tj (KL) Tj (KEEP) Tj ET\n';
const ref='8 0 R',rect=[25,65,100,100],hash0=hash(raw);
const by=(text,i)=>({offset:raw.indexOf(text),length:text.length,operandSha:hash(text),showKind:'Tj',
 bounds:i<3?[31+7*i,84,40+7*i,94]:[31+7*(i-3),69,40+7*(i-3),79]});
const spans=['(ABC) Tj','(DE) Tj','(FO) Tj','(GH) Tj','(IJ) Tj','(KL) Tj'].map(by);
const range='31 83 10 .5 re f',underline={offset:raw.indexOf(range),length:range.length,operandSha:hash(range),bounds:[31,83,41,83.5]};
const glyph={width:600,isSpace:false};
const native=spans.map((s,i)=>({...s,streamRef:ref,mode:0,textState:{font:'/Courier',fontSize:12,charSpacing:0,wordSpacing:0,hScale:100,horizontal:true,fontMatrix:.001},glyphs:Array(i===0?3:2).fill(glyph)}));
const dimensions=[8,7],group=[1,1,6,5];
const read=(pixels)=>(x,y,w,h)=>{
 const a=new Uint8ClampedArray(w*h*4).fill(255);
 for(const [col,row] of pixels){if(col>=x&&col<x+w&&row>=y&&row<y+h)a.set([0,40,80,255],((row-y)*w+col-x)*4);}
 return a;
};
function setup(){
 const source=Buffer.from('%PDF-1.7\nsynthetic-adapter-source'),sourceSha=hash(source);
 const profile={sourceSha,pageNumber:3,streamRef:ref,receipt:{streamRef:ref,sha256:hash0,sourceRect:rect,spans,underline},
  native,nearby:[{bounds:[150,0,155,5]}],nativeUnderline:{...underline,rendererBounds:underline.bounds.map(Math.fround),uniqueNativePath:true,streamRef:ref},requiredScales:[1,1.8,2.7,4,5]};
 let written=null;
 const adapters={
  inspectOriginal:async()=>({sourceSha,pageNumber:3,streamRef:ref,decodedBytes:Buffer.from(raw)}),
  writeIsolated:async({replacement})=>{written=replacement;return Buffer.from('%PDF-1.7\n'+replacement,'latin1');},
  inspectDraft:async({pdfBytes})=>({sourceSha,draftSha:hash(pdfBytes),pageNumber:3,streamRef:ref,decodedSha:hash(written,'latin1'),oldOwnedTextAbsent:true,foreignGeometryExact:true}),
  readPlanes:async function*({binding}){
   for(const scale of profile.requiredScales)yield {binding,scale,width:dimensions[0],height:dimensions[1],group,original:read([[2,2],[7,6]]),owned:read([[2,2]]),omitted:read([[7,6]]),retained:read([[7,6]])};
  },
 };
 return {source,profile,adapters,getWritten:()=>written};
}
test('stages exact complete six-span and one-vector edit only behind independent source/readback and five paint proofs',async()=>{
 const x=setup(),proof=await stageVerifiedNativeInkGroup(x);
 assert.equal(proof?.status,'isolated-review-only');
 assert.equal(proof.proofs.length,5);
 assert.equal(proof.binding.spans,6);
 assert.match(x.getWritten(),/31 83 10 \.5 re n/u);
 assert.match(x.getWritten(),/\[-1200\.000000000\] TJ \(KEEP\) Tj/u);
 assert.ok(!x.getWritten().includes('(ABC) Tj'));
});
test('wrong source identity, different stream, altered span and stale readback reject',async()=>{
 const x=setup();x.source[14]^=1;assert.equal(await stageVerifiedNativeInkGroup(x),null);assert.equal(x.getWritten(),null);
 const y=setup();const old=y.adapters.inspectOriginal;y.adapters.inspectOriginal=async ()=>({...await old(),streamRef:'9 0 R'});assert.equal(await stageVerifiedNativeInkGroup(y),null);
 const z=setup();z.profile.receipt=structuredClone(z.profile.receipt);z.profile.receipt.spans[0].operandSha='0'.repeat(64);assert.equal(await stageVerifiedNativeInkGroup(z),null);
 const u=setup();u.profile.nativeUnderline.rendererBounds=[31,83,41,83.5001];assert.equal(await stageVerifiedNativeInkGroup(u),null);
 const k=setup();k.profile.receipt=structuredClone(k.profile.receipt);k.profile.native=structuredClone(k.profile.native);
 k.profile.receipt.spans[1]=k.profile.receipt.spans[0];k.profile.native[1]=k.profile.native[0];
 assert.equal(await stageVerifiedNativeInkGroup(k),null);
 const c=setup();const inspect=c.adapters.inspectDraft;c.adapters.inspectDraft=async v=>({...await inspect(v),draftSha:'1'.repeat(64)});assert.equal(await stageVerifiedNativeInkGroup(c),null);
});
test('foreign ink overlap and shared/stale paint layers cannot authorize a reviewed stage',async()=>{
 const x=setup(),read0=x.adapters.readPlanes;
 x.adapters.readPlanes=async function* (v){for await(const a of read0(v))yield {...a,retained:read([[2,2],[7,6]]),omitted:read([[2,2],[7,6]])};};
 assert.equal(await stageVerifiedNativeInkGroup(x),null);
 const y=setup(),read1=y.adapters.readPlanes;y.adapters.readPlanes=async function*(v){for await(const a of read1(v))yield {...a,binding:{...a.binding,sourceSha:'0'.repeat(64)}};};
 assert.equal(await stageVerifiedNativeInkGroup(y),null);
 const z=setup(),read2=z.adapters.readPlanes;z.adapters.readPlanes=async function*(v){for await(const a of read2(v))if(a.scale!==4)yield a;};
 assert.equal(await stageVerifiedNativeInkGroup(z),null);
});

test('source, stage, and authorized proof identities are sealed independently of callbacks',async()=>{
 const x=setup(),read=x.adapters.inspectOriginal,w=x.adapters.writeIsolated;
 x.adapters.inspectOriginal=async p=>{const result=await read(p);p.pdfBytes.fill(0);return result;};
 x.adapters.writeIsolated=async p=>{const result=await w(p);p.pdfBytes.fill(0);return result;};
 const check=x.adapters.inspectDraft;
 x.adapters.inspectDraft=async p=>{const result=await check(p);p.pdfBytes.fill(0);return result;};
 const proof=await stageVerifiedNativeInkGroup(x);assert.ok(proof);
 assert.equal(hash(proof.bytes),proof.binding.draftSha);
 assert.equal(hash(x.source),x.profile.sourceSha);
});

test('portable stage cannot be approved by caller-supplied pixel callbacks or fake source bytes',async()=>{
 const x=setup();let opened=0, supplied=0;
 const existing=x.adapters.readPlanes;
 x.adapters.readPlanes=(...args)=>{supplied++;return existing(...args);};
 const out=await stageNativeInkGroupWithPdfJs({source:x.source,profile:x.profile,readers:x.adapters,
  open(){opened++;throw Error('unadmitted PDF reached renderer');},createCanvas(){throw Error('unadmitted PDF allocated canvas');}});
 assert.equal(out,null);assert.equal(opened,0);assert.equal(supplied,0);
});

test('generic staged proof and forged cloned claims cannot install a fractional reference lease',async()=>{
 const x=setup(),proof=await stageVerifiedNativeInkGroup(x),signal=new AbortController().signal;
 assert.ok(proof);const opts={profile:x.profile,binding:proof.binding,signal,open(){},createCanvas(){}};
 for(const claim of [proof,structuredClone(proof),{...proof,references:{owned:x.source,retained:x.source}}]){
  assert.equal(await takeNativeFractionalReferences(claim,opts),null);releaseNativeFractionalReferences(claim);
 }
});
