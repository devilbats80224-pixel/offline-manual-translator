import {compactVerifiedEquipmentLabel} from './verified-equipment-lexical-labels.mjs';
// Proof for a bounded cover on a light, flat image label. A connected line
// exiting the OCR crop or a different pigment is not a removable background.
export function ocrFlatLabelBackdrop(pixels,w,h,note=()=>{}){
 return flatBackdrop(pixels,w,h,1,note);
}
// Keep all thresholds in original 2.7x physical units. A higher resolution
// is not permission to shrink the protected perimeter or ink area.
export function normalizedFlatLabelBackdrop(pixels,w,h,scale,note=()=>{}){
 if(scale!==4&&scale!==5.4&&scale!==8.1)return null;
 return flatBackdrop(pixels,w,h,scale/2.7,note);
}
// The high-sampling route must not use an early edge/density result to
// conceal a later non-opaque, foreign pigment or detached source mark.
export function inspectLowFlatLabelBackdrop(pixels,w,h,note=()=>{}){
 return flatBackdrop(pixels,w,h,1,note,true);
}
// Retain the independent 4x source exclusions even if its known lower
// sampling density/edge check refuses. It is never a full paint proof.
export function inspectIntermediateFlatLabelBackdrop(pixels,w,h,note=()=>{}){
 return flatBackdrop(pixels,w,h,4/2.7,note,true);
}
function flatBackdrop(pixels,w,h,ratio,note,complete=false){
 const fail=reason=>{note(reason);return null;};
 const margin=Math.ceil(3*ratio);
 if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<Math.ceil(14*ratio)||h<Math.ceil(12*ratio)||
   w*h>350000||pixels?.length!==4*w*h)return fail('dimensions');
 const background=[pixels[0],pixels[1],pixels[2]];
 if(Math.min(...background)<222)return fail('dark-background');
 let ink=null, darkest=Infinity, marked=0,edge=false;
 const rows=new Uint16Array(h),cols=new Uint16Array(w);
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
   if(pixels[i+3]!==255)return fail('alpha');
   const dr=background[0]-pixels[i],dg=background[1]-pixels[i+1],db=background[2]-pixels[i+2];
   if(Math.max(Math.abs(dr),Math.abs(dg),Math.abs(db))<=4)continue;
   if(x<margin||x>=w-margin||y<margin||y>=h-margin){if(!complete)return fail('edge');edge=true;}
   if(Math.min(dr,dg,db)<-4)return fail('lighter-pigment');
   marked++;rows[y]++;cols[x]++;
   const light=pixels[i]+pixels[i+1]+pixels[i+2];
   if(light<darkest){darkest=light;ink=[pixels[i],pixels[i+1],pixels[i+2]];}
 }
 const enoughInk=!!ink&&marked>=Math.ceil(9*ratio*ratio)&&Math.max(...background.map((v,i)=>v-ink[i]))>=85;
 const dense=marked>w*h*.54||rows.some(ct=>ct>(w-2*margin)*.82)||cols.some(ct=>ct>(h-2*margin)*.9);
 if(!enoughInk)return fail(complete?'ink-unresolved':'ink-density-or-contrast');
 if(dense&&!complete)return fail('ink-density-or-contrast');
 const delta=background.map((v,i)=>v-ink[i]), max=Math.max(...delta), k=delta.indexOf(max);
 for(let i=0;i<pixels.length;i+=4){
   const mix=(background[k]-pixels[i+k])/max;
   if(mix<-.03||mix>1.03||delta.some((d,j)=>Math.abs(background[j]-pixels[i+j]-mix*d)>7))return fail('mixed-pigment');
 }
 if(hasDetachedNonLetter(pixels,w,h,k,background[k],max,ratio))return fail('detached-ink');
 if(edge)return fail('edge');
 if(dense)return fail('ink-density-or-contrast');
 return {background,ink};
}

