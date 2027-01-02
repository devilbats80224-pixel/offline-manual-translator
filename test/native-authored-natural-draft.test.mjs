import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText} from '../src/core.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
const source='Before replacing the motor, verify the pressure is below 12 kPa and retain the model CEE-200 assembly with the 5 mm gap';
const target='更換馬達之前，確認壓力低於 12 kPa，並保留具有 5 mm 間隙的 CEE-200 組件';
// Preserve original numerical and literal order in the actual natural target.
const ordered='更換馬達之前，確認壓力低於 12 kPa，並保留 CEE-200 組件及其 5 mm 間隙';
test('actual complete owner natural wire once; independent literal and condition gates remain strict',async()=>{
 for(const [draft,ok] of [[ordered,true],[target,true],[ordered.replace('12 kPa','5 mm').replace(/5 mm 間隙$/u,'12 kPa 間隙'),false],[ordered.replace('12 kPa','12 Pa'),false],[ordered.replace('CEE-200','CEE-201'),false],[ordered.replace('之前','之後'),false],[source,false]]){
  const calls=[],r=await renderText(source,new Map(),async wire=>{calls.push(wire);return draft;},{maintenanceContext:true,authoredWholeSource:true});
  assert.deepEqual(calls,[source]);
  assert.equal(r.untranslated!==true,ok,draft);
  if(ok){assert.equal(r.text,draft);assert.equal(printedNumericInvariant(source,r.text).exact,true);assert.equal(r.verifiedProcedure,false);}
 }
});
