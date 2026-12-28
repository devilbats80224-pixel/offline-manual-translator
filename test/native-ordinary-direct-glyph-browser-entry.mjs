// Entirely synthetic original/clean/target; locked same Chromium PDF.js
// renderer as app. No source documents, translation, network or Save.
import {getDocument} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {WorkerMessageHandler} from 'pdfjs-dist/legacy/build/pdf.worker.mjs';
import {EmbeddedPdfBinaryData} from '../src/pdf-local-codecs.mjs';
import {PDFDocument,rgb} from 'pdf-lib';
import {rasterizeAdaptiveStyledRows,redrawAdaptiveStyledAlphaTiles,assembleAdaptiveStyledRows,paintAdaptiveStyledRows,composeAdaptiveWhiteGlyphLayer} from '../src/pdf-adaptive-paragraph-carrier.mjs';
import {prepareReviewedDirectGlyphLayerPdf} from '../src/native-authored-color-witness.mjs';
import {prepareAdaptiveDirectGlyphLayerRenderSession,readReviewedVisiblePreviewPageAtScale} from '../src/pdf-native-display-replacement.mjs';
import {proveAdaptiveParagraphFramesStreaming} from '../src/pdf-paragraph-reflow.mjs';
globalThis.pdfjsWorker={WorkerMessageHandler};
const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const open=(data,extra={})=>getDocument({isEvalSupported:false,useWasm:true,useWorkerFetch:false,BinaryDataFactory:EmbeddedPdfBinaryData,useSystemFonts:true,stopAtErrors:true,fontExtraProperties:true,...extra,data});
const need=x=>{if(!x)throw Error('closed-direct-glyph-regression');};
const same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
const font='"PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';
const scopes=[[8,56,112,84],[8,18,112,46]],protect=[[126,10,152,35]],current=()=>true;
async function source(keep){
 const d=await PDFDocument.create(),p=d.addPage([160,100]);p.drawRectangle({x:128,y:12,width:20,height:20,color:rgb(0,0,0)});
 for(const i of keep)p.drawRectangle({x:12,y:i===0?66:28,width:34,height:6,color:rgb(0,0,0)});
 return d.save({useObjectStreams:false});
}
function rows(){
 const c=canvas(8,8),g=c.getContext('2d'),size=12;
 return scopes.map((box,i)=>{let advance=0;const parts=i===0?[['清潔',true],['元件。',false]]:[['檢查零件。',false]],runs=parts.map(([text,bold])=>{g.font=(bold?'bold ':'')+(size*4)+'px '+font;const raw=g.measureText(text).width/4,carrier=Array.from(text).reduce((n,ch)=>n+Math.round(g.measureText(ch).width/(size*4)*1000),0)*size/1000,width=Math.max(raw,carrier),q={text,bold,italic:false,ink:'#000000',advance,width};advance+=width;return q;});return {box,localized:runs.map(x=>x.text).join(''),placement:{x:12,y:i===0?65:27,size},runs};});
}
globalThis.runOrdinaryDirectGlyphParity=async()=>{
 let stage='rasterize',session;try{
  const r=rows(),clean=await source([]),original=await source([0,1]),isolatedSource=[await source([1]),await source([0])];
  let loads=0;const realLoad=PDFDocument.load;PDFDocument.load=async function(...args){loads++;return realLoad.apply(this,args);};
  let first,second,legacy,redrawChecks=0,oldRedrawChecks=0;const firstCanvases=[];
  try{first=await rasterizeAdaptiveStyledRows({rows:r,createCanvas:(w,h)=>{const c=canvas(w,h);firstCanvases.push({c,w,h});return c;},current,captureAlpha:true});second=redrawAdaptiveStyledAlphaTiles({rows:r,first,createCanvas:canvas,current:()=>{redrawChecks++;return true;}});need(first&&second&&loads===0);const oldSecond=await rasterizeAdaptiveStyledRows({rows:r,createCanvas:canvas,current:()=>{oldRedrawChecks++;return true;},captureAlpha:true,encodePNG:false});need(oldSecond&&oldSecond.actualTiles.every((t,i)=>same(t.alpha,second.actualTiles[i].alpha))&&redrawChecks<oldRedrawChecks);const tile=first.actualTiles[0],priorCanvas=firstCanvases.find(q=>q.w===tile.width&&q.h===tile.height)?.c;need(priorCanvas&&redrawAdaptiveStyledAlphaTiles({rows:r,first,createCanvas:()=>priorCanvas,current})===null);stage='legacy-full-pdf';legacy=await paintAdaptiveStyledRows({cleanBytes:clean,pageNumber:1,rows:r,createCanvas:canvas,current});need(legacy&&loads===1);}finally{PDFDocument.load=realLoad;}
  stage='same-layout-full-pdf';const sameLayout=await assembleAdaptiveStyledRows({cleanBytes:clean,pageNumber:1,raster:first,current});need(sameLayout);
  stage='tiny-authored-graph';const layer=await prepareReviewedDirectGlyphLayerPdf({actualTiles:first.actualTiles,independentTiles:second.actualTiles,view:[0,0,160,100],current,isolatedRows:true});need(layer&&layer.current());
  const proofRows=[];for(const scale of [1,1.4]){
   stage='actual-source-clean';const read=async b=>{const q=await readReviewedVisiblePreviewPageAtScale(b=>open(b),b,1,canvas,null,scale);need(q&&q.renders.length===1);return q.renders[0];};
   const a=await read(original),c=await read(clean),old=await read(legacy.visiblePdf),recreated=await read(sameLayout.visiblePdf);need(same(old.pixels,recreated.pixels));
   stage='actual-tiny-render';session=await prepareAdaptiveDirectGlyphLayerRenderSession({open,layer,createCanvas:canvas,scale,rows:r.length,view:[0,0,160,100],transform:a.viewportTransform,current});need(session);
   const [x,y,z]=session.combined;need(same(x.pixels,y.pixels)&&same(x.pixels,z.pixels));
   stage='actual-old-new-pixel-parity';const direct=composeAdaptiveWhiteGlyphLayer(c,x);need(direct&&same(direct.pixels,old.pixels));
   const targetRows=[];for(let i=0;i<r.length;i++){const row=await session.readIsolated(i);need(row);targetRows.push(composeAdaptiveWhiteGlyphLayer(c,row));need(targetRows[i]);}
   stage='independent-source-target-proof';const sources=[await read(isolatedSource[0]),await read(isolatedSource[1])],plan={complete:true,paintAuthority:false,sourceScopes:scopes,targetScopes:scopes,lines:r.map(q=>({runs:q.runs}))},opts={plan,original:a,clean:c,visible:direct,readIsolatedClean:async i=>sources[i],readIsolatedVisible:async i=>targetRows[i],previewOnly:true,protectedScopes:protect,current};
   const proved=await proveAdaptiveParagraphFramesStreaming(opts);need(proved?.source.length===2&&proved.target.length===2&&proved.saveVerified===false);
   stage='negative';need(await proveAdaptiveParagraphFramesStreaming({...opts,readIsolatedVisible:async i=>targetRows[1-i]})===null);
   const k=x.pixels.findIndex((v,i)=>i%4===0&&v!==255);need(k>=0);const altered=new Uint8ClampedArray(c.pixels);altered[k]=200;need(composeAdaptiveWhiteGlyphLayer({...c,pixels:altered},x)===null);
   await session.close();session=null;proofRows.push({scale,source:proved.source.reduce((n,q)=>n+q.changed,0),target:proved.target.reduce((n,q)=>n+q.changed,0),exact:true});
  }
  stage='sticky';const alpha=first.actualTiles[0].alpha,old=alpha[0];alpha[0]^=1;need(!layer.current());alpha[0]=old;need(!layer.current());
  return {ok:true,proofRows,pureRasterFullPdfLoads:0,legacyFullPdfLoads:1,redrawChecks,oldRedrawChecks,saveVerified:false};
 }catch{return {ok:false,stage};}finally{await session?.close();}
};
