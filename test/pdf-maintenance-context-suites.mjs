import assert from 'node:assert/strict';
const profile=process.argv[2]??'desktop';
assert.ok(['desktop','ios-webkit','android-chromium'].includes(profile),'Unknown PDF context test profile');
const suites=[
 ['same-context full PDF reuse','unchanged source and rendered Chinese across reopening',()=>import('./pdf-context-reuse-smoke.mjs')],
 ['cassette context and changed-scope refusal','unchanged Chinese on legitimate reuse; edited context/typo preserve original without borrowing a translation',()=>import('./pdf-cassette-context-smoke.mjs')],
 ['same-context partial PDF reuse','same confirmed Chinese preview and exported ink for unchanged pages, edited conditions and IDs retained',()=>import('./pdf-maintenance-partial-smoke.mjs')],
 ['OCR image labels in their original place','safe label replaced in preview and export; graphic pixels unchanged and unsafe label not counted',()=>import('./ocr-in-place-browser.mjs')],
 ['trim highlight while preserving nearby graphics','trim only the proven tail in preview and PDF, preserve blue graphic pixels',()=>import('./pdf-highlight-tail-browser.mjs')],
];
suites.push(['complete residue statements without a final period','typed residue and repeat-scrub clauses retain separate tools, paint the source rows and export',()=>import('./pdf-tel-residue-wipe-smoke.mjs')]);
suites.push(['bounded public sentence fallback','approved public example paints preview and export; blocked, unavailable or wrong-unit result never replaces source',()=>import('./public-sentence-fallback-browser.mjs')]);
suites.push(['automatic ordinary short excerpt fallback','actual packaged upload, automatic safe excerpt, privacy and local unavailable drafts',()=>import('./automatic-excerpt-browser.mjs')]);
suites.push(['automatic ordinary equipment lookup','ordinary source owned generic and catalog lookups with confidentiality guard',()=>import('./automatic-ordinary-lookup-browser.mjs')]);
suites.push(['complete portable backup and actual draft reuse','new device import, exact contextual reuse, custom terms, tombstones and fixed workflow',()=>import('./automatic-portable-browser.mjs')]);
suites.push(['offline UTF-8 text document','actual auto preview, byte-exact TXT download, durable reuse and invalid encoding',()=>import('./plain-text-packaged-browser.mjs')]);
suites.push(['current-file consent for unresolved excerpts','unregistered short list requires consent; restricted lines, file switch, no-learning and no-oversharing stay fail closed',()=>import('./consented-excerpts-browser.mjs')]);
if(profile==='desktop')suites.push(['optional native Chrome sentence fallback','explicit user gesture only; local private mock paints preview and export, with no providers called',()=>import('./native-sentence-fallback-browser.mjs')]);
const networkNames=new Set(['bounded public sentence fallback','automatic ordinary short excerpt fallback','automatic ordinary equipment lookup','complete portable backup and actual draft reuse','current-file consent for unresolved excerpts']);
const groups={core:suites.filter(([name])=>!networkNames.has(name)),network:suites.filter(([name])=>networkNames.has(name))};
const group=process.env.PDF_CONTEXT_GROUP??'all';
assert.ok(group==='all'||Object.hasOwn(groups,group),'Unknown PDF context test group');
const runList=group==='all'?suites:groups[group];
assert.ok(runList.length>0,'PDF context test group must not be empty');
if(process.argv.includes('--list'))console.log(JSON.stringify(runList.map(([name])=>name)));
else for(const [name,expected,run] of runList){
 const t=performance.now();
 console.log('PDF context check START: '+profile+' / '+name+'; expected: '+expected);
 try{await run();}
 catch(e){
  console.error('PDF context check FAILED: '+profile+' / '+name+'; expected: '+expected+'; observed: see immediately following first assertion.');
  throw e;
 }
 console.log('PDF context check PASS: '+profile+' / '+name+' ('+Math.round(performance.now()-t)+'ms)');
}
