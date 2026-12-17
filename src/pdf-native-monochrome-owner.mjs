import {PDFName,PDFDict,PDFRawStream,PDFRef} from 'pdf-lib';
import {unzlibSync,zlibSync} from 'fflate';
const N=PDFName.of;
const eq=(a,b)=>a?.length===b?.length&&a.every((x,i)=>x===b[i]);
const same=(a,b)=>a?.length===4&&b?.length===4&&a.every((x,i)=>Number.isFinite(x)&&Number.isFinite(b[i])&&Math.abs(x-b[i])<.05);
const pos=(box)=>box?.length===4&&box.every(Number.isFinite)&&box[0]<box[2]&&box[1]<box[3];
const overlaps=(a,b)=>Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]);

// Inputs come from the same page's direct resource bindings and PDF.js
// paints. Reject anything that depends on alpha, optional content, nested
// transforms or compressed color conversions before attempting a patch.
export function directRgbImageOwner(doc,page,painted,figure,sourceBox){
 if(!pos(figure)||!pos(sourceBox)||sourceBox.some((v,i)=>i<2?v<figure[i]:v>figure[i])||!Array.isArray(painted))return null;
 const contenders=painted.filter(p=>pos(p.box)&&overlaps(p.box,figure));
 if(contenders.length!==1)return null;
 const paint=contenders[0];
 const {width:w,height:h,bytes}=paint;
 if(!same(paint.box,figure)||!paint.direct||!paint.imageId||painted.filter(p=>p.imageId===paint.imageId).length!==1||
    !Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<20||w>96||h<14||h>50||!(bytes instanceof Uint8Array)||bytes.length!==3*w*h)return null;
 const lookup=r=>doc.context.lookup(r),resources=page.node.Resources(),matrix=lookup(resources?.get(N('XObject')));
 if(!(resources instanceof PDFDict)||!(matrix instanceof PDFDict)||matrix.entries().length>48)return null;
 const group=lookup(page.node.get(N('Group')));
 if(page.node.has(N('Group'))&&(!(group instanceof PDFDict)||
    lookup(group.get(N('S')))?.toString()!=='/Transparency'||
    lookup(group.get(N('CS')))?.toString()!=='/DeviceRGB'||
    group.entries().some(([k,v])=>{
     const value=lookup(v)?.toString();
     switch(k.toString()){
      case '/Type':return value!=='/Group';
      case '/S':
      case '/CS':return false;
      default:return true;
     }
    })))return null;
 // Resource inheritance normally chooses the nearest Resources dictionary.
 // Reject conflicting defaults anywhere on this bounded page ancestry anyway;
 // no renderer-specific fallback may silently choose a different color space.
 const seen=new Set();
 for(let node=page.node;node;){
  if(!(node instanceof PDFDict)||seen.has(node)||seen.size>=32)return null;
  seen.add(node);
  const r=lookup(node.get(N('Resources')));
  if(node.has(N('Resources'))&&!(r instanceof PDFDict))return null;
  if(node!==page.node&&node.has(N('Group')))return null;
  const colors=lookup(r?.get(N('ColorSpace'))),states=lookup(r?.get(N('ExtGState')));
  if(r?.has(N('ColorSpace'))&&(!(colors instanceof PDFDict)||colors.has(N('DefaultRGB'))))return null;
  if(r?.has(N('ExtGState'))&&(!(states instanceof PDFDict)||states.entries().length>48||states.entries().some(([,reference])=>{
   const state=lookup(reference);
   return !(state instanceof PDFDict)||state.entries().some(([k,v])=>{
    const value=lookup(v)?.toString();
    switch(k.toString()){
     case '/Type':return value!=='/ExtGState';
     case '/BM':return value!=='/Normal'&&value!=='/Compatible';
     case '/ca':
     case '/CA':return Number(value)!==1;
     default:return true;
    }
   });
  })))return null;
  const parent=lookup(node.get(N('Parent')));
  if(node.has(N('Parent'))&&!(parent instanceof PDFDict))return null;
  node=parent;
 }
 const matches=[];
 for(const [name,ref] of matrix.entries()){
  if(!(ref instanceof PDFRef))return null;
  const raw=lookup(ref);
  if(!(raw instanceof PDFRawStream))return null;
  const get=k=>raw.dict.get(N(k)),label=k=>get(k)?.toString();
  // This narrow route deliberately does not tunnel through form resources.
  if(label('Subtype')!=='/Image')return null;
  if(Number(label('Width'))!==w||Number(label('Height'))!==h)continue;
  if(label('Filter')!=='/FlateDecode'||label('ColorSpace')!=='/DeviceRGB'||label('BitsPerComponent')!=='8'||
     (get('Interpolate')&&label('Interpolate')!=='false')||
     ['ImageMask','SMask','SMaskInData','Mask','Decode','DecodeParms','OC','Alternates','OPI','Intent','Matte'].some(k=>get(k)))continue;
  const stream=raw.getContents();if(stream.length<8||stream.length>8192)continue;
  let decoded;try{decoded=unzlibSync(stream,{out:new Uint8Array(3*w*h+1)});}catch{continue;}
  if(eq(decoded,bytes))matches.push({name,raw});
 }
 if(matches.length!==1)return null;
 const {name,raw}=matches[0];
 return {width:w,height:h,bytes:bytes.slice(),replace(output){
  if(!(output instanceof Uint8Array)||output.length!==bytes.length||eq(bytes,output))return false;
  const current=page.node.Resources(),o=lookup(current?.get(N('XObject')));
  if(!(current instanceof PDFDict)||!(o instanceof PDFDict)||lookup(o.get(name))!==raw)return false;
  const next=current.clone(doc.context),xObjects=o.clone(doc.context);
  xObjects.set(name,doc.context.register(PDFRawStream.of(raw.dict.clone(doc.context),zlibSync(output))));
  next.set(N('XObject'),xObjects);
  page.node.set(N('Resources'),next);
  return true;
 }};
}

