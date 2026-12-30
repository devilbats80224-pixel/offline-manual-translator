import assert from 'node:assert/strict';import {readFile,writeFile} from 'node:fs/promises';import {createHash} from 'node:crypto';import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {sourceGraphicInventory,isNativeDecorationOnlyInventory} from '../src/source-graphic-inventory.mjs';import {clearNativeDecorationOnlyImageReview} from '../src/image-review.mjs';import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
const [file,receiptFile,frames,proofFile]=process.argv.slice(2),bytes=await readFile(file),H=b=>createHash('sha256').update(b).digest('hex'),sha=H(bytes),pack=packs.find(x=>x.id==='rit-asml');assert.equal(sha,pack.rawSHA);const n=11,t=getDocument({data:new Uint8Array(bytes),disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS});let result;
try{const pdf=await t.promise,p=await pdf.getPage(n),raw=await p.getTextContent(),list=await p.getOperatorList(),annotations=await p.getAnnotations(),source={items:raw.items,viewBox:p.view,rotation:p.rotate},inventory=sourceGraphicInventory(list,OPS,[],[],annotations.length,source),section=(await extractNativePdfPageText({pg:p,raw,view:p.getViewport({scale:1}),p:n,OPS})).section;
 assert.deepEqual(section.units.map(u=>u.orig),pack.body[n-1].lines);assert.equal(inventory.rasterCount,0);assert.equal(inventory.nativeDecorationCount,100);assert.ok(isNativeDecorationOnlyInventory(inventory));assert.equal(inventory.needsQuickScan,false);
 const fixed=clearNativeDecorationOnlyImageReview(pack.images[n-1],inventory);assert.equal(fixed.imageReview.graphicSourceUnknown,0);assert.equal(clearNativeDecorationOnlyImageReview(pack.images[n-1],{...inventory}),null);
 const changed=structuredClone(list),i=changed.fnArray.findIndex((op,i)=>op===OPS.constructPath&&changed.argsArray[i][0]===OPS.fill);changed.argsArray[i][1][0][4]+=.5;assert.equal(isNativeDecorationOnlyInventory(sourceGraphicInventory(changed,OPS,[],[],0,source)),false);
 const other=structuredClone(raw.items);other[0].str+=' X';assert.equal(isNativeDecorationOnlyInventory(sourceGraphicInventory(list,OPS,[],[],0,{...source,items:other})),false);
 assert.equal(clearNativeDecorationOnlyImageReview({...pack.images[n-1],labelBoxes:[{}]},inventory),null);
 result={sourceSHA:sha,page:n,nativeBodyRows:section.units.length,vectorRules:100,rasterCount:0,needsQuickScan:false,sourceOnly:true,renderedPages:0,saveAuthority:false};
 if(receiptFile){
  const receipt=JSON.parse(await readFile(receiptFile,'utf8')),r=receipt.evidence['rit-asml:11'];assert.equal(receipt.documents.find(d=>d.id==='rit-asml').sourceSHA,sha);assert.ok(r?.rendered&&!r.partial&&r.imageReviewHeld);
  for(const k of ['bodyUnresolved','bodyPlacementMissing','bodyReadingHeld','imageUnresolved','imagePlacementMissing','imageReadingHeld','holds'])assert.deepEqual(r[k],[],k);
  for(const k of ['originalPNGSHA','pngSHA'])assert.equal(H(await readFile(frames+'/'+r[k]+'.png')),r[k]);
  result={...result,sourceOnly:false,actualRetainedFullPage:true,originalPNGSHA:r.originalPNGSHA,pngSHA:r.pngSHA,bodyPlaced:r.bodyPlaced,packageSHA:receipt.packageSHA,bodyUnresolved:0,bodyPlacementMissing:0,imageUnresolved:0,imagePlacementMissing:0,readingHeld:0,graphicSourceUnknown:0,retrospectiveVisualQualityComplete:true,productLatestPackageNotReexecuted:true};
 }
}finally{await t.destroy();}
if(proofFile)await writeFile(proofFile,JSON.stringify(result,null,2),{flag:'wx'});console.log(JSON.stringify(result));
