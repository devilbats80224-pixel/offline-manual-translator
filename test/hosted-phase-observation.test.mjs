import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFile} from 'node:fs/promises';
test('hosted stage names first browser and child boundaries before their awaited work',async()=>{
 const source=await readFile(new URL('./hosted-smoke.mjs',import.meta.url),'utf8');
 assert.ok(/await phase\.during\('package-stage',\(\)=>stagePages\(/u.test(source),'Missing required hosted phase marker');
 assert.ok(/await phase\.during\('chrome-launch',\(\)=>chromium\.launchPersistentContext\(/u.test(source),'Missing required hosted phase marker');
 assert.ok(/await phase\.during\('hosted-navigation',\(\)=>page\.goto\(/u.test(source),'Missing required hosted phase marker');
 assert.ok(/phase\.during\('sop-roi-child',/u.test(source),'Missing required hosted phase marker');
 assert.ok(/phase\.during\(viewport==='desktop'\?'catalog-desktop-child':'catalog-android-child',/u.test(source),'Missing required hosted phase marker');
});
test('on failure phase output identifies the first boundary without error or fixture data',async()=>{
 const {makeHostedPhases}=await import('./hosted-phase-observation.mjs');
 const lines=[];let t=0;const phase=makeHostedPhases({write:x=>lines.push(JSON.parse(x).hostedPhase),clock:()=>t++});
 await assert.rejects(phase.during('sop-roi-child',()=>{throw Error('private fixture candidate');}));
 assert.deepEqual(lines.map(({phase,state})=>[phase,state]),[['sop-roi-child','begin'],['sop-roi-child','fail']]);
 assert.doesNotMatch(JSON.stringify(lines),/private|fixture candidate/u);
 await phase.during('chrome-launch',async()=>true);
 assert.deepEqual(lines.slice(-2).map(({state})=>state),['begin','end']);
 await assert.rejects(phase.during('raw source path',()=>{}),/Invalid hosted phase/u);
});
