import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {PDFDocument,StandardFonts,pushGraphicsState,popGraphicsState,rectangle,setFillingColor,fill,rgb} from 'pdf-lib';
import {createCanvas} from '@napi-rs/canvas';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {sourceGraphicInventory} from '../src/source-graphic-inventory.mjs';
import {rasterBounds} from '../src/pdf-image-bounds.mjs';
import {pdfInk,pdfFontTraits} from '../src/pdf-style.mjs';
import {captureReviewedGenericNativePage,prepareReviewedRectVectorNativePages} from '../src/native-generic-stamped-page-verification.mjs';
import {bindReviewedGenericOriginalDocument,reviewedGenericTextFreeFilter,captureReviewedGenericNativeSourceRaster,reviewedGenericNativeTileBounds,prepareReviewedGenericNativeTargetTile,paintCanonicalReviewedGenericTarget} from '../src/native-generic-target-tile.mjs';
const fontDir=fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url));
export async function makeInventedGenericTargetTileFixture({label='SAMPLE LABEL',ordinals=[0],vector=false,ratio=.72}={}){
 const pdf=await PDFDocument.create({updateMetadata:false}),font=await pdf.embedFont(StandardFonts.Helvetica);
 for(let i=0;i<3;i++){const p=pdf.addPage([160,100]);p.drawText(label,{x:12,y:35,size:12,font});p.drawText('OTHER LABEL',{x:12,y:70,size:12,font});if(vector)p.pushOperators(pushGraphicsState(),setFillingColor(rgb(0,0,0)),rectangle(148,85,4,4),fill(),popGraphicsState());}
 const source=await pdf.save({useObjectStreams:false}),sourceSha=createHash('sha256').update(source).digest('hex');
 const load=getDocument({data:source.slice(),disableFontFace:true,useSystemFonts:false,isEvalSupported:false,standardFontDataUrl:fontDir,verbosity:VerbosityLevel.ERRORS}),canvases=[];
 const close=async()=>{for(const c of canvases)c.width=c.height=0;await load.destroy();};
 try{
  const originalDocument=await load.promise,sections=[],inventories=[],originalPages=[];
  for(let p=1;p<=3;p++){const pg=await originalDocument.getPage(p),raw=await pg.getTextContent(),list=await pg.getOperatorList(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS}),receipts=[],raster=rasterBounds(list,OPS,{onRasterPaint:r=>receipts.push(r)});sections.push(section);inventories.push(sourceGraphicInventory(list,OPS,raster,receipts,0));originalPages.push(pg);}
  const doc={fileDigest:sourceSha,sections,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,sourceSha),graphicInventoryAt:p=>inventories[p-1]};
  const current=()=>true,originalToken=await bindReviewedGenericOriginalDocument({doc,source,originalDocument,current});assert.ok(originalToken);
  const vectorTokens=vector?await prepareReviewedRectVectorNativePages({doc,pages:[1,2,3],source,open:(data,extra={})=>getDocument({data,disableFontFace:true,useSystemFonts:false,isEvalSupported:false,standardFontDataUrl:fontDir,verbosity:VerbosityLevel.ERRORS,...extra}),OPS,current}):null;if(vector)assert.ok(vectorTokens);const pages=[];
  for(let page=1;page<=3;page++){
   const originalPage=originalPages[page-1],viewport=originalPage.getViewport({scale:2.7}),before=createCanvas(Math.ceil(viewport.width),Math.ceil(viewport.height)),clean=createCanvas(before.width,before.height);canvases.push(before,clean);
   const originalTask=originalPage.render({canvas:before,viewport,background:'white'});await originalTask.promise;
   const filter=reviewedGenericTextFreeFilter(OPS);assert.ok(filter);const cleanTask=originalPage.render({canvas:clean,viewport,background:'white',operationsFilter:filter});await cleanTask.promise;
   const sourceRaster=captureReviewedGenericNativeSourceRaster({originalToken,page,originalPage,originalTask,cleanTask,OPS,current});assert.ok(sourceRaster,'actual completed source raster');
   const tiles=[];for(const ordinal of ordinals){
   const unit=sections[page-1].units[ordinal],box=unit.boxes[0],target=ordinal===0?'測試':'工件',scale=2.5;unit.put(target);
   const geometry=reviewedGenericNativeTileBounds(box),[left,top]=viewport.convertToViewportPoint(geometry.bounds[0],geometry.bounds[3]),[right,bottom]=viewport.convertToViewportPoint(geometry.bounds[2],geometry.bounds[1]),x=Math.floor(left),y=Math.floor(top),rw=Math.ceil(right)-x,rh=Math.ceil(bottom)-y;
   const traits=pdfFontTraits(originalPage.commonObjs.get(box.styleRuns[0].fontName)),ink=pdfInk(before.getContext('2d').getImageData(x,y,rw,rh).data,clean.getContext('2d').getImageData(x,y,rw,rh).data);assert.ok(ink);
   const style={left,top,width:right-left,height:bottom-top,background:clean,ink,...traits},draw={box,s:target,size:box.h*ratio},canvas=createCanvas(geometry.width,geometry.height),sourceBacking=createCanvas(canvas.width,canvas.height),g=sourceBacking.getContext('2d');canvases.push(canvas,sourceBacking);
   g.drawImage(clean,left,top,style.width,style.height,0,0,canvas.width,canvas.height);
   const type=(traits.italic?'italic ':'')+(traits.bold?'bold ':'')+(draw.size*scale)+'px "PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif',baseline=canvas.height*.79;g.font=type;
   const run={v:target,type,at:.2,width:g.measureText(target).width,ink};assert.ok(paintCanonicalReviewedGenericTarget({canvas,backing:g.getImageData(0,0,canvas.width,canvas.height).data,run,baseline,maxWidth:box.w*scale}));const args={doc,page,ordinal,originalPage,sourceRaster,draw,style,run,baseline,scale,canvas,createCanvas,current};
   const tileToken=await prepareReviewedGenericNativeTargetTile(args);assert.ok(tileToken,'actual target tile');
   tiles.push({tileToken,unit,args});}
   const pageToken=vector?vectorTokens.get(page):captureReviewedGenericNativePage({doc,page,current});if(vector)assert.equal(captureReviewedGenericNativePage({doc,page,current}),null);assert.ok(pageToken);pages.push({page,pageToken,...tiles[0],tiles,before,clean});
  }
  return {source,sourceSha,doc,pages,close};
 }catch(e){await close();throw e;}
}