// Only top-level normal image operators are eligible. Explicit forms,
// masks, repeated paints or optional content leave placement unverified.
export function normalPdfImagePaints(operatorList,OPS,imageFor,rasterBounds){
 const {fnArray,argsArray}=operatorList??{};
 if(!fnArray?.length||fnArray.length>18000||argsArray?.length!==fnArray.length)return null;
 const unsupported=new Set([
  'paintFormXObjectBegin','paintImageMaskXObject','paintImageMaskXObjectGroup','paintImageMaskXObjectRepeat',
  'paintImageXObjectRepeat','paintInlineImageXObject','paintInlineImageXObjectGroup','paintSolidColorImageMask',
  'paintImageMaskXObjectRepeat','beginGroup','beginAnnotation',
 ].map(k=>OPS[k]).filter(Number.isInteger));
 if(fnArray.some((op,i)=>unsupported.has(op)||op===OPS.beginMarkedContentProps&&
    (argsArray[i]?.[0]==='OC'||argsArray[i]?.[0]?.name==='OC')))return null;
 const locations=rasterBounds(operatorList,OPS);
 const out=[];
 for(let i=0;i<fnArray.length;i++)if(fnArray[i]===OPS.paintImageXObject){
  const [imageId,width,height]=argsArray[i]??[],box=locations[out.length];
  if(typeof imageId!=='string'||!pos(box)||out.length>=48)return null;
  const image=width>=20&&width<=96&&height>=14&&height<=50?imageFor(imageId):null;
  out.push({imageId,width,height,box,direct:true,bytes:image?.width===width&&image?.height===height&&image?.kind===2?image.data:null});
 }
 return out.length===locations.length?out:null;
}

// Only the actual uppercase instrument control. The same label can mean a
// height value or level selection elsewhere, so require this page's explicit
// combination of the zero-point and plot-adjustment procedure.
export function verifiedNativeLevelControl(source,nearby){
 if(source!=='LEVEL'||!Array.isArray(nearby))return null;
 const a=nearby.filter(x=>typeof x==='string').map(v=>v.normalize('NFKC').replace(/[“”]/gu,'"').replace(/\s+/gu,' ').trim());
 return a.some(v=>/^(?:\d{1,3}\. )?to adjust the zero point and level the plot,? (?:click|press) (?:on )?"level"(?:$|[,.;\s])/iu.test(v))?
   '調平':null;
}

