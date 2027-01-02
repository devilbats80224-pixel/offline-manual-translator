import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {createCanvas} from '@napi-rs/canvas';
import {fileURLToPath} from 'node:url';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {sourceGraphicInventory} from '../src/source-graphic-inventory.mjs';
import {rasterBounds} from '../src/pdf-image-bounds.mjs';
import {pdfFontTraits,pdfInk} from '../src/pdf-style.mjs';
import {indexPdfPageFonts} from '../src/pdf-preview-fonts.mjs';
import {pdfWrapAtoms,fitPdfRows} from '../src/layout-report.mjs';
import {bindReviewedGenericOriginalDocument,reviewedGenericTextFreeFilter,captureReviewedGenericNativeSourceRaster,reviewedGenericNativeTileBounds,bindReviewedGenericNativeTargetGroup,prepareReviewedGenericNativeTargetTile,paintCanonicalReviewedGenericTarget} from '../src/native-generic-target-tile.mjs';
import {captureReviewedGenericNativePage,prepareReviewedRectVectorNativePages,captureReviewedGenericNativeTransactionOwner} from '../src/native-generic-stamped-page-verification.mjs';
const fontDir=fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url));
const open=(data,extra={})=>getDocument({data,disableFontFace:true,useSystemFonts:false,fontExtraProperties:true,isEvalSupported:false,standardFontDataUrl:fontDir,verbosity:VerbosityLevel.ERRORS,...extra});
const H=b=>createHash('sha256').update(b).digest('hex');
// This same bounded real source/target routine is used by the hosted source
// fixture as well; it never calls a provider or asserts final placement.
export async function completeNativeRowTargetFixture({source,sourceSha=H(source),ordinals=[0],selectOrdinals=null,targets,opener=open}){
 const task=opener(source.slice(),{disableFontFace:true,fontExtraProperties:true}),scratch=[];
 const close=async()=>{for(const c of scratch)c.width=c.height=0;await task.destroy();};
 try{
  const pdf=await task.promise,sections=[],inventories=[];
  for(let page=1;page<=pdf.numPages;page++){const pg=await pdf.getPage(page),raw=await pg.getTextContent(),list=await pg.getOperatorList(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:page,OPS}),receipts=[],raster=rasterBounds(list,OPS,{onRasterPaint:r=>receipts.push(r)});sections.push(section);inventories.push(sourceGraphicInventory(list,OPS,raster,receipts,(await pg.getAnnotations({intent:'any'})).length));}
  const doc={fileDigest:sourceSha,sections,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,sourceSha),graphicInventoryAt:p=>inventories[p-1]},originalPage=await pdf.getPage(1),raw=await originalPage.getTextContent(),names=indexPdfPageFonts(raw.items),current=()=>true;
  if(selectOrdinals){ordinals=selectOrdinals(sections[0]);assert.ok(Array.isArray(ordinals)&&ordinals.length&&new Set(ordinals).size===ordinals.length&&ordinals.every(i=>Number.isInteger(i)&&i>=0&&i<sections[0].units.length));}
  for(const ordinal of ordinals){const u=sections[0].units[ordinal],target=await targets(u,ordinal,sections[0]);assert.ok(typeof target==='string'&&target!==u.orig);u.put(target);}
  const token=await bindReviewedGenericOriginalDocument({doc,source,originalDocument:pdf,current}),pageToken=captureReviewedGenericNativePage({doc,page:1,current})??(await prepareReviewedRectVectorNativePages({doc,pages:[1],source,open:opener,OPS,current}))?.get(1);assert.ok(token&&pageToken);
  const viewport=originalPage.getViewport({scale:2.7}),before=createCanvas(Math.ceil(viewport.width),Math.ceil(viewport.height)),clean=createCanvas(before.width,before.height);scratch.push(before,clean);
  const originalTask=originalPage.render({canvas:before,viewport,background:'white'});await originalTask.promise;
  const cleanTask=originalPage.render({canvas:clean,viewport,background:'white',operationsFilter:reviewedGenericTextFreeFilter(OPS)});await cleanTask.promise;
  const sourceRaster=captureReviewedGenericNativeSourceRaster({originalToken:token,page:1,originalPage,originalTask,cleanTask,OPS,current});assert.ok(sourceRaster);
  const traits=b=>pdfFontTraits(originalPage.commonObjs.get(names(b.styleRuns[0]))),type=(b,size)=>{const t=traits(b);return (t.italic?'italic ':'')+(t.bold?'bold ':'')+(size*2.5)+'px "PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';},measure=createCanvas(1,1);scratch.push(measure);
  const m=measure.getContext('2d'),owners=[];
  for(const ordinal of ordinals){
   const unit=sections[0].units[ordinal],fit=fitPdfRows({boxes:unit.boxes,glyphs:pdfWrapAtoms(unit.tr),scale:2.5,hardLineBreaks:true,measureFor:(b,size)=>{m.font=type(b,size);return text=>m.measureText(text).width;}});
   assert.ok(fit&&unit.boxes.length>1);const groupToken=bindReviewedGenericNativeTargetGroup({doc,page:1,ordinal,draw:fit.draw,current});assert.ok(groupToken);assert.ok(captureReviewedGenericNativeTransactionOwner(pageToken,ordinal));
   const tiles=[];
   for(const [tile,draw] of fit.draw.entries()){
    const b=draw.box,g=reviewedGenericNativeTileBounds(b),[left,top]=viewport.convertToViewportPoint(g.bounds[0],g.bounds[3]),[right,bottom]=viewport.convertToViewportPoint(g.bounds[2],g.bounds[1]),x=Math.floor(left),y=Math.floor(top),rw=Math.ceil(right)-x,rh=Math.ceil(bottom)-y,ink=pdfInk(before.getContext('2d').getImageData(x,y,rw,rh).data,clean.getContext('2d').getImageData(x,y,rw,rh).data);
    assert.ok(ink);const style={left,top,width:right-left,height:bottom-top,background:clean,ink,...traits(b)},canvas=createCanvas(g.width,g.height),sourceBacking=createCanvas(g.width,g.height),ctx=sourceBacking.getContext('2d'),baseline=g.height*.79;scratch.push(canvas,sourceBacking);
    ctx.drawImage(clean,left,top,style.width,style.height,0,0,g.width,g.height);let run=null;
    if(draw.s){const font=type(b,draw.size);ctx.font=font;run={v:draw.s,type:font,at:.2,width:ctx.measureText(draw.s).width,ink};}
    assert.ok(paintCanonicalReviewedGenericTarget({canvas,backing:ctx.getImageData(0,0,g.width,g.height).data,run,baseline,maxWidth:b.w*2.5}));
    const args={doc,page:1,ordinal,tile,groupToken,originalPage,sourceRaster,draw,style,run,baseline,scale:2.5,canvas,createCanvas,current},tileToken=await prepareReviewedGenericNativeTargetTile(args);
    assert.ok(tileToken,'actual independently replayed tile');tiles.push({tileToken,args});
   }
   owners.push({unit,ordinal,groupToken,draw:fit.draw,tiles});
  }
  return {source,sourceSha,doc,pageToken,originalPage,owners,close,current,opener};
 }catch(e){await close();throw e;}
}
