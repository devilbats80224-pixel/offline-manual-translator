import test from 'node:test';import assert from 'node:assert/strict';
import proof from './fo18-signed-native-advance-source.json' with {type:'json'};
import {ordinaryVisualForwardGlyphSpan} from '../src/pdf-native-scoped-omission.mjs';
import {matchBoundedNativeLineShows,matchOwnedShiftedNativeLineShows} from '../src/native-recovered-line-matching.mjs';
import {readFileSync} from 'node:fs';
test('actual Fo18 p5 signed pen return retains its positive glyph span, exact source and separate next owner',()=>{
 assert.equal(proof.edition,'5964baa3d9536310530967c455013af7833e6d3edd608b4b9112623cdd044931');assert.equal(proof.page,5);
 const {traceOut:trace}=proof,owner=proof.own[1],row=owner.boxes[0],rect=b=>[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88],signed=trace.find(s=>s.i===765),rawI=owner.raw.find(s=>s.str==='I');
 assert.equal(signed.eligible,false);assert.equal(signed.text,rawI.str);assert.equal(signed.bounds[0],rawI.transform[4]);assert.ok(Math.abs(signed.bounds[2]-signed.bounds[0]-rawI.width)<1e-9);assert.ok(signed.units<0);
 assert.deepEqual(matchBoundedNativeLineShows(trace,rect(row),row.text,{microIdentity:true}),[]);
 assert.equal(ordinaryVisualForwardGlyphSpan(true,signed.units,0,rawI.width),true);
 const corrected=trace.map(s=>s===signed?{...s,eligible:ordinaryVisualForwardGlyphSpan(true,s.units,0,rawI.width)}:s);
 assert.deepEqual(matchBoundedNativeLineShows(corrected,rect(row),row.text,{microIdentity:true}).map(ids=>ids.map(i=>corrected[i].i)),[[758,765]]);
 // The neighboring raised trademark still needs exact independent raw
 // ownership. The broad source envelopes do overlap, but no actual I/al ink.
 const other=proof.own[2],b=other.boxes[0],raw=[];for(const o of proof.own)for(const r of o.raw)raw[r.n]=r;
 const next=matchOwnedShiftedNativeLineShows(corrected,rect(b),b,raw,other.raw.map(r=>r.n));assert.ok(next);
 assert.deepEqual(next.matches.map(ids=>ids.map(i=>corrected[i].i)),[[768,771,773,776,784,788,793]]);
 assert.ok(signed.bounds[0]>corrected.find(s=>s.i===768).bounds[2]);
 const foreign=corrected.map(s=>s.i===765?{...s,text:'X'}:s);assert.deepEqual(matchBoundedNativeLineShows(foreign,rect(row),row.text,{microIdentity:true}),[]);
 const interrupted=corrected.flatMap(s=>s.i===765?[{...s,i:764,text:'X'},s]:[s]);assert.deepEqual(matchBoundedNativeLineShows(interrupted,rect(row),row.text,{microIdentity:true}),[]);
 const unrelatedMark=raw.slice();unrelatedMark[176]={...raw[175],n:176};assert.equal(matchOwnedShiftedNativeLineShows(corrected,rect(b),b,unrelatedMark,other.raw.map(r=>r.n)),null,'foreign exact overlapping raised glyph cannot be claimed');
 for(const args of [[false,-1,0,4],[true,-1,0,0],[true,-1,null,null],[true,NaN,0,4],[true,-1,4,0]])assert.equal(ordinaryVisualForwardGlyphSpan(...args),false);
 const source=readFileSync(new URL('../src/pdf-native-scoped-omission.mjs',import.meta.url),'utf8');
 // Current ordinary scene additionally records the real authored style.
 // The signed forward-span permission must remain private and independently
 // guarded by exact current ordinary source identity. Exercise the actual
 // wrapper (not a hard-coded obsolete positional call regexp).
 const a=source.indexOf('export function captureOrdinaryVisualLogicalSourceTranscript('),z=source.indexOf('// Rotated ordinary preview',a);
 const invoke=new Function('capture','currentOrdinaryVisualOperatorScene', 'ordinaryVisualTranscripts','ordinaryPrivateTranscripts',source.slice(a,z).replace('export function','function')+'return captureOrdinaryVisualLogicalSourceTranscript;');
 const scene={},page={rotate:0},list={},OPS={},transcript={out:[]};let args=null,owned=true,refusal=null;
 const read=invoke((...v)=>(args=v,transcript),()=>owned,new WeakMap(),new WeakMap());
 assert.equal(read(page,list,OPS,scene,{onRefusal:r=>refusal=r}),transcript);
 assert.deepEqual(args.slice(0,10),[page,list,OPS,0,false,true,false,false,true,true]);
 owned=false;args=null;assert.equal(read(page,list,OPS,scene,{onRefusal:r=>refusal=r}),null);assert.equal(args,null);assert.equal(refusal,'source-scene');
 assert.match(source,/return page\?\.rotate===0&&Array\.isArray\(list\?\.fnArray\)\?capture\(page,list,OPS,0,false,false,glyphGeometry\):null/u,'strict native source remains on old path');
});
