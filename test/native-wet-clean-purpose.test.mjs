import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText,parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {verifiedNativeWetCleanPurpose} from '../src/native-contextual-heading.mjs';

const title='Synthetic Module Chamber Equipment Maintenance (PM) Procedure';
const identity=['AMAT','PVD','TxZ','Chamber'].join(' ');
const line=['To','wet','clean',identity].join(' ');
test('adjacent native procedure heading binds a complete short wet-clean purpose, preserving all identifiers',async()=>{
 const actual=await renderText(line,parseGlossary(defaultTerms('fab')),async()=>assert.fail('typed role must not request model inference'),{
  nativePageLines:[title,line,'Unrelated illustrative row.'],maintenanceContext:true
 });
 assert.equal(actual.verifiedContextualHeading,true);
 assert.equal(actual.text,'用於濕式清潔 '+identity);
});
test('unsupported action, model, modifier or unowned/ambiguous native row remain on normal path',()=>{
 for(const sample of [
  [line,null],[line,[line,title]],[line,[title,line,title,line]],
  [line,[title,'Synthetic unrelated line',line]],
  [line,['Never use Chamber Equipment Maintenance (PM) Procedure',line]],
  [line+' before venting',[title,line+' before venting']],
  [line.replace('PVD','CVD'),[title,line.replace('PVD','CVD')]],
  [line.replace('wet','dry'),[title,line.replace('wet','dry')]],
  [line+' 10 s',[title,line+' 10 s']],
 ])assert.equal(verifiedNativeWetCleanPurpose(...sample),null);
});
