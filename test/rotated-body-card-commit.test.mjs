import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
// Actual card dispatch, not a reimplemented expression. A genuine rotated
// source-only display skips the independent main paragraph projection.
test('a rotated source-only card skips main projection without throwing, and preserves its independent supplemental owner lane',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const start=app.indexOf('const main=j&&!rotated'),end=app.indexOf('if(splitClip?.current())',start);
 assert.ok(start>=0&&end>start);
 const source=app.slice(start,end),run=new Function('j','s','el','rotated','mountMainBodyProjection','nativeSplitClipSection',source+'return {main,excludedSplitOrdinals,splitClip};');
 const body={},el={},job={doc:{},sections:[body]},rotated={lines:['whole source'],result:['完整譯文']};
 let mounted=0,splitCalls=0;const mount=()=>{mounted++;throw Error('Rotated current source has independent proof');};
 const split=(j,s,{excludedOrdinals})=>{splitCalls++;assert.equal(j,job);assert.equal(s,body);assert.deepEqual([...excludedOrdinals],[]);return null;};
 const result=run(job,body,el,rotated,mount,split);
 assert.equal(result.main,null);assert.equal(mounted,0);assert.equal(splitCalls,1);
 const ordinary={current:()=>true,splitGroups:[{members:[{ordinal:2}]}]};const normal=run(job,body,el,null,()=>ordinary,(j,s,{excludedOrdinals})=>{assert.deepEqual([...excludedOrdinals],[1]);return null;});
 assert.equal(normal.main,ordinary);assert.equal(run(null,body,el,null,mount,()=>{throw Error('No job')}).main,null);
});
