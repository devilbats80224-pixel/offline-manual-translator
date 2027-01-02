import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {dirname,join} from 'node:path';import {createHash} from 'node:crypto';import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';import {extractNativePdfPageText} from '../src/native-page-text.mjs';import {readRetainedIncompletePrintedSource as read} from '../src/retained-incomplete-printed-source.mjs';import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
test('independently reviewed incomplete Fo09 original text must not synthesize unavailable opening or continuation',()=>{
 const sources=['ER ON ESC AND OXIDE RESIDUES ON CHAMBER WALL','RECOMMEND: PERFORM A ROUND OF 2-3 PM’S ON SAME TOOL TO'];
 for(const source of sources){assert.equal(read(source,[source],{}),null);assert.equal(read(source+' missing words',[source],{}),null);}
});
test('actual Fo09 original native source fragments translate only the physically printed facts',{skip:!process.env.FO16_RESOURCE_FIXTURE},async()=>{
 const bytes=new Uint8Array(await readFile(join(dirname(process.env.FO16_RESOURCE_FIXTURE),'foamtec-09.pdf'))),edition=createHash('sha256').update(bytes).digest('hex');assert.equal(edition,'2c5cfee880bb2c691e77d03e55d062bce1391722c6c12be2965cd72047dc94d8');
 const task=getDocument({data:bytes,disableFontFace:true,verbosity:VerbosityLevel.ERRORS});try{const pg=await(await task.promise).getPage(1),raw=await pg.getTextContent(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:1,OPS}),doc={fileDigest:edition,sections:[section]},lines=section.units.map(u=>u.orig);
  for(const [i,target] of [[9,'ESC 上的 ER（原文開頭缺漏）及腔室壁的氧化物殘留物。'],[25,'建議在同一台機台進行一輪 2-3 次預防保養（原文後續缺漏）。']]){
   const source=lines[i],context={nativeDocumentRef:doc,nativeSectionRef:section,documentDigest:edition,sourcePage:1,sourceOrdinal:i};
   assert.equal(readApprovedDomainRelation(source,lines,context),target);assert.ok(printedNumericInvariant(source,target).exact);
   assert.equal(read(source,lines,{...context,nativeSectionRef:{...section}}),null);
   assert.equal(read(source,lines,{...context,sourceOrdinal:i+1}),null);
   assert.equal(read(source,lines,{...context,documentDigest:'f'.repeat(64)}),null);
  }
  section.units[9].boxes[0].x+=1;assert.equal(read(lines[9],lines,{nativeDocumentRef:doc,nativeSectionRef:section,documentDigest:edition,sourcePage:1,sourceOrdinal:9}),null);
 }finally{await task.destroy();}
});
