import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
// Extract the actual local predicate so pure negatives do not need a browser.
export async function readActualGenericLocalPixels(){
 const s=await readFile(new URL('../src/native-generic-target-tile.mjs',import.meta.url),'utf8'),a=s.indexOf('export function verifyGenericNativeTilePixelOwnership('),b=s.indexOf('// Exact full single-line target',a);
 assert.ok(a>=0&&b>a);
 const rgba=v=>v instanceof Uint8ClampedArray&&Object.getPrototypeOf(v)===Uint8ClampedArray.prototype&&!v.buffer.resizable,
 sameRGBA=(a,b)=>rgba(a)&&rgba(b)&&a.length===b.length&&a.every((v,i)=>v===b[i]),
 white=(p,i)=>p[i]===255&&p[i+1]===255&&p[i+2]===255&&p[i+3]===255;
 return new Function('rgba','sameRGBA','white','reviewedGenericNativeTileScale',s.slice(a,b).replace(/^export /gmu,'')+'return verifyGenericNativeTilePixelOwnership;')(rgba,sameRGBA,white,2.5);
}
test('only exact one right padding column can be provisional, target and other exterior remain strict',async()=>{
 const check=await readActualGenericLocalPixels(),w=8,h=8,box={w:2.8},geometry={bounds:[0,0,3.2,3.2],allowed:[0,0,2.8,3.2]};
 const planes=()=>{const clean=new Uint8ClampedArray(w*h*4).fill(255),source=clean.slice(),target=clean.slice(),ink=(p,x,y)=>{const i=(y*w+x)*4;p[i]=p[i+1]=p[i+2]=0;};for(let y=1;y<=5;y++)for(let x=1;x<=5;x++){ink(source,x,y);ink(target,x,y);}for(let y=1;y<=3;y++)ink(source,7,y);return {source,clean,target,ink};};
 const run=(p,{fringe=null,g=geometry,width=w}={})=>{const reasons=[],ok=check(p.source,p.clean,p.target,p.target.slice(),width,h,box,g,true,r=>{reasons.push(r);return false;},fringe);return {ok,reasons};};
 let p=planes(),fringe={count:0};assert.deepEqual(run(p),{ok:false,reasons:['source-exterior']});assert.deepEqual(run(p,{fringe}),{ok:true,reasons:[]});assert.equal(fringe.count,3);
 p=planes();p.ink(p.target,7,2);assert.deepEqual(run(p,{fringe:{count:0}}),{ok:false,reasons:['target-exterior']});
 p=planes();p.ink(p.clean,7,2);assert.deepEqual(run(p,{fringe:{count:0}}),{ok:false,reasons:['clean-ink']});
 p=planes();p.ink(p.source,1,0);assert.deepEqual(run(p,{fringe:{count:0},g:{bounds:[0,0,3.2,3.2],allowed:[0,0,2.8,2.4]}}),{ok:false,reasons:['source-exterior']});
});
test('legacy collector refuses provisional source fringe before any materialization',async()=>{
 const s=await readFile(new URL('../src/native-generic-commit-collector.mjs',import.meta.url),'utf8'),a=s.indexOf('  const finalize=async expected=>{'),b=s.indexOf('// Full source omission route.',a);assert.ok(a>=0&&b>a);
 let calls=0,pending=true;const f=()=>({order:[1],grouped:new Map([[1,[{sourceFringePending:pending}]]])});
 const finalize=new Function('freezeCommitted','materialize','doc','candidate','candidateSha',s.slice(a,b)+'return finalize;')(()=>f(),()=>{calls++;return 'assembly';},{},{},'digest');
 assert.equal(await finalize({}),null);assert.equal(calls,0);pending=false;assert.equal(await finalize({}),'assembly');assert.equal(calls,1);
});
test('pending tile PNG is held without current exact owner visibility',async()=>{
 const s=await readFile(new URL('../src/native-generic-target-tile.mjs',import.meta.url),'utf8'),a=s.indexOf('export function readReviewedGenericNativeTargetTile('),b=s.indexOf('// Actual newly embedded PNG',a);
 assert.ok(a>=0&&b>a);const tiles=new WeakMap(),token={},proof={},foreign={},owner={edition:'e'},r={edition:'e',page:1,ordinal:4,tile:0,used:true,geometry:{bounds:[0,0,1,1],width:2,height:2},png:new Uint8Array([1,2,3]),sourceFringe:owner};
 let valid=true,proofLive=true;r.live=()=>valid;tiles.set(token,r);
 const api=new Function('tiles','reviewedPureNativeOwnerVisibilityMatches',s.slice(a,b).replace(/^export /gmu,'')+'return {readReviewedGenericNativeTargetTile,reviewedGenericNativeTargetTileOwnerVisibilityCurrent};')(tiles,(p,q)=>p===proof&&q===owner&&proofLive);
 const view=api.readReviewedGenericNativeTargetTile(token);assert.equal(view.sourceFringePending,true);assert.equal(view.readPng(),null);assert.equal(view.readPng(foreign),null);assert.equal(api.reviewedGenericNativeTargetTileOwnerVisibilityCurrent(token,foreign),false);assert.deepEqual(view.readPng(proof),r.png);proofLive=false;assert.equal(view.readPng(proof),null);valid=false;assert.equal(api.readReviewedGenericNativeTargetTile(token),null);
});
