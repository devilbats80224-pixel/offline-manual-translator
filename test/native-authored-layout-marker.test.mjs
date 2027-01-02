import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import {readFile} from 'node:fs/promises';import {getDocument,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';import {extractNativePdfPageText,readNativeSeedLegacyOwnerMap} from '../src/native-page-text.mjs';import {nativeItemOwnershipForPage} from '../src/native-item-ownership.mjs';import {readExactAuthoredTailVariant,verifyCurrentAuthoredTailVariant} from '../src/exact-authored-tail-variant.mjs';import fixture from './fo02-authored-layout-marker-fixture.json' with {type:'json'};import {readEarlyBundledDraft,readBundledNativeSkeleton} from '../src/reviewed-results-pack.mjs';import {bundledReviewedPairSourcePins} from '../src/reviewed-pair-bundled.mjs';import {selectReviewedPairFixtureOwnerGraph} from './reviewed-pair-app-public-fixture.mjs';import packs from '../src/public-draft-result-pack.json' with {type:'json'};
const edition='0aa5585ccffa3e70552d4dbcc369b586236a35f64cf7c2db72a8575f43b1ff5a',pack=packs.find(p=>p.rawSHA===edition);
test('actual authored Fo02 source excludes invisible layout markers without changing real part numbers or source graph',async()=>{
 let task,pg,raw,view;try{if(process.env.FO02_SOURCE_URL){const bytes=new Uint8Array(await readFile(new URL(process.env.FO02_SOURCE_URL,import.meta.url)));assert.equal(createHash('sha256').update(bytes).digest('hex'),edition);task=getDocument({data:bytes,disableFontFace:process.env.FO02_SYSTEM_FONTS!=='1',useSystemFonts:process.env.FO02_SYSTEM_FONTS==='1',fontExtraProperties:true,standardFontDataUrl:new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url).pathname});const doc=await task.promise;pg=await doc.getPage(1);raw=await pg.getTextContent();view=pg.getViewport({scale:1});}else{raw={items:structuredClone(fixture.raw)};view={rotation:0,width:612,height:792,transform:[1,0,0,-1,0,792],viewBox:[0,0,612,792],userUnit:1};const fnArray=Array(597).fill(0),argsArray=Array(597).fill(null);for(const q of fixture.slices.flat()){fnArray[q.i]=OPS[q.op];argsArray[q.i]=q.op==='showText'?[q.args]:q.op==='setTextMatrix'?[Object.values(q.args[0])]:q.args;}pg={rotate:0,getOperatorList:async()=>({fnArray,argsArray})};}const before=JSON.stringify(raw.items),{section}=await extractNativePdfPageText({pg,raw,view,p:1,OPS});const lines=section.units.map(u=>u.orig);assert.ok(lines.includes('Solvent:'),'actual visible Solvent: without authored markers');assert.ok(lines.includes('Vacuum Chamber Products:'));assert.ok(lines.includes('• (1) HT4754 UltraSOLV® Sponge'));assert.ok(lines.includes('• (1) HT4536D-10-1 360 Grit Diamond ScrubPAD'));assert.ok(lines.includes('• (1) HT4513PD-10-1 1350 Grit Diamond ScrubPAD'));assert.ok(lines.includes('• (1) HT5790S-25 MiraWIPES®'));assert.ok(!lines.includes('B')&&!lines.includes('U'));assert.equal(JSON.stringify(raw.items),before);assert.equal(lines[0],'www.foamtecintlwcc.com');assert.ok(nativeItemOwnershipForPage(section).rows[0]);assert.ok(verifyCurrentAuthoredTailVariant({edition,page:1,raw,section}));const v=readExactAuthoredTailVariant(pack,1);assert.ok(v);assert.deepEqual(v.body.lines,lines);assert.ok(v.body.result.some(t=>t.includes('HT4536D-10-1')));assert.equal(v.paintAuthority,false);assert.equal(v.saveAuthority,false);assert.equal(v.automaticStore,false);const args={sha:pack.rawSHA,bytes:pack.rawBytes,recipe:pack.recipe},d=readEarlyBundledDraft(args),skeleton=await readBundledNativeSkeleton(d.lazySource,args);assert.deepEqual(d.body[0].lines,lines);assert.deepEqual(skeleton.sections[0],v.section);const reviewedTargets=v.body.result.slice();assert.equal(v.body.lines[16],'with DI water');assert.equal(reviewedTargets[16],'用去離子水（DI water）');reviewedTargets[16]='搭配去離子水（DI water）。';assert.deepEqual(d.body[0].result,reviewedTargets);assert.ok(d.completedFramePages?.includes(2)&&d.completedFramePages.includes(1));const modified=structuredClone(pack);modified.body[0].result[22]+='假的';assert.equal(readExactAuthoredTailVariant(modified,1),null);const wrong=structuredClone(raw);wrong.items[4].width++;const fallback=(await extractNativePdfPageText({pg,raw:wrong,view,p:1,OPS})).section;assert.ok(fallback.units.some(u=>u.orig==='USolvent:U'));const falseOps={rotate:0,getOperatorList:async()=>({fnArray:[],argsArray:[]})};const other=(await extractNativePdfPageText({pg:falseOps,raw,view,p:1,OPS})).section;assert.ok(other.units.some(u=>u.orig==='USolvent:U'));const foreign=structuredClone(pack);foreign.nativeSkeleton[0].units[4].orig='H';assert.equal(readExactAuthoredTailVariant(foreign,1),null);section.units[12].boxes[0].x++;assert.equal(verifyCurrentAuthoredTailVariant({edition,page:1,raw,section}),false);section.units[12].boxes[0].x--;assert.equal(verifyCurrentAuthoredTailVariant({edition,page:1,raw,section}),false);
 }finally{await task?.destroy();}
});

