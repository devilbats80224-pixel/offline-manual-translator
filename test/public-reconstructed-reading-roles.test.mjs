import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {reconstructedReadingRoles,exactFoam10ReconstructedRoles,resolveReconstructedReadingRoles,reconstructedRoleStamp,verifyReconstructedPrimaryRows,verifyReconstructedSupplementalRows,collectReconstructedExportSections} from './public-reconstructed-reading-roles.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
test('Foam10 keeps exact two legacy groups, two new source-only pages and one original primary after commitment',()=>{
 const catalog=JSON.parse(readFileSync(new URL('../src/public-reconstructed-body-catalog.json',import.meta.url),'utf8'));
 const edition='e0d1ddd1ce70631d6b9eec37859238098472c962a8028444de849a10c5d07acf';
 const groups=catalog.filter(g=>g.edition===edition),plan=exactFoam10ReconstructedRoles(groups);
 assert.equal(groups.length,4);assert.equal(plan.members,18);
 assert.equal(plan.primary.length,1);
 assert.deepEqual(plan.conditional,{page:2,index:12,sourceSHA:"1bdc26e819d03c4d26bd56cab54ac67d60a7b5ff54af6b7dceab821c861d682a",targetSHA:"96aa3edaf8e46d8690a56160229d7d0a4e9efac643277892e67ad53e15625bfd"});
 assert.deepEqual(plan.primary.map(r=>[r.page,r.index,r.sourceSHA,r.targetSHA]),[[5,4,'b9ca42d0d48d396d82ea045f3d6eedf300684ecdb3d21c364987b9895b9b3154','76907a1ac23764bfefce11a1ec022662d44df7d2461e97482fd73cdfd326db2b']]);
 assert.deepEqual(plan.supplemental.map(g=>[g.page,g.members.length]).sort((a,b)=>a[0]-b[0]),[[1,14],[2,1],[7,2]]);
 const p1=plan.supplemental.find(g=>g.page===1);
 assert.deepEqual(p1.members.slice(0,-1),groups.find(g=>g.page===1).members);
 assert.deepEqual(p1.members.at(-1),{sourceSHA:'a1137cdae452b4d2df749464dd5a73de74d5fcf3c17fb2ff839350a536ebc580',targetSHA:'d42617a58d67f90d92f8f8c8e4b4c7657fe2a02a2e61b91de85383c16d128247'});
 for(const q of [groups.filter(g=>g.page!==2),groups.filter(g=>g.page!==7),[...groups.slice(0,3),groups[0]],groups.map(g=>g.page===7?{...g,primaryGroups:[{member:0,rows:[]}]}:g),groups.map(g=>g.page===2?{...g,members:g.members.map(m=>({...m,targetSHA:'0'.repeat(64)}))}:g),groups.map(g=>g.page===2?{...g,legacyCompletePrimary:[]}:g)])assert.throws(()=>exactFoam10ReconstructedRoles(q),/Foam10 exact/);
 // Treating the original primary as a supplemental card still rejects the current role-complete
 // catalog projection. This does not claim that a browser was executed.
 assert.throws(()=>assert.equal(plan.supplemental.length,groups.length));
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8');
 const start=app.indexOf('async function reconstructedBodySection('),end=app.indexOf('function nativeParagraphObservation(',start);assert.ok(start>=0&&end>start);
 const adapter=app.slice(start,end),begin=adapter.indexOf('  const skipped=primary.filter(committed);'),duration=adapter.indexOf('  const usedDurations=[];',begin),final=adapter.indexOf('  if(!current()||!skipped.every(committed)',duration);
 assert.ok(begin>=0&&duration>begin&&final>duration);
 assert.match(adapter,/live\?\.readings===proof\.readings&&live\?\.supersededReadings===proof\.supersededReadings&&live\?\.durationReadings===proof\.durationReadings;/u);
 assert.match(adapter.slice(begin,duration),/const skipped=primary\.filter\(committed\);[\s\S]*?if\(skipped\.some\(g=>g\.member===member\)\|\|shortDuplicates\.has\(r\)\)continue;[\s\S]*?if\(proof\.supersededReadings\?\.includes\(r\)\)\{\s*const replacement=associated\?\.supersessions\.find\(p=>p\.previous===r\);\s*if\(!replacement\|\|replacement\.legacyCompleteRole===true\|\|activeAssociations\.get\(replacement\.reading\)\?\.current\(\)\|\|!compatibleReviewedParagraphTerms\(termMap,j\.profile,r\.source\)\)continue;\s*\}[\s\S]*?if\(knownAssociations\.includes\(r\)&&!association\?\.current\(\)\)continue;/u);
 assert.match(adapter.slice(duration,final),/const durationCurrent=\(\)=>\{if\(!valid\)return false;[\s\S]*?if\(!durationCurrent\(\)\|\|guardDomainSenseDraft\(r\.source,\{text:r\.target\}\)\.issue\)continue;\s*usedDurations\.push\(durationCurrent\);lines\.push\(r\.source\);result\.push\(r\.target\);/u);
 const finalChecks=adapter.slice(final,adapter.indexOf(' }catch{return null;}',final));
 assert.match(finalChecks,/^  if\(!current\(\)\|\|!skipped\.every\(committed\)\|\|!shortCurrent\(\)\|\|!usedAssociations\.every\(r=>r\.current\(\)\)\|\|!usedDurations\.every\(f=>f\(\)\)\|\|!rawDuplicateCurrent\(\)\|\|!archiveCurrent\(\)\|\|!lines\.length\)return null;\s*return \{records:Object\.freeze\(readingRecords\),current:\(\)=>current\(\)&&skipped\.every\(committed\)&&shortCurrent\(\)&&usedAssociations\.every\(r=>r\.current\(\)\)&&usedDurations\.every\(f=>f\(\)\)&&rawDuplicateCurrent\(\)&&archiveCurrent\(\),section:/u);
});
test('role-complete synthetic DOM and export pass; missing or duplicate readings refuse',()=>{
 const primary={index:1,sourceSHA:H('Source primary'),targetSHA:H('Primary target'),target:'Primary target'};
 const supplement={sourceSHA:H('Source review'),targetSHA:H('Review target'),target:'Review target'};
 const groups=[{page:1,members:[supplement]},{page:5,members:[primary],primaryGroups:[{member:0,rows:[primary]}]}];
 const plan=reconstructedReadingRoles(groups),body={5:{source:['a','Source primary'],target:['b','Primary target']}},cards=[{page:1,source:['Source review'],target:['Review target']}];
 const exact=()=>verifyReconstructedPrimaryRows(plan,body)+verifyReconstructedSupplementalRows(plan,cards);
 assert.equal(exact(),2);
 assert.throws(()=>verifyReconstructedSupplementalRows(plan,[...cards,{page:5,source:['Source primary'],target:['Primary target']}]),/card count/);
 assert.throws(()=>verifyReconstructedSupplementalRows(plan,[]),/card count/);
 assert.throws(()=>verifyReconstructedSupplementalRows(plan,[{page:1,source:['Source review'],target:['Source review']}]),/reading mismatch/);
 assert.throws(()=>verifyReconstructedSupplementalRows(plan,[{...cards[0],page:5}]),/page card/);
 assert.throws(()=>verifyReconstructedPrimaryRows(plan,{5:{source:['a','Source primary'],target:['b','Source primary']}}),/primary source\/target/);
 assert.throws(()=>verifyReconstructedPrimaryRows(plan,{}),/primary source\/target/);
 assert.throws(()=>reconstructedReadingRoles([{...groups[1],primaryGroups:[{member:0,rows:[primary]},{member:0,rows:[primary]}]}]),/primary member/);
 assert.throws(()=>reconstructedReadingRoles([{...groups[1],primaryGroups:[{member:1,rows:[primary]}]}]),/primary member/);
});

test('runtime-only supplemental addition must match exact extra source/target in card and export',()=>{
 const legacy={sourceSHA:H('Legacy source'),targetSHA:H('Legacy reading')},recovery={sourceSHA:H('New source'),targetSHA:H('New reading')};
 const plan={members:2,primary:[],supplemental:[{page:1,members:[legacy,recovery]}]};
 const card={page:1,source:['Legacy source','New source'],target:['Legacy reading','New reading']};
 const exportCard={label:'PDF 第 1 頁 · 核對來源閱讀（原圖未覆蓋）',source:card.source,target:card.target};
 assert.equal(verifyReconstructedSupplementalRows(plan,[card]),2);
 assert.equal(verifyReconstructedSupplementalRows(plan,collectReconstructedExportSections([exportCard]).cards),2);
 for(const wrong of [{...card,source:card.source.slice(0,1),target:card.target.slice(0,1)},{...card,source:['Legacy source','Legacy source'],target:['Legacy reading','Legacy reading']},{...card,target:['Legacy reading','Wrong reading']},{...card,source:[...card.source,'New source'],target:[...card.target,'New reading']}]){
  assert.throws(()=>verifyReconstructedSupplementalRows(plan,[wrong]),/incomplete|mismatch/);
  assert.throws(()=>verifyReconstructedSupplementalRows(plan,collectReconstructedExportSections([{...wrong,label:exportCard.label}]).cards),/incomplete|mismatch/);
 }
});

test('reading export rejects a duplicate normal primary page before assignment',()=>{
 const primary={index:0,sourceSHA:H('Primary source'),targetSHA:H('Primary target')};
 const supplement={sourceSHA:H('Review source'),targetSHA:H('Review target')};
 const plan=reconstructedReadingRoles([{page:1,members:[supplement]},{page:5,members:[primary],primaryGroups:[{member:0,rows:[primary]}]}]);
 const sections=Array.from({length:7},(_,i)=>({label:'PDF 第 '+(i+1)+' 頁',source:[i===4?'Primary source':'Page '+(i+1)],target:[i===4?'Primary target':'Page translated '+(i+1)]}));
 sections.push({label:'PDF 第 1 頁 · 核對來源閱讀（原圖未覆蓋）',source:['Review source'],target:['Review target']});
 const legacyBody={};
 // Old parser overwrites a conflicting prior occurrence and falsely passes.
 const duplicate=[...sections.slice(0,4),{label:'PDF 第 5 頁',source:['wrong source'],target:['wrong target']},...sections.slice(4)];
 for(const {label,source,target} of duplicate){const m=label.match(/^PDF 第 (\d+) 頁$/u);if(m)legacyBody[m[1]]={source,target};}
 assert.equal(Object.keys(legacyBody).length,7);
 assert.equal(verifyReconstructedPrimaryRows(plan,legacyBody),1);
 assert.throws(()=>collectReconstructedExportSections(duplicate),/duplicate reading download body page/);
 assert.throws(()=>collectReconstructedExportSections([...sections,sections[4]]),/duplicate reading download body page/);
 const valid=collectReconstructedExportSections(sections);
 assert.equal(Object.keys(valid.body).length,7);
 assert.equal(verifyReconstructedPrimaryRows(plan,valid.body)+verifyReconstructedSupplementalRows(plan,valid.cards),2);
});

test('a native conditional exact primary and its legacy source-only card cannot duplicate or disappear',()=>{
 const row={page:2,index:0,sourceSHA:H('Source reviewed exact'),targetSHA:H('核對中文')},member={sourceSHA:row.sourceSHA,targetSHA:row.targetSHA};
 const plan={conditional:row,primary:[],supplemental:[{page:2,members:[member]}],members:1};
 const body={2:{source:['Source reviewed exact'],target:['核對中文']}},card={page:2,source:['Source reviewed exact'],target:['核對中文']};
 const committed=resolveReconstructedReadingRoles(plan,body);
 assert.equal(verifyReconstructedPrimaryRows(committed,body),1);assert.equal(verifyReconstructedSupplementalRows(committed,[]),0);
 assert.throws(()=>verifyReconstructedSupplementalRows(committed,[card]),/card count/);
 assert.throws(()=>resolveReconstructedReadingRoles(plan,{2:{source:['Source reviewed exact'],target:['錯誤草稿']}}),/neither exact current reading nor original/);
 const heldBody={2:{source:['Source reviewed exact'],target:['Source reviewed exact']}},held=resolveReconstructedReadingRoles(plan,heldBody);
 assert.equal(verifyReconstructedPrimaryRows(held,heldBody),0);assert.equal(verifyReconstructedSupplementalRows(held,[card]),1);
 assert.throws(()=>verifyReconstructedSupplementalRows(held,[]),/card count/);
 assert.throws(()=>verifyReconstructedSupplementalRows(held,[{...card,target:['Other draft']}]),/reading mismatch/);
 assert.throws(()=>resolveReconstructedReadingRoles(plan,{2:{source:['Changed source'],target:['核對中文']}}),/native source missing/);
 assert.notEqual(reconstructedRoleStamp(committed),reconstructedRoleStamp(held));
});
