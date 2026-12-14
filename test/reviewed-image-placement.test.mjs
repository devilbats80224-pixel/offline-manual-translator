import test from 'node:test';
import assert from 'node:assert/strict';
import * as source from '../src/reviewed-figure-scope.mjs';

test('a reviewed wordmark replaces only the text, never its graphic, and never merely by OCR recognition',()=>{
 const anchor=[220.0800018,636.1199951,389.7340088,718.6199951];
 const plan=source.reviewedWordmarkPlacement?.(anchor,true);
 assert.equal(plan?.length,2);
 assert.ok(plan[0].box[0]>=270&&plan[0].box[1]>=667);
 assert.ok(plan[1].box[1]>=anchor[1]&&plan[1].box[3]<=667.35);
 assert.equal(source.reviewedWordmarkPlacement(anchor,false),null);
 assert.equal(source.reviewedWordmarkPlacement([220,636,390,718],true),null);
 assert.equal(source.reviewedWordmarkPlacement(null,true),null);
});
