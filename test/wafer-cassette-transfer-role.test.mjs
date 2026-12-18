import {test} from 'node:test';
import assert from 'node:assert/strict';
import {renderText} from '../src/core.mjs';
const source='This system is a single-wafer processor and is intended to operate in the automatic mode with cassette-to-cassette wafer transfer';
const nativePageLines=['After initialization the transfer arm picks the wafer from the load cassette.','The wafer is placed into the exit storage cassette.'];
test('two cassette endpoints describe automated transfer, not magnetic media or an operator command',async()=>{
 const r=await renderText(source,new Map(),()=>assert.fail('verified native description uses no generation'),{nativePageLines});
 assert.equal(r.text,'這套設備是單片式晶圓處理機台，設計為以自動模式運作，將晶圓從一個晶圓匣傳送到另一個晶圓匣。');
});
test('scope rejects tape, unrelated fixtures, mandatory modes, changed numbers and manual transfer',async()=>{
 for(const [s,lines] of [[source,['Tape cassette transfer.']],[source.replace('is intended to','must'),nativePageLines],[source.replace('the automatic','the 2-inch automatic'),nativePageLines],[source.replace('automatic','manual'),nativePageLines]]){
  let called=0;
  await renderText(s,new Map(),async()=>{called++;return '不明';},{nativePageLines:lines});
  assert.ok(called>0,s);
 }
});

test('independent equivalent wording with changed article and hyphenation keeps the same transfer roles',async()=>{
 const synthetic='This equipment is a single-wafer processor and is intended to operate in automatic mode with cassette-to-cassette wafer transfer.';
 const sameRoles=['The wafer is placed into the exit storage cassette.','The transfer arm picks the wafer from the load cassette.'];
 const r=await renderText(synthetic,new Map(),()=>assert.fail('equivalent closed scope must not invoke model'),{nativePageLines:sameRoles});
 assert.equal(r.text,'這套設備是單片式晶圓處理機台，設計為以自動模式運作，將晶圓從一個晶圓匣傳送到另一個晶圓匣。');
});

test('rejects a swapped endpoint, missing endpoint, and independently changed quantities or intent',async()=>{
 const sub=[...nativePageLines];
 for(const [s,lines] of [[source,[sub[0],sub[1].replace('exit','load')]], [source,[sub[0]]],
   [source.replace('a single-wafer','a 2-wafer'),sub],[source.replace('is intended to','is not intended to'),sub]]){
  let called=0;
  await renderText(s,new Map(),async()=>{called++;return '不明';},{nativePageLines:lines});
  assert.ok(called>0,s);
 }
});
