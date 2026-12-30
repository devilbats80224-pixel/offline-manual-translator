import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {sourceGraphicInventory,isNativeDecorationOnlyInventory} from '../src/source-graphic-inventory.mjs';
import {clearNativeDecorationOnlyImageReview} from '../src/image-review.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
const p=packs.find(x=>x.id==='foamtec-15'),bytes=await readFile(process.argv[2]);assert.equal(createHash('sha256').update(bytes).digest('hex'),p.rawSHA);
const t=getDocument({data:new Uint8Array(bytes),verbosity:VerbosityLevel.ERRORS});
try{
 const d=await t.promise,page=await d.getPage(4),[raw,list,annotations]=await Promise.all([page.getTextContent(),page.getOperatorList(),page.getAnnotations()]);
 const source={items:raw.items,viewBox:page.view,rotation:page.rotate},inventory=sourceGraphicInventory(list,OPS,[],[],annotations.length,source);
 const extracted=await extractNativePdfPageText({pg:page,raw,view:page.getViewport({scale:1}),p:4,OPS});
 assert.deepEqual(extracted.section.units.map(u=>u.orig),p.body[3].lines);
 assert.equal(inventory.rasterCount,0);assert.equal(inventory.nativeDecorationCount,13);
 assert.equal(isNativeDecorationOnlyInventory(inventory),true);assert.equal(inventory.needsQuickScan,false);
 const image=clearNativeDecorationOnlyImageReview(p.images[3],inventory);assert.ok(image);assert.equal(image.imageReview.uncertain,0);assert.equal(image.imageReview.graphicSourceUnknown,0);
 assert.equal(clearNativeDecorationOnlyImageReview({...p.images[3],labelBoxes:[{}]},inventory),null);
 assert.equal(clearNativeDecorationOnlyImageReview({...p.images[3],lines:['本頁無可確認的圖中文字。','actual observed text']},inventory),null);
 const altered=structuredClone(list),i=altered.fnArray.findIndex((op,j)=>op===OPS.constructPath&&altered.argsArray[j][0]===OPS.eoFill);altered.argsArray[i][1][0][4]+=7;assert.equal(isNativeDecorationOnlyInventory(sourceGraphicInventory(altered,OPS,[],[],0,source)),false);
 console.log(JSON.stringify({sourceSHA:p.rawSHA,page:4,nativeRows:extracted.section.units.length,decorationPaths:13,sourceOnly:true,renderedPages:0,saveAuthority:false}));
}finally{await t.destroy();}
