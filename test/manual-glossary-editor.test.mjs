import test from 'node:test';
import assert from 'node:assert/strict';
import {customGlossaryRows,updateGlossaryText} from '../src/manual-glossary-editor.mjs';
import {parseGlossary} from '../src/core.mjs';
const baseline='# bundled\nwafer = 晶圓\nchamber = 腔室';
const parse=parseGlossary;
test('local override and retained English are explicit; deleting override restores bundled value',()=>{
 const added=updateGlossaryText({raw:baseline,baseline,parse,action:'add',source:'wafer',target:'晶片'});
 assert.equal(parse(added).get('wafer'),'晶片');
 assert.equal(customGlossaryRows(added,baseline,parse).length,1);
 assert.equal(updateGlossaryText({raw:added,baseline,parse,action:'delete',source:'wafer',target:'晶片'}),baseline);
 const kept=updateGlossaryText({raw:added,baseline,parse,action:'add',source:'MiraWIPE',target:'MiraWIPE'});
 assert.deepEqual(customGlossaryRows(kept,baseline,parse).map(r=>[r.source,r.target]),[['wafer','晶片'],['mirawipe','MiraWIPE']]);
});
test('edit/delete exact local entry, preserve unrelated comments and original terms',()=>{
 const old=baseline+'\n# existing note\nunknown = 自訂';
 const edit=updateGlossaryText({raw:old,baseline,parse,action:'edit',originalSource:'unknown',originalTarget:'自訂',source:'custom',target:'新詞'});
 assert.equal(parse(edit).get('custom'),'新詞');assert.ok(edit.includes('# existing note'));assert.equal(parse(edit).has('unknown'),false);
 assert.throws(()=>updateGlossaryText({raw:edit,baseline,parse,action:'delete',source:'custom',target:'自訂'}));
 assert.throws(()=>updateGlossaryText({raw:edit,baseline,parse,action:'delete',source:'wafer',target:'晶圓'}));
 assert.throws(()=>updateGlossaryText({raw:edit,baseline,parse,action:'add',source:'custom',target:'另一譯法'}));
 assert.throws(()=>updateGlossaryText({raw:edit,baseline,parse,action:'add',source:'bad\nkey',target:'錯'}));
});