// Exact current actual PDF.js system-font source transcript. The eight
// fontChar-only substitutions were independently captured from the pinned
// original; Unicode, font width, matrices and all SHOW/other ops are unchanged.
// This fixture must refuse any mixed transcript and any post-proof mutation.
test('the exact authored Fo02 marker is portable to the current measured system-font transcript only',async()=>{
 const variant=[[80,0,57376,32],[91,0,57394,50],[91,1,57392,48],[91,2,57392,48],[93,0,57376,32],[96,0,57421,77],[96,1,57421,77],[211,0,57369,58]];
 const run=async(mutator=null)=>{
  const raw={items:structuredClone(fixture.raw)},view={rotation:0,width:612,height:792,transform:[1,0,0,-1,0,792],viewBox:[0,0,612,792],userUnit:1},fnArray=Array(597).fill(0),argsArray=Array(597).fill(null);
  for(const q of structuredClone(fixture.slices).flat()){fnArray[q.i]=OPS[q.op];argsArray[q.i]=q.op==='showText'?[q.args]:q.op==='setTextMatrix'?[Object.values(q.args[0])]:q.args;}
  for(const [i,j,a,b] of variant){const glyph=argsArray[i][0][j];assert.equal(glyph.fontChar.codePointAt(0),a);glyph.fontChar=String.fromCodePoint(b);}
  mutator?.({raw,fnArray,argsArray});const pg={rotate:0,getOperatorList:async()=>({fnArray,argsArray})};
  const {section}=await extractNativePdfPageText({pg,raw,view,p:1,OPS});
  return {raw,section,fnArray,argsArray,accepted:verifyCurrentAuthoredTailVariant({edition,page:1,raw,section})};
 };
 const exact=await run();assert.equal(exact.accepted,true,'exact current system-font operator transcript should retain source ownership');
 assert.equal(exact.section.units.length,27);
 assert.deepEqual(exact.section.units.map(u=>u.orig),readExactAuthoredTailVariant(pack,1).body.lines);
 assert.equal(nativeItemOwnershipForPage(exact.section).rows.length,27);
 const history=readNativeSeedLegacyOwnerMap(exact.section),pins=bundledReviewedPairSourcePins().filter(p=>p.edition===edition&&p.page===1);
 assert.ok(history?.current(),'exact authored projection retains a source-only historical catalogue');
 assert.equal(history.legacy.units.length,29);assert.equal(pins.length,11);
 assert.equal(history.paintAuthority,false);assert.equal(history.sourceOnly,true);
 assert.ok(pins.some(p=>createHash('sha256').update(exact.section.units[p.ordinal-1]?.orig??'').digest('hex')!==p.sourceSHA));
 assert.ok(selectReviewedPairFixtureOwnerGraph(exact.section,pins));
 const removed=history.legacy.units.findIndex(u=>u.orig==='B'),changed=history.legacy.units.findIndex(u=>u.orig==='USolvent:U');
 assert.ok(removed>=0&&changed>=0);assert.equal(history.map([removed]),null);assert.equal(history.map([changed]),null);
 const unchanged=history.legacy.units.findIndex(u=>u.orig==='www.foamtecintlwcc.com');assert.deepEqual(history.map([unchanged]),[0]);
 for(const change of [
  ({argsArray})=>{argsArray[80][0][0].fontChar=String.fromCodePoint(57376);}, // mixed prior/current profile
  ({argsArray})=>{argsArray[80][0][0].fontChar='!';},
  ({argsArray})=>{argsArray[80][0][0].unicode='!';},
  ({argsArray})=>{argsArray[80][0][0].width++;},
  ({raw})=>{raw.items[4].width++;},
 ])assert.equal((await run(change)).accepted,false);
 // The proof never reauthorizes a changed operator transcript after projection.
 for(const [i,j,a] of variant)exact.argsArray[i][0][j].fontChar=String.fromCodePoint(a);
 assert.equal(verifyCurrentAuthoredTailVariant({edition,page:1,raw:exact.raw,section:exact.section}),false);
 assert.equal(history.current(),false);assert.equal(readNativeSeedLegacyOwnerMap(exact.section),null);
 for(const [i,j,,b] of variant)exact.argsArray[i][0][j].fontChar=String.fromCodePoint(b);
 assert.equal(verifyCurrentAuthoredTailVariant({edition,page:1,raw:exact.raw,section:exact.section}),false);
 assert.equal(history.current(),false);assert.equal(readNativeSeedLegacyOwnerMap(exact.section),null);
});