// Ink color alone does not distinguish a diagram mark from English. A short
// disconnected symbol with no plausible attachment to a letter is ambiguous,
// so leave both untouched; the caller may still lay out a translated note.
function hasDetachedNonLetter(pixels,w,h,channel,background,contrast,ratio=1){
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
   stem.t>dot.b&&stem.t-dot.b<=Math.max(3*ratio,tallest*.48)&&
   stem.b-dot.t+1>=tallest*.72&&Math.min(dot.r,stem.r)>=Math.max(dot.l,stem.l);
 return components.some(c=>c.height<tallest*.72&&
   !components.some(other=>dotAbove(c,other)||dotAbove(other,c)));
}

// Tight current OCR source occupancy. A fixed white/blank border is not
// needed: use actual owner pixel support, exact sampled flat backdrop and
// connected ink. No pixel outside the actual OCR source can be erased.
export function proveOwnedTightGraphicMask({pixels,width,height,frame,source,words=[],note=()=>{}}={}){
 const held=r=>{note(r);return null;};
 const rect=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isSafeInteger)&&q[0]>=0&&q[1]>=0&&q[2]>q[0]&&q[3]>q[1]&&q[2]<=width&&q[3]<=height;
 const contains=(a,b)=>b.every((v,i)=>i<2?v>=a[i]:v<=a[i]),inside=(q,x,y)=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3];
 if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||width*height>350000||!(pixels instanceof Uint8ClampedArray)||pixels.length!==width*height*4||!rect(frame)||!rect(source)||!contains(frame,source)||!Array.isArray(words)||words.length>85||words.some(q=>!rect(q)||!contains(source,q)))return held('dimensions');
 const [l,t,r,b]=frame,w=r-l,h=b-t,rgba=(x,y)=>((y*width+x)*4),sameRGB=(i,c)=>pixels[i]===c[0]&&pixels[i+1]===c[1]&&pixels[i+2]===c[2];
 let background=null;
 // Actual free pixels outside the recognized line, or exact word gaps when
 // the line itself fills the available frame, establish its backdrop.
 let samples=0;for(let y=t;y<b;y++)for(let x=l;x<r;x++){
  const i=rgba(x,y);if(pixels[i+3]!==255)return held('alpha');
  if(inside(source,x,y))continue;
  if(!background)background=[pixels[i],pixels[i+1],pixels[i+2]];
  if(!sameRGB(i,background))return held('foreign-background');samples++;
 }
 if(!samples&&words.length)for(let y=t;y<b;y++)for(let x=l;x<r;x++){
  if(words.some(q=>inside(q,x,y)))continue;
  const i=rgba(x,y);if(!background)background=[pixels[i],pixels[i+1],pixels[i+2]];
  if(!sameRGB(i,background))return held('foreign-background');samples++;
 }
 if(!background||!samples)return held('background-unresolved');
 const mask=new Uint8Array(w*h),original=new Uint8ClampedArray(w*h*4);let ink=null,contrast=0,count=0;
 for(let y=t;y<b;y++)for(let x=l;x<r;x++){
  const i=rgba(x,y),j=(y-t)*w+x-l;original.set(pixels.subarray(i,i+4),j*4);
  if(sameRGB(i,background))continue;
  if(!inside(source,x,y)||words.length&&!words.some(q=>inside(q,x,y)))return held('foreign-ink');
  const c=Math.max(...background.map((v,k)=>Math.abs(v-pixels[i+k])));
  mask[j]=1;count++;if(c>contrast){contrast=c;ink=[pixels[i],pixels[i+1],pixels[i+2]];}
 }
 if(!ink||contrast<85||!count)return held('ink-unresolved');
 const delta=ink.map((v,k)=>v-background[k]),ch=delta.findIndex(v=>Math.abs(v)===contrast);
 const checked=mask.slice(),wordInk=words.map(()=>false);
 for(let j=0;j<mask.length;j++)if(mask[j]){
  const i=rgba(l+j%w,t+Math.floor(j/w)),mix=(pixels[i+ch]-background[ch])/delta[ch];
  if(mix<0||mix>1.000001||delta.some((v,k)=>Math.abs(pixels[i+k]-background[k]-mix*v)>7))return held('mixed-pigment');
 }
 for(let j=0;j<checked.length;j++)if(checked[j]){
  const q=[j];checked[j]=0;let owned=words.length===0;
  for(let k=0;k<q.length;k++){
   const p=q[k],x=l+p%w,y=t+Math.floor(p/w);
   for(let n=0;n<words.length;n++)if(inside(words[n],x,y)){owned=true;wordInk[n]=true;}
   for(let yy=y-1;yy<=y+1;yy++)for(let xx=x-1;xx<=x+1;xx++){
    if(inside(frame,xx,yy)){const n=(yy-t)*w+xx-l;if(checked[n]){checked[n]=0;q.push(n);}continue;}
    // Real connected edge ink is foreign; no requirement for a blank
    // fixed margin, only an actual adjacent-pixel connectivity check.
    if(xx<0||yy<0||xx>=width||yy>=height)return held('connected-foreign');
    const i=rgba(xx,yy);if(pixels[i+3]!==255||!sameRGB(i,background))return held('connected-foreign');
   }
  }
  if(!owned)return held('unowned-component');
 }
 if(words.length&&wordInk.some(v=>!v))return held('word-ink-unresolved');
 if(!words.length){
  const rows=new Uint16Array(h),cols=new Uint16Array(w);for(let j=0;j<mask.length;j++)if(mask[j]){rows[Math.floor(j/w)]++;cols[j%w]++;}
  if(count>w*h*.54||rows.some(n=>n>w*.82)||cols.some(n=>n>h*.9))return held('ink-density-or-contrast');
  const gray=new Uint8ClampedArray(original.length);for(let i=0;i<gray.length;i+=4){const c=255-Math.abs(original[i+ch]-background[ch]);gray[i]=gray[i+1]=gray[i+2]=c;gray[i+3]=255;}
  if(hasDetachedNonLetter(gray,w,h,0,255,contrast))return held('detached-ink');
 }
 return {background,ink,mask,original,w,h,count,sourceOnly:true,paintAuthority:false};
}

