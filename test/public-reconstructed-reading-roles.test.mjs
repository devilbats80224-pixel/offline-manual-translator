import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {reconstructedReadingRoles,exactFoam10ReconstructedRoles,verifyReconstructedPrimaryRows,verifyReconstructedSupplementalRows,collectReconstructedExportSections} from './public-reconstructed-reading-roles.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
test('Foam10 keeps exact two legacy groups, two new source-only pages and one original primary after commitment',()=>{
 const catalog=JSON.parse(readFileSync(new URL('../src/public-reconstructed-body-catalog.json',import.meta.url),'utf8'));
 const edition='e0d1ddd1ce70631d6b9eec37859238098472c962a8028444de849a10c5d07acf';
 const groups=catalog.filter(g=>g.edition===edition),plan=exactFoam10ReconstructedRoles(groups);
 assert.equal(groups.length,4);assert.equal(plan.members,17);
 assert.equal(plan.primary.length,1);
 assert.deepEqual(plan.primary.map(r=>[r.page,r.index,r.sourceSHA,r.targetSHA]),[[5,4,'b9ca42d0d48d396d82ea045f3d6eedf300684ecdb3d21c364987b9895b9b3154','76907a1ac23764bfefce11a1ec022662d44df7d2461e97482fd73cdfd326db2b']]);
 assert.deepEqual(plan.supplemental.map(g=>[g.page,g.members.length]).sort((a,b)=>a[0]-b[0]),[[1,13],[2,1],[7,2]]);
 for(const q of [groups.filter(g=>g.page!==2),groups.filter(g=>g.page!==7),[...groups.slice(0,3),groups[0]],groups.map(g=>g.page===7?{...g,primaryGroups:[{member:0,rows:[]}]}:g),groups.map(g=>g.page===2?{...g,members:g.members.map(m=>({...m,targetSHA:'0'.repeat(64)}))}:g)])assert.throws(()=>exactFoam10ReconstructedRoles(q),/Foam10 exact/);
 // Treating the original primary as a supplemental card still rejects the current role-complete
 // catalog projection. This does not claim that a browser was executed.
 assert.throws(()=>assert.equal(plan.supplemental.length,groups.length));
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8');
 assert.match(app,/live\?\.readings===proof\.readings&&live\?\.supersededReadings===proof\.supersededReadings/u);
 assert.match(app,/const skipped=primary\.filter\(committed\);[\s\S]*?if\(skipped\.some\(g=>g\.member===member\)\|\|shortDuplicates\.has\(r\)\)continue;[\s\S]*?if\(proof\.supersededReadings\?\.includes\(r\)\)\{\s*const replacement=associated\?\.supersessions\.find\(p=>p\.previous===r\);\s*if\(!replacement\|\|activeAssociations\.get\(replacement\.reading\)\?\.current\(\)\|\|!compatibleReviewedParagraphTerms\(termMap,j\.profile,r\.source\)\)continue;\s*\}[\s\S]*?if\(knownAssociations\.includes\(r\)&&!association\?\.current\(\)\)continue;[\s\S]*?if\(!current\(\)\|\|!skipped\.every\(committed\)\|\|!shortCurrent\(\)\|\|!usedAssociations\.every\(r=>r\.current\(\)\)\|\|!lines\.length\)return null;/u);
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
