// Exact authorized fixed public source. Tests parsed/resource/native readback
// only, not an actual foreground, Preview, Save or physical pixel receipt.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {PDFDocument,PDFName,PDFBool,PDFRawStream} from 'pdf-lib';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {readPreservedRasterResourceClosure,samePreservedRasterResourceClosure} from '../src/pdf-preserved-raster-resource-closure.mjs';
import {readNativePageResourceWitness} from '../src/pdf-native-resource-witness.mjs';
import {prepareDisplayBoundPageOmission,preparePreservedRasterSourceOmission} from '../src/pdf-native-scoped-omission.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {verifiedNativeHeading} from '../src/native-contextual-heading.mjs';
import {nativeDisplayFrame} from '../src/native-artwork-source.mjs';
import {fenceDisplayScope} from '../src/display-neighbor-fence.mjs';
const H=v=>createHash('sha256').update(v).digest('hex'),N=PDFName.of;
const edition='762f9b40602d95fa60be69bd7094c1480b1be0c69bebaa07485eb61db71a16d3';
const rows=[
 [6,14,'c372fee9b4566b85a592ae6e98e571f3929c8e262cf2feff7acba63a65a50f14','0e14d148b46b8c0bcb53c2a69c9cc859763761443121eb2c2dd35bdb814d75b9',711,'e672458bf555db1e960537f9d4a86461db7ccacfc18ff1c11f50ada65d2116af',54,256951,15],
 [7,8,'e68b36b17cbd990802f57741cb75cf3a73fa66a61999b0cd70e3cf7d26cfb25f','247f068716b3b8a64f7b3218e4387934b14e5de910adb04c8d069381bbf24885',273,'1a6f83c560c417d36e52075fb75a8556b2c2b51a95e410c8b213c82cf2bf0e69',30,290661,5]
];
const open=data=>getDocument({data,disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
const range=pts=>[Math.min(...pts.map(p=>p[0])),Math.min(...pts.map(p=>p[1])),Math.max(...pts.map(p=>p[0])),Math.max(...pts.map(p=>p[1]))];
function bounds(i){const [a,b,c,d,x,y]=i.transform,w=i.width,h=i.height,n=Math.hypot(a,b),v=Math.hypot(c,d);return range([[0,-h*.22],[w,-h*.22],[0,h*.88],[w,h*.88]].map(([u,t])=>[x+a*u/n+c*t/v,y+b*u/n+d*t/v]));}
export async function verifyPreservedRasterResourceSource(root){
 const manifest=await readFile(path.join(root,'manifest.json'));assert.equal(H(manifest),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 const file=JSON.parse(manifest).rows.find(r=>r.sha256===edition);assert.ok(file);
 const bytes=await readFile(path.join(root,'fixtures',file.id+'.pdf'));assert.equal(H(bytes),edition);
 const load=()=>PDFDocument.load(bytes,{updateMetadata:false,throwOnInvalidObject:true});
 const task=open(new Uint8Array(bytes));let positive=0,negative=0;
 try{
  const doc=await task.promise;assert.equal(doc.numPages,8);
  for(const [p,o,sourceSHA,targetSHA,show,digest,refs,streamBytes,masks] of rows){
   const original=await load(),closure=await readPreservedRasterResourceClosure(original,p);
   assert.deepEqual([closure?.digest,closure?.refs,closure?.bytes,closure?.masks],[digest,refs,streamBytes,masks]);
   assert.equal(closure.paintAuthority,false);
   assert.equal(await readNativePageResourceWitness({document:original,pageNumber:p,ordered:true}),null);
   assert.equal((await readNativePageResourceWitness({document:original,pageNumber:p,ordered:true,preservedRasterResources:true}))?.preservedRasterResourceClosure,digest);
   const page=await doc.getPage(p),raw=await page.getTextContent(),list=await page.getOperatorList(),viewport=page.getViewport({scale:2}),
    {section}=await extractNativePdfPageText({pg:page,raw,view:page.getViewport({scale:1}),p,OPS});
   const unit=section.units[o-1],source=unit.orig,target=verifiedNativeHeading(source,section.units.map(v=>v.orig));
   assert.equal(H(source),sourceSHA);assert.equal(H(target),targetSHA);
   const frame=nativeDisplayFrame({source,target,box:unit.boxes[0],items:raw.items,list,ops:OPS,viewport,rotation:0});
   assert.equal(frame?.frame.only,show);
   const [l,t,r,b]=frame.frame.rect,expanded=range([[l-2,t-2],[l-2,b+2],[r+2,t-2],[r+2,b+2]].map(q=>viewport.convertToPdfPoint(...q))),
    item=raw.items.find(i=>i.str?.trim()===source&&i.dir==='ltr'),scope=fenceDisplayScope(expanded,bounds(item),raw.items.filter(i=>i!==item&&i.str?.trim()).map(bounds));
   assert.ok(scope);
   const input={source:new Uint8Array(bytes),sourceSha:edition,open,OPS,pageNumber:p,displayRotation:0,targets:[{scope,original:source}]};
   assert.equal(await prepareDisplayBoundPageOmission(input),null);
   const proof=await preparePreservedRasterSourceOmission(input);assert.ok(proof);
   assert.deepEqual([proof.binding.operators,proof.binding.changedStreams,proof.binding.sourceOnly,proof.binding.paintAuthority,proof.binding.preservedRasterResourceClosure],[1,1,true,false,digest]);
   const reopened=await PDFDocument.load(proof.bytes,{updateMetadata:false,throwOnInvalidObject:true});
   assert.equal(await samePreservedRasterResourceClosure(reopened,p,digest),true);positive++;
   // Independently mutate original parsed resource objects, not the fixture file.
   const res=original.getPage(p-1).node.Resources(),images=res.lookup(N('XObject')),img=images.keys().map(k=>images.lookup(k)).find(v=>v.dict.has(N('SMask'))),
    mask=img.dict.lookup(N('SMask')),states=res.lookup(N('ExtGState')),state=states.keys().map(k=>states.lookup(k)).find(v=>v.has(N('ca')));
   assert.ok(mask instanceof PDFRawStream);
   async function mutation(obj,key,value,structural=false){
    const prior=obj.get(N(key));obj.set(N(key),value);
    assert.equal(await samePreservedRasterResourceClosure(original,p,digest),false,key);
    if(structural)assert.equal(await readPreservedRasterResourceClosure(original,p),null,key);
    if(prior===undefined)obj.delete(N(key));else obj.set(N(key),prior);negative++;
   }
   await mutation(img.dict,'Interpolate',img.dict.get(N('Interpolate'))===PDFBool.True?PDFBool.False:PDFBool.True);
   await mutation(img.dict,'Interpolate',N('True'),true);
   await mutation(mask.dict,'Width',original.context.obj(1),true);
   await mutation(mask.dict,'Filter',N('DCTDecode'),true);
   await mutation(mask.dict,'Matte',original.context.obj([1,1,1]));
   await mutation(img.dict,'SMask',mask,true);
   await mutation(state,'ca',original.context.obj(.5),true);
   await mutation(state,'BM',N('Multiply'),true);
   for(const stream of [img,mask]){const data=stream.getContents(),old=data[0];data[0]^=1;assert.equal(await samePreservedRasterResourceClosure(original,p,digest),false);data[0]=old;negative++;}
   assert.equal(await samePreservedRasterResourceClosure(original,p,digest),true);
   for(const bad of [{sourceSha:'0'.repeat(64)},{targets:[{scope:[0,0,1,1],original:source}]},{targets:[{scope,original:source+'X'}]}]){
    assert.equal(await preparePreservedRasterSourceOmission({...input,...bad}),null);negative++;
   }
   const live={scope:scope.slice(),original:source};assert.equal(await preparePreservedRasterSourceOmission({...input,targets:[live],onStage:stage=>{if(stage==='raw-slot-probe')live.scope[2]+=.5;}}),null);negative++;
   const mutable=new Uint8Array(bytes);assert.equal(await preparePreservedRasterSourceOmission({...input,source:mutable,onStage:stage=>{if(stage==='numeric-omission')mutable[0]^=1;}}),null);negative++;
   page.cleanup();
  }
 }finally{await task.destroy();}
 return {positive,negative,sourceOnly:true,paintAuthority:false,actualVisual:false};
}