// Reject all approximate/monochrome photos and decorations. The entire image
// must be a tiny neutral-grey label tile with five separately aligned black
// glyphs, source OCR independently covering precisely those glyphs.
export function nativeLevelGlyphMask({width:w,height:h,bytes},figure,sourceBox){
 if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<24||w>65||h<18||h>45||
  !bytes||bytes.length!==w*h*3||!pos(figure)||!pos(sourceBox))return null;
 const mask=new Uint8Array(w*h),vBg=bytes[0],light=[];
 if(vBg<230||vBg>249)return null;
 for(let y=0;y<h;y++){
  const bg=bytes[3*y*w];if(bg!==vBg){if(bg<=vBg||bg>255||bg-vBg>18)return null;light.push(y);}
  for(let x=0;x<w;x++){
   const i=y*w+x,j=3*i,t=bytes[j];if(bytes[j+1]!==t||bytes[j+2]!==t)return null;
   if(t===bg)continue;
   if(t!==0||bg!==vBg||x<2||x>=w-2||y<4||y>=h-4)return null;
   mask[i]=1;
  }
 }
 if(light.length>2||light.some(y=>y<4||y>=h-3))return null;
 const visited=mask.slice(),letters=[];
 for(let i=0;i<visited.length;i++)if(visited[i]){
  const q=[i];visited[i]=0;let l=w,r=0,t=h,b=0;
  for(let k=0;k<q.length;k++){
   const j=q[k],x=j%w,y=(j/w)|0;
   l=Math.min(x,l);r=Math.max(x,r);t=Math.min(y,t);b=Math.max(y,b);
   for(let yy=y-1;yy<=y+1;yy++)for(let xx=x-1;xx<=x+1;xx++){
    const n=yy*w+xx;if(visited[n]){visited[n]=0;q.push(n);}
   }
  }
  const width=r-l+1,height=b-t+1;
  if(width<3||height<6||height<h*.22||height>h*.5||width>height||q.length<width*height*.27||q.length>width*height*.82)return null;
  letters.push({l,r,t,b});
 }
 if(letters.length!==5)return null;
 letters.sort((a,b)=>a.l-b.l);
 if(letters.slice(1).some((a,i)=>{
   const b=letters[i];return a.l-b.r<2||a.l-b.r>5||Math.abs(a.t-b.t)>1||Math.abs(a.b-b.b)>1;
 }))return null;
 const [x,y,X,Y]=figure,fx=(X-x)/w,fy=(Y-y)/h;
 const inkBox=[x+letters[0].l*fx,Y-(Math.max(...letters.map(a=>a.b))+1)*fy,x+(letters.at(-1).r+1)*fx,Y-Math.min(...letters.map(a=>a.t))*fy];
 if(inkBox.some((v,i)=>Math.abs(v-sourceBox[i])>Math.min(1.25,Math.max(fx,fy)*1.6)))return null;
 return {mask,inkBox,background:vBg};
}

// The final glyph patch is byte-for-byte identical away from the two masks.
// The alpha input is produced locally when drawing the vetted Chinese label.
export function nativeLevelPixels(owner,proof,rgba){
 const {width:w,height:h,bytes}=owner;
 if(!proof?.mask||proof.mask.length!==w*h||!rgba||rgba.length!==4*w*h)return null;
 const out=bytes.slice();
 let chinese=0;
 for(let i=0;i<proof.mask.length;i++){
  const alpha=rgba[i*4+3],x=i%w,y=i/w|0;
  if(alpha){
   if(x<2||x>=w-2||y<4||y>=h-4||rgba[i*4]||rgba[i*4+1]||rgba[i*4+2])return null;
   chinese++;
  }
  const b=proof.mask[i]?proof.background:bytes[i*3];
  if(alpha||proof.mask[i])out.fill(Math.round(b*(1-alpha/255)),i*3,i*3+3);
 }
 return chinese>=20?out:null;
}
