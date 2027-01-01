import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json'with{type:'json'};
import {printedNumericInvariant}from'../src/printed-literal-policy.mjs';
const pack=packs.find(p=>p.id==='kla-tencor-utah'),units=pack.nativeSkeleton[6].units,source='327um/0.1953125A',ctx={nativePageUnits:units,sourceOrdinal:12};
test('native Range/Resolution table value is exact unchanged printed text, not an unresolved converted compound',()=>{
 assert.equal(printedNumericInvariant(source,source).exact,false,'bare context remains held');
 const observed=printedNumericInvariant(source,source,ctx);assert.equal(observed.exact,true,'current native Range/Resolution role');
 assert.deepEqual(observed.expected,observed.actual);
 for(const bad of ['327mm/0.1953125A','327um/0.1953125Å','327um/0.1953126A','327um/0.1953125mA','0.1953125A/327um'])assert.equal(printedNumericInvariant(source,bad,ctx).exact,false);
 for(const mutate of [u=>{u[11].orig=u[11].text='Pressure'},u=>{u[12].boxes[0].y+=20},u=>{u[12].boxes[0].x=u[11].boxes[0].x},u=>{u[12].boxes[0].noOverlay=true},u=>{u[13].orig=u[13].text='Unknown'},u=>u.push(structuredClone(u[12]))]){const u=structuredClone(units);mutate(u);assert.equal(printedNumericInvariant(source,source,{nativePageUnits:u,sourceOrdinal:12}).exact,false);}
 assert.equal(printedNumericInvariant(source,source,{nativePageUnits:units,sourceOrdinal:11}).exact,false);
});