// Measure actual glyph extents and available space; preserve every source
// character of the Chinese reading, breaking only at a legal text boundary.
export function fitTightGraphicTarget(text,w,h,measure,maxSize=h*2){
 if(typeof text!=='string'||!text||!Number.isFinite(w)||!Number.isFinite(h)||w<=0||h<=0||typeof measure!=='function')return null;
 const segments=text.match(/\p{Script=Han}|\s+|[^\p{Script=Han}\s]+/gu);if(!segments||segments.join('')!==text)return null;
 const attempt=size=>{const lines=[];let value='';
  const get=t=>{const m=measure(t,size);return m&&[m.left,m.right,m.ascent,m.descent].every(Number.isFinite)&&m.left+m.right>=0&&m.ascent+m.descent>0?m:null;};
  for(const piece of segments){const next=value+piece,m=get(next);if(m&&m.left+m.right<=w){value=next;continue;}if(!value)return null;const before=get(value);if(!before||before.left+before.right>w)return null;lines.push({text:value,...before});value=piece;const n=get(value);if(!n||n.left+n.right>w)return null;}
  if(value){const m=get(value);if(!m||m.left+m.right>w)return null;lines.push({text:value,...m});}
  const total=lines.reduce((n,m)=>n+m.ascent+m.descent,0);if(!lines.length||total>h)return null;
  const gap=(h-total)/(lines.length+1);let y=gap;return {size,lines:lines.map(m=>{const x=(w-m.left-m.right)/2+m.left,baseline=y+m.ascent;y+=m.ascent+m.descent+gap;return {text:m.text,x,y:baseline};})};
 };
 let low=0,high=Math.min(h*2,maxSize),best=null;for(let i=0;i<30;i++){const mid=(low+high)/2,r=attempt(mid);if(r){best=r;low=mid;}else high=mid;}
 return best;
}

