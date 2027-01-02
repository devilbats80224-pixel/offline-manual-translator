import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import compact from '../src/compact-uic-current-ui-source.json' with {type:'json'};
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {rasterBounds} from '../src/pdf-image-bounds.mjs';
import {sourceGraphicInventory} from '../src/source-graphic-inventory.mjs';
import {readFreshReviewedGraphicSource,reviewedUISourceDecoderOptions,readFreshReviewedUISourceCells} from '../src/fresh-reviewed-graphic-source.mjs';
const input=await readFile(process.argv[2]),edition=createHash('sha256').update(input).digest('hex');
assert.equal(edition,compact.entries[0].edition);
const task=getDocument({data:new Uint8Array(input),...reviewedUISourceDecoderOptions(edition),verbosity:VerbosityLevel.ERRORS,isEvalSupported:false});
try{
 const pdf=await task.promise,sections=Array.from({length:pdf.numPages},(_,i)=>({p:i+1})),results=[];
 for(const e of compact.entries){
  const pg=await pdf.getPage(e.page),view=pg.getViewport({scale:1}),raw=await pg.getTextContent(),list=await pg.getOperatorList(),annotations=await pg.getAnnotations({intent:'any'}),named=[],reflected=[],receipts=[];
  const {section}=await extractNativePdfPageText({pg,raw,view,p:e.page,OPS,operatorList:list});sections[e.page-1]=section;
  const raster=rasterBounds(list,OPS,{onUprightNamed:q=>named.push(q),onReflectedNamed:q=>reflected.push(q),onRasterPaint:q=>receipts.push(q)});
  const inventory=sourceGraphicInventory(list,OPS,raster,receipts,annotations.length,{annotations,items:raw.items,viewBox:view.viewBox,rotation:view.rotation});
  const doc={fileDigest:edition,sections,graphicInventoryAt:()=>inventory,namedRasterOwnersAt:()=>named,rasterAt:()=>raster,protectedReflectedRasterOwnersAt:()=>reflected};
  let current=true;const args={doc,page:e.page,bytes:input.length,current:()=>current,overridden:()=>false,revision:['actual-original']};
  const r=readFreshReviewedGraphicSource(args);assert.ok(r?.current(),'actual current public-safe source page '+e.page);assert.equal(r.paintAuthority,false);assert.equal(r.saveAuthority,false);
  const cells=readFreshReviewedUISourceCells(r.section,{doc,page:e.page});assert.ok(cells?.current());assert.equal(cells.owners.flatMap(o=>o.cells).length,e.cells.length);
  assert.equal(readFreshReviewedGraphicSource({...args,bytes:input.length+1}),null);
  assert.equal(readFreshReviewedGraphicSource({...args,overridden:()=>true}),null);
  const expected=e.page<=3?e.cells.length+1:e.page===4?5:e.cells.length;assert.equal(r.section.lines.length,expected);
  results.push({page:e.page,owners:raster.length,approvedCells:e.cells.length,readingRows:r.section.lines.length,paintAuthority:r.paintAuthority,saveAuthority:r.saveAuthority});
  current=false;assert.equal(r.current(),false);
  pg.cleanup();
 }
 console.log(JSON.stringify({edition,results,sourceOnly:true,originalRenders:0,ocr:0}));
}finally{await task.destroy();}
