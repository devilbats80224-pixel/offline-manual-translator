import {compactVerifiedEquipmentLabel} from './verified-equipment-lexical-labels.mjs';
// Proof for a bounded cover on a light, flat image label. A connected line
// exiting the OCR crop or a different pigment is not a removable background.
export function ocrFlatLabelBackdrop(pixels,w,h,note=()=>{}){
 const fail=reason=>{note(reason);return null;};
 if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<14||h<12||
   w*h>350000||pixels?.length!==4*w*h)return fail('dimensions');
 const background=[pixels[0],pixels[1],pixels[2]];
 if(Math.min(...background)<222)return fail('dark-background');
 let ink=null, darkest=Infinity, marked=0;
 const rows=new Uint16Array(h),cols=new Uint16Array(w);
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
   if(pixels[i+3]!==255)return fail('alpha');
   const dr=background[0]-pixels[i],dg=background[1]-pixels[i+1],db=background[2]-pixels[i+2];
   if(Math.max(Math.abs(dr),Math.abs(dg),Math.abs(db))<=4)continue;
   if(x<3||x>=w-3||y<3||y>=h-3)return fail('edge');
   if(Math.min(dr,dg,db)<-4)return fail('lighter-pigment');
   marked++;rows[y]++;cols[x]++;
   const light=pixels[i]+pixels[i+1]+pixels[i+2];
   if(light<darkest){darkest=light;ink=[pixels[i],pixels[i+1],pixels[i+2]];}
 }
 if(!ink||marked<9||marked>w*h*.54||Math.max(...background.map((v,i)=>v-ink[i]))<85||
   rows.some(ct=>ct>(w-6)*.82)||cols.some(ct=>ct>(h-6)*.9))return fail('ink-density-or-contrast');
 const delta=background.map((v,i)=>v-ink[i]), max=Math.max(...delta), k=delta.indexOf(max);
 for(let i=0;i<pixels.length;i+=4){
   const mix=(background[k]-pixels[i+k])/max;
   if(mix<-.03||mix>1.03||delta.some((d,j)=>Math.abs(background[j]-pixels[i+j]-mix*d)>7))return fail('mixed-pigment');
 }
 if(hasDetachedNonLetter(pixels,w,h,k,background[k],max))return fail('detached-ink');
 return {background,ink};
}

// Ink color alone does not distinguish a diagram mark from English. A short
// disconnected symbol with no plausible attachment to a letter is ambiguous,
// so leave both untouched; the caller may still lay out a translated note.
function hasDetachedNonLetter(pixels,w,h,channel,background,contrast){
 const mask=new Uint8Array(w*h), components=[];
 for(let p=0;p<mask.length;p++){
   if(background-pixels[p*4+channel]>Math.max(13,contrast*.15))mask[p]=1;
 }
 let tallest=0;
 for(let i=0;i<mask.length;i++){
   if(!mask[i])continue;
   const queue=[i];mask[i]=0;
   let l=w,t=h,r=0,b=0;
   for(let j=0;j<queue.length;j++){
     const p=queue[j],x=p%w,y=Math.floor(p/w);
     l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
     for(let yy=Math.max(0,y-1);yy<=Math.min(h-1,y+1);yy++){
       for(let xx=Math.max(0,x-1);xx<=Math.min(w-1,x+1);xx++){
         const n=yy*w+xx;
         if(mask[n]){mask[n]=0;queue.push(n);}
       }
     }
   }
   const height=b-t+1,width=r-l+1;
   tallest=Math.max(tallest,height);
   components.push({l,r,t,b,height,width});
   if(components.length>180)return true;
 }
 // A plausible dotted letter has two components but is not a detached
 // punctuation-like stroke beside the label. The combined letter must reach
 // the same height band as the surrounding full letters.
 const dotAbove=(dot,stem)=>dot.height<=tallest*.37&&dot.width<=tallest*.45&&
   stem.height>=tallest*.53&&stem.width<=tallest*.82&&
   stem.t>dot.b&&stem.t-dot.b<=Math.max(3,tallest*.48)&&
   stem.b-dot.t+1>=tallest*.72&&Math.min(dot.r,stem.r)>=Math.max(dot.l,stem.l);
 return components.some(c=>c.height<tallest*.72&&
   !components.some(other=>dotAbove(c,other)||dotAbove(other,c)));
}

