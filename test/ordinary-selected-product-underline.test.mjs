import test from 'node:test';
import assert from 'node:assert/strict';
import {OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {bindOrdinarySelectedProductUnderlines,bindOrdinarySelectedProductUnderlineDisplay,mergeOrdinarySelectedProductUnderlineStyles,clearOrdinarySelectedProductUnderline} from '../src/ordinary-selected-product-underline.mjs';
import witness from './fo18-signed-native-advance-source.json' with {type:'json'};
// Exact Fo18p5 original metadata from source edition 5964…: selected logical
// SHOW784 blue HT5790S and two independent transformed authored rectangles.
// Neither original PDF annotation dictionary nor PDF.js contains a Link.
const stroke=[262.3800048828125,103.44000244140625,310.3800048828125,104.22000122070312];
const [l,b,r,t]=stroke,shape=[OPS.fill,[new Float32Array([0,l,b,1,r,b,1,r,t,1,l,t,4])],new Float32Array(stroke)];
const code='HT5790S',ink='#0070c0',source='Ensure to wipe down all spare parts placed back into the TxZ® Chamber using addition I al PA dampened HT5790S MiraWIPES®',target='務必擦拭所有放回 TxZ® 腔室內的備用零件，使用 額外以 IPA 沾濕的 HT5790S MiraWIPES® 高纖無塵布。';
function fixture(){
 const fnArray=Array(840),argsArray=Array(840),add=(i,op,args)=>{fnArray[i]=op;argsArray[i]=args;};
 add(780,OPS.setFillRGBColor,[ink]);add(784,OPS.showText,[[...code].map(unicode=>({unicode}))]);add(785,OPS.setFillRGBColor,['#000000']);
 add(831,OPS.save,[]);add(832,OPS.transform,[0.0761719,0,0,1,294.9888916,-1.0904541]);add(833,OPS.constructPath,shape);add(834,OPS.restore,[]);
 add(835,OPS.save,[]);add(836,OPS.transform,[0.9902954,0,0,1,59.0639801,-1.0904541]);add(837,OPS.setFillRGBColor,[ink]);add(838,OPS.constructPath,shape);add(839,OPS.restore,[]);
 const native=[{kind:'vector',index:833,scope:[313.97,101.34,319.64,104.13]},{kind:'vector',index:838,scope:[317.89,101.34,367.44,104.13]}];
 return {list:{fnArray,argsArray},OPS,trace:{out:witness.traceOut},selectedShows:[784],source,target,annotations:[],native};
}
test('actual selected Fo18p5 transformed authored blue SKU underline binds only selected logical SHOW, never black neighbor or fabricated URI',()=>{
 assert.equal(witness.edition,'5964baa3d9536310530967c455013af7833e6d3edd608b4b9112623cdd044931');
 const f=fixture(),got=bindOrdinarySelectedProductUnderlines(f);assert.equal(got?.length,1);const q=got[0];
 assert.equal(q.index,838);assert.equal(q.show,784);assert.equal(q.code,code);assert.equal(q.ink,ink);assert.deepEqual(q.sourceBox,[318.89769198742675,102.34954834140625,366.43187118742674,103.12954712070312]);assert.equal(q.linkUrl,undefined);
 assert.equal(bindOrdinarySelectedProductUnderlineDisplay(q,f.list,OPS,[784]),838);assert.equal(bindOrdinarySelectedProductUnderlineDisplay(q,f.list,OPS,[783]),null);
 assert.deepEqual(bindOrdinarySelectedProductUnderlines({...f,selectedShows:[]}),[]);
 assert.equal(bindOrdinarySelectedProductUnderlines({...f,target:target.replace(code,'HT5791S')}),null);
 assert.equal(bindOrdinarySelectedProductUnderlines({...f,annotations:[{rect:[318,101,367,115]}]}),null);
 assert.equal(bindOrdinarySelectedProductUnderlines({...f,native:[...f.native,{kind:'vector',index:99,scope:[318,102,367,103]}]}),null);
 const styles=mergeOrdinarySelectedProductUnderlineStyles([{start:0,end:target.length,bold:true,italic:false,ink:'#000000'}],{bold:false,italic:false,ink:'#000000'},got);
 assert.equal(styles.length,3);assert.equal(styles[1].ink,ink);assert.equal(styles[1].bold,true);assert.equal(target.slice(styles[1].start,styles[1].end),code);assert.ok(styles[1].underlineThickness>0&&styles[1].underlineOffset>0);
});
test('actual source color omission crop clears only exact authored blue stroke after independent white backing; adjacent black ink retained',()=>{
 const f=fixture(),binding=bindOrdinarySelectedProductUnderlines(f)[0],w=7,h=4,original=new Uint8ClampedArray(w*h*4).fill(255);
 const black=(w+0)*4,blue=(w+2)*4;original.set([0,0,0,255],black);original.set([0,112,192,255],blue);const clean=original.slice();clean.set([255,255,255,255],blue);
 const args={binding,original,prior:original.slice(),base:original.slice(),clean,width:w,height:h,L:0,T:0,project:()=>[1,1,5,3],blocked:()=>false,current:()=>true};
 assert.deepEqual(clearOrdinarySelectedProductUnderline(args)?.offsets,[blue]);assert.equal(clearOrdinarySelectedProductUnderline({...args,blocked:()=>true}),null);assert.equal(clearOrdinarySelectedProductUnderline({...args,prior:clean.slice()}),null);
 const bad=clean.slice();bad.set([0,0,0,255],blue);assert.equal(clearOrdinarySelectedProductUnderline({...args,clean:bad}),null);
});
test('actual whole-source omission and existing measured target reflow share exact underline, without approving an arbitrary link or preserving wrong detached stroke',async()=>{
 const {readFile}=await import('node:fs/promises'),{ordinaryVisualStageEvidence}=await import('../src/ordinary-visual-completion.mjs');
 const s=await readFile(new URL('../src/ordinary-recovered-group-preview.mjs',import.meta.url),'utf8');
 assert.match(s,/bindOrdinarySelectedProductUnderlines\(\{list:a\.list,OPS,trace,selectedShows:proof\.selectedShows/u);
 assert.match(s,/legacyUnderlines\.map\(x=>bindOrdinarySelectedProductUnderlineDisplay/u);
 assert.match(s,/bindOrdinaryAuthoredUnderlineDisplay\(authoredUnderlines,groups,binding,list,OPS\)/u);
 assert.match(s,/bindOrdinaryWholeAuthoredUnderlines/u);
 assert.match(s,/productOmitted\.size!==productUnderlines\.length/u);
 assert.match(s,/sourceMarkPixels=\{original:original\.data,prior:prior\.data,base,clean:cleaned/u);
 assert.match(s,/legacyUnderlines\.map\(binding=>clearOrdinarySelectedProductUnderline\(\{\.\.\.sourceMarkPixels,binding\}/u);
 assert.match(s,/authoredUnderlines\.map\(binding=>clearOrdinaryAuthoredGroupUnderline\(\{\.\.\.sourceMarkPixels,binding,shows:authoredShows\}/u);
 assert.match(s,/ordinaryUnderlineTargetStyles\(proof\.stylePlan\.baseStyle,existingStyles,productUnderlines,proof\.target\):mergeOrdinarySelectedProductUnderlineStyles/u);
 assert.deepEqual(ordinaryVisualStageEvidence({stage:'complete-supplement-product-underline-source-pixels-held'},17),{stage:'complete-supplement-product-underline-source-pixels-held',elapsedMs:17});
});
test('actual Fo18p5 source right fractional vector edge uses two separately quantized premultiplied contributions, never interior or foreign',()=>{
 // Exact original 7a3e3906… at x555,y1044 is RGBA 204/226/243/255;
 // interior x484..554 is 0/112/192; x482 belongs to separate black path.
 const binding=bindOrdinarySelectedProductUnderlines(fixture())[0],L=482,T=1043,w=75,h=2;
 const exact=[483.1783211930708,1043.743110423177,555.1998048294345,1044.924926755445],project=()=>[483,1043,556,1045],projectExact=()=>exact;
 const original=new Uint8ClampedArray(w*h*4).fill(255),at=(x,y)=>((y-T)*w+x-L)*4,edge=at(555,1044),inside=at(500,1044),black=at(482,1044);
 original.set([73,73,73,255],black);original.set([205,205,205,255],at(482,1043));
 const sourceRows=[[1043,[202,225,242,255],[191,219,239,255],[242,248,252,255]],[1044,[45,137,203,255],[0,112,192,255],[204,226,243,255]]],offsets=[];
 for(const [y,left,fill,right] of sourceRows)for(let x=483;x<=555;x++){const k=at(x,y);original.set(x===483?left:x===555?right:fill,k);offsets.push(k);}
 const clean=original.slice();for(const k of offsets)clean.set([255,255,255,255],k);
 const args={binding,original,prior:original.slice(),base:original.slice(),clean,width:w,height:h,L,T,project,projectExact,blocked:()=>false,current:()=>true};
 assert.equal(offsets.length,146);assert.deepEqual(clearOrdinarySelectedProductUnderline(args)?.offsets,offsets);
 const wrong=original.slice();wrong.set([204,226,243,255],inside);assert.equal(clearOrdinarySelectedProductUnderline({...args,original:wrong,prior:wrong.slice(),base:wrong.slice()}),null);
 const red=original.slice();red.set([204,243,226,255],edge);assert.equal(clearOrdinarySelectedProductUnderline({...args,original:red,prior:red.slice(),base:red.slice()}),null);
 assert.equal(clearOrdinarySelectedProductUnderline({...args,blocked:(x,y)=>x===555&&y===1044}),null);
 const differentClean=clean.slice();differentClean.set([255,254,255,255],edge);assert.equal(clearOrdinarySelectedProductUnderline({...args,clean:differentClean}),null);
});

test('same whole-source omission clears an independently authenticated yellow semantic mark without overwriting its authored background',()=>{
 const w=8,h=4,base=new Uint8ClampedArray(w*h*4),paper=[255,255,0,255];for(let i=0;i<base.length;i+=4)base.set(paper,i);const original=base.slice(),clean=base.slice(),q=[2,1,6,2],ink=[0,112,192,255];for(let x=q[0];x<q[2];x++)original.set(ink,(q[1]*w+x)*4);
 const binding={sourceBox:q,ink:'#0070c0',backdrop:'#ffff00'},args={binding,original,prior:original.slice(),base:original.slice(),clean,width:w,height:h,L:0,T:0,project:x=>x,projectExact:x=>x,blocked:()=>false,current:()=>true};
 const p=clearOrdinarySelectedProductUnderline(args);assert.equal(p?.removed,4);
 assert.equal(clearOrdinarySelectedProductUnderline({...args,binding:{...binding,backdrop:'#ffffff'}}),null);
 assert.equal(clearOrdinarySelectedProductUnderline({...args,blocked:(x,y)=>x===3&&y===1}),null);
});
