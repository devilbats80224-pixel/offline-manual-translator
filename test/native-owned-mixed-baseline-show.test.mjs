import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import * as matching from '../src/native-recovered-line-matching.mjs';
const cases=JSON.parse(fs.readFileSync(new URL('./fixtures/ordinary-mixed-baseline-source.json',import.meta.url))),resolve=matching.matchOwnedMixedBaselineLineShows??(()=>null);
test('actual retained source formula, trademark and same-baseline small caps: uniquely owned physical SHOWs, not nominal small-cap bounds',()=>{
 for(const q of cases){const ids=q.raw.map((_,i)=>i);assert.deepEqual(matching.matchBoundedNativeLineShows(q.shows,q.scope,q.b.text,{microIdentity:true}),[],`old refusal line ${q.i}`);const r=resolve(q.shows,q.scope,q.b,q.raw,ids);assert.ok(r,`current line ${q.i}`);assert.equal(r.matches.length,1);assert.equal(r.matches[0].map(i=>q.shows[i].text).join('').replace(/\s/gu,''),q.b.text.replace(/\s/gu,''));assert.equal(r.scope[0],q.scope[0]);assert.equal(r.scope[2],q.scope[2]);
  assert.equal(resolve([...q.shows,...q.shows],q.scope,q.b,q.raw,ids),null,'ambiguous duplicate');
  const changed=q.raw.map((r,i)=>i===0?{...r,str:r.str+'x'}:r);assert.equal(resolve(q.shows,q.scope,q.b,changed,ids),null,'changed source');
  const j=r.matches[0].find(i=>q.shows[i].bounds[1]<q.scope[1]-.25||q.shows[i].bounds[3]>q.scope[3]+.25),s=q.shows[j],forged=q.shows.map((r,i)=>i===j?{...r,bounds:r.bounds.map((v,k)=>k%2?v+9:v)}:r);assert.equal(resolve(forged,q.scope,q.b,q.raw,ids),null,'unowned vertical move');
  const [x,y,X,Y]=s.bounds;const foreign={str:'X',transform:[5,0,0,5,x,y+1.1],height:5,width:X-x};assert.equal(resolve(q.shows,q.scope,q.b,[...q.raw,foreign],ids),null,'actual neighboring raw overlap');
 }
});
