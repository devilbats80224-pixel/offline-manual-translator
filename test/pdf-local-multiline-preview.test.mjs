import test from 'node:test';
import assert from 'node:assert/strict';
test('local multiline wrap preserves complete target, brands, and original row count without truncating',async()=>{
 const {fitNativeLocalLines}=await import('../src/pdf-local-multiline-preview.mjs');
 const text='操作 AMAT Producer®，請配戴護目鏡。';
 const size=fitNativeLocalLines(text,[18,13],x=>[...x].length);
 assert.ok(size);assert.equal(size.join(''),text);assert.ok(size.every((x,i)=>[...x].length<=[18,13][i]));assert.ok(size.some(x=>x.includes('Producer®')));
 assert.equal(fitNativeLocalLines(text,[2,2],x=>[...x].length),null);
});

test('mounted neutral glyph raster may differ from local raster; only selected support is restored to verified white',async()=>{
 const {mergeMountedNativeMultilinePixels}=await import('../src/pdf-local-multiline-preview.mjs');
 const w=8,h=4,mounted=new Uint8ClampedArray(w*h*4).fill(255),old=mounted.slice(),clean=mounted.slice();
 const put=(a,x,y,v)=>a.set([v,v,v,255],(y*w+x)*4);
 put(mounted,2,1,31);put(mounted,3,1,220);put(old,2,1,49);put(old,3,1,159);put(mounted,6,3,101);
 const host=mounted.slice(),supports=[[1,0,5,3]];
 const out=mergeMountedNativeMultilinePixels({mounted,localOriginal:old,clean,host,width:w,height:h,supports,minInk:1});
 assert.equal(out.changed,2);assert.equal(out.pixels[(3*w+6)*4],101);assert.equal(out.pixels[(w+2)*4],255);
 const foreign=host.slice();put(foreign,2,1,90);
 assert.equal(mergeMountedNativeMultilinePixels({mounted,localOriginal:old,clean,host:foreign,width:w,height:h,supports,minInk:1}),null);
 const bad=clean.slice();put(bad,2,1,100);
 assert.equal(mergeMountedNativeMultilinePixels({mounted,localOriginal:old,clean:bad,host,width:w,height:h,supports,minInk:1}),null);
});

test('current committed multiline reading can survive a skipped ordinary phase without setting native tr or reviving unresolved content',async()=>{
 const {captureCurrentLocalMultilineReadings}=await import('../src/pdf-local-multiline-preview.mjs');
 const u={orig:'Ensure proper safety. Wear PPE.',text:'Ensure proper safety. Wear PPE.',tr:null,boxes:[{},{}]},section={p:2,units:[u]},body={lines:[u.orig],result:['請遵守安全規範。配戴 PPE。'],unresolved:[false]};
 const rows=captureCurrentLocalMultilineReadings({section,body,current:()=>true});assert.equal(rows.length,1);assert.equal(rows[0].target,body.result[0]);assert.equal(u.tr,null);assert.ok(rows[0].current());
 body.result[0]='不同內容';assert.equal(rows[0].current(),false);
 body.unresolved[0]=true;assert.equal(captureCurrentLocalMultilineReadings({section,body,current:()=>true}).length,0);
 assert.equal(captureCurrentLocalMultilineReadings({section,body,current:()=>false}).length,0);
});

test('source-only current primary marker can enter local standard draw list, never native-only/literal/stale or changed marked target',async()=>{
 const {captureCurrentLocalMultilineReadings}=await import('../src/pdf-local-multiline-preview.mjs');
 const {boundedSourceSHA256:sha}=await import('../src/bounded-source-sha.mjs');
 const source='Ensure proper safety. Wear PPE.',target='請遵守安全規範。配戴 PPE。';
 const u={orig:source,text:source,tr:null,boxes:[{},{}]},section={p:2,units:[u]},body={lines:[source],result:[target],unresolved:[false]};
 const valid=Object.freeze({sourceSHA:sha(source),targetSHA:sha(target),text:target,sourceOnly:true,review:true,paintAuthority:false,ownerApproved:false,primaryOnly:true,literal:false});
 let marker=valid;const readPrimary=()=>marker, capture=()=>captureCurrentLocalMultilineReadings({section,body,readPrimary,current:()=>true});
 const [r]=capture();assert.ok(r);assert.equal(r.target,target);assert.equal(u.tr,null);assert.ok(r.current());
 marker={...valid,nativeOnly:true};assert.equal(r.current(),false);assert.equal(capture().length,0);
 marker={...valid,literal:true};assert.equal(capture().length,0);
 marker={...valid,paintAuthority:true};assert.equal(capture().length,0);
 marker={...valid,targetSHA:'a'.repeat(64)};assert.equal(capture().length,0);
 marker=valid;body.result[0]='不相同';assert.equal(capture().length,0);
 body.result[0]=target;body.unresolved[0]=true;assert.equal(capture().length,0);
});
