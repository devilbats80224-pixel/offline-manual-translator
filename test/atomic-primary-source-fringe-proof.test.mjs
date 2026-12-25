import test from 'node:test';import assert from 'node:assert/strict';
import {attributeAtomicSourceFringe} from './atomic-primary-source-fringe-proof.mjs';
const width=28,height=12,scopes=[[2,2,12,10],[16,2,26,10]],blank=()=>new Uint8ClampedArray(width*height*4).fill(255);
const ink=(a,x,y,rgb=[100,100,100])=>a.set(rgb,(y*width+x)*4);
function fixture(){const original=blank(),omitted=blank();for(const X of [3,17])for(let x=X;x<X+5;x++)for(let y=3;y<7;y++)ink(original,x,y);ink(original,1,3);ink(original,1,4);
 const isolated=[original.slice(),original.slice()];for(let y=3;y<7;y++){for(let x=3;x<8;x++)ink(isolated[0],x,y,[255,255,255]);for(let x=17;x<22;x++)ink(isolated[1],x,y,[255,255,255]);}ink(isolated[0],1,3,[255,255,255]);ink(isolated[0],1,4,[255,255,255]);return {original,omitted,isolated,width,height,scopes,nativeProtected:[],vectorProtected:[]};}
test('independent visibility-only source attribution identifies exact one-owner fringe without publishing coordinates',()=>{const r=attributeAtomicSourceFringe(fixture());assert.equal(r.eligible,true);assert.equal(r.outside,2);assert.deepEqual(r.owners.map(o=>[o.inside,o.outside,o.left,o.maxDistance]),[[20,2,2,1],[20,0,0,0]]);assert.equal(r.sourceOnly,true);assert.equal(r.paintAuthority,false);});
test('foreign, shared, wrong-pixel, isolated-only, native/vector protected, colored and nonwhite edits stay held',()=>{
 for(const [mutate,key] of [
  [f=>ink(f.isolated[0],1,3),'unattributed'],
  [f=>ink(f.isolated[1],1,3,[255,255,255]),'ambiguous'],
  [f=>ink(f.omitted,1,3,[250,250,250]),'unattributed'],
  [f=>{ink(f.original,0,0);ink(f.omitted,0,0);ink(f.isolated[0],0,0,[255,255,255]);ink(f.isolated[1],0,0);},'isolatedOnly'],
  [f=>f.nativeProtected.push([1,3,2,4]),'nativeNeighbor'],
  [f=>f.vectorProtected.push([1,3,2,4]),'vectorNeighbor'],
  [f=>{ink(f.original,1,3,[100,90,100]);ink(f.isolated[1],1,3,[100,90,100]);},'nonWhiteRemoval'],
  [f=>{ink(f.omitted,1,3,[200,200,200]);ink(f.isolated[0],1,3,[200,200,200]);},'nonWhiteRemoval'],
 ]){const f=fixture();mutate(f);const r=attributeAtomicSourceFringe(f);assert.equal(r.eligible,false);assert.ok(r[key]>0,key);}
});

test('separate inside/fringe opacity, chroma, background and darkening reasons are diagnostic only',()=>{
 const ok=attributeAtomicSourceFringe(fixture());assert.equal(ok.removal.inside.neutralWhiteRemoval,40);assert.equal(ok.removal.outside.neutralWhiteRemoval,2);
 const f=fixture();ink(f.original,1,3,[110,100,90]);ink(f.isolated[1],1,3,[110,100,90]);const r=attributeAtomicSourceFringe(f);
 assert.equal(r.eligible,false);assert.equal(r.removal.outside.pixels,2);assert.equal(r.removal.outside.sourceChroma,1);assert.equal(r.removal.outside.opaqueChromaOnly,1);assert.equal(r.removal.inside.sourceChroma,0);
 for(const [mutate,reason] of [
  [f=>{const q=(3*f.width+1)*4;f.original[q+3]=254;f.isolated[1][q+3]=254;},'alpha'],
  [f=>{ink(f.omitted,1,3,[250,245,255]);ink(f.isolated[0],1,3,[250,245,255]);},'cleanChroma'],
  [f=>{ink(f.omitted,1,3,[240,240,240]);ink(f.isolated[0],1,3,[240,240,240]);},'cleanBelow244'],
  [f=>{ink(f.original,1,3,[250,250,250]);ink(f.isolated[1],1,3,[250,250,250]);ink(f.omitted,1,3,[245,245,245]);ink(f.isolated[0],1,3,[245,245,245]);},'channelDarkening'],
 ]){const x=fixture();mutate(x);const v=attributeAtomicSourceFringe(x);assert.equal(v.eligible,false);assert.equal(v.removal.outside[reason],1);assert.equal(v.removal.outside.opaqueChromaOnly,0);assert.equal(v.removal.inside[reason],0);}
});
