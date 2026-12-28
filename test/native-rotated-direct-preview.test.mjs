import test from 'node:test';
import assert from 'node:assert/strict';
import {verifyRotatedDirectDelta,prepareRotatedNativeDirectPreview,rotatedDirectTargetFits,captureRotatedDirectFrameCurrent,bindRotatedTargetTile,readRotatedVectorProtection} from '../src/native-rotated-direct-preview.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {bindNativeItemOwnershipDocument,nativeOrientedSingleLineRawSourceMatches,nativeItemOwnershipForPage} from '../src/native-item-ownership.mjs';
const width=20,height=20,r=[2,2,12,12],regions=[r],clean=new Uint8Array(width*height*4).fill(255),original=clean.slice(),target=clean.slice();
function pixel(a,x,y,v=0){const i=(y*width+x)*4;a.fill(v,i,i+3);}
for(let y=3;y<8;y++)for(let x=3;x<8;x++){pixel(original,x,y);pixel(target,x+1,y+1);}
const args={original,clean,target,width,height,regions};
test('rotated full frame actual source and target delta requires no foreign or protected changes',()=>{
 assert.equal(verifyRotatedDirectDelta(args),true);
 const wrong=target.slice();pixel(wrong,15,15);assert.equal(verifyRotatedDirectDelta({...args,target:wrong}),false);
 assert.equal(verifyRotatedDirectDelta({...args,protectedBoxes:[[7,7,15,15]]}),false);
 assert.equal(verifyRotatedDirectDelta({...args,regions:[r,r.slice()]}),false);
 const dirty=clean.slice();pixel(dirty,4,4);assert.equal(verifyRotatedDirectDelta({...args,clean:dirty}),false);
 assert.equal(verifyRotatedDirectDelta({...args,target:clean}),false);
 const malformed=target.slice();malformed[(4*width+4)*4]=1;assert.equal(verifyRotatedDirectDelta({...args,target:malformed}),false);
});
test('unsupported rotation and unbranded source are held before any native renderer',async()=>{
 let calls=0;const section={p:1,view:{rotation:180},units:[]},doc={sections:[section]},page={pageNumber:1,rotate:180,getTextContent(){calls++;throw Error('held');}};
 const c=()=>({width:0,height:0});assert.equal(await prepareRotatedNativeDirectPreview({doc,section,page,OPS:{},before:c(),after:c(),createCanvas:c,current:()=>true}),null);
 section.view.rotation=90;page.rotate=90;assert.equal(await prepareRotatedNativeDirectPreview({doc,section,page,OPS:{},before:c(),after:c(),createCanvas:c,current:()=>true}),null);assert.equal(calls,0);
});

test('source-only actual oriented extraction binds identical raw line across PDF.js font aliases and rejects foreign native material',async()=>{
 const item={str:'Before',dir:'ltr',fontName:'g_d0_f1',transform:[0,10,-10,0,50,100],width:30,height:10,hasEOL:true},raw={items:[item]};
 const view={rotation:90,transform:[0,1,1,0,0,0],width:800,height:600,viewBox:[0,0,600,800]};
 const {section}=await extractNativePdfPageText({pg:{rotate:90},raw,view,p:1,OPS:{}}),doc={sections:[section],fileDigest:'a'.repeat(64)};
 doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(doc.sections,doc.fileDigest);
 assert.equal(nativeItemOwnershipForPage(section).rows[0].role,'native-oriented-extraction-source-items-only');
 const alias={...item,fontName:'g_d1_f5',transform:item.transform.slice()};
 assert.equal(nativeOrientedSingleLineRawSourceMatches(doc,1,0,[alias]),true);
 assert.equal(nativeOrientedSingleLineRawSourceMatches(doc,1,0,[{...alias,width:31}]),false);
 assert.equal(nativeOrientedSingleLineRawSourceMatches(doc,1,0,[{...alias,str:'After'}]),false);
 assert.equal(nativeOrientedSingleLineRawSourceMatches(doc,1,0,[{...alias,transform:[0,10,-10,0,51,100]}]),false);
 raw.items[0]={...item}; assert.equal(nativeOrientedSingleLineRawSourceMatches(doc,1,0,[alias]),false);
});

