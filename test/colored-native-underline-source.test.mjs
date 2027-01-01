import test from 'node:test';
import assert from 'node:assert/strict';
import {getDocument, OPS, VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {makeNativeWorkerBrowserFixture} from './native-worker-browser-fixture.mjs';
import {sourceGraphicInventory,sourceCoverageCensus,isNativeDecorationOnlyInventory} from '../src/source-graphic-inventory.mjs';
import {clearNativeDecorationOnlyImageReview,noConfirmedImageText} from '../src/image-review.mjs';
import {printedLiteralPolicy} from '../src/printed-literal-policy.mjs';

test('actual colored native SKU underline is a source-owned decoration, not an unresolved image',async()=>{
 const bytes=await makeNativeWorkerBrowserFixture('A',{scopeOnly:true});
 const task=getDocument({data:Uint8Array.from(bytes),verbosity:VerbosityLevel.ERRORS});
 try{
  const pdf=await task.promise,page=await pdf.getPage(1),[raw,list,annotations]=await Promise.all([page.getTextContent(),page.getOperatorList(),page.getAnnotations()]);
  const source={items:raw.items,viewBox:page.view,rotation:page.rotate},inventory=(listValue=list,pageSource=source,annotationCount=annotations.length)=>sourceGraphicInventory(listValue,OPS,[],[],annotationCount,pageSource);
  assert.ok(raw.items.some(r=>r.str==='HT2345'));assert.equal(raw.items.slice(-3).map(r=>r.str).join(''),'607 nm');
  assert.equal(printedLiteralPolicy('607 nm').approved,true);
  const color=list.fnArray.indexOf(OPS.setFillRGBColor);assert.ok(color>=0);const rect=list.fnArray.indexOf(OPS.constructPath);assert.ok(rect>=0);assert.equal(list.fnArray.filter(x=>x===OPS.constructPath).length,1);
  const proof=inventory();assert.equal(proof.vector,true);assert.equal(proof.rasterCount,0);assert.equal(proof.nativeDecorationCount,1);assert.equal(proof.needsQuickScan,false);assert.equal(isNativeDecorationOnlyInventory(proof),true);
  assert.equal(sourceCoverageCensus(proof,{regions:[],plans:[],completed:0,quickDone:true,labels:[]}).held,0);
  const old={label:'PDF 第 1 頁 · 圖片辨識待校（0 段）',lines:[noConfirmedImageText,'圖像或向量來源範圍尚未完整核對。'],result:['本頁無可辨識的點陣圖片。','仍待核對來源範圍；不能視為全部翻譯完成。'],unresolved:[false,false],imageReview:{images:0,labels:0,uncertain:1,untranslated:0}};
  const fixed=clearNativeDecorationOnlyImageReview(old,proof);assert.ok(fixed);assert.equal(fixed.imageReview.uncertain,0);assert.equal(old.imageReview.uncertain,1);
  assert.equal(clearNativeDecorationOnlyImageReview(old,{...proof}),null);
  const alter=(i,v)=>{const a=structuredClone(list);a.argsArray[i]=v;return a;};
  for(const bad of [alter(color,['#12zz00']),alter(color,['#000000','foreign']),alter(rect,[OPS.fill,[new Float32Array([0,25,25,1,100,25,1,100,26,1,25,26,4])],new Float32Array([25,25,100,26])]),{...list,fnArray:[...list.fnArray,OPS.shadingFill],argsArray:[...list.argsArray,[]]}])assert.equal(inventory(bad).needsQuickScan,true);
  assert.equal(inventory(list,{...source,items:raw.items.map((r,i)=>i? r:{...r,str:'Other'})}).needsQuickScan,true);
  assert.equal(inventory(list,source,1).needsQuickScan,true);
 }finally{await task.destroy();}
});
