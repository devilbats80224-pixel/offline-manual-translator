import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText,parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {readVerifiedCleaningClause} from '../src/verified-maintenance-phrases.mjs';
const terms=parseGlossary(defaultTerms('fab'));
const make=(liquid='DI water')=>
 'Thoroughly wipe down the inside of the Chamber using a '+liquid+'-dampened UltraSOLV™ HT6819 sponge. '+
 'This is necessary to remove flaking or large deposits that would unnecessarily load up the ScrubPADs.';
const expected='用去離子水沾濕的無塵清潔海綿（UltraSOLV™ HT6819）把 Chamber 內部擦拭乾淨。這一步有必要，可去除剝落或大塊的沉積物，免得研磨墊沾上過多沉積物。';
test('a complete interior wipe retains actual dampening, reasons, and exact sponge identifier',async()=>{
 let requests=0;
 const a=await renderText(make().replace('sponge. ','sponge.\n'),terms,async()=>{requests++;return '';},{maintenanceContext:true});
 assert.equal(requests,0);
 assert.equal(a.text,expected);
 assert.equal(a.verifiedProcedure,true);
});
test('plain liquid does not inherit DI from a different row',async()=>{
 const a=await renderText(make('water'),terms,async()=>{throw Error('should not call model');},{
  maintenanceContext:true,nativePageLines:['Other parts use DI water.',make('water')]});
 assert.match(a.text,/用水沾濕/u);
 assert.doesNotMatch(a.text,/去離子水/u);
});
test('do not treat changed object, wetness, size class, timing, purpose or negation as the same instruction',()=>{
 for(const b of [
  make().replace('inside','outside'),make().replace('dampened','saturated'),
  make().replace('a DI water','a IPA'),make().replace('or large','and tiny'),
  make().replace('unnecessarily','rapidly'),make().replace('the ScrubPADs','the equipment'),
  make().replace('necessary','optional'),'Do not '+make(),make().replace('sponge.','sponge for 30 s.'),
  make().replace('sponge.','sponge. Check the gasket.')
 ])assert.equal(readVerifiedCleaningClause(b),null);
});
