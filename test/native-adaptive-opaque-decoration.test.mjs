import test from 'node:test';
import assert from 'node:assert/strict';
import {PDFDocument,PDFName,pushGraphicsState,popGraphicsState,drawObject} from 'pdf-lib';
import {readNativePageResourceWitness} from '../src/pdf-native-resource-witness.mjs';
const N=PDFName.of;
async function fixture({mode='jpeg-mask',alpha=[255,255,255,255],width=2,maskWidth=2,maskColors=1,predictor,rawLength=12,extra=false,wrongMaskRef=false}={}){
 const doc=await PDFDocument.create(),page=doc.addPage([200,200]),ctx=doc.context;
 const attrs={Type:'XObject',Subtype:'Image',Name:'X',Width:width,Height:2,ColorSpace:'DeviceRGB',BitsPerComponent:8};
 let st;
 if(mode==='jpeg-mask'){
  // Source witness attests resource structure, decoded opacity, not JPEG pixels;
  // use a genuine locally generated JPEG fixture when the renderer is present.
  const {createCanvas}=await import('@napi-rs/canvas');const c=createCanvas(2,2);c.getContext('2d').fillRect(0,0,2,2);
  const mask=ctx.flateStream(Uint8Array.from(alpha),{...attrs,Width:maskWidth,ColorSpace:'DeviceGray',DecodeParms:{BitsPerComponent:8,Colors:maskColors,Columns:maskWidth,...(predictor===undefined?{}:{Predictor:predictor})}});
  const maskRef=ctx.register(mask);
  st=ctx.stream(new Uint8Array(c.toBuffer('image/jpeg')),{...attrs,Filter:'DCTDecode',SMask:wrongMaskRef?mask:maskRef});
 }else{
  st=ctx.flateStream(new Uint8Array(rawLength),{...attrs,DecodeParms:{BitsPerComponent:8,Colors:3,Columns:width,...(predictor===undefined?{}:{Predictor:predictor})}});
 }
 if(extra)st.dict.set(N('Interpolate'),ctx.obj(true));
 page.node.setXObject(N('Im0'),ctx.register(st));page.pushOperators(pushGraphicsState(),drawObject('Im0'),popGraphicsState());
 const bytes=await doc.save({useObjectStreams:false});return PDFDocument.load(bytes,{updateMetadata:false,throwOnInvalidObject:true});
}
const witness=(document,adaptiveDecorationResources)=>readNativePageResourceWitness({document,pageNumber:1,ordered:true,adaptiveDecorationResources});
test('matching-size, fully opaque grayscale soft-mask JPEG and direct default RGB Flate are admitted only to bounded adaptive source role',async()=>{
 for(const mode of ['jpeg-mask','flate-rgb']){
  const d=await fixture({mode}),r=await witness(d,true);assert.ok(r?.adaptiveDecorationResourceClosure,'actual opaque '+mode);
  const role=r.graphics.images['/Im0'];assert.equal(role.sourceOnly,true);assert.equal(role.paintAuthority,false);
  assert.equal(mode==='jpeg-mask'?role.opaqueSoftMaskVerified:role.defaultDecodeParms,true);
  assert.equal(await witness(d,false),null,'strict legacy resource mode unchanged');
 }
});
test('nonopaque or malformed mask/Flate geometry, predictor, dictionary or direct mask remains held',async()=>{
 for(const options of [{alpha:[255,255,254,255]},{alpha:[255,255,255]},{maskWidth:1},{maskColors:3},{predictor:12},{extra:true},{wrongMaskRef:true},{mode:'flate-rgb',rawLength:11},{mode:'flate-rgb',predictor:12},{mode:'flate-rgb',extra:true}]){
  assert.equal(await witness(await fixture(options),true),null,JSON.stringify(options));
 }
});
