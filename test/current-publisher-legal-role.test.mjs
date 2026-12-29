import test from 'node:test';
import assert from 'node:assert/strict';
import {readPublisherCleanroomPractice} from '../src/publisher-cleanroom-practice-relations.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
test('closed publisher trademark attribution preserves only exact known mark and owner',()=>{
 const owner='Applied Materials, Inc.';
 const phrase=mark=>[mark,'is a registered trademark of',owner].join(' ');
 const rows=['*DPS®','*Endura®','*Quantum®','*Applied Materials®'].map(mark=>[phrase(mark),mark+' 為 '+owner+' 的註冊商標。']);
 rows.push([['*Quantum®','and','Applied Materials®','are registered trademarks of',owner].join(' '),'*Quantum® 與 Applied Materials® 為 '+owner+' 的註冊商標。']);
 rows.push([['*Centura®','and','Applied Materials®','are registered trademarks of',owner].join(' '),'*Centura® 及 Applied Materials® 為 '+owner+' 的註冊商標。']);
 for(const [source,target] of rows){
  assert.equal(readPublisherCleanroomPractice(source,{}),target);
  assert.deepEqual(translationIssues(source,target,true),[]);
  assert.equal(printedNumericInvariant(source,target).exact,true);
 }
 const foreign=[phrase('*Foreign®'),phrase('*DPS®').replace(owner,'Foreign Corp.'),phrase('*DPS®').replace(' is ',' is not '),phrase('*DPS®')+' extra',phrase('*Quantum®').replace(' is ',' is not '),phrase('*Quantum®').replace(owner,'Foreign Corp.'),phrase('*Quantum™')];
 for(const source of foreign)assert.equal(readPublisherCleanroomPractice(source,{}),null);
 assert.equal(readPublisherCleanroomPractice(rows[0][0],null),null);
});
