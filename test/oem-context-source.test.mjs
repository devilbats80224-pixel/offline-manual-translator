import test from 'node:test';
import assert from 'node:assert/strict';
import {researchOemContext} from '../src/oem-context-source.mjs';
const doc=(...s)=>[{units:s.map(text=>({text}))}];
test('verified public references cover five vendors without transmitting an uploaded document',()=>{
 const cases=[
 ['Applied Materials CMP', 'AMAT','cmp'],
 ['ASML TWINSCAN NXT:2000i', 'ASML','duv'],
 ['Lam SABRE 3D', 'LAM','electroplating'],
 ['KLA Stylus Profiler', 'KLA','stylus'],
 ['TEL CLEAN TRACK LITHIUS', 'TEL','coat-develop']
 ];
 for(const [title,vendor,id] of cases){
  const rows=researchOemContext(doc(title,'private arbitrary row, SN 657-EE; do not include'));
  assert.equal(rows.length,1,title);
  assert.equal(rows[0].vendor,vendor);
  assert.equal(rows[0].id,id);
  assert.doesNotMatch(JSON.stringify(rows),/657-EE|private arbitrary/u);
  assert.match(rows[0].url,/^https:/u);
 }
});
test('reject unrelated, incompatible or cross-model references rather than assigning guessed context',()=>{
 for(const title of ['Lam SABRE NEXT','Lam SABRE 3DX','TEL CLEAN TRACK ACT 8','KLA P-10',
  'Applied Materials P5000','ASML NXT:9999','Compatible with TEL CLEAN TRACK LITHIUS','Documentation for internal lab management']){
  assert.deepEqual(researchOemContext(doc(title)),[],title);
 }
 assert.deepEqual(researchOemContext(doc('TEL CLEAN TRACK LITHIUS','Lam SABRE 3D')),[]);
 assert.deepEqual(researchOemContext([{units:[]}, ...doc('Lam SABRE 3D')]),[],'do not infer the primary tool from a later reference');
});
