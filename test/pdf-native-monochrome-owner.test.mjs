import test from 'node:test';
import assert from 'node:assert/strict';
import {PDFDocument,PDFName,PDFRawStream,PDFDict} from 'pdf-lib';
import {zlibSync,unzlibSync} from 'fflate';
import {directRgbImageOwner,normalPdfImagePaints,nativeLevelGlyphMask,nativeLevelPixels,verifiedNativeLevelControl} from '../src/pdf-native-monochrome-owner.mjs';
import {rasterBounds} from '../src/pdf-image-bounds.mjs';
const W=34,H=28;
const bytes=new Uint8Array(W*H*3).fill(240);
for(let x=0;x<W;x++)bytes.fill(247,3*(W*22+x),3*(W*22+x+1));
const black=(b,x,y)=>b.fill(0,3*(y*W+x),3*(y*W+x+1));
// Generated connected L-like shapes (not embedded source art). Exact OCR
// ownership and separate nearby context are explicit prerequisites.
for(const l of [2,8,14,20,26])for(let y=9;y<=16;y++)for(let x=l;x<l+5;x++){
 if(x<l+2||y>=15||y===9&&x<l+3)black(bytes,x,y);
}
const figure=[110,100,144,128],box=[112,111,141,119];
const paint={width:W,height:H,bytes,box:figure,direct:true,imageId:'local_image1'};
function goodPdf(){
 return PDFDocument.create().then(doc=>{
  const p=doc.addPage([300,300]),ctx=doc.context;
  const image=PDFRawStream.of(ctx.obj({Type:'XObject',Subtype:'Image',Width:W,Height:H,
    ColorSpace:'DeviceRGB',BitsPerComponent:8,Interpolate:false,Filter:'FlateDecode'}),zlibSync(bytes));
  const ref=ctx.register(image),x=ctx.obj({Control:ref}),res=ctx.obj({XObject:x});
  p.node.set(PDFName.of('Resources'),res);
  return {doc,p,x,ref};
 });
}
test('original RGB XObject is uniquely pinned to the painted source, and only a cloned page binding is changed',async()=>{
 const {doc,p,x,ref}=await goodPdf();
 const owner=directRgbImageOwner(doc,p,[paint],figure,box);assert.ok(owner);
 const mask=nativeLevelGlyphMask(owner,figure,box);assert.ok(mask);
 const chinese=new Uint8ClampedArray(4*W*H);
 for(let y=10;y<15;y++)for(let x=12;x<17;x++)chinese[4*(y*W+x)+3]=200;
 const after=nativeLevelPixels(owner,mask,chinese);assert.ok(after);
 assert.equal(owner.replace(after),true);
 assert.equal(owner.replace(after),false,'a stale preview cannot rebind the replaced image');
 const old=doc.context.lookup(ref),newX=p.node.Resources().lookup(PDFName.of('XObject'),PDFDict);
 const replaced=doc.context.lookup(newX.get(PDFName.of('Control')));
 assert.deepEqual(unzlibSync(old.getContents()),bytes);
 assert.deepEqual(unzlibSync(replaced.getContents()),after);
 assert.equal(x.get(PDFName.of('Control')),ref,'inherited resources remain unchanged');
});
test('hard holds for alternate owner, duplicated drawing, malformed geometry, color or edge ink',async()=>{
 const {doc,p,x,ref}=await goodPdf();
 assert.equal(directRgbImageOwner(doc,p,[paint,{...paint,box:[200,100,234,128]}],figure,box),null);
 assert.equal(directRgbImageOwner(doc,p,[paint],figure,[109,111,141,119]),null);
 assert.equal(directRgbImageOwner(doc,p,[{...paint,bytes:bytes.map((v,i)=>i===5?v-1:v)}],figure,box),null);
 x.set(PDFName.of('Alias'),ref);
 assert.equal(directRgbImageOwner(doc,p,[paint],figure,box),null);
 const bad=bytes.slice();black(bad,2,2);
 assert.equal(nativeLevelGlyphMask({width:W,height:H,bytes:bad},figure,box),null);
 const extra=bytes.slice();black(extra,7,14);
 assert.equal(nativeLevelGlyphMask({width:W,height:H,bytes:extra},figure,box),null);
 assert.equal(nativeLevelGlyphMask({width:W,height:H,bytes},figure,[110,105,141,119]),null);
 assert.equal(verifiedNativeLevelControl('LEVEL',['Select a level and set 10 nm.']),null);
 assert.equal(verifiedNativeLevelControl('LEVEL',['To adjust the zero point and level the plot, click on “Level”, then observe.']),'調平');
 assert.equal(verifiedNativeLevelControl('LEVEL',['Do not adjust the zero point and level the plot, click on “Level”, then observe.']),null);
});
test('paint ownership refuses aliases from forms and optional-content pages',()=>{
 const OPS={paintImageXObject:1,transform:2,paintFormXObjectBegin:3,beginMarkedContentProps:4};
 const list={fnArray:[2,1],argsArray:[[W,0,0,H,figure[0],figure[1]],[paint.imageId,W,H]]};
 const read=()=>({kind:2,width:W,height:H,data:bytes});
 assert.deepEqual(normalPdfImagePaints(list,OPS,read,rasterBounds),[paint]);
 for(const [op,argv] of [[3,null],[4,['OC',{}]]])
  assert.equal(normalPdfImagePaints({fnArray:[op,...list.fnArray],argsArray:[argv,...list.argsArray]},OPS,read,rasterBounds),null);
});

test('alternate color or compositing cannot masquerade as a matched RGB byte buffer',async()=>{
 const {doc,p}=await goodPdf();
 const r=p.node.Resources(),key=PDFName.of('ColorSpace');
 r.set(key,doc.context.obj({DefaultRGB:['CalRGB',{WhitePoint:[1,1,1]}]}));
 assert.equal(directRgbImageOwner(doc,p,[paint],figure,box),null);
 r.delete(key);
 for(const group of [{S:'Transparency',CS:'DeviceCMYK'},{S:'Transparency',CS:'DeviceRGB',K:true}]){
  p.node.set(PDFName.of('Group'),doc.context.obj(group));
  assert.equal(directRgbImageOwner(doc,p,[paint],figure,box),null);
 }
 p.node.set(PDFName.of('Group'),doc.context.obj({Type:'Group',S:'Transparency',CS:'DeviceRGB'}));
 assert.ok(directRgbImageOwner(doc,p,[paint],figure,box));
 for(const state of [{ca:.99},{BM:'Multiply'},{TR2:'Identity'},{SMask:'None'}]){
  r.set(PDFName.of('ExtGState'),doc.context.obj({XS:state}));
  assert.equal(directRgbImageOwner(doc,p,[paint],figure,box),null);
 }
 r.set(PDFName.of('ExtGState'),doc.context.obj({XS:{Type:'ExtGState',BM:'Normal',ca:1,CA:1}}));
 assert.ok(directRgbImageOwner(doc,p,[paint],figure,box));
 const parent=doc.context.lookup(p.node.get(PDFName.of('Parent')),PDFDict);
 parent.set(PDFName.of('Resources'),doc.context.obj({ColorSpace:{DefaultRGB:['CalRGB',{WhitePoint:[1,1,1]}]}}));
 assert.equal(directRgbImageOwner(doc,p,[paint],figure,box),null,'reject conflicting ancestor defaults even with own resources');
 parent.set(PDFName.of('Resources'),doc.context.obj({ExtGState:{Base:{BM:'Multiply'}}}));
 assert.equal(directRgbImageOwner(doc,p,[paint],figure,box),null,'reject conflicting ancestor state');
});
