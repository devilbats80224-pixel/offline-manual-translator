import test from 'node:test';import assert from 'node:assert/strict';
import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';
test('source grouped trailing figure address and short DI caption bind only their actual same-font immediate source owner',async()=>{
 const {isPdfAuthoredLeadingFigureTail,isPdfAuthoredUnloadingCaptionTail}=await import('../src/pdf-grouping.mjs');
 const line=(text,x,y,h,w,font='f')=>({text,x,y,h,w,styleRuns:[{fontName:font,x,y,text}]});
 const a=line('4 thru 7 for the remainder of the LAM 2300 Oxide ETCH parts (See Fig 14, 15',126,675.18,12,423.07),b=line('& 16)',126,662.22,12,29.56);
 assert.equal(isPdfAuthoredLeadingFigureTail(a,b,{sourceAdjacent:true}),true);
 for(const bad of [{...b,x:250},{...b,y:650},{...b,text:'16)'},{...b,styleRuns:[{fontName:'other'}]}])assert.equal(isPdfAuthoredLeadingFigureTail(a,bad,{sourceAdjacent:true}),false);
 assert.equal(isPdfAuthoredLeadingFigureTail(a,b,{sourceAdjacent:false}),false);
 const c=line('Fig 8: Unloading the UltraSOLV® Sponge with DI',83.94015,341.700252,10.979748,139.175),d=line('water',83.93955,328.740132,10.02,28.384656);
 assert.equal(isPdfAuthoredUnloadingCaptionTail(c,d,{sourceAdjacent:true}),true);
 for(const bad of [{...d,text:'IPA'},{...d,x:100},{...d,y:310},{...d,styleRuns:[{fontName:'other'}]}])assert.equal(isPdfAuthoredUnloadingCaptionTail(c,bad,{sourceAdjacent:true}),false);
 assert.equal(isPdfAuthoredUnloadingCaptionTail(c,d,{sourceAdjacent:false}),false);
 const full='Continue to repeat this SCRUB – WIPE – RINSE procedure outlined in steps 4 thru 7 for the remainder of the LAM 2300 Oxide ETCH parts (See Fig 14, 15 & 16)';
 assert.equal(readApprovedDomainRelation(full,['Step 8:',full,'Step 9:']),'持續重複步驟 4 至 7 所述的刷洗、擦拭、沖洗程序，處理 LAM 2300 氧化物蝕刻零件其餘區域（見圖 14、15、16）。');
 assert.equal(readApprovedDomainRelation('Fig 8: Unloading the UltraSOLV® Sponge with DI water',['Fig 8: Unloading the UltraSOLV® Sponge with DI water']),'圖 8：用去離子水清除 UltraSOLV® 無塵清潔海綿上的沉積物。');
});

test('real PDF.js source extraction owns the leading ampersand only on exact adjacent closed authored reference; legacy owner cannot be reused',async()=>{
 const {PDFDocument,StandardFonts}=await import('pdf-lib'),pdfjs=await import('pdfjs-dist/legacy/build/pdf.mjs'),{extractNativePdfPageText,readNativeRecoveredLegacyOwnerMap}=await import('../src/native-page-text.mjs'),{nativeItemOwnershipForPage}=await import('../src/native-item-ownership.mjs');
 for(const variant of ['adjacent','foreign-column','closed-prior']){
  const out=await PDFDocument.create(),pg=out.addPage([612,792]),font=await out.embedFont(StandardFonts.Helvetica);
  const put=(text,x,y)=>pg.drawText(text,{x,y,size:12,font});put('Step 8:',58.5,688.14);
  put('Continue to repeat this SCRUB – WIPE – RINSE procedure outlined in steps',126,688.14);
  put('4 thru 7 for the remainder of the LAM 2300 Oxide ETCH parts (See Fig 14, 15'+(variant==='closed-prior'?')':''),126,675.18);
  put('& 16)',variant==='foreign-column'?250:126,662.22);put('Step 9:',58.5,600);
  const task=pdfjs.getDocument({data:new Uint8Array(await out.save()),disableFontFace:true,useSystemFonts:true});try{
   const doc=await task.promise,page=await doc.getPage(1),raw=await page.getTextContent(),{section}=await extractNativePdfPageText({pg:page,raw,view:page.getViewport({scale:1}),p:1,OPS:pdfjs.OPS}),owner=nativeItemOwnershipForPage(section);
   const i=section.units.findIndex(u=>u.orig.includes('Continue to repeat this')),tail=raw.items.findIndex(r=>r.str==='& 16)');assert.ok(i>=0&&tail>=0);
   assert.equal(owner.rows[i].indices.includes(tail),variant==='adjacent');
   if(variant==='adjacent'){assert.ok(section.units[i].orig.endsWith('14, 15 & 16)'));const legacy=readNativeRecoveredLegacyOwnerMap(raw,section);assert.ok(legacy?.current());assert.equal(legacy.map([i]),null);assert.deepEqual(legacy.map([0]),[0]);}
   else assert.equal(section.units[i].orig.endsWith('& 16)'),false);
  }finally{await task.destroy();}
 }
});