test('actual target bearings cannot clip while width and vertical metrics appear valid',()=>{
 const metrics={width:20,actualBoundingBoxLeft:0,actualBoundingBoxRight:20,actualBoundingBoxAscent:7,actualBoundingBoxDescent:3};
 assert.equal(rotatedDirectTargetFits(metrics,40,24),true);
 assert.equal(rotatedDirectTargetFits({...metrics,actualBoundingBoxLeft:5},40,24),false);
 assert.equal(rotatedDirectTargetFits({...metrics,actualBoundingBoxRight:40},40,24),false);
 assert.equal(rotatedDirectTargetFits({...metrics,actualBoundingBoxAscent:13},40,24),false);
 assert.equal(rotatedDirectTargetFits({...metrics,actualBoundingBoxLeft:NaN},40,24),false);
});

test('last external generation callback cannot change host pixels after proof, observed restore cannot revive',()=>{
 const before=original.slice(),after=target.slice();let change=false;
 const current=captureRotatedDirectFrameCurrent({current:()=>{if(change)pixel(after,15,15);return true;},readBefore:()=>before.slice(),readAfter:()=>after.slice(),original,expected:target,dimensions:()=>true});
 assert.equal(current(),true);change=true;assert.equal(current(),false);
 change=false;after.set(target);assert.equal(current(),false);
});

test('independently assembled target is not recaptured from a mutated previously proved tile',()=>{
 const expected=clean.slice(),tile=new Uint8Array((r[2]-r[0])*(r[3]-r[1])*4).fill(255);
 for(let y=0;y<r[3]-r[1];y++)for(let x=0;x<r[2]-r[0];x++)if(x>=2&&x<7&&y>=2&&y<7)tile.fill(0,(y*(r[2]-r[0])+x)*4,(y*(r[2]-r[0])+x)*4+3);
 assert.equal(bindRotatedTargetTile(expected,width,height,r,tile),true);assert.deepEqual(expected,target);
 const mutated=target.slice();pixel(mutated,8,8,100);assert.equal(verifyRotatedDirectDelta({...args,target:mutated}),true);assert.notDeepEqual(mutated,expected);
 assert.equal(bindRotatedTargetTile(expected,width,height,r,tile.slice(1)),false);
});
test('true overlapping rotated painters require a private optical plan, neutral clips stay raw, direct/unknown painters held',()=>{
 const OPS={save:1,restore:2,transform:3,constructPath:4,fill:5,stroke:6,clip:7,eoClip:8,endPath:9,setLineWidth:10,setMiterLimit:11},view=[0,0,40,40],viewport={width:40,height:40,scale:1,rotation:90,viewBox:view,transform:[1,0,0,1,0,0],convertToViewportPoint:(x,y)=>[x,y]};
 const path=(l,b,r,t)=>[[0,l,b,1,r,b,1,r,t,1,l,t,4]],list={fnArray:[OPS.clip,OPS.constructPath,OPS.constructPath,OPS.constructPath],argsArray:[null,[OPS.endPath,path(1,1,38,38),[1,1,38,38]],[OPS.fill,path(6,6,8,8),[6,6,8,8]],[OPS.fill,path(26,26,28,28),[26,26,28,28]]]};
 const args={list,OPS,view,viewport,regions:[[4,4,11,11]],current:()=>true},proof=readRotatedVectorProtection(args);
 assert.ok(proof?.plan);assert.deepEqual(proof.indices,[2]);assert.equal(proof.allBoxes.length,2);assert.equal(proof.disjointBoxes.length,1);
 const direct={fnArray:[...list.fnArray,OPS.stroke],argsArray:[...list.argsArray,null]};assert.equal(readRotatedVectorProtection({...args,list:direct}),null);
 const unknown={fnArray:list.fnArray.slice(),argsArray:list.argsArray.slice()};unknown.argsArray[1]=[99,path(1,1,38,38),[1,1,38,38]];assert.equal(readRotatedVectorProtection({...args,list:unknown}),null);
});