// The bilingual reading is immutable. Only the existing verified lexical
// visual policy can omit a redundant original term, and only after full fit.
// Geometry, source-pixel and output ownership proofs remain caller gates.
export function fitFlatOcrLabel({source,translation,nativePageLines,w,h},measure){
 if(typeof source!=='string'||typeof translation!=='string'||!Number.isFinite(w)||!Number.isFinite(h)||
    w<14||w>165||h<8||h>28||typeof measure!=='function')return null;
 const fit=(text,compact)=>{
  for(let size=Math.min(13,h-2);size>=6;size-=.5){
   const width=measure(text,size);
   if(!Number.isFinite(width)||width<=0)return undefined;
   if(width<=w-2)return {text,size,compact};
  }
  return null;
 };
 const full=fit(translation,false);
 if(full===undefined)return null;
 if(full)return full;
 const compact=compactVerifiedEquipmentLabel(source,translation,nativePageLines);
 return compact&&compact!==translation?fit(compact,true)??null:null;
}

// Physical size is never relaxed: admit the smallest balanced expansion to
// exactly the existing height floor, and only a verified compact noun.
// This is a geometric candidate, not permission to erase a source pixel.
export function smallFlatLabelFrame({box,figure,source,translation,nativePageLines,protectedBoxes}){
 const data=(a,i)=>{const d=Object.getOwnPropertyDescriptor(a,String(i));return d&&Object.hasOwn(d,'value')?d.value:undefined;};
 const valid=q=>Array.isArray(q)&&q.length===4&&Array.from({length:4},(_,i)=>data(q,i)).every(Number.isFinite)&&q[2]>q[0]&&q[3]>q[1];
 if(!valid(box)||!valid(figure)||!Array.isArray(protectedBoxes)||protectedBoxes.length>100000||
    !Array.from({length:protectedBoxes.length},(_,i)=>data(protectedBoxes,i)).every(valid)||
    typeof source!=='string'||typeof translation!=='string'||!compactVerifiedEquipmentLabel(source,translation,nativePageLines))return null;
 const [l,b,r,t]=box,pad=1.6,base=[l-pad,b-pad,r+pad,t+pad],w=base[2]-base[0],h=base[3]-base[1];
 if(w<14||w>165||h<6||h>=8)return null;
 const middle=(b+t)/2,rect=[base[0],middle-4,base[2],middle+4];
 // Limit to exact source owner. No growth horizontally and no growth above
 // the old minimum; every other proved owner remains a hard exclusion.
 if(rect.some((v,i)=>i<2?v<figure[i]:v>figure[i])||
    protectedBoxes.some(q=>Math.min(q[2],rect[2])>Math.max(q[0],rect[0])&&Math.min(q[3],rect[3])>Math.max(q[1],rect[1])))return null;
 return {base,rect};
}

// Every new, even fractionally covered, source pixel must be opaque pure
// white. Inner coordinates describe only whole pixels in the old footprint.
// This does not establish source ink or target ink; the backdrop and fit
// proofs remain independent mandatory checks.
export function exactWhiteFlatExtension({pixels,width,height,inner}){
 if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||
    width*height>350000||pixels?.length!==4*width*height||!Array.isArray(inner)||inner.length!==4||
    !inner.every(Number.isSafeInteger))return false;
 const [l,t,r,b]=inner;
 if(l<0||t<0||r>width||b>height||r<=l||b<=t||l===0&&t===0&&r===width&&b===height)return false;
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  if(x>=l&&x<r&&y>=t&&y<b)continue;
  const i=(y*width+x)*4;
  if(pixels[i]!==255||pixels[i+1]!==255||pixels[i+2]!==255||pixels[i+3]!==255)return false;
 }
 return true;
}

// Display-only annotation enumeration misses print-only or hidden source
// ownership. A missing/invalid original annotation rectangle is a refusal,
// rather than treating unknown geometry as blank space.
export async function allFlatLabelAnnotationBoxes(page){
 try{
  const records=await page.getAnnotations({intent:'any'});
  if(!Array.isArray(records)||records.length>100000)return null;
  const boxes=[];
  for(let i=0;i<records.length;i++){
   const row=Object.getOwnPropertyDescriptor(records,String(i));
   const field=row&&Object.hasOwn(row,'value')&&row.value&&Object.getOwnPropertyDescriptor(row.value,'rect');
   const a=field&&Object.hasOwn(field,'value')?field.value:null;
   if(!Array.isArray(a)||a.length!==4)return null;
   const rect=[];
   for(let j=0;j<4;j++){const d=Object.getOwnPropertyDescriptor(a,String(j));if(!d||!Object.hasOwn(d,'value')||!Number.isFinite(d.value))return null;rect.push(d.value);}
   if(rect[2]<=rect[0]||rect[3]<=rect[1])return null;
   boxes.push(rect);
  }
  return boxes;
 }catch{return null;}
}
