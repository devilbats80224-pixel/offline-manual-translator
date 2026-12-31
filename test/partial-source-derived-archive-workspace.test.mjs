import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import * as archive from '../src/reviewed-results-pack.mjs';
import {exportBodyReceipt,exportImageReceipt} from '../src/workspace.mjs';
test('partially archived Fo25 portable workspace independently rebinds only actual exact archived pages',()=>{
 const p=packs.find(x=>x.id==='foamtec-25'),prior=archive.readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),sections=structuredClone(p.nativeSkeleton),storedBody=structuredClone(exportBodyReceipt(prior.body)),storedImages=structuredClone(exportImageReceipt(prior.images));
 const overrides={body:prior.body.map(r=>r.lines.map(()=>null)),images:prior.images.map(r=>r.lines.map(()=>null))};
 assert.ok([3,4,6,7].every(page=>prior.completedFramePages.includes(page)));const unarchived=prior.body.findIndex((_,i)=>!prior.completedFramePages.includes(i+1));assert.ok(unarchived>=0);
 let current=true;const input={prior,documentSHA:p.rawSHA,sections,storedBody,storedImages,overrides,blocked:()=>false,current:()=>current};
 assert.equal(archive.readCurrentSourceDerivedArchiveWorkspace(input),null,'partial document cannot impersonate full');
 const rows=archive.readCurrentPartialSourceDerivedArchiveWorkspace(input);assert.ok(rows?.current());assert.deepEqual(rows.pages,prior.completedFramePages);assert.equal(rows.read(unarchived+1),null);assert.equal(rows.read(3).body,prior.body[2]);assert.equal(rows.read(3).image,prior.images[2]);assert.equal(rows.paintAuthority,false);assert.equal(rows.saveAuthority,false);
 storedBody[unarchived].result[0]+='使用者自訂';assert.ok(rows.read(3)?.current(),'unrelated nonarchived edit remains ordinary');
 storedBody[2].result[0]+='使用者自訂';assert.equal(rows.read(3),null);assert.ok(rows.read(4)?.current(),'affected archived page only');storedBody[2].result[0]=prior.body[2].result[0];assert.equal(rows.read(3),null,'sticky stale');
 const changed=archive.readCurrentPartialSourceDerivedArchiveWorkspace({...input,blocked:s=>s===prior.body[3].lines[0]});assert.equal(changed?.read(4)??null,null);
 assert.equal(archive.readCurrentPartialSourceDerivedArchiveWorkspace({...input,documentSHA:'0'.repeat(64)}),null);
 const different=archive.readCurrentPartialSourceDerivedArchiveWorkspace(input);storedImages[5]={...storedImages[5]};assert.equal(different.read(6),null,'changed stored receipt identity');
 current=false;assert.equal(rows.read(4),null);assert.equal(rows.current(),false);
});

test('normal partial workspace restore preserves edited/unarchived pages and only exact source-derived rows bypass generic restoration',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),at=app.indexOf('async function addOne('),end=app.indexOf('async function addFiles(',at),source=app.slice(at,end);
 assert.match(source,/prior\.completedFramePages\.length<prior\.body\.length/);
 assert.ok(source.indexOf('partialWorkspaceArchive=readCurrentPartialSourceDerivedArchiveWorkspace(')<source.indexOf('const restoreTerms=receipt.length'));
 assert.match(source,/!j\.publicTechnicalImagePending\?\.has\(i\+1\)&&partialWorkspaceArchive\?\.read\(i\+1\)/);
 assert.match(source,/if\(exactArchive\?\.current\(\)\)\{restoredWorkspaceArchivePages\.set\(i,exactArchive\);receipt\[i\]=exactArchive\.body;.*continue;/);
 assert.match(source,/if\(!restoredWorkspaceArchivePages\.has\(i\)\)await restoreMainBodyGroups/);
 assert.match(source,/if\(exactArchive\)\{if\(!exactArchive\.current\(\)\)throw Error\(.*\);j\.imageSections\.push\(exactArchive\.image\);continue;/);
 assert.match(source,/j\.bundledDraftPrior=partialWorkspacePrior/);
 assert.match(source,/const prior=\{\.\.\.await refreshConflictImageSection/);
});
