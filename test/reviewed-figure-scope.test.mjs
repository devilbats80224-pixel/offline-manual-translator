import assert from 'node:assert/strict';
import test from 'node:test';
import {reviewedFigureScope} from '../src/reviewed-figure-scope.mjs';
const h=c=>c.repeat(64);
test('only the exact structurally checked edition can skip timestamp-only photographs',async()=>{
 const record={id:'own-doc',edition:h('a'),proof:[h('b'),h('c'),h('d')],reviewedPhotoOnly:[[2,3]]};
 const opts={source:{id:'own-doc',key:h('a')},records:[record],prove:async()=>record.proof};
 assert.deepEqual([...(await reviewedFigureScope(opts))],[[2,3]]);
 let checked=false;
 assert.equal((await reviewedFigureScope({...opts,source:{...opts.source,key:h('b')},prove:async()=>{checked=true;return []}})).size,0);
 assert.equal(checked,false);
 assert.equal((await reviewedFigureScope({...opts,prove:async()=>[h('b'),h('c'),h('f')]})).size,0);
 assert.equal((await reviewedFigureScope({...opts,records:[{...record,reviewedPhotoOnly:[[2,3],[2,3]]}]})).size,0);
});
