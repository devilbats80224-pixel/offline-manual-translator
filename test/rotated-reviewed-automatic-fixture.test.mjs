import test from 'node:test';import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {renderText,parseGlossary} from '../src/core.mjs';import {defaultTerms} from '../src/glossary.mjs';
test('rotated synthetic source uses an actual printed ID and normal automatic preview then Save, independently reopens owner raster',async()=>{
 const f=await readFile(new URL('./rotated-reviewed-packaged-browser.mjs',import.meta.url),'utf8');
 const printedID=/const neighboringPrintedID='([^']+)'/u.exec(f)?.[1];assert.ok(printedID);
 let calls=0;const row=await renderText(printedID,parseGlossary(defaultTerms('fab')),async()=>{calls++;throw Error('source identifier must be retained');});
 assert.equal(row.text,printedID);assert.notEqual(row.untranslated,true);assert.equal(calls,0);
 assert.doesNotMatch(f,/getElementById\('auto-start'\)|workspace-open|makeWorkspace|local-region-original/u);
 assert.match(f,/assertTestWorkflowState\(p,'auto-start',true\)/u);
 assert.match(f,/dataset\.stage==='ready'.*getElementById\('stop'\)\.disabled/u);
 assert.match(f,/await run\.p\.locator\('#save'\)\.click\(\)/u);
 assert.match(f,/const reopened=await render\(/u);
 assert.match(f,/original\.changed,0/u);assert.match(f,/ready\.removed>0&&ready\.written>0/u);assert.match(f,/assert\.equal\(outside,0\)/u);
});