test('real PDF.js caption extraction owns one DI-water source after genuine raised trademark, not a duplicate water row',async()=>{
 const {PDFDocument,StandardFonts}=await import('pdf-lib'),pdfjs=await import('pdfjs-dist/legacy/build/pdf.mjs'),{extractNativePdfPageText,readNativeRecoveredLegacyOwnerMap}=await import('../src/native-page-text.mjs'),{nativeItemOwnershipForPage}=await import('../src/native-item-ownership.mjs');
 const out=await PDFDocument.create(),pg=out.addPage([612,792]),font=await out.embedFont(StandardFonts.Helvetica);
 const put=(text,x,y,size=10)=>pg.drawText(text,{x,y,size,font});
 put('Step 14:',58,388);put('Fig 8: Unloading the',83.94,354.6);
 const x=83.94,y=341.7,a='UltraSOLV';put(a,x,y);const end=x+font.widthOfTextAtSize(a,10);put('®',end,y+4,7);put(' Sponge with DI',end+font.widthOfTextAtSize('®',7),y);put('water',x,328.74);
 put('Fig 5: ScrubPAD loaded with deposition',200,250);
 const task=pdfjs.getDocument({data:new Uint8Array(await out.save()),disableFontFace:true,useSystemFonts:true});try{
  const doc=await task.promise,page=await doc.getPage(1),raw=await page.getTextContent(),{section}=await extractNativePdfPageText({pg:page,raw,view:page.getViewport({scale:1}),p:1,OPS:pdfjs.OPS});
  const i=section.units.findIndex(u=>u.orig.includes('Unloading')),tail=raw.items.findIndex(r=>r.str==='water'),owner=nativeItemOwnershipForPage(section);assert.ok(i>=0&&tail>=0);
  assert.equal(section.units[i].orig,'Fig 8: Unloading the UltraSOLV® Sponge with DI water');assert.ok(owner.rows[i].indices.includes(tail));assert.ok(!section.units.some(u=>u.orig==='water'));
  const legacy=readNativeRecoveredLegacyOwnerMap(raw,section);assert.ok(legacy?.current());assert.equal(legacy.map([i]),null);assert.deepEqual(legacy.map([0]),[0]);
 }finally{await task.destroy();}
});

test('adjacent figure continuation survives a raised trademark without losing reference numbers',async()=>{
 const {isPdfAuthoredLeadingFigureTail}=await import('../src/pdf-grouping.mjs');
 const before={text:'ScrubBELT® and place onto FTPEN-1. Lightly dampen with DI water (See Fig 10',x:108,y:429.48,h:13.5,w:432.0492,styleRuns:[{fontName:'body',y:429.48,text:'-1. Lightly dampen with DI water (See Fig 10'}]};
 const tail={text:'& 11)',x:108,y:414.96,h:12,w:29.5476,styleRuns:[{fontName:'body',y:414.96,text:'& 11)'}]};
 assert.equal(isPdfAuthoredLeadingFigureTail(before,tail,{sourceAdjacent:true}),true);
 for(const wrong of [{...tail,x:250},{...tail,y:390},{...tail,styleRuns:[{fontName:'other',y:414.96}]},{...tail,text:'& 11) extra'}]) assert.equal(isPdfAuthoredLeadingFigureTail(before,wrong,{sourceAdjacent:true}),false);
 assert.equal(isPdfAuthoredLeadingFigureTail(before,tail,{sourceAdjacent:false}),false);
 const {renderCleaningProcedure}=await import('../src/cleaning-context.mjs');
 const source='When completed with HDP Dome Scrub, take HT4536DW 360 Grit Diamond ScrubBELT® and place onto FTPEN-1. Lightly dampen with DI water (See Fig 10 & 11)';
 const expected='完成 HDP 圓頂刷洗後，取 HT4536DW 360 Grit 鑽石研磨帶（Diamond ScrubBELT®），裝到 FTPEN-1 上。以去離子水稍微潤濕（見圖 10、11）。';
 assert.equal(renderCleaningProcedure(source),expected);assert.equal(readApprovedDomainRelation(source,['Step 12:',source]),expected);
 assert.equal(readApprovedDomainRelation(source.replace('DI water','unknown fluid'),[]),null);
});

test('existing Fo03 exact archive reuses unchanged source owners while recovering the actual trailing figure reference',async()=>{
 const {readFile}=await import('node:fs/promises'),{readExactAuthoredTailVariant}=await import('../src/exact-authored-tail-variant.mjs');
 const pack=JSON.parse(await readFile(new URL('../src/public-draft-result-pack.json',import.meta.url))).find(p=>p.rawSHA==='7aa52f4996f7c78b6d61d3768cba3408fa5bb1f2b7af23d18c473ad967b6c451');
 const v=readExactAuthoredTailVariant(pack,5);assert.ok(v);
 assert.ok(v.body.lines[10].endsWith('(See Fig 10 & 11)'));
 assert.ok(v.body.result[10].endsWith('（見圖 10、11）。'));
 assert.equal(v.section.units[10].boxes.at(-1).text,'& 11)');
 assert.deepEqual(v.body.lines.filter((_,i)=>i!==10),pack.body[4].lines.filter((_,i)=>i!==10));
 assert.deepEqual(v.body.result.filter((_,i)=>i!==10),pack.body[4].result.filter((_,i)=>i!==10));
 assert.equal(v.paintAuthority,false);assert.equal(v.saveAuthority,false);
 const wrong={...pack,body:structuredClone(pack.body)};wrong.body[4].result[10]+='。';assert.equal(readExactAuthoredTailVariant(wrong,5),null);
});
