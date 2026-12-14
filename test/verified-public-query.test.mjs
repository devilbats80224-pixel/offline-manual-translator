import test from 'node:test';
import assert from 'node:assert/strict';
import {prepareVerifiedPublicExcerpt} from '../src/verified-public-query.mjs';
const known='1bf30f9d194cda0d8a5fc50c148cb735560b0ff50e4353f53737cfd8c7002b82';
const text='After Scotchbrite';
const paragraph='Example equipment heading. '+text+'\nContinue to the next step.';
const ctx={documentDigest:known,sections:[{units:[{text:paragraph}]}],page:1,text};
test('lets an actual text excerpt from a verified public source be researched directly',()=>{
 const p=prepareVerifiedPublicExcerpt(ctx);
 assert.equal(p.query,text);
 assert.equal(p.publicSource,'https://www.foamtecintlwcc.com/wp-content/uploads/2023/09/lam-2300-electrode.pdf');
 assert.equal(p.page,1);
 assert.equal(prepareVerifiedPublicExcerpt({...ctx,text:text+' Continue to the next step.'}).query,text+' Continue to the next step.');
});
test('respects verified original+exact text, never using private filenames or adjacent data',()=>{
 for(const unsafe of [{...ctx,documentDigest:'f'.repeat(64),fileName:'lam-2300-electrode.pdf'},
  {...ctx,text:text+' PRIVATE_715149_QA'}, {...ctx,page:2}, {...ctx,sections:[]}, {...ctx,text:'odd'},
  {...ctx,text:text+'\u202E'}, {...ctx,text:paragraph.repeat(30)}]){
  assert.equal(prepareVerifiedPublicExcerpt(unsafe),null);
 }
});
