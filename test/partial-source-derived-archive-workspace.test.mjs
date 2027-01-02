import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
import {registerHooks} from 'node:module';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import * as archive from '../src/reviewed-results-pack.mjs';
import installedFrames from '../src/public-draft-first-preview.mjs';
import {exportBodyReceipt,exportImageReceipt} from '../src/workspace.mjs';
test('deliberately partial Fo25 installed view independently rebinds only actual exact archived pages',async()=>{
 const p=packs.find(x=>x.id==='foamtec-25'),args={sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe},full=archive.readEarlyBundledDraft(args),omitted=2;
 assert.ok(full?.completedFramePages?.includes(omitted));assert.equal(full.completedFramePages.length,p.pages,'production retains all current completed pages');
 const removed=installedFrames.filter(f=>f.edition===p.rawSHA&&f.page===omitted&&f.complete===true);
 assert.equal(removed.length,1,'exact original installed source frame, not a generated replacement');
 // Load an isolated instance of the actual reader, with ONLY its installed
 // frame module binding filtered in this test. Keep every other production
 // source/target/ownership guard and all genuine retained records unchanged.
 // A public caller-supplied frames array cannot mint this private custody.
 const readerURL=new URL('../src/reviewed-results-pack.mjs?partial-workspace-fixture',import.meta.url).href;
 const framesURL=new URL('../src/public-draft-first-preview.mjs',import.meta.url).href;
 const offered='data:text/javascript,'+encodeURIComponent('import frames from '+JSON.stringify(framesURL)+';export default frames.filter(f=>!(f.edition==='+JSON.stringify(p.rawSHA)+'&&f.page==='+omitted+'&&f.complete===true));');
 const hook=registerHooks({resolve(specifier,context,next){if(context.parentURL===readerURL&&specifier==='./public-draft-first-preview.mjs')return {url:offered,shortCircuit:true};return next(specifier,context);}});
 let partialReader;try{partialReader=await import(readerURL);}finally{hook.deregister();}
 const prior=partialReader.readEarlyBundledDraft(args),sections=structuredClone(p.nativeSkeleton),storedBody=structuredClone(exportBodyReceipt(full.body)),storedImages=structuredClone(exportImageReceipt(full.images));
 assert.ok(prior);assert.deepEqual(prior.completedFramePages,full.completedFramePages.filter(page=>page!==omitted));assert.equal(prior.completedFramePages.length,p.pages-1);
 assert.equal(archive.readCurrentPartialSourceDerivedArchiveWorkspace({prior,documentSHA:p.rawSHA,sections,storedBody,storedImages,overrides:{body:prior.body.map(r=>r.lines.map(()=>null)),images:prior.images.map(r=>r.lines.map(()=>null))},blocked:()=>false,current:()=>true}),null,'test-only isolated brand never becomes production custody');
 const overrides={body:prior.body.map(r=>r.lines.map(()=>null)),images:prior.images.map(r=>r.lines.map(()=>null))};
 assert.ok([3,4,6,7].every(page=>prior.completedFramePages.includes(page)));const unarchived=prior.body.findIndex((_,i)=>!prior.completedFramePages.includes(i+1));assert.equal(unarchived+1,omitted);
 let current=true;const input={prior,documentSHA:p.rawSHA,sections,storedBody,storedImages,overrides,blocked:()=>false,current:()=>current};
 assert.equal(partialReader.readCurrentSourceDerivedArchiveWorkspace(input),null,'partial document cannot impersonate full');
 const rows=partialReader.readCurrentPartialSourceDerivedArchiveWorkspace(input);assert.ok(rows?.current());assert.deepEqual(rows.pages,prior.completedFramePages);assert.equal(rows.read(unarchived+1),null);assert.equal(rows.read(3).body,prior.body[2]);assert.equal(rows.read(3).image,prior.images[2]);assert.equal(rows.paintAuthority,false);assert.equal(rows.saveAuthority,false);
 storedBody[unarchived].result[0]+='使用者自訂';assert.ok(rows.read(3)?.current(),'unrelated nonarchived edit remains ordinary');
 storedBody[2].result[0]+='使用者自訂';assert.equal(rows.read(3),null);assert.ok(rows.read(4)?.current(),'affected archived page only');storedBody[2].result[0]=prior.body[2].result[0];assert.equal(rows.read(3),null,'sticky stale');
 const changed=partialReader.readCurrentPartialSourceDerivedArchiveWorkspace({...input,blocked:s=>s===prior.body[3].lines[0]});assert.equal(changed?.read(4)??null,null);
 assert.equal(partialReader.readCurrentPartialSourceDerivedArchiveWorkspace({...input,documentSHA:'0'.repeat(64)}),null);
 const different=partialReader.readCurrentPartialSourceDerivedArchiveWorkspace(input);storedImages[5]={...storedImages[5]};assert.equal(different.read(6),null,'changed stored receipt identity');
 current=false;assert.equal(rows.read(4),null);assert.equal(rows.current(),false);
});

