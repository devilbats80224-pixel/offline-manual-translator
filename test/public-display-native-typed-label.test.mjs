import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {renderText,parseGlossary} from '../src/core.mjs';import {defaultTerms} from '../src/glossary.mjs';
// Actual original SHA and independently extracted p7/p8 source transforms.
// This tests the exact worker typed-reading gate, before rendering or Save.
test('pinned public display fixture uses exact current labels, not obsolete glossary suffix; brands and source geometry unchanged',async()=>{
 const src=await readFile(new URL('./public-display-native-save-browser.mjs',import.meta.url),'utf8'),a=src.indexOf('const digest='),b=src.indexOf('const open=',a);assert.ok(a>=0&&b>a);
 const {digest,cases}=new Function(src.slice(a,b)+'return {digest,cases};')();assert.equal(digest,'d321224692b53902043c190366a761ac219177a4acf0c178db9c4462c36efc9c');
 const pack=packs.find(x=>x.rawSHA===digest);assert.equal(pack.rawBytes,901876);assert.equal(pack.pages,11);
 for(const row of cases){const page=pack.nativeSkeleton[row.p-1],lines=page.units.map(u=>u.orig),units=page.units.filter(u=>u.orig===row.source);assert.equal(units.length,1);
  if(row.source==='Slit valve'){const box=units[0].boxes[0];assert.equal(page.view.rotation,90);assert.deepEqual([box.x,box.y,box.w,box.h],row.p===7?[222,57,71.99459999999999,18]:[213.12,63,71.99459999999999,18]);assert.equal(box.noOverlay,true);}
  let calls=0;const reading=await renderText(row.source,parseGlossary(defaultTerms('fab')),async()=>{calls++;return '';},{maintenanceContext:true,documentMaintenanceContext:true,allowSentenceRetry:false,allowInstructionRetry:false,nativePageLines:lines});assert.equal(calls,0);assert.ok(!reading.issue&&!reading.untranslated);assert.equal(reading.text,row.target,`p${row.p} exact typed label`);
 }
});
