import test from 'node:test';
import assert from 'node:assert/strict';
import {verifiedNativeMaintenanceObjective} from '../src/native-contextual-heading.mjs';
import {renderText} from '../src/core.mjs';

const parts=[
 ['AMAT ETCHERS','To effectively PM the AMAT ETCH in a timely manner, while helping to minimize particle issues, improve tool performance and reduce hazardous waste.','及時且有效地對 AMAT 蝕刻設備做預防保養，幫助減少微粒問題、改善設備效能，並減少有害廢棄物。'],
 ['AMAT 5500 TXZ®* CHAMBER','To effectively PM the AMAT 5500 TxZ® in a timely manner, while improving tool recovery and particle performance.','及時且有效地對 AMAT 5500 TxZ® 做預防保養，同時改善設備復機與微粒控制。'],
 ['AMAT WXP BUFFER','To PM the AMAT WXP BUFFER in an effective and timely manner, while improving tool recovery and particle performance.','及時且有效地對 AMAT WXP BUFFER 做預防保養，同時改善設備復機與微粒控制。'],
];
const context=(title,text,tail=['Vacuum Chamber:'])=>['VACUUM CHAMBER PM TECHNIQUE',title,'OBJECTIVE:',text,...tail];
test('headed PM objectives bind the complete model and only the benefits printed in each source',async()=>{
 for(const [title,source,expected] of parts){
  const lines=context(title,source,title.includes('BUFFER')?['BEFORE','AFTER']:undefined);
  assert.equal(verifiedNativeMaintenanceObjective(source,lines)?.text,expected);
  assert.equal((await renderText(source,new Map(),()=>assert.fail('must not model a verified objective'),{nativePageLines:lines})).text,expected);
 }
});
test('reject mismatched model, uncertain continuation, missing or duplicate objectives, and changed outcome',()=>{
 const [title,source]=parts[1];
 for(const lines of [
  context('AMAT 5400 TXZ®* CHAMBER',source),context(title,source,['Procedure starts next']),
  context(title,source,['OBJECTIVE:','AFTER']),[title,'Please note:',source,'Vacuum Chamber:'],
  ['OTHER TECHNIQUE',title,'OBJECTIVE:',source,'Vacuum Chamber:'],
 ])assert.equal(verifiedNativeMaintenanceObjective(source,lines),null);
 for(const changed of [source.replace('improving','not improving'),source.replace('particle performance','equipment uptime'),source.replace('TxZ®','TxZ™')])
  assert.equal(verifiedNativeMaintenanceObjective(changed,context(title,changed)),null);
});
