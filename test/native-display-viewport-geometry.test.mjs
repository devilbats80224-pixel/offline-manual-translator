import test from 'node:test';import assert from 'node:assert/strict';
import {PDFDocument,rgb} from 'pdf-lib';
import {getDocument} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {createCanvas} from '@napi-rs/canvas';
import {readReviewedVisiblePreviewPageAtScale,readReviewedVisiblePreviewFrameGeometry,prepareAdaptiveSourceCrop} from '../src/pdf-native-display-replacement.mjs';
test('actual requested preview viewport above old zoom and side bounds uses genuine source-tied geometry and unchanged crop exterior',async()=>{
 const pdf=await PDFDocument.create(),p=pdf.addPage([650,350]);p.drawRectangle({x:30,y:40,width:30,height:20,color:rgb(0,0,0)});const source=await pdf.save({useObjectStreams:false});
 const open=data=>getDocument({data,disableFontFace:true,useSystemFonts:false,isEvalSupported:false}),scale=2.2;
 let allocations=0;const allocate=(w,h)=>{allocations++;return createCanvas(w,h);};
 const actual=await readReviewedVisiblePreviewPageAtScale(open,source,1,allocate,undefined,scale);assert.ok(actual);assert.equal(allocations,1);
 const f=actual.renders[0];assert.equal(f.w,Math.ceil(650*scale));assert.equal(f.h,Math.ceil(350*scale));assert.ok(f.w>1200);assert.ok(readReviewedVisiblePreviewFrameGeometry(f));assert.ok(f.pixels.some((v,i)=>i%4!==3&&v<255));
 const crop=prepareAdaptiveSourceCrop({original:f,scopes:[[30,40,60,60]]});assert.ok(crop?.current());const copied=crop.extract(f.pixels);assert.ok(crop.verifyBaseline(copied));assert.ok(crop.verifyExterior(f.pixels));const foreign=new Uint8ClampedArray(f.pixels);foreign[0]^=1;assert.equal(crop.verifyExterior(foreign),false);
 assert.equal(await readReviewedVisiblePreviewPageAtScale(open,source,1,()=>{throw Error('actual allocator declined')},undefined,scale),null);
});
