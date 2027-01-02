// The actual public Yale page 3 has 26 independently source-bound candidates.
// No OCR/translation or page render; the selected page geometry is sufficient.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {rasterBounds} from '../src/pdf-image-bounds.mjs';
import {bindBundledEmbeddedImagePreview} from '../src/public-embedded-image-draft-reading.mjs';
import {readGraphicDraftPreview,graphicDraftBindingObservation} from '../src/graphic-draft-preview.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {readReceipt} from '../src/workspace.mjs';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
export async function verifyYaleEmbeddedImageCohorts(source){
 const edition=createHash('sha256').update(source).digest('hex');assert.equal(edition,'74d40a3588a7d5680a89357920155c187bb904dede174113593b8ba2abbe0a7c');
 const task=getDocument({data:new Uint8Array(source),verbosity:VerbosityLevel.ERRORS}),pack=packs.find(x=>x.rawSHA===edition);
 try{const pdf=await task.promise,p=3,pg=await pdf.getPage(p),raw=await pg.getTextContent(),l=await pg.getOperatorList(),named=[],raster=rasterBounds(l,OPS,{onUprightNamed:q=>named.push(q)}),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS});
  const sections=Array.from({length:pdf.numPages},(_,i)=>i===p-1?section:null),doc={fileDigest:edition,sections,namedRasterOwnersAt:()=>named,rasterAt:()=>raster},notes=readReceipt([pack.images[p-1]])[0];let current=true;
  const args={doc,page:p,bytes:source.length,section:notes,current:()=>current,maintenance:false};
  assert.equal(bindBundledEmbeddedImagePreview(args),true);const lease=readGraphicDraftPreview(notes);
  assert.deepEqual(lease.cohorts.map(c=>c.map(r=>r.i)),[[1,4,5,6,7,8,15,19,20,21,22,23,24,25,26,27,28,29,30,37,39,40,41,42],[43,44]]);
  assert.equal(graphicDraftBindingObservation(notes,lease).lease,'current');assert.equal(lease.rows.length,26);assert.equal(notes.labelBoxes?.length??0,0);
  const altered=readReceipt([pack.images[p-1]])[0];altered.result[44]='錯誤文字';assert.equal(bindBundledEmbeddedImagePreview({...args,section:altered}),true);assert.ok(!readGraphicDraftPreview(altered).rows.some(r=>r.i===44));
  current=false;assert.equal(lease.current(),false);current=true;assert.equal(lease.current(),false);
  assert.equal(bindBundledEmbeddedImagePreview({...args,doc:{...doc,fileDigest:'0'.repeat(64)},section:readReceipt([pack.images[p-1]])[0]}),false);
  return {edition,page:p,sourceOwners:named.length,cohorts:[24,2],sourceOnly:true,paintAuthority:false,saveAuthority:false};
 }finally{await task.destroy();}
}
if(process.argv[2])console.log(JSON.stringify(await verifyYaleEmbeddedImageCohorts(await readFile(process.argv[2]))));
