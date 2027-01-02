import test from 'node:test';import assert from 'node:assert/strict';import {createCanvas} from '@napi-rs/canvas';
import {createHash} from 'node:crypto';
const white=(a,k)=>a.slice(k,k+4).every(v=>v===255),same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
test('one source-facing native fallback plans clear and explicitly retained source owners in actual shared blank paper, foreign and stale remain protected',async()=>{
 const m=await import('../src/ordinary-native-source-facing-fallback.mjs').catch(()=>({}));assert.equal(typeof m.prepareOrdinaryNativeSourceFacingFallback,'function');
 const W=360,H=160,original=new Uint8ClampedArray(W*H*4).fill(255),host=original.slice(),clean=original.slice(),source1=[20,20,110,40],source2=[20,95,110,115],protectedImage=[230,10,345,150],mark=(a,x,y)=>{let k=(y*W+x)*4;a[k]=a[k+1]=a[k+2]=0;};
 for(let y=24;y<36;y++)for(let x=24;x<100;x++)mark(original,x,y);for(let y=99;y<111;y++)for(let x=24;x<100;x++)mark(original,x,y);for(let y=10;y<150;y++)for(let x=230;x<345;x++)mark(original,x,y);host.set(original);clean.set(original);
 const deltas=[];for(let y=24;y<36;y++)for(let x=24;x<100;x++){let k=(y*W+x)*4;clean.set([255,255,255,255],k);deltas.push([k,k]);}
 // The second independently verified source must not be erased; the
 // source-facing nearby note explicitly labels retained original source.
 let live=true;const style={ink:'#000000',bold:false,italic:false},candidate=(id,source,anchor,target,retained,delta)=>({id,source,target,anchor,nominal:15,style,retained,deltas:delta,current:()=>live});
 const args={original,host,clean,width:W,height:H,protectedRects:[source1,source2,protectedImage],createCanvas,current:()=>live,candidates:[candidate(1,'First source',source1,'來源一',false,deltas),candidate(2,'Second source',source2,'來源二',true,[])]};
 const out=m.prepareOrdinaryNativeSourceFacingFallback(args);assert.ok(out);assert.equal(out.placements.length,2);assert.ok(out.placements.find(r=>r.id===2).retained);assert.ok(out.placements.find(r=>r.id===2).shownText.startsWith('譯：'));assert.equal(out.placements.find(r=>r.id===1).target,'來源一');assert.ok(white(out.pixels,(25*W+25)*4));assert.ok(!white(out.pixels,(100*W+25)*4));
 assert.ok(same(out.pixels.slice((60*W+240)*4,(60*W+241)*4),original.slice((60*W+240)*4,(60*W+241)*4)));const Hh=b=>createHash('sha256').update(b).digest('hex');assert.equal(Hh(host),Hh(original),'preview preparation never mutates caller host');
 const obstructed=host.slice();for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(!(x>=20&&x<110&&y>=95&&y<115))mark(obstructed,x,y);assert.equal(m.prepareOrdinaryNativeSourceFacingFallback({...args,host:obstructed,candidates:[args.candidates[1]]}),null);
 live=false;assert.equal(m.prepareOrdinaryNativeSourceFacingFallback(args),null);
});

test('a physically collapsed Han mask cannot become a readable source-facing target solely because nonzero ink fits',async()=>{
 const {actualNativeFacingGlyphsReadable}=await import('../src/ordinary-native-source-facing-fallback.mjs');assert.equal(typeof actualNativeFacingGlyphsReadable,'function');const {paintNearPhotoLabelPlan}=await import('../src/local-photo-label-placement.mjs');
 const W=160,H=48,sourceStyle={ink:'#000000',bold:false,italic:false},ctx=createCanvas(W,H).getContext('2d'),metrics=createCanvas(1,1).getContext('2d');
 for(const size of [15,.138]){ctx.clearRect(0,0,W,H);const plan={box:[0,0,W,H],fontSize:size,lineHeight:size*1.34,padding:4,lines:['譯：腔室'],nativeSourceStyle:sourceStyle};const painted=paintNearPhotoLabelPlan(ctx,[plan],()=>true);const mask=ctx.getImageData(0,0,W,H).data;assert.equal(painted&&actualNativeFacingGlyphsReadable({plan,mask,width:W,height:H,metrics,nominal:15}),size===15);}
});
