import test from 'node:test';import assert from 'node:assert/strict';
import fixture from './fixtures/native-shared-show-owner-source-current.json' with {type:'json'};
import {matchOwnedSharedShowLine,readNativeSharedShowOwnerSource} from '../src/native-shared-show-owner-source.mjs';
import {matchBoundedNativeLineShows} from '../src/native-recovered-line-matching.mjs';
import {projectOrdinarySharedSelectedClean,mergeCurrentOrdinarySelectedSource} from '../src/pdf-local-multiline-preview.mjs';
const make=f=>matchOwnedSharedShowLine(f.rows,f.scope,f.box,f.raw,f.indices,()=>true);
for(const original of fixture.cases)test('actual source SHOW boundary admits only the complete raw owner '+original.id,()=>{
 const f=structuredClone(original),prior=matchBoundedNativeLineShows(f.rows,f.scope,f.box.text,{microIdentity:true,genericOwned:true});assert.deepEqual(prior,[]);
 const p=make(f);assert.ok(p);assert.deepEqual(p.entries.map(e=>e.operatorIndex),f.operators);assert.deepEqual(p.entries.map(e=>e.roleText),f.roleText);assert.deepEqual(p.foreign.map(e=>e.text),[f.foreignText]);assert.equal(p.paintAuthority,false);assert.equal(p.saveAuthority,false);
 assert.ok(readNativeSharedShowOwnerSource(p,{rows:f.rows,raw:f.raw}));assert.equal(readNativeSharedShowOwnerSource(p,{rows:f.rows,raw:structuredClone(f.raw)}),null);
 for(const variant of [
  x=>x.raw[x.indices[0]].transform[4]+=1,
  x=>x.raw[x.indices[1]].str='WRONG',
  x=>x.rows.find(r=>r.i===x.operators[1]).text='WRONG',
  x=>x.raw.find(r=>r.str.trim()===x.foreignText).str='WRONG',
  x=>x.raw.find(r=>r.str.trim()===x.foreignText).transform[4]=x.scope[0],
  x=>x.rows.find(r=>r.i===x.operators[0]).eligible=false,
  x=>x.indices.shift(),
 ]){const q=structuredClone(original);variant(q);assert.equal(make(q),null);}
 f.raw[f.indices[0]].transform[4]+=.01;assert.equal(p.current(),false);assert.equal(readNativeSharedShowOwnerSource(p),null);
});
test('shared clean projection restores only selected source slices, never adjacent foreign glyph or prior host',()=>{
 // A controlled actual-pixel mask transaction tests the existing projection
 // contract independently of the source-only raw SHOW metadata above.
 const w=20,h=8,mounted=new Uint8ClampedArray(w*h*4).fill(255),clean=mounted.slice(),mark=(a,x,y)=>{const k=(y*w+x)*4;a[k]=a[k+1]=a[k+2]=0;};
 mark(mounted,3,3);mark(mounted,9,3);mark(mounted,16,3);
 const support=[[5,1,13,6]],selected=[[7,2,12,5]],foreign=[[2,2,5,5],[15,2,18,5]];
 const args={mounted,clean,width:w,height:h,supports:support,selectedShows:selected,foreign};
 const out=projectOrdinarySharedSelectedClean(args);assert.ok(out);assert.equal(out[(3*w+3)*4],0);assert.equal(out[(3*w+9)*4],255);assert.equal(out[(3*w+16)*4],0);
 assert.equal(projectOrdinarySharedSelectedClean({...args,selectedShows:[[3,2,12,5]]}),null);
 const inside=mounted.slice();mark(inside,6,3);assert.equal(projectOrdinarySharedSelectedClean({...args,mounted:inside}),null);
});

test('current shared-source owner can preserve an already-clean neighboring host cell despite nominal envelope overlap',()=>{
 const actual=structuredClone(fixture.cases[0]),proof=make(actual);assert.ok(proof?.current());
 const w=20,h=8,mounted=new Uint8ClampedArray(w*h*4).fill(255),clean=mounted.slice(),mark=(a,x,y)=>{const k=(y*w+x)*4;a[k]=a[k+1]=a[k+2]=0;};
 // Controlled masks for the source-proved Fo07 nominal overlap: a
 // translated neighboring mark is already absent in the live host.
 mark(mounted,3,3);mark(mounted,9,3);mark(mounted,12,3);mark(mounted,16,3);
 const host=mounted.slice();host.set(clean.subarray((3*w+12)*4,(3*w+12)*4+4),(3*w+12)*4);
 const args={mounted,clean,host,width:w,height:h,supports:[[5,1,14,6]],selectedShows:[[7,2,13,5]],foreign:[[2,2,5,5],[12,2,14,5],[15,2,18,5]],sharedSourceOwners:[proof]};
 const out=projectOrdinarySharedSelectedClean(args);assert.ok(out);assert.equal(out[(3*w+9)*4],255);
 // Isolated clean projection retains the original foreign pixel; caller
 // merges that source-only result into the already-current blank host.
 assert.equal(out[(3*w+12)*4],0);assert.equal(out[(3*w+3)*4],0);assert.equal(out[(3*w+16)*4],0);
 const blocked=(x,y)=>args.foreign.some(q=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3]),mergeArgs={mounted,localOriginal:mounted,clean:out,host,width:w,height:h,supports:args.supports,blocked};
 const merged=mergeCurrentOrdinarySelectedSource(mergeArgs);assert.ok(merged);assert.equal(merged.pixels[(3*w+12)*4],255,'the existing neighboring host is retained');assert.equal(merged.pixels[(3*w+9)*4],255);assert.equal(merged.pixels[(3*w+3)*4],0);assert.equal(merged.pixels[(3*w+16)*4],0);
 const altered=host.slice();altered[(3*w+9)*4]=64;assert.equal(mergeCurrentOrdinarySelectedSource({...mergeArgs,host:altered}),null,'changed selected current source is not accepted');

 assert.equal(projectOrdinarySharedSelectedClean({...args,host:mounted}),null,'foreign ink still present in host');
 const otherInk=host.slice();mark(otherInk,12,3);assert.equal(projectOrdinarySharedSelectedClean({...args,host:otherInk}),null);
 assert.equal(projectOrdinarySharedSelectedClean({...args,sharedSourceOwners:[]}),null,'no independent shared source proof');
 const stale=structuredClone(actual);const staleProof=make(stale);stale.raw[stale.indices[0]].transform[4]+=.02;assert.equal(projectOrdinarySharedSelectedClean({...args,sharedSourceOwners:[staleProof]}),null);
});
