import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {coreWorkflowDefaults,createCoreWorkflowState,retireObsoleteCoreWorkflowPreferences,obsoleteCoreWorkflowKeys,normalizeAutomaticGlossary,automaticGlossaryForProfile,createAutomaticStorageProtection} from '../src/automatic-workflow.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {parseGlossary} from '../src/core.mjs';
test('normal workflow is fixed and the actual data management view no longer contains choice controls',()=>{
 const shell=readFileSync(new URL('../src/shell.html',import.meta.url),'utf8');
 assert.match(shell,/<div id="workflow-state" hidden inert aria-hidden="true">/);
 assert.match(shell,/<button id="settings-open"[^>]+data-open-utility="storage"/);
 assert.doesNotMatch(shell,/id="settings-panel"|id="memory-protect"/);
 assert.deepEqual(Object.values(coreWorkflowDefaults),[true,true,true,true,true,true,true,true,false,false]);
 for(const id of Object.keys(coreWorkflowDefaults))assert.doesNotMatch(shell,new RegExp('<input[^>]*id="'+id+'"'));
 const normal=createCoreWorkflowState(),offline=createCoreWorkflowState({offlineOnly:true});
 assert.deepEqual(Object.fromEntries(Object.entries(normal).map(([id,r])=>[id,r.checked])),coreWorkflowDefaults);
 assert.ok(Object.values(offline).every(r=>r.checked===false));
 assert.throws(()=>{normal['public-auto'].checked=false;},TypeError);
 assert.throws(()=>{normal['memory-enabled'].checked=false;},TypeError);
 assert.match(shell,/<input id="folder-backup-drafts" type="checkbox">/);assert.doesNotMatch(shell,/<input[^>]*id="profile"/);
 assert.match(shell,/id="storage-clear-selected"|id="local-memory-list"/);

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

test('actual ordinary policy ignores obsolete stored false and removed event handlers while explicit clear remains',()=>{
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8');
 assert.match(app,/workflowState=createCoreWorkflowState\(\{offlineOnly:fullSopOffline\}\)/u);
 assert.match(app,/if\(Object.hasOwn\(workflowState,id\)\)return Object.freeze\(\{checkbox\}\);/u);
 assert.doesNotMatch(app,/memoryOption\.checkbox\.onchange|historyOption\.checkbox\.onchange|repeatOption\.checkbox\.onchange|onlineMirror\.onchange|savedResults\.onchange/u);
 assert.match(app,/\$\('memory-clear'\)\.onclick=/u);assert.match(app,/clearHistoryRecords/u);
 assert.match(app,/mountLocalMemoryInventory/u);assert.match(app,/const scopeFor=j=>j\?\.profile\?\?'fab';/u);assert.doesNotMatch(app,/\$\('profile'\)\.addEventListener|recordLearning\(|pendingTermHints\(/u);
});

test('normal migration removes only legacy false preferences; same-origin current approval reader sees enabled memory while SOP isolate never touches storage',()=>{
 const rows=new Map(obsoleteCoreWorkflowKeys.map(k=>[k,'off']));
 rows.set('paperflow.private-corrections.v1','exact local corrections');rows.set('paperflow.folder-backup-drafts.enabled','off');rows.set('paperflow.private-repeat-cleared.v1','fence');
 const storage={getItem:k=>rows.get(k)??null,removeItem:k=>rows.delete(k)};
 assert.equal(retireObsoleteCoreWorkflowPreferences({offlineOnly:true,getStorage:()=>{throw Error('must not access');}}),false);
 assert.equal(storage.getItem('paperflow.private-corrections.v1.enabled'),'off');
 assert.equal(retireObsoleteCoreWorkflowPreferences({getStorage:()=>storage}),true);
 assert.equal(storage.getItem('paperflow.private-corrections.v1.enabled'),null);assert.equal(storage.getItem('paperflow.private-corrections.v1'),'exact local corrections');
 assert.deepEqual([...rows.keys()].sort(),['paperflow.folder-backup-drafts.enabled','paperflow.private-corrections.v1','paperflow.private-repeat-cleared.v1']);
});
