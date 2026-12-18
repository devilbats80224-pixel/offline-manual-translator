import {test} from 'node:test';
import assert from 'node:assert/strict';
import {renderText} from '../src/core.mjs';
const context=['Photolithography and reticle alignment','The reticle table and wafer table have separate alignment references.'];
const sentence='Two pre-alignment marks are located 140.25 mm apart near the corners of the reticle. They are used to pre-align the reticle to the reticle table.';
test('first pass preserves count, printed distance, location, object and corresponding platform',async()=>{
 const r=await renderText(sentence,new Map(),()=>assert.fail('closed role uses no model'),{nativePageLines:context});
 assert.equal(r.text,'兩個預對位標記相距 140.25 mm，位於光罩的角落附近，用來將光罩預對位至光罩載台。');
});
test('independent wafer fixture supports only same object and valid stage',async()=>{
 const text='Wafer Pre-Alignment Marks — Two pre-alignment marks are 95mm apart near the corners of the wafer. These marks are used to pre-align the wafer to the wafer stage.';
 const r=await renderText(text,new Map(),()=>assert.fail('closed role uses no model'),{nativePageLines:context});
 assert.match(r.text,/^晶圓預對位標記：兩個預對位標記相距 95mm.*晶圓載台。$/u);
 for(const [source,rows] of [[sentence,['Furniture corner markings.']],
  [sentence.replace('reticle table','wafer table'),context],[sentence.replace('Two','Three'),context],
  [sentence.replace('mm apart','nm apart'),context],[sentence.replace('to pre-align','not to pre-align'),context],
  [sentence.replace('near the corners','near the centre'),context],
  [sentence.replace('to the reticle table','to the reticle table only after interlock reset'),context]]){
    let n=0;await renderText(source,new Map(),async()=>{n++;return '不確定';},{nativePageLines:rows});assert.ok(n>0,source);
 }
});
