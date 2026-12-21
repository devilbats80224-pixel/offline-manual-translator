import assert from 'node:assert/strict';
import test from 'node:test';
import {applyReviewedResult, reviewedResultUnitKey} from '../src/reviewed-results-pack.mjs';

const id={id:'own-fixture',key:'a'.repeat(64)};
const sections=()=>[
 {label:'PDF 第 1 頁',units:[{text:'Use sample A at 120 mm.'},{text:'Blue circle.'}]},
 {label:'PDF 第 2 頁',units:[{text:'Do not exceed 135 mm.'}]},
];
const visual=()=>[['b'.repeat(64)],['c'.repeat(64)]];
async function fixture(){
 const pages=await Promise.all(sections().map(async (s,i)=>({visual:visual()[i][0],units:await Promise.all(s.units.map(async(u,j)=>[await reviewedResultUnitKey(u.text),[['用 A 樣品，位置設為 120 mm。','藍色圓形。'],['不得超過 135 mm。']][i][j]]))})));
 return {schema:1,id:id.id,edition:id.key,revision:'2026-12-13.1',distribution:'approved',pages};
}
test('default Pack applies every checked page without browser storage and reads current source text from the same device',async()=>{
 const pack=await fixture(), docs=sections();
 const result=await applyReviewedResult({source:id,sections:docs,packs:[pack],prove:async()=>visual().map(x=>x[0])});
 assert.deepEqual(result?.body.map(x=>x.result),[['用 A 樣品，位置設為 120 mm。','藍色圓形。'],['不得超過 135 mm。']]);
 assert.deepEqual(result.body.map(x=>x.lines),docs.map(s=>s.units.map(u=>u.text)));
 assert.equal(JSON.stringify(pack).includes('Use sample A'),false);
});
test('modified procedure, changed figure, partial pack, or duplicate revisions cannot take the whole-document shortcut',async()=>{
 const pack=await fixture();
 const apply=(docs=sections(),sig=visual().map(x=>x[0]),packs=[pack],source=id)=>applyReviewedResult({source,sections:docs,packs,prove:async()=>sig});
 let touched=false;
 assert.equal(await applyReviewedResult({source:{...id,key:'0'.repeat(64)},sections:sections(),packs:[pack],prove:async()=>{touched=true;}}),null);
 assert.equal(touched,false,'unknown edition must not run visual verification');
 const revised=sections();revised[1].units[0].text='Do not exceed 136 mm.';
 assert.equal(await apply(revised),null);
 assert.equal(await apply(sections(),['0'.repeat(64),pack.pages[1].visual]),null);
 assert.equal(await apply(sections(),undefined,[{...pack,pages:pack.pages.slice(0,1)}]),null);
 assert.equal(await apply(sections(),undefined,[pack,{...pack,revision:'other'}]),null);
 assert.equal(await apply(sections(),undefined,[{...pack,distribution:'unverified'}]),null);
 assert.equal(await applyReviewedResult({source:id,sections:sections(),packs:[pack],prove:async()=>{throw Error('unavailable');}}),null);
});
test('illustrated approved packs require figure coverage and bounded captions, tied to the exact drawing',async()=>{
 const pack=await fixture();pack.schema=2;
 pack.pages[0].figureCoverage='none';
 pack.pages[1].figureCoverage='reviewed';
 pack.pages[1].captions=[{box:{x:.2,y:.3,w:.15,h:.1},translation:'圖中的量測標記'}];
 const apply=(candidate=pack,pages=[2],v=visual().map(x=>x[0]))=>applyReviewedResult({source:id,sections:sections(),packs:[candidate],illustratedPages:pages,prove:async()=>v});
 const r=await apply();
 assert.equal(r?.repairs.length,1);
 assert.equal(r.repairs[0].page,2);
 assert.equal(r.repairs[0].translation,'圖中的量測標記');
 assert.equal(await apply(pack,[]),null,'if raster coverage cannot be established, do not use the pack');
 assert.equal(await apply(pack,[2],[pack.pages[0].visual,'0'.repeat(64)]),null);
 assert.equal(await apply(await fixture(),[2]),null,'body-only pack must not hide image OCR');
 const bad=structuredClone(pack);
 bad.pages[1].captions[0].box.w=.99;
 assert.equal(await apply(bad),null,'invalid caption coordinates must be rejected before reuse');
});

test('a pack can keep an exact short website label, but ordinary untranslated source is rejected',async()=>{
 const pack=await fixture(),docs=sections(),label='www.example.com';
 docs[0].units.push({text:label});
 const entry=[await reviewedResultUnitKey(label),label,'keep-website-label'];
 pack.pages[0].units.push(entry);
 const apply=()=>applyReviewedResult({source:id,sections:docs,packs:[pack],prove:async()=>visual().map(x=>x[0])});
 assert.equal((await apply())?.body[0].result[2],label);
 entry.pop();
 assert.equal(await apply(),null);
 docs[0].units[2].text='This paragraph was not translated.';
 pack.pages[0].units[2]=[await reviewedResultUnitKey(docs[0].units[2].text),docs[0].units[2].text,'keep-website-label'];
 assert.equal(await apply(),null);
});

test('exact reviewed catalog conflict stays in its original row while the unaffected rows are reusable',async()=>{
 const pack=await fixture(),docs=sections(),code='HT179080D';
 pack.pages[0].units[0]=[await reviewedResultUnitKey(docs[0].units[0].text),code,'keep-catalog-conflict'];
 const apply=(catalogConflictFor=()=>null, change={},source=docs)=>applyReviewedResult({
  source:id,sections:source,packs:[pack],prove:async()=>visual().map(x=>x[0]),catalogConflictFor,...change,
 });
 const conflict=u=>u===docs[0].units[0]?code:null;
 const result=await apply(conflict);
 assert.ok(result);
 assert.deepEqual(result.body[0].result,[docs[0].units[0].text,'藍色圓形。']);
 assert.deepEqual(result.body[0].unresolved,[true,false]);
 assert.deepEqual(result.body[0].retainedCatalogConflicts,[code,null]);
 assert.equal(result.body[0].review,true);
 assert.equal(await apply(),null,'a stale conflict label cannot authorize skipping translation');
 assert.equal(await apply(u=>u===docs[0].units[0]?'HT179080':null),null);
 assert.equal(await apply(()=>code),null,'a new unlisted conflict cannot reuse a translated row');
 assert.equal(await apply(conflict,{prove:async()=>[pack.pages[0].visual,'0'.repeat(64)]}),null);
 const changed=sections();changed[0].units[0].text='Use sample B at 120 mm.';
 assert.equal(await apply(()=>code,{},changed),null);
});

test('duplicate or materially overlapping overlay boxes cannot claim a fully reviewed page',async()=>{
 const pack=await fixture();pack.schema=2;
 pack.pages[0].figureCoverage='none';
 pack.pages[1].figureCoverage='reviewed';
 const caption={box:{x:.2,y:.3,w:.15,h:.1},translation:'圖中的量測標記'};
 let proved=0;
 const apply=()=>applyReviewedResult({source:id,sections:sections(),packs:[pack],illustratedPages:[2],prove:async()=>{proved++;return visual().map(x=>x[0]);}});
 pack.pages[1].captions=[caption,{box:{...caption.box,x:.21},translation:'第二個量測標記'}];
 assert.equal(await apply(),null);
 assert.equal(proved,0,'invalid overlays cannot start visual proof');
 pack.pages[1].captions[1].box={...caption.box,x:.36};
 assert.equal((await apply())?.repairs.length,2,'adjacent separate labels remain available');
});