test('normal partial workspace restore preserves edited/unarchived pages and only exact source-derived rows bypass generic restoration',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),at=app.indexOf('async function addOne('),end=app.indexOf('async function addFiles(',at),source=app.slice(at,end);
 assert.match(source,/if\(prior\?\.completedFramePages\?\.length\)\{/);
 assert.doesNotMatch(source,/prior\.completedFramePages\.length<prior\.body\.length/);
 assert.ok(source.indexOf('partialWorkspaceArchive=readCurrentPartialSourceDerivedArchiveWorkspace(')<source.indexOf('const restoreTerms=receipt.length'));
 assert.match(source,/j\.publicTechnicalImagePending\?\.has\(i\+1\)\?null:partialWorkspaceArchive\?\.read\(i\+1\)/);
 assert.match(source,/if\(exactArchive\?\.current\(\)\)\{restoredWorkspaceArchivePages\.set\(i,exactArchive\);receipt\[i\]=exactArchive\.body;.*continue;/);
 assert.match(source,/if\(!restoredWorkspaceArchivePages\.has\(i\)\)await restoreMainBodyGroups/);
 assert.match(source,/if\(exactArchive\)\{if\(!exactArchive\.current\(\)\)throw Error\(.*\);j\.imageSections\.push\(exactArchive\.image\);continue;/);
 assert.match(source,/j\.bundledDraftPrior=partialWorkspacePrior/);
 assert.match(source,/const prior=\{\.\.\.await refreshConflictImageSection/);
});

test('actual pending single-image source branch never treats Boolean false as a partial archive receipt',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const start=app.indexOf('const exactArchive=',app.indexOf('const restoredIndependent=new WeakMap()')),end=app.indexOf('const keepOriginal=',start);assert.ok(start>=0&&end>start);const route=app.slice(start,end);
 const run=new Function('j','partialWorkspaceArchive','receipt','restoredWorkspaceArchivePages','i','calls','for(let once=0;once<1;once++){'+route+'calls.push("normal");}return calls;');
 const j={publicTechnicalImagePending:new Set([5]),keptOriginalByPage:[]},receipt=Array(8).fill(null),restored=new Map(),calls=[],current={body:{},current:()=>true};
 const archive={read(page){calls.push(page);return current;}};
 // The actual Yale pending marker returned false previously, then
 // exactArchive?.current() invoked missing Boolean.current and threw.
 assert.deepEqual(run(j,archive,receipt,restored,4,calls),['normal']);assert.equal(restored.size,0);
 calls.length=0;assert.deepEqual(run(j,archive,receipt,restored,3,calls),[4]);assert.equal(restored.get(3),current);assert.equal(receipt[3],current.body);
 calls.length=0;assert.deepEqual(run(j,null,receipt,restored,4,calls),['normal']);
 calls.length=0;assert.deepEqual(run(j,{read:()=>({current:()=>false})},receipt,restored,2,calls),['normal']);assert.equal(restored.has(2),false);
});

test('workspace readback does not report success when a real source job failed to open',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=app.indexOf("$('workspace-open').onchange=async e=>"),b=app.indexOf('if(memoryPending)',a);assert.ok(a>=0&&b>a);
 const run=async(results)=>{
  const calls=[],nodes={'workspace-open':{},profile:{},terms:{},status:{dataset:{}}};
  const state={jobs:results.map(()=>({file:{},sections:[],glossary:'',imageSections:[],imageGlossary:'',repairs:[]})),preset:'auto',glossary:''};
  let i=0;const deps={syntheticPublic:false,memoryBootstrap:Promise.resolve(),loading:false,running:null,activeBatch:null,jobs:[],current:null,localCache:new Map(),lastPreset:'auto',confirm:()=>true,$:id=>nodes[id],readWorkspace:async()=>state,normalizeAutomaticGlossary:()=>'',addOne:async()=>results[i++],saveRepeat:async j=>{calls.push(['repeat',j]);return false;},status:(_text,bad)=>{nodes.status.dataset.bad=String(!!bad);calls.push(['status',!!bad]);},setButtons:()=>{},redraw:()=>{},openPdfPreview:()=>calls.push(['preview'])};
  new Function(...Object.keys(deps),app.slice(a,b))(...Object.values(deps));await nodes['workspace-open'].onchange({currentTarget:{files:[{}],value:'x'}});return calls;
 };
 const good={doc:{},error:null},broken={doc:null,error:'existing source held'};
 assert.deepEqual(await run([broken]),[['status',true]]);
 assert.deepEqual(await run([good,broken]),[['repeat',good],['status',true]]);
 assert.deepEqual(await run([good]),[['repeat',good],['status',false],['preview']]);
});

test('complete current archive with one user edit keeps other source-derived pages exact',()=>{
 const p=packs.find(x=>x.id==='foamtec-25'),prior=archive.readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});
 const sections=structuredClone(p.nativeSkeleton),storedBody=structuredClone(exportBodyReceipt(prior.body)),storedImages=structuredClone(exportImageReceipt(prior.images));
 const overrides={body:prior.body.map(r=>r.lines.map(()=>null)),images:prior.images.map(r=>r.lines.map(()=>null))};
 const input={prior,documentSHA:p.rawSHA,sections,storedBody,storedImages,overrides,blocked:()=>false,current:()=>true};
 assert.equal(prior.completedFramePages.length,p.pages);
 storedBody[2].result[0]+='使用者自訂';
 const rows=archive.readCurrentPartialSourceDerivedArchiveWorkspace(input);
 assert.ok(rows?.current());assert.equal(rows.read(3),null);assert.equal(rows.read(4).body,prior.body[3]);assert.equal(rows.read(6).image,prior.images[5]);
 assert.match(storedBody[2].result[0],/使用者自訂$/);assert.equal(rows.paintAuthority,false);assert.equal(rows.saveAuthority,false);
});
