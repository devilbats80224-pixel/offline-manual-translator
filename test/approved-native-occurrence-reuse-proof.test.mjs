import test from 'node:test';import assert from 'node:assert/strict';
import {assertApprovedNativeOccurrenceReuse} from './approved-native-occurrence-reuse-proof.mjs';
const h=n=>n.repeat(64),priorEdition=h('1'),edition=h('2'),key=h('3'),sourceSHA=h('4'),ownerSHA=h('5'),termsSHA=h('6'),row={key,translation:'已核對譯文'},rule={key,sourceSHA,page:1,profile:'fab',role:'body',ordinals:[1]},action={schema:'local-native-approved-owner-v1',edition:priorEdition,...Object.fromEntries(Object.entries(rule).filter(([k])=>k!=='key')),ownerSHA,termsSHA};
const old={...row,nativeActions:[action]},added={...action,edition},next={...row,nativeActions:[action,added]},raw=r=>JSON.stringify({version:1,rows:[r]});
test('new original edition can only append exact current owner metadata to unchanged approved meaning',()=>{
 const run=after=>assertApprovedNativeOccurrenceReuse({before:raw(old),after:raw(after),priorEdition,edition,expected:[rule]});
 assert.deepEqual(run(next),[{key,action:added}]);
 for(const bad of [{...next,translation:'錯誤'},{...next,nativeActions:[added]},{...next,nativeActions:[action,added,added]},{...next,nativeActions:[action,{...added,sourceSHA:h('7')}]},{...next,nativeActions:[action,{...added,ownerSHA:h('7')}]},{...next,nativeActions:[action,{...added,termsSHA:h('7')}]},{...next,nativeActions:[action,{...added,edition:h('7')}]},old])assert.throws(()=>run(bad));
});
