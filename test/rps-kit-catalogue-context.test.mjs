import test from 'node:test';
import assert from 'node:assert/strict';
import {deriveConsumableTerms,catalogConflict} from '../src/document-consumables.mjs';

const kit='HT9874 RPS29';
const overview='Use '+kit+' MiraSWAB® Flexible Tips Swab lightly dampened w/DI water to clean the RPS unit, reducing black particle levels. Follow by '+kit+' Linear MiraWIPE® Sponge cleaner to effectively remove particles from the edge and RPS ignitor. Finish the cleaning process with '+kit+' MiraWIPE® w/ string to eliminate any remaining';
const tail="particles. Utilize an N2 gun to blow into the inlet and outlet of the RPS area for approximately 1-2 minutes to ensure comprehensive drying. Foamtec's specially designed RPS Kit products are tailored for cleaning heavy buildup, while their specialty tools make it easy to access the RPS edge and ignitor areas.";
const final='Execute the final cleaning step using the '+kit+' MiraWIPE® w/string.';
const page=(...lines)=>({units:lines.map(text=>({text}))});
test('qualified authored composite RPS kit never becomes conflicting standalone product family',()=>{
 const terms=deriveConsumableTerms([page('Improved Procedure:',overview,tail),page('Step 5:',final)]);
 assert.equal(catalogConflict(overview,terms),null);
 assert.equal(catalogConflict(final,terms),null);
 assert.equal(terms.has('rps29'),false);
 assert.equal(terms.has('ht9874'),false);
});
test('unqualified text and actual standalone/other SKU conflicts still fail closed',()=>{
 let terms=deriveConsumableTerms([page('Note:',overview,tail),page('Step 5:',final)]);
 assert.equal(catalogConflict(overview,terms),'RPS29');
 terms=deriveConsumableTerms([page('Improved Procedure:',overview,tail),page('Step 5:',final),page('RPS29 MiraSWAB®','RPS29 MiraWIPE®')]);
 assert.equal(catalogConflict('RPS29 MiraWIPE®',terms),'RPS29');
 terms=deriveConsumableTerms([page('HT7777 360 Grit Diamond ScrubPAD®','HT7777 800 Grit Diamond ScrubPAD®')]);
 assert.equal(catalogConflict('HT7777',terms),'HT7777');
});

test('a source-authored complete overview in one owner preserves the composite kit roles and does not poison later saved rows',()=>{
 const joined=overview+' '+tail,terms=deriveConsumableTerms([page('Improved Procedure:',joined),page('Step 5:',final)]);
 assert.equal(catalogConflict(joined,terms),null);
 assert.equal(catalogConflict(final,terms),null);
 assert.equal(terms.has('rps29'),false);
 const foreign=deriveConsumableTerms([page('Note:',joined),page('Step 5:',final)]);
 assert.equal(catalogConflict(joined,foreign),'RPS29');
});
