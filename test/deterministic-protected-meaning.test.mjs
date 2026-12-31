import test from 'node:test';
import assert from 'node:assert/strict';
import {acceptsProtectedReading} from './deterministic-protected-meaning.mjs';
const rotate='a532dd644cd3f0242e706c3ac1d9477a31e0e48b4029924d6985d4879fa210c1';
const previous='439b60a4b0d901d26b0c4a4f9e1660ccad4d62481767ecf3c247e2607f59ef4f';
test('correct operational rewording does not fail an obsolete target hash',()=>{
 assert.equal(acceptsProtectedReading(rotate,'刷洗時將鑽石研磨帶繞著研磨筆轉動，避免同一區域持續受力而斷裂。',previous),true);
 assert.equal(acceptsProtectedReading(rotate,'研磨時將研磨帶環繞清潔筆旋轉，防止單一位置應力集中破裂。',previous),true);
});
test('omitted action, risk or unknown source cannot use rewording path',()=>{
 assert.equal(acceptsProtectedReading(rotate,'刷洗時將鑽石研磨帶繞著研磨筆轉動。',previous),false);
 assert.equal(acceptsProtectedReading(rotate,'避免同一區域受力而斷裂。',previous),false);
 assert.equal(acceptsProtectedReading('0'.repeat(64),'刷洗時將研磨帶繞著研磨筆旋轉，避免同一區域受力而斷裂。',previous),false);
});
