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
