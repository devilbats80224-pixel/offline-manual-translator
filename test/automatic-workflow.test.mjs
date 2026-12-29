import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {coreWorkflowDefaults,normalizeAutomaticGlossary,automaticGlossaryForProfile,createAutomaticStorageProtection} from '../src/automatic-workflow.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {parseGlossary} from '../src/core.mjs';
test('normal workflow is fixed and the actual data management view no longer contains choice controls',()=>{
 const shell=readFileSync(new URL('../src/shell.html',import.meta.url),'utf8');
 assert.match(shell,/<div id="workflow-state" hidden inert aria-hidden="true">/);
 assert.match(shell,/<button id="settings-open"[^>]+data-open-utility="storage"/);
 assert.doesNotMatch(shell,/id="settings-panel"|id="memory-protect"/);
 assert.deepEqual(Object.values(coreWorkflowDefaults),[true,true,true,true,true,true,true,true,false,false]);
});
test('legacy detected-profile glossary migration preserves custom delta only and honors future detected document profile',()=>{
 const old=defaultTerms('litho')+'\nfixture custom = 自訂詞';
 const normal=normalizeAutomaticGlossary('litho',old);
 assert.equal(parseGlossary(normal).get('fixture custom'),'自訂詞');
 assert.equal(parseGlossary(automaticGlossaryForProfile('fab',normal)).get('target'),parseGlossary(defaultTerms('fab')).get('target'));
 assert.equal(parseGlossary(automaticGlossaryForProfile('litho',normal)).get('target'),parseGlossary(defaultTerms('litho')).get('target'));
 assert.equal(parseGlossary(automaticGlossaryForProfile('litho',normal)).get('fixture custom'),'自訂詞');
 assert.equal(normalizeAutomaticGlossary('litho',defaultTerms('litho')),defaultTerms('auto'));
});
test('browser persistence asks once on trusted normal user action, not startup, no reset of permission or forced success',async()=>{
 let calls=0;const map=new Map(),local={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
 const api={storage:{persist:async()=>{calls++;return false;}}};
 const make=()=>createAutomaticStorageProtection({getStorage:()=>local,getNavigator:()=>api});
 let run=make();assert.equal(await run({trusted:false}),false);assert.equal(await run({trusted:true,offlineOnly:true}),false);
 assert.equal(await run({trusted:true}),false);assert.equal(await run({trusted:true}),false);
 run=make();assert.equal(await run({trusted:true}),false);assert.equal(calls,1);
});
