import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {glossarySeed,parseGlossary} from '../src/core.mjs';
import {fileCorrectionScope,findScopedCorrection,readCorrections,rememberCorrection,serializeCorrections} from '../src/translation-memory.mjs';

const sha=s=>createHash('sha256').update(s).digest('hex');
const edition='a'.repeat(64),other='b'.repeat(64),scope=fileCorrectionScope('fab',edition);
const source='Fig 81b: Unloading Diamond ScrubPAD™ onto UltraSOLV® Sponge';
const target='圖 81b：把鑽石研磨墊（Diamond ScrubPAD™）上的沉積物轉到無塵清潔海綿（UltraSOLV®）上。';
const units=[{text:'Previous nearby text.'},{text:source,boxes:[{x:20.124,y:151,w:190,h:10},{x:20.124,y:137,w:65,h:10}]},{text:'Next nearby text.'}];
const original={p:2,view:{rotation:0},units};
const doc={fileDigest:edition,sections:[{p:1,view:{rotation:0},units:[]},original]};
const association={version:1,state:'owner-approved',edition,page:2,rotation:0,role:'figure',
 unitSha:sha(source),approvalSha:'c'.repeat(64),boxes:units[1].boxes.map(({x,y,w,h})=>[x,y,w,h]),
 neighbors:[sha(units[0].text),sha(units[2].text)]};
const entry={scope,source,translation:target,association};
const terms=parseGlossary(glossarySeed), options={maintenanceContext:true};

test('private v1 handoff round-trips credited physical slots without exposing them to a legacy text-only import',async()=>{
 const {resolveReviewedSourcePage}=await import('../src/private-reviewed-source-association.mjs');
 const json=JSON.stringify({schema:'paperflow-corrections-v1',items:[],reviewedSlots:[entry]});
 const list=readCorrections(json), encoded=JSON.parse(serializeCorrections(list));
 assert.deepEqual(encoded.items,[]);
 assert.deepEqual(encoded.reviewedSlots,[entry]);
 assert.equal(findScopedCorrection(list,scope,source),null);
 const page=await resolveReviewedSourcePage({entries:list,doc,section:original,scope,terms,options});
 assert.equal(page.get(units[1]),target);
});

test('a held/unlisted, modified, duplicated, moved or wrong-role source slot cannot be used',async()=>{
 const {resolveReviewedSourcePage}=await import('../src/private-reviewed-source-association.mjs');
 const tryOne=async(e,d=doc)=>resolveReviewedSourcePage({entries:[e],doc:d,section:d.sections[1],scope,terms,options});
 const mutate=f=>{const d=structuredClone(doc);f(d);return d;};
 assert.equal((await tryOne({...entry,association:{...association,state:'held'}})).size,0);
 assert.equal((await tryOne({...entry,association:{...association,role:'operation'}})).size,0);
 assert.equal((await tryOne({...entry,translation:target.replace('81b','82b')})).size,0);
 assert.equal((await tryOne(entry,mutate(d=>{d.fileDigest=other;}))).size,0);
 assert.equal((await resolveReviewedSourcePage({entries:[entry],doc,section:original,scope:fileCorrectionScope('litho',edition),terms,options})).size,0);
 assert.equal((await tryOne(entry,mutate(d=>{d.sections[0].units.push({text:source});}))).size,0);
 assert.equal((await tryOne(entry,mutate(d=>{d.sections[1].units[1].boxes.reverse();}))).size,0);
 assert.equal((await tryOne(entry,mutate(d=>{d.sections[1].units[1].boxes[0].y++;}))).size,0);
 assert.equal((await tryOne(entry,mutate(d=>{d.sections[1].units[1].text=source.replace('ScrubPAD','SCRUBPAD');}))).size,0);
 assert.equal((await tryOne(entry,mutate(d=>{d.sections[1].units[0].text='Different previous nearby text.';}))).size,0);
 assert.equal((await tryOne(entry,mutate(d=>{d.sections[1].view.rotation=90;}))).size,0);
 assert.equal((await resolveReviewedSourcePage({entries:[entry,entry],doc,section:original,scope,terms,options})).size,0);
});

test('ordinary manually saved correction still wins and can be exported to v1 legacy without a slot',async()=>{
 const list=readCorrections(JSON.stringify({schema:'paperflow-corrections-v1',items:[],reviewedSlots:[entry]}));
 const manual={scope,source,translation:target.replace('把鑽石研磨墊','將鑽石研磨墊')};
 const merged=rememberCorrection(list,manual);
 assert.equal(findScopedCorrection(merged,scope,source),manual.translation);
 const {resolveReviewedSourcePage}=await import('../src/private-reviewed-source-association.mjs');
 assert.equal((await resolveReviewedSourcePage({entries:merged,doc,section:original,scope,terms,options,
  overridden:u=>findScopedCorrection(merged,scope,u.text)!==null})).size,0);
 assert.equal(JSON.parse(serializeCorrections(merged)).items.length,1);
});

test('owner-selected local correction backup preserves slot boundaries and clear revokes stale restore',async()=>{
 const {createDurableMemory}=await import('../src/local-durable-memory.mjs');
 const json=JSON.stringify({schema:'paperflow-corrections-v1',items:[],reviewedSlots:[entry]});
 const validate=x=>({automatic:'',glossary:'',corrections:x?.corrections?serializeCorrections(readCorrections(x.corrections)):''});
 const fixture=()=>{
  let saved;
  const move=async f=>{
   if(f){const v=f(structuredClone(saved));if(v!==undefined)saved=structuredClone(v);}
   return structuredClone(saved);
  };
  return ()=>createDurableMemory({move,seed:()=>({}),validate});
 };
 const origin=fixture(),active=origin();
 await active.start();
 await active.save({corrections:json});
 const backup=await origin().start();
 assert.equal(JSON.parse(backup.data.corrections).reviewedSlots.length,1);
 const target=fixture(),restore=target();
 await restore.start();
 assert.equal(await restore.restoreIfEmpty(backup),true);
 assert.deepEqual(readCorrections((await target().start()).data.corrections),[entry]);
 await restore.clear();
 assert.equal(await restore.restoreIfEmpty(backup),false);
 assert.equal((await target().start()).data.corrections,'');
});

test('ambiguous, downgraded or held manifest entries are rejected during local import',()=>{
 const doc=(items,reviewedSlots)=>JSON.stringify({schema:'paperflow-corrections-v1',items,reviewedSlots});
 assert.throws(()=>readCorrections(doc([entry],[])),/無法讀取/u);
 assert.throws(()=>readCorrections(doc([],[entry,entry])),/重複/u);
 assert.throws(()=>readCorrections(doc([],[{...entry,association:{...association,state:'held'}}])),/核對資料/u);
 assert.throws(()=>readCorrections(doc([],[{...entry,association:{...association,version:9}}])),/核對資料/u);
});
