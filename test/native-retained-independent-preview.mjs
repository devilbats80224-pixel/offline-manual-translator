import {build} from 'esbuild';
export const retainedIndependentSource=`
import * as pdf from '/legacy/build/pdf.mjs';
import {prepareRetainedInitialPreviewPair,prepareRetainedNativePreview} from './src/native-retained-preview.mjs';
import {retainedRenderedFontDiagnostic,retainedExteriorDiagnostic} from './test/native-retained-browser-font-diagnostic.mjs';
import {extractNativePdfPageText} from './src/native-page-text.mjs';
import {nativeItemOwnershipForPage} from './src/native-item-ownership.mjs';
import {readRetainedNativeUltraSolvBom} from './src/supply-labels.mjs';
import {reconcileRetainedCompactBand} from './test/retained-compact-band-proof.mjs';
import {fo17CompactScopes,fo17CompactProtectedBand,fo17CompactProtectedPreview} from './src/public-fo17-compact-descriptor.mjs';
pdf.GlobalWorkerOptions.workerSrc='/legacy/build/pdf.worker.mjs';
const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const same=(a,b,i)=>[0,1,2,3].every(k=>a[i+k]===b[i+k]);
export async function verify({data,sourceSha,beforeData,afterData,width,height,real}){
 const source=decode(data),original=decode(beforeData),actual=decode(afterData);
 const open=data=>pdf.getDocument({data,disableFontFace:false,fontExtraProperties:true,useSystemFonts:true,isEvalSupported:false,useWorkerFetch:false,standardFontDataUrl:'/standard_fonts/',wasmUrl:'/wasm/',verbosity:pdf.VerbosityLevel.ERRORS});
 const task=open(source.slice()),createCanvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
 const fail=(stage,detail={})=>({stage,...detail});
 try{
 const pg=await(await task.promise).getPage(1),view=pg.getViewport({scale:1}),viewport=pg.getViewport({scale:Math.min(1.8,1200/Math.max(view.width,view.height))});
 if(width!==Math.ceil(viewport.width)||height!==Math.ceil(viewport.height))return fail('dimensions');
 const {section}=await extractNativePdfPageText({pg,raw:await pg.getTextContent(),view:viewport,p:1,OPS:pdf.OPS});
 const found=section.units.flatMap((unit,ordinal)=>readRetainedNativeUltraSolvBom(unit.orig)?[{unit,ordinal}]:[]);
 if(found.length!==1)return fail('source-reading-count',{count:found.length});
 const {unit,ordinal}=found[0],owner=nativeItemOwnershipForPage(section)?.rows[ordinal];unit.tr=readRetainedNativeUltraSolvBom(unit.orig);
 const before=createCanvas(width,height),base=createCanvas(width,height),actualCanvas=createCanvas(width,height);
 const initialized=await prepareRetainedInitialPreviewPair({page:pg,ordinal,expectedSource:unit.orig,target:unit.tr,ownerGeometrySHA:owner?.geometrySHA,OPS:pdf.OPS,current:()=>true,before,after:base});if(initialized!==true)return fail('initial-source-raster');
 const sourceRender=pg.render({canvas:before,viewport,background:'white'});await sourceRender.promise;
 const sourceFont=retainedRenderedFontDiagnostic({page:pg,renderTask:sourceRender,OPS:pdf.OPS,canvas:before,fontSet:document.fonts});
 const g=before.getContext('2d'),independent=g.getImageData(0,0,width,height).data;
 const a=actualCanvas.getContext('2d'),b=base.getContext('2d');
 a.putImageData(new ImageData(new Uint8ClampedArray(actual),width,height),0,0);
 b.putImageData(new ImageData(new Uint8ClampedArray(independent),width,height),0,0);
 const project=q=>{const x=viewport.convertToViewportPoint(q[0],q[3]),y=viewport.convertToViewportPoint(q[2],q[1]);return [Math.floor(x[0]),Math.floor(x[1]),Math.ceil(y[0]),Math.ceil(y[1])];};
 const prior=real?fo17CompactScopes().map(project):[],historical=real?[project(fo17CompactProtectedBand())]:[];
 for(const [l,t,r,z] of prior)b.putImageData(a.getImageData(l,t,r-l,z-t),l,t);
 if(real&&!fo17CompactProtectedPreview(before,base,viewport))return fail('prior-compact-proof');
 const priorPixels=b.getImageData(0,0,width,height).data;
 let stage,exterior=null,cleanFont=null;
 const proof=await prepareRetainedNativePreview({source,sourceSha,pageNumber:1,ordinal,unit,ownerGeometrySHA:owner?.geometrySHA,open,OPS:pdf.OPS,viewport,before,after:base,createCanvas,current:()=>true,priorOwnerPixelBoxes:prior,historicalSourceBands:historical,postCommit:()=>!real||fo17CompactProtectedPreview(before,base,viewport),onStage:(x,d)=>{stage=x;if(x.startsWith('pixel-exterior-'))exterior=retainedExteriorDiagnostic(d);},onRenderedSourceDiagnostic:d=>{cleanFont=retainedRenderedFontDiagnostic({...d,OPS:pdf.OPS,fontSet:document.fonts});}});
 if(!proof)return fail('independent-preview-'+stage,{sourceFont,cleanFont,exterior});
 const expected=b.getImageData(0,0,width,height).data;
 if(real){
  const result=reconcileRetainedCompactBand({original,independent,actual,prior:priorPixels,expected,width,height,boxes:proof.boxes,band:historical[0],masks:prior,historicalOwned:proof.historicalOwned});
  if(!result)return fail('host-prior-band-proof');
  return {stage:'proved-packaged-preview',ordinal,changed:result.changed,originalMismatch:0,actualMismatch:0,priorMismatch:0,proof:proof.pixels,historicalOwned:proof.historicalOwned,restoredBandProof:result.restoredProof,source:unit.orig,target:unit.tr};
 }
 let changed=0,originalMismatch=0,actualMismatch=0,priorMismatch=0;
 for(const [l,t,r,z] of proof.boxes)for(let y=t;y<z;y++)for(let x=l;x<r;x++){
  let i=(y*width+x)*4;if(!same(independent,original,i))originalMismatch++;
  if(!same(expected,actual,i))actualMismatch++;
  if(!same(priorPixels,expected,i)){changed++;a.putImageData(new ImageData(new Uint8ClampedArray(priorPixels.slice(i,i+4)),1,1),x,y);}
 }
 if(originalMismatch||actualMismatch||!changed)return fail('host-pixel-mismatch',{changed,originalMismatch,actualMismatch});
 for(let i=0;i<actual.length;i+=4)if(!same(actual,expected,i))priorMismatch++;
 if(priorMismatch)return fail('synthetic-exterior',{priorMismatch});
 return {stage:'proved-packaged-preview',ordinal,changed,originalMismatch,actualMismatch,priorMismatch,proof:proof.pixels,historicalOwned:proof.historicalOwned,source:unit.orig,target:unit.tr};
 }finally{await task.destroy();}
}`;
export async function buildRetainedIndependentPreview(){return (await build({stdin:{contents:retainedIndependentSource,resolveDir:process.cwd(),loader:'js'},bundle:true,write:false,format:'esm',platform:'browser',external:['/legacy/build/pdf.mjs'],target:'chrome138'})).outputFiles[0].text;}