// Actual Canvas glyph pixels, composed only on the already proved source
// mask and actual available flat pixels. The caller still owns the detached
// protected host transaction and compares its complete actual result.
export function composeOwnedTightGraphicTarget({host,translation,createCanvas,current}={}){
 let glyph,tile;
 try{
  const {w:rw,h:rh,original:origin,mask,background,ink}=host??{};
  if(!Number.isSafeInteger(rw)||!Number.isSafeInteger(rh)||rw<1||rh<1||rw*rh>350000||!(origin instanceof Uint8ClampedArray)||origin.length!==rw*rh*4||!(mask instanceof Uint8Array)||mask.length!==rw*rh||!Array.isArray(background)||background.length!==3||!Array.isArray(ink)||ink.length!==3||[...background,...ink].some(v=>!Number.isInteger(v)||v<0||v>255)||typeof translation!=='string'||!translation||typeof createCanvas!=='function'||typeof current!=='function')return null;
  const owned=mask.slice(),original=origin.slice(),bg=background.slice(),fg=ink.slice();
  let valid=true;const fixed=()=>host.original===origin&&host.mask===mask&&host.background===background&&host.ink===ink&&host.w===rw&&host.h===rh&&origin.every((v,i)=>v===original[i])&&mask.every((v,i)=>v===owned[i])&&background.every((v,i)=>v===bg[i])&&ink.every((v,i)=>v===fg[i]);
  const live=()=>{try{return valid=valid&&fixed()&&current()===true&&fixed();}catch{return valid=false;}};
  if(!live())return null;
  glyph=createCanvas(rw+2,rh+2);tile=createCanvas(rw,rh);
  const g=glyph.getContext('2d',{willReadFrequently:true}),out=tile.getContext('2d',{willReadFrequently:true}),family='"PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';
  const measure=(text,size)=>{g.font=size+'px '+family;const m=g.measureText(text);return {left:m.actualBoundingBoxLeft,right:m.actualBoundingBoxRight,ascent:m.actualBoundingBoxAscent,descent:m.actualBoundingBoxDescent};};
  const render=fit=>{g.clearRect(0,0,glyph.width,glyph.height);g.font=fit.size+'px '+family;g.fillStyle='rgb('+fg.join(',')+')';g.textAlign='left';g.textBaseline='alphabetic';for(const line of fit.lines)g.fillText(line.text,line.x+1,line.y+1);const p=g.getImageData(0,0,glyph.width,glyph.height).data;let count=0;for(let yy=0;yy<glyph.height;yy++)for(let xx=0;xx<glyph.width;xx++){if(p[(yy*glyph.width+xx)*4+3]===0)continue;if(xx===0||yy===0||xx===glyph.width-1||yy===glyph.height-1)return null;count++;}return count?{pixels:p,count}:null;};
  let fit=fitTightGraphicTarget(translation,rw,rh,measure),drawn=fit&&render(fit);
  if(fit&&!drawn){let low=0,highSize=fit.size,best=null;for(let n=0;n<12;n++){const size=(low+highSize)/2,q=fitTightGraphicTarget(translation,rw,rh,measure,size),actual=q&&render(q);if(actual){best=q;low=size;}else highSize=size;}fit=best;drawn=fit&&render(fit);}
  if(!fit||!drawn||fit.lines.map(r=>r.text).join('')!==translation||!live())return null;
  const cleaned=original.slice();for(let j=0;j<owned.length;j++)if(owned[j]){cleaned.set(bg,j*4);cleaned[j*4+3]=255;}
  out.putImageData(new ImageData(cleaned,rw,rh),0,0);out.drawImage(glyph,-1,-1);
  const planned=out.getImageData(0,0,rw,rh).data;
  for(let j=0;j<owned.length;j++){
   const i=j*4,xx=j%rw,yy=Math.floor(j/rw),alpha=drawn.pixels[((yy+1)*glyph.width+xx+1)*4+3];
   if(!owned[j]&&alpha===0&&[0,1,2,3].some(k=>planned[i+k]!==original[i+k]))return null;
   if(owned[j]&&alpha===0&&[0,1,2].some(k=>planned[i+k]!==bg[k]))return null;
  }
  return live()?{pixels:new Uint8ClampedArray(planned),size:fit.size,lines:fit.lines.map(q=>q.text),targetInk:drawn.count,previewCandidate:true,paintAuthority:false}:null;
 }catch{return null;}finally{if(glyph)glyph.width=glyph.height=0;if(tile)tile.width=tile.height=0;}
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

// All non-white source ink must be wholly contained in the prior footprint,
// including anti-aliased pixels. The second source sample must agree in
// physical geometry; neither sample can infer missing OCR content.
export function flatOwnedInkBounds({pixels,width,height,inner}){
 if(!exactWhiteFlatExtension({pixels,width,height,inner}))return null;
 let l=width,t=height,r=0,b=0;
 for(let y=inner[1];y<inner[3];y++)for(let x=inner[0];x<inner[2];x++){
  const i=(y*width+x)*4;
  if(pixels[i+3]!==255)return null;
  if(pixels[i]===255&&pixels[i+1]===255&&pixels[i+2]===255)continue;
  l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x+1);b=Math.max(b,y+1);
 }
 return r>l&&b>t?[l,t,r,b]:null;
}
const flatRect=q=>Array.isArray(q)&&q.length===4&&Array.from({length:4},(_,i)=>Object.getOwnPropertyDescriptor(q,String(i))).every(d=>d&&Object.hasOwn(d,'value')&&Number.isFinite(d.value))&&q[2]>q[0]&&q[3]>q[1];
const flatRects=a=>Array.isArray(a)&&a.length<=100000&&Array.from({length:a.length},(_,i)=>Object.getOwnPropertyDescriptor(a,String(i))).every(d=>d&&Object.hasOwn(d,'value')&&flatRect(d.value));
const flatContains=(a,b)=>b.every((x,i)=>i<2?x>=a[i]:x<=a[i]);
const flatOverlap=(a,b)=>Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]);
export function smallFlatProofBounds({frame,figure,protectedBoxes}){
 if(!flatRect(frame?.base)||!flatRect(frame?.rect)||!flatRect(figure)||!flatRects(protectedBoxes))return null;
 const box=[frame.rect[0]-1.6,frame.rect[1]-1.6,frame.rect[2]+1.6,frame.rect[3]+1.6];
 return flatContains(figure,box)&&!protectedBoxes.some(q=>flatOverlap(q,box))?box:null;
}
export function refinedSmallFlatLabelFrame({frame,figure,protectedBoxes,inkBounds}){
 const search=smallFlatProofBounds({frame,figure,protectedBoxes});
 if(!search||!flatRects(inkBounds)||inkBounds.length!==3||!inkBounds.every(q=>flatContains(frame.base,q)))return null;
 const scales=[4,5.4,8.1],tolerance=1/4+1/5.4;
 for(let i=0;i<scales.length;i++)for(let j=i+1;j<scales.length;j++)
  if(inkBounds[i].some((v,k)=>Math.abs(v-inkBounds[j][k])>1/scales[i]+1/scales[j]))return null;
 const margin=3/2.7+tolerance;
 const rect=frame.rect.map((v,i)=>i<2?Math.min(v,Math.min(...inkBounds.map(q=>q[i]))-margin):Math.max(v,Math.max(...inkBounds.map(q=>q[i]))+margin));
 if(!flatContains(search,rect)||protectedBoxes.some(q=>flatOverlap(q,rect))||rect[2]-rect[0]>165||rect[3]-rect[1]>28)return null;
 return {base:frame.base,rect};
}
