import test from 'node:test';import assert from 'node:assert/strict';
import {OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {bindOrdinaryAuthoredUnderline,bindOrdinaryAuthoredUnderlineDisplay,ordinaryUnderlineTargetStyles,ordinaryAuthoredUnderlineCandidate} from '../src/ordinary-authored-inline-underline.mjs';
import {pdfVectorMarks} from '../src/pdf-style.mjs';
const edition='59d42b5af1b75860e635233d988bef6182cba92b07302a07b9a68f3d7009244a';
// Minimal exact operator topology from the current authored source; the
// tests below are source-only, not a mounted page or native PDF Save proof.
function fixture({code='PT4369',source='Use PT4369',target='使用 PT4369',page=3,box=[518.219970703125,688.02001953125,558,688.800048828125],y=689.8200073242188,h=12,ink='#0070c0',bold=false,left=box[0],text=code}={}){
 const [l,b,r,t]=box,fnArray=[OPS.setFillRGBColor,OPS.showText,OPS.endText,OPS.constructPath,OPS.beginText,OPS.setTextMatrix],argsArray=[[ink],[[...text].map(unicode=>({unicode}))],null,[OPS.fill,[[0,l,b,1,r,b,1,r,t,1,l,t,4]],box],null,[[h,0,0,h,r,y]]];
 return {edition,page,source,target,list:{fnArray,argsArray},OPS,trace:[{i:1,text,eligible:true,bounds:[left,y-.22*h,r,y+.88*h]}],selected:[1],roles:[{index:1,text,ink,bold,italic:false}],annotations:[],boxes:[{x:left,y,w:r-left,h}]};
}
test('current native authored SKU path binds the exact printed code and no fictitious Link',()=>{
 const f=fixture(),mark=pdfVectorMarks(f.list,OPS);
 assert.ok(ordinaryAuthoredUnderlineCandidate({...f,marks:mark}));const b=bindOrdinaryAuthoredUnderline(f);assert.equal(b.length,1);assert.equal(f.target.slice(b[0].style.start,b[0].style.end),'PT4369');assert.equal(b[0].saveAuthority,false);assert.equal(b[0].paintAuthority,false);
 assert.deepEqual([...bindOrdinaryAuthoredUnderlineDisplay(b,[[1]],{groups:[[1]]},f.list,OPS)],[3]);
 const changed=structuredClone(f.list);changed.argsArray[3][2][0]+=1;assert.equal(bindOrdinaryAuthoredUnderlineDisplay(b,[[1]],{groups:[[1]]},changed,OPS),null);
 assert.deepEqual(bindOrdinaryAuthoredUnderline({...f,selected:[0]}),[]);assert.deepEqual(bindOrdinaryAuthoredUnderline({...f,target:'使用 PT4368'}),[]);
 assert.equal(bindOrdinaryAuthoredUnderline({...f,annotations:[{rect:[518,688,560,700],subtype:'Link',id:'12R'}]}),null);
});
test('source HT1712 prefix underline does not link or emphasize unchanged -10 suffix',()=>{
 const f=fixture({code:'HT1712',source:'Take HT1712-10',target:'取用 HT1712-10',page:9,box:[157.1999969482422,441.9599914550781,198.47999572753906,442.739990234375],y:443.760009765625}),b=bindOrdinaryAuthoredUnderline(f);
 assert.equal(b.length,1);assert.equal(f.target.slice(b[0].style.start,b[0].style.end),'HT1712');
 const base={ink:'#000000',bold:false,italic:false},styles=ordinaryUnderlineTargetStyles(base,[{start:3,end:12,...base,ink:'#0070c0'}],b,f.target);assert.equal(styles.filter(x=>x.underlineOffset!==undefined).map(s=>f.target.slice(s.start,s.end)).join(''),'HT1712');
 assert.deepEqual(bindOrdinaryAuthoredUnderline({...f,target:'取用 HT1712-11'}),[]);
});
test('actual approved IMPORTANT underline maps only meaning, never warning punctuation or unrelated text',()=>{
 const f=fixture({text:'!!!! IMPORTANT',source:'!!!! IMPORTANT !!!!',target:'!!!重要!!',page:10,box:[260.2799987792969,424.79998779296875,347.2200012207031,426.17999267578125],left:237,y:427.1400146484375,h:13.979999542236328,ink:'#000000',bold:true}),b=bindOrdinaryAuthoredUnderline(f);
 assert.equal(b.length,1);assert.equal(f.target.slice(b[0].style.start,b[0].style.end),'重要');
 assert.deepEqual(bindOrdinaryAuthoredUnderline({...f,target:'!!!注意!!'}),[]);assert.deepEqual(bindOrdinaryAuthoredUnderline({...f,edition:'a'.repeat(64)}),[]);
 assert.equal(bindOrdinaryAuthoredUnderline({...f,roles:[{...f.roles[0],ink:'#ff0000'}]}),null);
});

test('actual Fo33 projected narrow next row did not own the preceding underline; exact source delta adds only its 61 blue pixels',async()=>{
 const {extendOrdinaryAuthoredUnderlineDeltaSupports}=await import('../src/ordinary-authored-inline-underline.mjs'),{mergeCurrentOrdinarySelectedSource}=await import('../src/pdf-local-multiline-preview.mjs');
 const f=fixture(),binding=bindOrdinaryAuthoredUnderline(f)[0],L=185,T=133,w=667,h=51,translate=q=>[q[0]-L,q[1]-T,q[2]-L,q[3]-T],supports=[[189,137,847,157],[189,157,696,180]].map(translate),project=()=>translate([785,156,846,158]);
 // Exact observed original page geometry and representative actual blue
 // antialias samples in a controlled source omission; no original reread.
 const original=new Uint8ClampedArray(w*h*4).fill(255),clean=original.slice(),set=(a,x,y,c)=>a.set(c,((y-T)*w+x-L)*4);
 set(original,195,145,[0,0,0,255]);set(original,195,166,[0,0,0,255]);
 for(let x=785;x<846;x++)set(original,x,157,x===785?[150,196,229,255]:[127,183,223,255]);
 const host=original.slice(),args={supports,marks:[binding],project,mounted:original,original,clean,host,width:w,height:h,current:()=>true},merge={mounted:original,localOriginal:original,clean,host,width:w,height:h,supports};
 let oldReason=null;assert.equal(mergeCurrentOrdinarySelectedSource({...merge,onHold:r=>oldReason=r}),null);assert.equal(oldReason,'local-outside');
 const extended=extendOrdinaryAuthoredUnderlineDeltaSupports(args);assert.deepEqual(extended,[...supports,translate([785,157,846,158])]);
 const merged=mergeCurrentOrdinarySelectedSource({...merge,supports:extended});assert.ok(merged);assert.equal(merged.changed,63);assert.deepEqual(merged.pixels,clean);
 assert.equal(extendOrdinaryAuthoredUnderlineDeltaSupports({...args,blocked:(x,y)=>x===785-L&&y===157-T}),null);
 assert.equal(extendOrdinaryAuthoredUnderlineDeltaSupports({...args,retainedVector:()=>true}),null);
 assert.equal(extendOrdinaryAuthoredUnderlineDeltaSupports({...args,marks:[{...binding}]}),null);
 const foreign=original.slice();set(foreign,790,157,[255,0,0,255]);assert.equal(extendOrdinaryAuthoredUnderlineDeltaSupports({...args,original:foreign,mounted:foreign,host:foreign}),null);
 const additional=original.slice();set(additional,780,157,[127,183,223,255]);const outside=extendOrdinaryAuthoredUnderlineDeltaSupports({...args,original:additional,mounted:additional,host:additional});assert.ok(outside);assert.equal(mergeCurrentOrdinarySelectedSource({...merge,mounted:additional,localOriginal:additional,host:additional,supports:outside}),null);
});

// Native source-only operator shapes observed in the current nine-page
// roster. These are bounded fixtures for admission, not page paint/Save.
test('ordinary source SKU survives nonpainting Word reset and raised next run',()=>{
 for(const [code,box,y,resets,nextHeight,nextBaseline] of [
  ['HT4536D',[384.4800109863281,255.36000061035156,433.8599853515625,256.1400146484375],257.1600036621094,[OPS.setFillRGBColor,OPS.setCharSpacing,OPS.setWordSpacing],12,257.1600036621094],
  ['HT4528DC3',[162.4199981689453,568.7999877929688,225.60000610351562,569.5800170898438],570.5999755859375,[OPS.setFillRGBColor,OPS.setCharSpacing,OPS.setWordSpacing],12,570.5999755859375],
  ['HT173280',[168.9600067138672,445.79998779296875,223.25999450683594,446.5799865722656],447.5999755859375,[],7.980000019073486,453.1199951171875]
 ]){
  const f=fixture({code,source:'Use '+code,target:'使用 '+code,box,y}),base=f.list.fnArray.slice(0,-1),args=f.list.argsArray.slice(0,-1);
  f.list.fnArray=[...base,...resets,OPS.setTextMatrix];
  f.list.argsArray=[...args,...resets.map(op=>op===OPS.setFillRGBColor?['#000000']:[0]),[[nextHeight,0,0,nextHeight,box[2],nextBaseline]]];
  const marks=pdfVectorMarks(f.list,OPS);assert.equal(marks.length,1);assert.equal(marks[0].boundSku,undefined);assert.equal(marks[0].ordinarySkuShow.code,code);
  assert.ok(ordinaryAuthoredUnderlineCandidate({...f,marks}));
  const binding=bindOrdinaryAuthoredUnderline(f);assert.equal(binding?.length,1);assert.equal(f.target.slice(binding[0].style.start,binding[0].style.end),code);assert.equal(binding[0].saveAuthority,false);
  assert.deepEqual([...bindOrdinaryAuthoredUnderlineDisplay(binding,[[1]],{groups:[[1]]},f.list,OPS)],[3]);
  assert.equal(bindOrdinaryAuthoredUnderline({...f,trace:[{...f.trace[0],bounds:[box[0]-15,...f.trace[0].bounds.slice(1)]}]}),null);
  assert.equal(bindOrdinaryAuthoredUnderline({...f,annotations:[{rect:[box[0],box[1],box[2],y+2],subtype:'Link',id:'1R'}]}),null);
  assert.deepEqual(bindOrdinaryAuthoredUnderline({...f,target:'使用 OTHER123'}),[]);
  const changed=structuredClone(f.list);changed.argsArray.at(-1)[0][4]+=1;
  assert.equal(pdfVectorMarks(changed,OPS)[0].ordinarySkuShow,undefined);
  const foreign=structuredClone(f.list);foreign.fnArray.splice(5,0,OPS.showText);foreign.argsArray.splice(5,0,[[{unicode:'X'}]]);
  assert.equal(pdfVectorMarks(foreign,OPS)[0].ordinarySkuShow,undefined);
 }
});

test('exact selected native SHOW antialias outside nominal scope is source-owned only, not a blanket fringe or foreign waiver',async()=>{
 const {captureOrdinaryAuthoredShowFringe}=await import('../src/ordinary-authored-inline-underline.mjs'),{mergeCurrentOrdinarySelectedSource}=await import('../src/pdf-local-multiline-preview.mjs');
 const f=fixture(),marks=bindOrdinaryAuthoredUnderline(f),w=20,h=10,supports=[[2,2,8,6]],shows=[{box:[2,2,10,8],ink:'#000000'}];assert.equal(marks.length,1);
 let live=true;const clean=new Uint8ClampedArray(w*h*4).fill(255),original=clean.slice(),mounted=clean.slice(),set=(p,x,y,n)=>p.set([n,n,n,255],(y*w+x)*4);
 set(original,4,4,0);set(mounted,4,4,0);
 // Actual source witness sample: Fo09 p2 owner10 local129/mounted114,
 // Fo09 p3 owner18 local180/mounted59; one live source pixel already
 // white although the independent local renderer still has source ink.
 set(original,8,4,129);set(mounted,8,4,114);set(original,8,5,180);set(mounted,8,5,59);set(original,9,5,253);
 const host=mounted.slice(),no=()=>false,args={marks,shows,mounted,original,clean,host,width:w,height:h,blocked:no,retainedVector:no,foreignTextBlocked:no,current:()=>live};
 const merge={mounted,localOriginal:original,clean,host,width:w,height:h,supports,authoredBacking:true};
 let first;assert.equal(mergeCurrentOrdinarySelectedSource({...merge,onHold:r=>first=r}),null);assert.equal(first,'local-outside');
 const proof=captureOrdinaryAuthoredShowFringe(args);assert.ok(proof);const result=mergeCurrentOrdinarySelectedSource({...merge,authoredShowFringe:proof});assert.equal(result?.changed,3);assert.deepEqual(result.pixels,clean);
 for(const changed of [{blocked:(x,y)=>x===8&&y===4},{retainedVector:(x,y)=>x===8&&y===4},{foreignTextBlocked:(x,y)=>x===8&&y===4},{shows:[{box:[2,2,8,8],ink:'#000000'}]},{shows:[{box:[2,2,10,8],ink:'#ff0000'}]}]){
  const rejected=captureOrdinaryAuthoredShowFringe({...args,...changed});assert.equal(mergeCurrentOrdinarySelectedSource({...merge,authoredShowFringe:rejected}),null);
 }
 assert.equal(captureOrdinaryAuthoredShowFringe({...args,marks:marks.map(m=>({...m}))}),null);
 const changedHost=host.slice();set(changedHost,8,4,0);const held=captureOrdinaryAuthoredShowFringe({...args,host:changedHost});assert.equal(mergeCurrentOrdinarySelectedSource({...merge,host:changedHost,authoredShowFringe:held}),null);
 assert.equal(mergeCurrentOrdinarySelectedSource({...merge,host:host.slice(),authoredShowFringe:proof}),null);
 live=false;assert.equal(mergeCurrentOrdinarySelectedSource({...merge,authoredShowFringe:proof}),null);
});

test('exact Fo09 p3 projected underline envelope retains untouched protected paper, refuses each actually altered foreign plane',async()=>{
 const {verifyOrdinaryAuthoredUnderlineClean}=await import('../src/ordinary-authored-inline-underline.mjs');
 const f=fixture(),marks=bindOrdinaryAuthoredUnderline(f),w=100,h=10,q=[10,3,86,6],original=new Uint8ClampedArray(w*h*4).fill(255),clean=original.slice(),blocked=(x,y)=>x>=10&&x<30&&y>=3&&y<6; // actual 60 exact unchanged protected cells
 const set=(a,x,y,c)=>a.set(c,(y*w+x)*4);
 set(original,45,4,[0,112,192,255]);const mounted=original.slice(),host=mounted.slice(),merged=clean.slice(),args={marks,project:()=>q,mounted,original,clean,host,merged,width:w,height:h,blocked,current:()=>true};
 assert.ok(Array.from({length:60},(_,i)=>blocked(10+i%20,3+Math.floor(i/20))).every(Boolean));
 assert.equal(verifyOrdinaryAuthoredUnderlineClean(args),'current');
 for(const k of ['original','clean','mounted','host','merged']){const changed=args[k].slice();set(changed,11,3,[0,0,0,255]);assert.equal(verifyOrdinaryAuthoredUnderlineClean({...args,[k]:changed}),'protected');}
 assert.equal(verifyOrdinaryAuthoredUnderlineClean({...args,blocked:()=>true}),'protected');
 // The neighboring glyph is visible in the conservative mark bounding box,
 // but remains identical in every plane and hence isn't selected for removal.
 const unchangedForeign=Object.fromEntries(['original','clean','mounted','host','merged'].map(k=>{const a=args[k].slice();set(a,11,3,[0,0,0,255]);return [k,a];}));
 assert.equal(verifyOrdinaryAuthoredUnderlineClean({...args,...unchangedForeign}),'current');
 assert.equal(verifyOrdinaryAuthoredUnderlineClean({...args,current:()=>false}),'scope');
});

test('actual retained four SKU crop planes prove exact selected fringe and untouched protected underline arithmetic',{skip:!process.env.SKU_BOUNDED_SOURCE_PLANES},async()=>{
 const {readFile}=await import('node:fs/promises'),{createHash}=await import('node:crypto'),{loadImage,createCanvas}=await import('@napi-rs/canvas'),{captureOrdinaryAuthoredShowFringe,verifyOrdinaryAuthoredUnderlineClean}=await import('../src/ordinary-authored-inline-underline.mjs'),{mergeCurrentOrdinarySelectedSource}=await import('../src/pdf-local-multiline-preview.mjs');
 const base=process.env.SKU_BOUNDED_SOURCE_PLANES,manifest=JSON.parse(await readFile(base+'/bounded-six-sku-actual-witness.json')),H=x=>createHash('sha256').update(x).digest('hex'),is=(q,x,y)=>q[0]<=x&&x<q[2]&&q[1]<=y&&y<q[3];
 const names=[['local-original','oldSHA','original'],['local-clean','cleanSHA','clean'],['local-mounted','mountedSHA','mounted'],['local-host','hostSHA','host']];
 for(const r of manifest.results.filter(r=>r.witness)){
  const v=r.witness,[width,height]=v.size,planes={};
  for(const [suffix,key,name]of names){const png=await loadImage(base+'/'+r.id+'-p'+r.page+'-owner'+r.ordinal+'-'+suffix+'.png'),c=createCanvas(width,height),g=c.getContext('2d');assert.equal(png.width,width);assert.equal(png.height,height);g.drawImage(png,0,0);planes[name]=g.getImageData(0,0,width,height).data;assert.equal(H(planes[name]),v[key]);c.width=c.height=0;}
  const blocked=(x,y)=>v.protectedPixels.some(q=>is(q,x,y)),retainedVector=(x,y)=>v.vectorPixels.some(q=>is(q,x,y)),foreignTextBlocked=(x,y)=>v.foreignTextPixels.some(q=>is(q,x,y)),selectedInkAt=(x,y)=>v.selectedShowPixels.some(q=>is(q,x,y));
  // The independently observed outside-delta cells are all black glyphs
  // on white backing, never mark ink, foreign geometry or changed host.
  const marks=bindOrdinaryAuthoredUnderline(fixture()),shows=v.selectedShowPixels.map(box=>({box,ink:'#000000'})),fringe=captureOrdinaryAuthoredShowFringe({marks,shows,...planes,width,height,blocked,retainedVector,foreignTextBlocked,current:()=>true});
  const args={mounted:planes.mounted,localOriginal:planes.original,clean:planes.clean,host:planes.host,width,height,blocked,retainedVector,foreignTextBlocked,selectedInkAt,supports:v.sourceDeltaSupports,authoredBacking:true};
  if(v.counts.outside){let reason;assert.equal(mergeCurrentOrdinarySelectedSource({...args,onHold:r=>reason=r}),null);assert.equal(reason,'local-outside');}
  const result=mergeCurrentOrdinarySelectedSource({...args,authoredShowFringe:fringe});assert.ok(result,r.id+':'+r.page+':'+r.ordinal);
  if(r.ordinal===17){const key=v.inline[0].projected;assert.equal(verifyOrdinaryAuthoredUnderlineClean({marks,project:()=>key,...planes,merged:result.pixels,width,height,blocked,current:()=>true}),'current');}
  if(r.id==='foamtec-10'&&r.ordinal===8){
   const key=v.inline[0].projected,overlapping=v.selectedShowPixels.find(q=>q.join(',')==='94,23,107,38');assert.ok(overlapping);
   const markArgs={marks,project:()=>key,...planes,merged:result.pixels,width,height,blocked,current:()=>true};
   assert.equal(verifyOrdinaryAuthoredUnderlineClean(markArgs),'protected');
   assert.equal(verifyOrdinaryAuthoredUnderlineClean({...markArgs,shows:[{index:marks[0].index+1,box:overlapping,ink:'#000000'}]}),'current','actual selected glyph/mark color mixture exactly representable');
  }
 }
});

test('actual Fo10 authored blue mark and selected following black SHOW use exact ordered quantized source colors, not tolerance',async()=>{
 const {verifyOrdinaryAuthoredUnderlineClean}=await import('../src/ordinary-authored-inline-underline.mjs');const marks=bindOrdinaryAuthoredUnderline(fixture()),w=10,h=8,original=new Uint8ClampedArray(w*h*4).fill(255),clean=original.slice(),mounted=clean.slice(),set=(a,x,y,c)=>a.set([...c,255],(y*w+x)*4);
 // Current original source planes measured at exact source roles: blue
 // mark and subsequent selected black SHOW overlap, white omission.
 set(original,3,3,[0,57,99]);set(mounted,3,3,[0,105,180]);set(original,4,3,[99,113,124]);set(mounted,4,3,[177,203,222]);
 const host=mounted.slice(),merged=clean.slice(),box=[2,2,6,5],shows=[{index:marks[0].index+1,box,ink:'#000000'}],args={marks,shows,project:()=>box,mounted,original,clean,host,merged,width:w,height:h,blocked:()=>false,current:()=>true};
 assert.equal(verifyOrdinaryAuthoredUnderlineClean({...args,shows:[]}),'protected');
 assert.equal(verifyOrdinaryAuthoredUnderlineClean(args),'current');
 for(const wrong of [{shows:[{...shows[0],box:[6,2,8,5]}]},{blocked:()=>true}])assert.equal(verifyOrdinaryAuthoredUnderlineClean({...args,...wrong}),'protected');
 const foreign=mounted.slice();set(foreign,4,3,[255,0,0]);assert.equal(verifyOrdinaryAuthoredUnderlineClean({...args,mounted:foreign,host:foreign}),'protected');
 const changed=host.slice();set(changed,4,3,[0,0,0]);assert.equal(verifyOrdinaryAuthoredUnderlineClean({...args,host:changed}),'protected');
});

test('actual Fo10 FT901 second authored mark binds despite independently transformed fractional endpoint',()=>{
 const code='FT901',box=[483.29998779296875,568.7999877929688,516.1799926757812,569.5800170898438],baseline=570.5999755859375,following=516.1798706054688;
 const f=fixture({code,box,y:baseline,source:'onto FT901 Soft',target:'裝到 FT901 Soft'}),base=f.list.fnArray.slice(0,-1),args=f.list.argsArray.slice(0,-1);
 f.list.fnArray=[...base,OPS.setFillRGBColor,OPS.setCharSpacing,OPS.setWordSpacing,OPS.setTextMatrix];f.list.argsArray=[...args,['#000000'],[0],[0],[[12,0,0,12,following,baseline]]];
 assert.notEqual(following,box[2]);const marks=pdfVectorMarks(f.list,OPS);assert.equal(marks[0].ordinarySkuShow?.code,code);
 const b=bindOrdinaryAuthoredUnderline(f);assert.equal(b.length,1);assert.equal(f.target.slice(b[0].style.start,b[0].style.end),code);assert.equal(b[0].paintAuthority,false);
 const detached=structuredClone(f.list);detached.argsArray.at(-1)[0][4]=box[2]+(box[3]-box[1])*2;assert.equal(pdfVectorMarks(detached,OPS)[0].ordinarySkuShow,undefined);
 assert.equal(bindOrdinaryAuthoredUnderline({...f,trace:[{...f.trace[0],bounds:[box[0]-5,...f.trace[0].bounds.slice(1)]}]}),null);
 assert.equal(bindOrdinaryAuthoredUnderline({...f,annotations:[{rect:box,subtype:'Link'}]}),null);
});

test('actual FT901 source endpoint permits exact same-source SHOW then underline two-layer quantization, only in their shared source scope',async()=>{
 const {extendOrdinaryAuthoredUnderlineDeltaSupports}=await import('../src/ordinary-authored-inline-underline.mjs'),{quantizedOrdinaryAuthoredInk}=await import('../src/ordinary-selected-source-delta.mjs');
 const f=fixture({code:'FT901',source:'Use FT901',target:'使用 FT901',page:2,box:[483.29998779296875,568.7999877929688,516.1799926757812,569.5800170898438],y:570.5999755859375});
 f.trace[0].bounds=[483.300009765625,567.9599755859375,516.187209765625,581.1599755859374];
 const binding=bindOrdinaryAuthoredUnderline(f)[0],w=10,h=8,original=new Uint8ClampedArray(w*h*4).fill(255),clean=original.slice(),at=(x,y)=>(y*w+x)*4,p=[232,242,250,255],project=q=>q===binding.sourceBox?[3,3,7,5]:[3,1,7,5];
 original.set(p,at(6,4));const mounted=original.slice(),host=original.slice(),args={supports:[[1,1,9,4]],marks:[binding],project,mounted,original,clean,host,width:w,height:h,current:()=>true};
 assert.equal(quantizedOrdinaryAuthoredInk(p,[255,255,255,255],[0,112,192]),false);
 assert.deepEqual(extendOrdinaryAuthoredUnderlineDeltaSupports(args),[[1,1,9,4],[6,4,7,5]]);
 assert.equal(extendOrdinaryAuthoredUnderlineDeltaSupports({...args,project:q=>q===binding.sourceBox?[3,3,7,5]:[3,1,6,5]}),null,'not within actual selected SHOW');
 assert.equal(extendOrdinaryAuthoredUnderlineDeltaSupports({...args,blocked:(x,y)=>x===6&&y===4}),null);
 assert.equal(extendOrdinaryAuthoredUnderlineDeltaSupports({...args,retainedVector:(x,y)=>x===6&&y===4}),null);
 assert.equal(extendOrdinaryAuthoredUnderlineDeltaSupports({...args,marks:[{...binding}]}),null,'no caller-authored binding');
 const changed=host.slice();changed.set([0,0,0,255],at(6,4));assert.equal(extendOrdinaryAuthoredUnderlineDeltaSupports({...args,host:changed}),null);
 const altered=original.slice();altered.set([255,0,0,255],at(6,4));assert.equal(extendOrdinaryAuthoredUnderlineDeltaSupports({...args,original:altered,mounted:altered,host:altered}),null);
});

test('actual retained two-mark Fo10 selected omission crop clears both authored sources with no new rendering',{skip:!process.env.FO10_TWO_MARK_ACTUAL_PLANES},async()=>{
 const {readFile}=await import('node:fs/promises'),{createHash}=await import('node:crypto'),{createCanvas,loadImage}=await import('@napi-rs/canvas'),
 {extendOrdinaryAuthoredUnderlineDeltaSupports,captureOrdinaryAuthoredShowFringe,verifyOrdinaryAuthoredUnderlineClean}=await import('../src/ordinary-authored-inline-underline.mjs'),{mergeCurrentOrdinarySelectedSource}=await import('../src/pdf-local-multiline-preview.mjs');
 const dir=process.env.FO10_TWO_MARK_ACTUAL_PLANES,H=b=>createHash('sha256').update(b).digest('hex'),r=JSON.parse(await readFile(dir+'/bounded-six-sku-actual-witness.json')).results[0],v=r.witness,[w,h]=v.size,[L,T]=v.origin,planes={};
 assert.deepEqual(r.renders.map(x=>[x.width,x.height,x.omission]),[[754,82,false],[754,82,true]]);
 for(const [k,sha] of [['original',v.oldSHA],['clean',v.cleanSHA],['mounted',v.mountedSHA],['host',v.hostSHA]]){const im=await loadImage(await readFile(dir+'/foamtec-10-p2-owner8-local-'+k+'.png')),c=createCanvas(w,h),g=c.getContext('2d');g.drawImage(im,0,0);planes[k]=g.getImageData(0,0,w,h).data;assert.equal(H(planes[k]),sha);c.width=c.height=0;}
 const rows=[{code:'HT4528DC3',box:[162.4199981689453,568.7999877929688,225.60000610351562,569.5800170898438],bounds:[162.42001464843753,567.9600146484374,225.6072146484375,581.1600146484375]}, {code:'FT901',box:[483.29998779296875,568.7999877929688,516.1799926757812,569.5800170898438],bounds:[483.300009765625,567.9599755859375,516.187209765625,581.1599755859374]}];
 const marks=rows.map(q=>{const f=fixture({code:q.code,source:'Use '+q.code,target:'使用 '+q.code,page:2,box:q.box,y:570.5999755859375});f.trace[0].bounds=q.bounds;return bindOrdinaryAuthoredUnderline(f)[0];});assert.ok(marks.every(Boolean));
 const project=q=>[Math.floor(q[0]*1200/792)-L,Math.floor((792-q[3])*1200/792)-T,Math.ceil(q[2]*1200/792)-L,Math.ceil((792-q[1])*1200/792)-T],inside=(q,x,y)=>q[0]<=x&&x<q[2]&&q[1]<=y&&y<q[3];
 assert.deepEqual(marks.map(m=>project(m.sourceBox)),v.inline.map(m=>m.projected));
 const blocked=(x,y)=>v.protectedPixels.some(q=>inside(q,x,y)),retainedVector=(x,y)=>v.vectorPixels.some(q=>inside(q,x,y)),foreignTextBlocked=(x,y)=>v.foreignTextPixels.some(q=>inside(q,x,y)),current=()=>true;
 const args={...planes,width:w,height:h,supports:v.supports,marks,project,blocked,retainedVector,current};
 const supports=extendOrdinaryAuthoredUnderlineDeltaSupports(args);assert.ok(supports);assert.ok(supports.some(q=>inside(q,608,25)));
 const shows=v.selectedShowPixels.map(box=>({box,ink:marks.some(m=>JSON.stringify(project(m.sourceShowBox))===JSON.stringify(box))?'#0070c0':'#000000'}));
 const fringe=captureOrdinaryAuthoredShowFringe({...planes,width:w,height:h,marks,shows,blocked,retainedVector,foreignTextBlocked,current});
 const merged=mergeCurrentOrdinarySelectedSource({mounted:planes.mounted,localOriginal:planes.original,clean:planes.clean,host:planes.host,width:w,height:h,supports,blocked,retainedVector,authoredBacking:true,foreignTextBlocked,selectedInkAt:(x,y)=>v.selectedShowPixels.some(q=>inside(q,x,y)),authoredShowFringe:fringe});
 assert.ok(merged);assert.equal(verifyOrdinaryAuthoredUnderlineClean({...planes,merged:merged.pixels,width:w,height:h,marks,project,shows:[{index:marks[0].index+1,box:v.selectedShowPixels[8],ink:'#000000'}],blocked,current}),'current');
 assert.equal(extendOrdinaryAuthoredUnderlineDeltaSupports({...args,blocked:(x,y)=>blocked(x,y)||x===608&&y===25}),null);
 const foreign=planes.host.slice();foreign[(25*w+608)*4]=255;assert.equal(extendOrdinaryAuthoredUnderlineDeltaSupports({...args,host:foreign}),null);
});

test('actual shared Fo09 authored paths use only independently clear source mark deltas; selected slices retain all foreign host pixels',{skip:!process.env.FO09_SHARED_MARK_ACTUAL_PLANES},async()=>{
 const {readFile}=await import('node:fs/promises'),{createHash}=await import('node:crypto'),{createCanvas,loadImage}=await import('@napi-rs/canvas'),
 {proveOrdinarySharedAuthoredMarkDelta,verifyOrdinaryAuthoredUnderlineClean}=await import('../src/ordinary-authored-inline-underline.mjs'),{projectOrdinarySharedSelectedClean,mergeCurrentOrdinarySelectedSource}=await import('../src/pdf-local-multiline-preview.mjs'),{matchOwnedSharedShowLine}=await import('../src/native-shared-show-owner-source.mjs'),{default:sharedFixture}=await import('./fixtures/native-shared-show-owner-source-current.json',{with:{type:'json'}});
 const dir=process.env.FO09_SHARED_MARK_ACTUAL_PLANES,H=b=>createHash('sha256').update(b).digest('hex'),manifest=JSON.parse(await readFile(dir+'/bounded-six-sku-actual-witness.json'));assert.equal(manifest.results.length,2);
 for(const r of manifest.results){
  const v=r.witness,[w,h]=v.size,[L,T]=v.origin,planes={};assert.deepEqual(r.renders.map(x=>[x.width,x.height,x.omission]),[[w,h,true],[w,h,true]]);
  for(const [k,suffix,sha] of [['noText','no-text-original',v.originalNoTextSHA],['markFree','mark-only-clean',v.omittedMarksSHA],['mounted','mounted',v.mountedSHA],['host','host',v.hostSHA]]){const image=await loadImage(await readFile(dir+'/foamtec-09-p'+r.page+'-owner'+r.ordinal+'-'+suffix+'.png')),c=createCanvas(w,h),g=c.getContext('2d');g.drawImage(image,0,0);planes[k]=g.getImageData(0,0,w,h).data;assert.equal(H(planes[k]),sha);c.width=c.height=0;}
  const q=v.inline[0],code=r.page===2?'HT4532A':'HT4790',full=r.page===2?code+'-10':code,f=fixture({code,source:'Use '+full,target:'使用 '+full,page:r.page,box:q.sourceBox,y:q.sourceShowBox[1]+.22*(q.sourceShowBox[3]-q.sourceShowBox[1])/1.1});f.trace[0].bounds=q.sourceShowBox;const marks=bindOrdinaryAuthoredUnderline(f);assert.equal(marks.length,1);
  const project=q=>[Math.floor(q[0]*1200/792)-L,Math.floor((792-q[3])*1200/792)-T,Math.ceil(q[2]*1200/792)-L,Math.ceil((792-q[1])*1200/792)-T],inside=(q,x,y)=>q[0]<=x&&x<q[2]&&q[1]<=y&&y<q[3],blocked=(x,y)=>v.protectedPixels.some(q=>inside(q,x,y)),retainedVector=(x,y)=>v.vectorPixels.some(q=>inside(q,x,y)),foreignTextBlocked=(x,y)=>v.foreignTextPixels.some(q=>inside(q,x,y));
  assert.deepEqual(project(marks[0].sourceBox),q.projected);let current=true;const args={...planes,width:w,height:h,marks,project,supports:v.supports,blocked,retainedVector,foreignTextBlocked,current:()=>current};
  const proof=proveOrdinarySharedAuthoredMarkDelta(args);assert.ok(proof);assert.deepEqual(proof.counts,[r.page===2?148:127]);
  const at=[proof.runs[0][0],proof.runs[0][1]],alter=planes.host.slice();alter[(at[1]*w+at[0])*4]=255;
  assert.equal(proveOrdinarySharedAuthoredMarkDelta({...args,blocked:(x,y)=>blocked(x,y)||x===at[0]&&y===at[1]}),null);assert.equal(proveOrdinarySharedAuthoredMarkDelta({...args,host:alter}),null);assert.equal(proveOrdinarySharedAuthoredMarkDelta({...args,marks:[{...marks[0]}]}),null);
  // The actual Fo09 source run authenticated its real shared SHOW slice
  // before capturing these private planes. Separately exercise the common
  // projection's branded-current dependency using an existing independent
  // exact raw fixture, never granting a new source from raster geometry.
  assert.ok(v.sharedShowSources.length&&v.sharedShowSources.every(s=>s.entries.length));const raw=structuredClone(sharedFixture.cases[0]),token=matchOwnedSharedShowLine(raw.rows,raw.scope,raw.box,raw.raw,raw.indices,()=>current);assert.ok(token?.current());
  const proj={mounted:planes.mounted,clean:planes.markFree,host:planes.host,width:w,height:h,supports:proof.supports,selectedShows:[...v.selectedShowPixels,...proof.runs],foreign:[...v.protectedPixels,...v.foreignTextPixels],sharedSourceOwners:[token]};
  const isolated=projectOrdinarySharedSelectedClean(proj);assert.ok(isolated);const merged=mergeCurrentOrdinarySelectedSource({mounted:planes.mounted,localOriginal:planes.mounted,clean:isolated,host:planes.host,width:w,height:h,supports:proof.supports,blocked,retainedVector});assert.ok(merged);
  assert.equal(verifyOrdinaryAuthoredUnderlineClean({marks,project,mounted:planes.mounted,original:planes.mounted,clean:isolated,host:planes.host,merged:merged.pixels,width:w,height:h,blocked,current:()=>current}),'current');
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(blocked(x,y)||foreignTextBlocked(x,y)||retainedVector(x,y)){const k=(y*w+x)*4;assert.deepEqual(merged.pixels.subarray(k,k+4),planes.host.subarray(k,k+4));}
  if(r.page===2){assert.equal(projectOrdinarySharedSelectedClean({...proj,host:planes.mounted}),null,'actual foreign envelope already clean only in current host');}
  current=false;assert.equal(proveOrdinarySharedAuthoredMarkDelta(args),null);assert.equal(projectOrdinarySharedSelectedClean(proj),null);
 }
});

test('FO17 exact tagged BOM/inline native SKU rectangle crosses only nonpainting marked-content delimiters',()=>{
 const cases=[
  {code:'HT4536DS',source:'• (1) HT4536DS-10 OR alternate',target:'•（1）HT4536DS-10 或替代品',box:[127.5,289.20001220703125,183.60000610351562,289.9800109863281],y:291.0000915527344},
  {code:'HT4560S',source:'• (1) HT4560S-10 OR alternate',target:'•（1）HT4560S-10 或替代品',box:[127.5,274.67999267578125,175.44000244140625,275.4599914550781],y:276.4800109863281},
  {code:'HT4536DS',source:'Use HT4536DS-10',target:'使用 HT4536DS-10',box:[108,641.4600219726562,164.10000610351562,642.239990234375],y:643.260009765625}];
 for(const row of cases){
  const f=fixture(row);
  f.list.fnArray.splice(2,0,OPS.endMarkedContent);f.list.argsArray.splice(2,0,null);
  f.list.fnArray.splice(6,0,OPS.beginMarkedContentProps,OPS.setFillRGBColor,OPS.setCharSpacing);f.list.argsArray.splice(6,0,['Span',{}],['#000000'],[0]);
  const marks=pdfVectorMarks(f.list,OPS);
  assert.equal(marks[0].ordinarySkuShow?.show,1);
  assert.ok(ordinaryAuthoredUnderlineCandidate({...f,marks}));
  const b=bindOrdinaryAuthoredUnderline(f);assert.equal(b?.length,1);
  assert.equal(f.target.slice(b[0].style.start,b[0].style.end),row.code);
  assert.deepEqual([...bindOrdinaryAuthoredUnderlineDisplay(b,[[1]],{groups:[[1]]},f.list,OPS)],[4]);
  const moved=structuredClone(f.list);moved.argsArray[4][2][0]++;assert.equal(bindOrdinaryAuthoredUnderlineDisplay(b,[[1]],{groups:[[1]]},moved,OPS),null);
  const changed=structuredClone(f.list);changed.fnArray[2]=OPS.showText;changed.argsArray[2]=[[{unicode:'X'}]];assert.equal(pdfVectorMarks(changed,OPS)[0].ordinarySkuShow,undefined);assert.equal(bindOrdinaryAuthoredUnderlineDisplay(b,[[1]],{groups:[[1]]},changed,OPS),null);
  const detached=structuredClone(f.list);detached.argsArray.at(-1)[0][4]+=2;assert.equal(pdfVectorMarks(detached,OPS)[0].ordinarySkuShow,undefined);
  assert.equal(bindOrdinaryAuthoredUnderline({...f,annotations:[{rect:row.box,subtype:'Link'}]}),null);
  assert.deepEqual(bindOrdinaryAuthoredUnderline({...f,target:'使用 OTHER123'}),[]);
 }
});

test('actual TEL Unity3/RIE7 mixed native SHOW suffix owns only its uniquely authored SKU underline',()=>{
 const cases=[
  {code:'HT4580D',text:'RECOMMENDED TO USE AN HT4580D',source:'RECOMMENDED TO USE AN HT4580D-10',target:'建議使用 HT4580D-10',box:[327.4800109863281,566.3400268554688,383.5799865722656,567.5399780273438],y:568.3800048828125,x0:190,edges:[327.42231333007817,336.59031333007817,343.93191333007815,351.5735133300781,359.2151133300781,366.8567133300781,374.49831333007813,383.5799133300781]},
  {code:'HT5790S',text:'THE USE OF HT5790S',source:'THE USE OF HT5790S MiraWIPES',target:'使用 HT5790S 高纖無塵布',box:[151.55999755859375,651.1799926757812,206.22000122070312,652.3800048828125],y:653.219970703125,x0:108,edges:[151.52760122070313,160.69560122070314,168.03720122070314,175.67880122070312,183.32040122070313,190.96200122070312,198.60360122070313,206.1972012207031]}];
 for(const row of cases){
  const f=fixture({...row,left:row.x0});
  const prefix=row.text.slice(0,-row.code.length);
  f.trace[0].glyphs=[...Array.from(prefix,(text,i)=>({text,left:row.x0+i,right:row.x0+i+1})),...Array.from(row.code,(text,i)=>({text,left:row.edges[i],right:row.edges[i+1]}))];
  const marks=pdfVectorMarks(f.list,OPS);assert.ok(ordinaryAuthoredUnderlineCandidate({...f,marks}));
  const b=bindOrdinaryAuthoredUnderline(f);assert.equal(b?.length,1);assert.equal(f.target.slice(b[0].style.start,b[0].style.end),row.code);
  assert.deepEqual([...bindOrdinaryAuthoredUnderlineDisplay(b,[[1]],{groups:[[1]]},f.list,OPS)],[3]);
  assert.equal(bindOrdinaryAuthoredUnderline({...f,trace:[{...f.trace[0],glyphs:undefined}]}),null);
  const wrong=structuredClone(f.trace);wrong[0].glyphs.at(-1).right+=10;assert.equal(bindOrdinaryAuthoredUnderline({...f,trace:wrong}),null);
  assert.equal(bindOrdinaryAuthoredUnderline({...f,annotations:[{rect:row.box,subtype:'Link'}]}),null);
  assert.deepEqual(bindOrdinaryAuthoredUnderline({...f,target:'使用 OTHER123'}),[]);
 }
});

test('actual retained TEL native glyph-advance transcript proves all six authored trailing SKU source relations',{skip:!process.env.TEL_SUFFIX_SOURCE_METADATA},async()=>{
 const {readFile}=await import('node:fs/promises'),{createHash}=await import('node:crypto');
 const raw=await readFile(process.env.TEL_SUFFIX_SOURCE_METADATA);assert.equal(createHash('sha256').update(raw).digest('hex'),'fdb3c9c065b13ff436d104944877d25d8272de89c2e240ae19e296fadf6ed45d');
 const docs=JSON.parse(raw),packs=JSON.parse(await readFile(new URL('../src/public-draft-result-pack.json',import.meta.url))),cases={'tel-unity-drm:3':7,'tel-rie-pc:7':6};let count=0;
 for(const [key,doc]of Object.entries(docs)){
  const [id,p]=key.split(':'),pack=packs.find(x=>x.id===id),body=pack.body[+p-1],line=cases[key];assert.equal(doc.sourceSHA,pack.rawSHA);
  for(const v of doc.rows){
   const code=v.show.text.match(/(?<![A-Za-z0-9_-])[A-Z]{2,8}\d[A-Z0-9-]*$/u)[0],source=body.lines[line],target=body.result[line],box=v.mark.box,y=v.show.bounds[1]+.22*(v.show.bounds[3]-v.show.bounds[1])/1.1;
   const f=fixture({code,text:v.show.text,source,target,box,y,left:v.show.bounds[0]});f.edition=doc.sourceSHA;f.page=+p;f.trace[0]={...v.show,i:1};f.list.argsArray[5]=[Object.values(v.nextMatrix[0])];
   const b=bindOrdinaryAuthoredUnderline(f);assert.equal(b?.length,1,code);assert.equal(target.slice(b[0].style.start,b[0].style.end),code);
   assert.ok(b[0].sourceShowBox[0]>v.show.bounds[0]);assert.equal(bindOrdinaryAuthoredUnderline({...f,trace:[{...f.trace[0],glyphs:undefined}]}),null);
   count++;
  }
 }
 assert.equal(count,6);
});

test('actual Fo12 native FTPEN prefix underline belongs to the unchanged adjacent -1 SKU, not the later PEN descriptor',()=>{
 const f=fixture({code:'FTPEN',source:'(1) FTPEN-1 ScrubWRIGHT™ PEN',target:'(1) FTPEN-1 腔室細部研磨筆（ScrubWRIGHT™ PEN）',box:[132.66000366210938,123.41999816894531,167.63999938964844,124.08000183105469],y:125.04000091552734,h:10.979999542236328,ink:'#0000ff'});
 f.list.fnArray.push(OPS.showText);f.list.argsArray.push([[...'-1 ScrubWRIGHT™ PEN'].map(unicode=>({unicode}))]);f.trace.push({i:6,text:'-1 ScrubWRIGHT™ PEN',eligible:true,bounds:[167.63999938964844,122.6,290,134.7]});f.selected.push(6);f.roles.push({index:6,text:'-1 ScrubWRIGHT™ PEN',ink:'#000000',bold:false,italic:false});
 const marks=pdfVectorMarks(f.list,OPS);assert.ok(ordinaryAuthoredUnderlineCandidate({...f,marks}));const b=bindOrdinaryAuthoredUnderline(f);assert.equal(b?.length,1);assert.equal(f.target.slice(b[0].style.start,b[0].style.end),'FTPEN');
 assert.equal(bindOrdinaryAuthoredUnderline({...f,selected:[1]}),null);
 const changed=structuredClone(f.list);changed.argsArray[6][0][1].unicode='2';assert.equal(bindOrdinaryAuthoredUnderline({...f,list:changed}),null);
 assert.deepEqual(bindOrdinaryAuthoredUnderline({...f,target:f.target.replace('FTPEN-1','FTPEN-2')}),[]);
 assert.equal(bindOrdinaryAuthoredUnderline({...f,annotations:[{rect:f.list.argsArray[3][2],subtype:'Link'}]}),null);
});

test('actual Fo17p4 two separately authored HT1714 SHOW paths relocate to both exact natural target occurrences',()=>{
 const source='Next use IPA dampened HT1714 swabs to clean bottom curved corner surfaces along the entire length of the o-ring groove. Continue use of HT1714 swabs until contamination is no longer visible.',target='接著以 異丙醇（IPA） 沾濕 HT1714 無塵棉棒，沿 O-ring 溝槽的全長清潔底部弧形角落表面。持續使用 HT1714 棉棒，直到看不見污染物。';
 const dims=[{show:446,path:449,box:[239.52000427246094,427.9800109863281,280.79998779296875,428.760009765625],y:429.78},{show:475,path:478,box:[432.6600036621094,413.5199890136719,473.94000244140625,414.29998779296875],y:415.32}];
 const list={fnArray:new Array(484).fill(OPS.dependency),argsArray:new Array(484).fill(null)}, trace=[],roles=[],selected=[],boxes=[];
 for(const d of dims){const [l,b,r,t]=d.box,h=10.98,ink='#0070c0',i=d.show,p=d.path;list.fnArray[i-1]=OPS.setFillRGBColor;list.argsArray[i-1]=[ink];list.fnArray[i]=OPS.showText;list.argsArray[i]=[[...'HT1714'].map(unicode=>({unicode}))];list.fnArray[i+1]=OPS.endMarkedContent;list.fnArray[i+2]=OPS.endText;list.fnArray[p]=OPS.constructPath;list.argsArray[p]=[OPS.fill,[[0,l,b,1,r,b,1,r,t,1,l,t,4]],d.box];list.fnArray[p+1]=OPS.beginText;list.fnArray[p+2]=OPS.beginMarkedContentProps;list.fnArray[p+3]=OPS.setTextMatrix;list.argsArray[p+3]=[[h,0,0,h,r,d.y]];trace.push({i,text:'HT1714',eligible:true,bounds:[l,d.y-.22*h,r,d.y+.88*h]});roles.push({index:i,text:'HT1714',ink,bold:false,italic:false});selected.push(i);boxes.push({x:l,y:d.y,w:r-l,h});}
 const f={edition:'da6e0490784f56777ec6ae6275dee72acaa074d0554eeaffaf82fa67a25bb680',page:4,source,target,list,OPS,trace,roles,selected,boxes,annotations:[]};
 const b=bindOrdinaryAuthoredUnderline(f);assert.equal(b?.length,2);assert.deepEqual(b.map(m=>m.index),[449,478]);assert.deepEqual(b.map(m=>m.style.start),[target.indexOf('HT1714'),target.lastIndexOf('HT1714')]);assert.deepEqual(b.map(m=>target.slice(m.style.start,m.style.end)),['HT1714','HT1714']);
 assert.deepEqual([...bindOrdinaryAuthoredUnderlineDisplay(b,[[446],[475]],{groups:[[446],[475]]},list,OPS)],[449,478]);
 assert.deepEqual(bindOrdinaryAuthoredUnderline({...f,target:target.replace('持續使用 HT1714','持續使用 HT1700')}),[]);assert.deepEqual(bindOrdinaryAuthoredUnderline({...f,selected:[446]}),[]);
 assert.equal(bindOrdinaryAuthoredUnderline({...f,annotations:[{rect:dims[1].box,subtype:'Link'}]}),null);
});

test('actual Fig28b authored SKU mark is an ordinary native source owner, while original figure border and unrelated markup remain foreign',()=>{
 const f=fixture({code:'HT5790S',source:'Fig 28b: Particles picked up using HT5790S MiraWIPES® after completely wiping with current fab wiper',target:'圖 28b：廠內原有的擦拭布擦完後，再用 HT5790S MiraWIPES® 高纖無塵布擦下的微粒。',page:7,box:[481.260009765625,509.2799987792969,527.1599731445312,509.8800048828125],y:510.7799987792969,h:10.020000457763672});
 f.edition='288d7fb5a12303647d36b8100f719010ce415eb258279bc975275d7723ef76b3';
 const marks=pdfVectorMarks(f.list,OPS);assert.ok(ordinaryAuthoredUnderlineCandidate({...f,marks}));const b=bindOrdinaryAuthoredUnderline(f);assert.equal(b?.length,1);assert.equal(f.target.slice(b[0].style.start,b[0].style.end),'HT5790S');
 assert.equal(bindOrdinaryAuthoredUnderline({...f,annotations:[{rect:marks[0].box,subtype:'Link'}]}),null);
 const s=ordinaryUnderlineTargetStyles({ink:'#000000',bold:false,italic:false},[],b,f.target);assert.deepEqual(s.filter(v=>v.underlineOffset!==undefined).map(v=>f.target.slice(v.start,v.end)),['HT5790S']);
});

test('actual Fo27p2 doubly marked SKU row uses each exact target token, not the old fixed source positions',async()=>{
 const {default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),{readRetainedSearchablePage}=await import('../src/retained-searchable-archive.mjs'),p=packs.find(x=>x.id==='foamtec-27'),q=readRetainedSearchablePage(p,2),source=q.body.lines[8],target=q.body.result[8],ink='#0070c0';
 // Exact old source metadata identifies SHOW161/path163 and SHOW174/path176,
 // independently disjoint literal occurrences; both original marks have no URI.
 const rows=[{code:'HT4536D',show:161,index:163,box:[192.89999389648438,575.219970703125,242.39999389648438,576]},{code:'HT4754',show:174,index:176,box:[338.0400085449219,575.219970703125,379.260009765625,576]}],list={fnArray:new Array(179).fill(OPS.dependency),argsArray:new Array(179).fill(null)},trace=[],roles=[];
 for(const r of rows){const [l,b,rr,t]=r.box;list.fnArray[r.show-1]=OPS.setFillRGBColor;list.argsArray[r.show-1]=[ink];list.fnArray[r.show]=OPS.showText;list.argsArray[r.show]=[[...r.code].map(unicode=>({unicode}))];list.fnArray[r.show+1]=OPS.endText;list.fnArray[r.index]=OPS.constructPath;list.argsArray[r.index]=[OPS.fill,[[0,l,b,1,rr,b,1,rr,t,1,l,t,4]],r.box];list.fnArray[r.index+1]=OPS.beginText;list.fnArray[r.index+2]=OPS.setTextMatrix;list.argsArray[r.index+2]=[[12,0,0,12,rr,577.02001953125]];trace.push({i:r.show,text:r.code,eligible:true,bounds:[l,577.02001953125-12*.22,rr,577.02001953125+12*.88]});roles.push({index:r.show,text:r.code,ink,bold:false,italic:false});}
 const f={edition:p.rawSHA,page:2,source,target,list,OPS,trace,selected:rows.map(r=>r.show),roles,annotations:[]},bound=bindOrdinaryAuthoredUnderline(f);
 assert.deepEqual(bound.map(r=>r.index),[163,176]);assert.deepEqual(bound.map(r=>target.slice(r.style.start,r.style.end)),['HT4536D','HT4754']);
 assert.equal(bindOrdinaryAuthoredUnderline({...f,annotations:[{rect:rows[0].box,subtype:'Link'}]}),null);
 const styles=ordinaryUnderlineTargetStyles({ink:'#000000',bold:false,italic:false},[],bound,target);assert.deepEqual(styles.filter(r=>r.underlineOffset!==undefined).map(r=>target.slice(r.start,r.end)),['HT4536D','HT4754']);
});

test('shared authored mark refusal reports exact owner and closed first physical reason without changing authority',async()=>{
 const {proveOrdinarySharedAuthoredMarkDelta}=await import('../src/ordinary-authored-inline-underline.mjs');
 const {ordinaryAuthoredOwnerRefusalStage,isRetainedPhysicalStage}=await import('../src/ordinary-source-stage-diagnostic.mjs');
 const {ordinaryVisualStageEvidence,appendOrdinaryVisualStageEvidence}=await import('../src/ordinary-visual-completion.mjs');
 const f=fixture({code:'HT4790',source:'Use HT4790',target:'使用 HT4790'});
 const marks=bindOrdinaryAuthoredUnderline(f);assert.equal(marks?.length,1);
 const w=3,h=3,markFree=new Uint8ClampedArray(w*h*4).fill(255),noText=markFree.slice(),pixel=(1*w+1)*4;
 noText.set([0,112,192,255],pixel);
 const seen=[],args={marks,project:()=>[1,1,2,2],mounted:noText.slice(),host:noText.slice(),noText,markFree,width:w,height:h,supports:[[0,0,3,3]],blocked:()=>false,retainedVector:()=>false,foreignTextBlocked:()=>false,current:()=>true,onRefusal:r=>seen.push(r)};
 assert.ok(proveOrdinarySharedAuthoredMarkDelta(args));assert.deepEqual(seen,[]);
 for(const [reason,change] of [['foreign-text',{foreignTextBlocked:()=>true}],['retained-vector',{retainedVector:()=>true}],['blocked',{blocked:()=>true}],['host-current',{host:markFree}],['mark-coverage',{noText:markFree}]]){
  seen.length=0;assert.equal(proveOrdinarySharedAuthoredMarkDelta({...args,...change}),null);assert.deepEqual(seen,[reason]);
  const stage=ordinaryAuthoredOwnerRefusalStage(7,'mark-delta-'+reason);assert.ok(isRetainedPhysicalStage(stage));const entries=[];appendOrdinaryVisualStageEvidence(entries,ordinaryVisualStageEvidence({stage},12));assert.deepEqual(entries,[{stage,elapsedMs:12}]);
 }
 assert.equal(ordinaryAuthoredOwnerRefusalStage(7,'raw private text'),null);assert.equal(ordinaryAuthoredOwnerRefusalStage(-1,'show-match'),null);
});

test('Unity3 actual retained endpoint colors require exact paired source omission, not a relaxed RGB rule',async()=>{
 const {renderOrdinarySharedAuthoredMarkPlane,proveOrdinarySharedAuthoredMarkDelta,readOrdinarySharedAuthoredMarkVacancy}=await import('../src/ordinary-authored-inline-underline.mjs');
 const {reviewedSingletonSelectedRawSHAs}=await import('../src/pdf-native-scoped-omission.mjs');
 const {quantizedOrdinaryAuthoredInk}=await import('../src/ordinary-selected-source-delta.mjs');
 const f=fixture({code:'HT4790',source:'Use HT4790',target:'使用 HT4790'}),marks=bindOrdinaryAuthoredUnderline(f);
 const groups=[[1]],hashes=reviewedSingletonSelectedRawSHAs(f.list,OPS,groups),display={...structuredClone(f.list),lastChunk:true};
 const w=5,h=3,box={L:0,T:0,R:w,B:h},viewport={width:w,height:h},paper=new Uint8ClampedArray(w*h*4).fill(255);
 // Actual retained Unity3 original mark endpoints (same original PNG SHA
 // c310e46b13bb70df865a9728fcee7377079402bdc2bca88657c373c156b45ce3).
 const samples=[[46,137,203,255],[232,242,250,255],[23,124,197,255]];
 assert.ok(samples.every(p=>!quantizedOrdinaryAuthoredInk(p,[255,255,255,255],[0,112,192])));
 const painted=paper.slice();samples.forEach((p,i)=>painted.set(p,((1*w)+i+1)*4));
 let valid=true,finished=true,foreignInk=false;
 const current=()=>valid;
 const page={pageNumber:1,objs:{},commonObjs:{},render(params){
  const pass=display.fnArray.map((_,i)=>params.operationsFilter(i,display));
  params.canvas.pixels.set(pass[3]?painted:paper);
  if(pass[1]&&foreignInk)params.canvas.pixels.set([0,0,0,255],((1*w)+2)*4);
  return {promise:Promise.resolve(),_internalRenderTask:{running:!finished,cancelled:false,graphicsReady:true,_pageIndex:0,objs:this.objs,commonObjs:this.commonObjs,params,_operationsFilter:params.operationsFilter,operatorList:display,operatorListIdx:display.fnArray.length}};
 }};
 const render=async(omitMark,other={})=>{
  const canvas={width:w,height:h,pixels:paper.slice()},context={canvas,getImageData:()=>({data:canvas.pixels.slice()})};
  const pixels=await renderOrdinarySharedAuthoredMarkPlane({marks,page,list:f.list,OPS,groups,hashes,canvas,context,viewport,box,omitMark,current,...other});
  return {pixels,canvas};
 };
 const n=await render(false),m=await render(true);assert.ok(n.pixels&&m.pixels);
 const args={marks,project:()=>[1,1,4,2],mounted:painted.slice(),host:painted.slice(),noText:n.pixels,markFree:m.pixels,width:w,height:h,supports:[[0,0,w,h]],blocked:()=>false,retainedVector:()=>false,foreignTextBlocked:()=>false,current};
 assert.equal(proveOrdinarySharedAuthoredMarkDelta({...args,noText:n.pixels.slice()}),null,'unbranded same bytes may not relax color proof');
 const proof=proveOrdinarySharedAuthoredMarkDelta(args);assert.ok(proof);assert.deepEqual(proof.counts,[3]);assert.equal(proof.paintAuthority,false);assert.equal(proof.saveAuthority,false);
 assert.equal(proveOrdinarySharedAuthoredMarkDelta({...args,marks:[...marks]}),null,'different owner list cannot borrow paired proof');
 assert.equal(proveOrdinarySharedAuthoredMarkDelta({...args,host:paper}),null);
 assert.equal(proveOrdinarySharedAuthoredMarkDelta({...args,mounted:paper}),null);
 assert.equal(proveOrdinarySharedAuthoredMarkDelta({...args,blocked:()=>true}),null);
 assert.equal(proveOrdinarySharedAuthoredMarkDelta({...args,foreignTextBlocked:()=>true}),null);
 assert.equal(proveOrdinarySharedAuthoredMarkDelta({...args,retainedVector:()=>true}),null);
 // R10 actual owner7 now refuses the nominal foreign envelope. An exact
 // independent source omission retaining all text distinguishes actual
 // visible foreign ink from a conservative raw rectangle's empty edge.
 // Actual retained source metadata SHA112da321... owner8 raw111 upper
 // envelope y514.2; owner7 HT1748/HT1790 marks begin y514.5. They are
 // physically disjoint in source space but project into the same raster
 // row at actual R10 viewport 928×1200. Do not confuse this with visible ink.
 const projectActual=([L,T,R,B])=>[Math.floor(L*1200/792),Math.floor((792-B)*1200/792),Math.ceil(R*1200/792),Math.ceil((792-T)*1200/792)];
 const actualNeighbor=projectActual([209.04,501,557.916,514.2]);
 assert.deepEqual(actualNeighbor,[316,420,846,441]);
 for(const authored of [[417.6000061035156,514.5,464.70001220703125,515.7000122070312],[510.8999938964844,514.5,558,515.7000122070312]]){
  assert.ok(authored[1]>514.2);const p=projectActual(authored);assert.equal(p[3],421);assert.ok(p[0]<actualNeighbor[2]&&p[2]>actualNeighbor[0]&&p[3]>actualNeighbor[1]);
 }
 const full=await render(true,{preserveText:true}),foreign=(x,y)=>y===1&&x===2;
 const overlaps={...args,blocked:foreign,foreignTextBlocked:foreign,hardBlocked:()=>false,fullTextMarkFree:full.pixels};
 assert.equal(proveOrdinarySharedAuthoredMarkDelta({...overlaps,fullTextMarkFree:undefined}),null);
 const resolved=proveOrdinarySharedAuthoredMarkDelta(overlaps);assert.ok(resolved);
 const admission={mounted:args.mounted,clean:args.markFree,host:args.host,width:w,height:h};
 const vacant=readOrdinarySharedAuthoredMarkVacancy(resolved,admission);assert.ok(vacant(2,1));assert.equal(vacant(1,1),false);
 assert.equal(readOrdinarySharedAuthoredMarkVacancy({...resolved},admission),null);
 const {projectOrdinarySharedSelectedClean,mergeCurrentOrdinarySelectedSource}=await import('../src/pdf-local-multiline-preview.mjs'),{matchOwnedSharedShowLine}=await import('../src/native-shared-show-owner-source.mjs'),{default:sharedFixture}=await import('./fixtures/native-shared-show-owner-source-current.json',{with:{type:'json'}});
 const raw=structuredClone(sharedFixture.cases[0]),token=matchOwnedSharedShowLine(raw.rows,raw.scope,raw.box,raw.raw,raw.indices,current);assert.ok(token?.current());
 const input={mounted:args.mounted,clean:args.markFree,host:args.host,width:w,height:h,supports:resolved.supports,selectedShows:resolved.runs,foreign:[[2,1,3,2]],sharedSourceOwners:[token]};
 assert.equal(projectOrdinarySharedSelectedClean(input),null);
 assert.equal(projectOrdinarySharedSelectedClean({...input,sourceMarkProof:{...resolved}}),null);
 const isolated=projectOrdinarySharedSelectedClean({...input,sourceMarkProof:resolved});assert.deepEqual(isolated,paper);
 const cleared=mergeCurrentOrdinarySelectedSource({...input,localOriginal:input.mounted,clean:isolated,blocked:(x,y)=>foreign(x,y)&&!vacant(x,y)});assert.deepEqual(cleared.pixels,paper);
 assert.equal(proveOrdinarySharedAuthoredMarkDelta({...overlaps,hardBlocked:foreign}),null);
 foreignInk=true;const visible=await render(true,{preserveText:true});assert.equal(proveOrdinarySharedAuthoredMarkDelta({...overlaps,fullTextMarkFree:visible.pixels}),null);foreignInk=false;
 assert.equal(proveOrdinarySharedAuthoredMarkDelta({...overlaps,fullTextMarkFree:full.pixels.slice()}),null);
 finished=false;assert.equal((await render(true)).pixels,null);finished=true;
 n.canvas.pixels.set([1,2,3,255],24);assert.equal(proveOrdinarySharedAuthoredMarkDelta(args),null,'changed original plane invalidates actual task witness');
 valid=false;assert.equal(proveOrdinarySharedAuthoredMarkDelta(args),null);
});


test('full selected SHOW counterfactual preserves only independently unchanged native text and protects its cells',async()=>{
 const {renderOrdinarySharedAuthoredMarkPlane,proveOrdinarySharedAuthoredMarkDelta,readOrdinarySharedRetainedText}=await import('../src/ordinary-authored-inline-underline.mjs');
 const {projectOrdinarySharedSelectedClean,readOrdinarySharedRetainedCells}=await import('../src/pdf-local-multiline-preview.mjs');
 const {reviewedSingletonSelectedRawSHAs}=await import('../src/pdf-native-scoped-omission.mjs'),{matchOwnedSharedShowLine}=await import('../src/native-shared-show-owner-source.mjs'),{default:fixtureData}=await import('./fixtures/native-shared-show-owner-source-current.json',{with:{type:'json'}});
 const f=fixture(),marks=bindOrdinaryAuthoredUnderline(f),groups=[[1]],hashes=reviewedSingletonSelectedRawSHAs(f.list,OPS,groups),display={...structuredClone(f.list),lastChunk:true};
 // Independent foreign SHOW follows the exact authored decoration before the
 // end of the rendered list; selected SHOW is the original index 1.
 f.list.fnArray.push(OPS.showText);f.list.argsArray.push([[{unicode:'X'}]]);display.fnArray.push(OPS.showText);display.argsArray.push([[{unicode:'X'}]]);
 const w=8,h=4,box={L:0,T:0,R:w,B:h},viewport={width:w,height:h},paper=new Uint8ClampedArray(w*h*4).fill(255),stamp=(a,x,y,rgb)=>a.set([...rgb,255],(y*w+x)*4);
 let valid=true;const current=()=>valid;
 const page={pageNumber:1,objs:{},commonObjs:{},render(params){
  params.canvas.pixels.set(paper);let textAdvance=0;
  for(let i=0;i<display.fnArray.length;i++){
   if(!params.operationsFilter(i,display))continue;
   if(i===1){textAdvance++;if(params.canvas.context.globalAlpha!==0){stamp(params.canvas.pixels,3,1,[0,0,0]);stamp(params.canvas.pixels,6,1,[0,0,0]);}}
   if(i===3)stamp(params.canvas.pixels,3,2,[0,112,192]);
   if(i===6&&params.canvas.context.globalAlpha!==0)stamp(params.canvas.pixels,textAdvance,1,[0,0,0]);
  }
  return {promise:Promise.resolve(),_internalRenderTask:{running:false,cancelled:false,graphicsReady:true,_pageIndex:0,objs:this.objs,commonObjs:this.commonObjs,params,_operationsFilter:params.operationsFilter,operatorList:display,operatorListIdx:display.fnArray.length}};
 }};
 const render=async(omitMark,preserveText=false,omitSelectedShows=false)=>{
  const canvas={width:w,height:h,pixels:paper.slice()},context={canvas,globalAlpha:1,getImageData:()=>({data:canvas.pixels.slice()})};canvas.context=context;
  return {canvas,pixels:await renderOrdinarySharedAuthoredMarkPlane({marks,page,list:f.list,OPS,groups,hashes,canvas,context,viewport,box,omitMark,preserveText,omitSelectedShows,current})};
 };
 const noText=await render(false),clean=await render(true),full=await render(true,true),counter=await render(true,true,true);assert.ok(counter.pixels);
 const mounted=full.pixels.slice();stamp(mounted,3,2,[0,112,192]);const host=mounted.slice();
 const supports=[[0,0,w,h]],proof=proveOrdinarySharedAuthoredMarkDelta({marks,project:()=>[3,2,4,3],mounted,host,noText:noText.pixels,markFree:clean.pixels,width:w,height:h,supports,blocked:()=>false,retainedVector:()=>false,foreignTextBlocked:()=>false,hardBlocked:()=>false,fullTextMarkFree:full.pixels,current});assert.ok(proof);
 const raw=structuredClone(fixtureData.cases[0]),token=matchOwnedSharedShowLine(raw.rows,raw.scope,raw.box,raw.raw,raw.indices,current);assert.ok(token?.current());
 const base={mounted,clean:clean.pixels,host,width:w,height:h,supports,selectedShows:[[3,1,4,2],[3,2,4,3],[6,1,7,2]],sharedSourceOwners:[token],sourceMarkProof:proof};
 assert.equal(projectOrdinarySharedSelectedClean(base),null,'old path holds the foreign retained cell');
 const opts={...base,selectedFullShowOmitted:counter.pixels},out=projectOrdinarySharedSelectedClean(opts);assert.ok(out);assert.deepEqual(out.subarray((1*w+1)*4,(1*w+1)*4+4),mounted.subarray((1*w+1)*4,(1*w+1)*4+4));
 assert.equal(out[(1*w+3)*4],255);assert.equal(out[(1*w+6)*4],255);
 const retained=readOrdinarySharedRetainedCells(out);assert.equal(retained(1,1),true);assert.equal(retained(3,1),false);
 assert.equal(readOrdinarySharedRetainedCells(out.slice()),null);
 assert.equal(projectOrdinarySharedSelectedClean({...opts,selectedFullShowOmitted:counter.pixels.slice()}),null);
 assert.equal(projectOrdinarySharedSelectedClean({...opts,selectedShows:[[3,1,4,2],[3,2,4,3]]}),null,'actual selected ink outside nominal scope cannot be retained');
 assert.ok(readOrdinarySharedRetainedText(proof,{mounted,clean:clean.pixels,host,width:w,height:h,selectedFullShowOmitted:counter.pixels}));
 assert.equal(readOrdinarySharedRetainedText(proof,{mounted,clean:clean.pixels,host,width:w,height:h,selectedFullShowOmitted:full.pixels}),null);
 // The actual foreign native envelope overlaps an apparent selected SHOW
 // support, but the independently omitted full selected SHOW proves its
 // visible nonselected ink is unchanged. This must be retained, not erased.
 const overlap={...opts,selectedShows:[[1,1,4,2],[3,2,4,3],[6,1,7,2]],foreign:[[1,1,2,2]]};
 assert.equal(projectOrdinarySharedSelectedClean({...overlap,selectedFullShowOmitted:undefined}),null);
 const preserved=projectOrdinarySharedSelectedClean(overlap);assert.ok(preserved);assert.deepEqual(preserved.subarray((1*w+1)*4,(1*w+1)*4+4),mounted.subarray((1*w+1)*4,(1*w+1)*4+4));assert.equal(readOrdinarySharedRetainedCells(preserved)(1,1),true);
 assert.equal(projectOrdinarySharedSelectedClean({...overlap,foreign:[[3,1,4,2]]}),null,'actual selected ink under a truly protected envelope cannot be erased');
 const changedHost=host.slice();changedHost[(1*w+1)*4]=99;assert.equal(projectOrdinarySharedSelectedClean({...overlap,host:changedHost}),null,'changed host cannot claim retained source via old proof');
 const liveRoute=await (await import('node:fs/promises')).readFile(new URL('../src/pdf-local-multiline-preview.mjs',import.meta.url),'utf8');assert.match(liveRoute,/\['selected-delta','foreign-current'\]\.includes\(projectionRefusal\)&&renderSelectedFullShowOmission/u);

 counter.canvas.pixels[(1*w+1)*4]=255;assert.equal(projectOrdinarySharedSelectedClean(opts),null,'changed independent proof invalidates retention');
 valid=false;assert.equal(projectOrdinarySharedSelectedClean(opts),null);
});

test('actual Fo03 p8 recorded selected SHOW327 fringe on retained white vector backing is not foreign vector ink',async()=>{
 const {ordinaryRecordedVectorFringePixel}=await import('../src/ordinary-authored-inline-underline.mjs');
 const clean=[255,255,255,255],ink=[0,0,0];
 for(const shade of [252,235,233,254]){
  const original=[shade,shade,shade,255],input={original,mounted:original.slice(),clean,host:original.slice(),ink};
  assert.equal(ordinaryRecordedVectorFringePixel(input),true);
  for(const q of [{clean:[0,0,0,255]},{host:[0,0,0,255]},{original:[0,80,160,255]},{mounted:[0,80,160,255],host:[0,80,160,255]},{clean:[255,255,255,0]},{ink:[255,0,0]}])assert.equal(ordinaryRecordedVectorFringePixel({...input,...q}),false);
 }
});
