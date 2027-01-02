import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {exactSeventhDelta} from './tel-seventh-owner-fit-diagnostic.mjs';
const width=80,height=10,frame=()=>({width,height,pixels:new Uint8ClampedArray(width*height*4).fill(255)});
const scopes=Array.from({length:7},(_,i)=>[i*10+1,1,i*10+8,8]);
const write=(f,scope,n=25)=>{let done=0;for(let y=scope[1];y<scope[3];y++)for(let x=scope[0];x<scope[2];x++){if(done++<n)f.pixels[(y*width+x)*4]^=1;}};
test('seventh diagnosis requires every source scope change and strict exterior equality',()=>{
 const a=frame(),b=frame();for(const s of scopes)write(b,s);
 assert.deepEqual(exactSeventhDelta(a,b,scopes),Array(7).fill(25));
 b.pixels[0]^=1;assert.equal(exactSeventhDelta(a,b,scopes),null);b.pixels[0]^=1;
 const one=frame();write(one,scopes[6]);assert.deepEqual(exactSeventhDelta(a,one,[scopes[6]]),[25]);
 assert.equal(exactSeventhDelta(a,one,scopes),null);
 const low=frame();write(low,scopes[6],19);assert.deepEqual(exactSeventhDelta(a,low,[scopes[6]]),[19]);assert.equal(exactSeventhDelta(a,frame(),[scopes[6]]),null);
 assert.equal(exactSeventhDelta(a,b,[...scopes,scopes[6]]),null);
});
test('separate seventh feasibility runs only after the unchanged old six mandatory fit',async()=>{
 const fixture=await readFile(new URL('./tel-composite-native-fit-fixture.mjs',import.meta.url),'utf8'),source=await readFile(new URL('./tel-seventh-owner-fit-diagnostic.mjs',import.meta.url),'utf8');
 assert.match(fixture,/assert\.ok\(candidate,'actual six-owner CJK fit:/u);
 assert.ok(fixture.indexOf('negative:negatives,telFit:b.telFit')<fixture.indexOf('await diagnoseTelSeventhPainter('));
 assert.match(source,/sixPaint\.rows\.map\(r=>r\.telFit\),sixCandidate\.binding\.telFit/u);
 assert.match(source,/rows:\[seventh\],onStage/u);
 assert.doesNotMatch(source,/placement\.size<8|final\.length>32\*1024\*1024|counts\.every\(n=>n>=20\)/u);
 assert.match(source,/exactSeventhDelta\(base\.frames\[i\],f\.frames\[i\],\[a\.frames\[i\]\.ranges\[6\]\]\)/u);
 assert.match(source,/ordinarySopSave:false,placementAuthority:false/u);
});
