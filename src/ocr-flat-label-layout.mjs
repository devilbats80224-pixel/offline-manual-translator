import {geometryFitSizes} from './geometry-fit-sizes.mjs';
import {reviewedFixedBytes} from './native-reviewed-fixed-bytes.mjs';
import {compactVerifiedEquipmentLabel} from './verified-equipment-lexical-labels.mjs';
const tightMasks=new WeakMap(),tightCompositions=new WeakMap(),retainedGraphicSupport=new WeakMap();
const ownValue=(o,k)=>{const d=Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,"value")?d.value:undefined;};
const samePixels=(a,b)=>{
 try{
  if(Array.isArray(a)){if(!Array.isArray(b)||Object.getPrototypeOf(a)!==Array.prototype||Reflect.ownKeys(a).length!==a.length+1||a.length!==b.length)return false;
   for(let i=0;i<a.length;i++){const q=Object.getOwnPropertyDescriptor(a,String(i));if(!q||!Object.hasOwn(q,'value')||q.value!==b[i])return false;}return true;}
  const clamped=reviewedFixedBytes(a,true);if(!reviewedFixedBytes(a,clamped)||!reviewedFixedBytes(b,clamped)||a.length!==b.length)return false;
  for(let i=0;i<a.length;i++)if(a[i]!==b[i])return false;return true;
 }catch{return false;}
};
function brandTightMask(record){
 const fields=['original','mask','background','ink',...(record.mode==='varied'?['available','replacement']:[])],refs=fields.map(k=>record[k]),copies=refs.map(x=>x.slice()),w=record.w,h=record.h,mode=record.mode,paperWordFit=record.paperWordFit;let live=true;
 const current=()=>{try{return live=live&&Object.getPrototypeOf(record)===Object.prototype&&ownValue(record,"w")===w&&ownValue(record,"h")===h&&ownValue(record,"paperWordFit")===paperWordFit&&(mode===undefined?!Object.hasOwn(record,"mode"):ownValue(record,"mode")===mode)&&fields.every((k,i)=>ownValue(record,k)===refs[i]&&samePixels(refs[i],copies[i]));}catch{return live=false;}};
 tightMasks.set(record,{current});return record;
}
export function readOwnedTightGraphicComposition(value){
 const r=tightCompositions.get(value);
 if(!r?.current())return null;
 return {source:r.source.slice(),target:r.target.slice(),w:r.w,h:r.h};
}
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
 if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<=2*margin||h<=2*margin||!Number.isSafeInteger(w*h)||pixels?.length!==4*w*h)return fail('dimensions');
 const background=[pixels[0],pixels[1],pixels[2]];
 if(Math.min(...background)<222)return fail('dark-background');
 let ink=null, darkest=Infinity, marked=0,edge=false;
 const rows=new Uint32Array(h),cols=new Uint32Array(w);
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
 if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||!Number.isSafeInteger(width*height*4)||!(pixels instanceof Uint8ClampedArray)||pixels.length!==width*height*4||!rect(frame)||!rect(source)||!contains(frame,source)||!Array.isArray(words)||words.length>85||words.some(q=>!rect(q)||!contains(source,q)))return held('dimensions');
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
  const rows=new Uint32Array(h),cols=new Uint32Array(w);for(let j=0;j<mask.length;j++)if(mask[j]){rows[Math.floor(j/w)]++;cols[j%w]++;}
  if(count>w*h*.54||rows.some(n=>n>w*.82)||cols.some(n=>n>h*.9))return held('ink-density-or-contrast');
  const gray=new Uint8ClampedArray(original.length);for(let i=0;i<gray.length;i+=4){const c=255-Math.abs(original[i+ch]-background[ch]);gray[i]=gray[i+1]=gray[i+2]=c;gray[i+3]=255;}
  if(hasDetachedNonLetter(gray,w,h,0,255,contrast))return held('detached-ink');
 }
 return brandTightMask({background,ink,mask,original,w,h,count,sourceOnly:true,paintAuthority:false});
}

// OCR on a real raster may have compression noise, antialiased lettering,
// or a gently varying backdrop: exact RGB equality of all free pixels is
// not evidence of ownership. Independently measure actual free colors,
// distinguish darker connected letter cores, then recover their adjacent
// pigment support. Only the selected source/word components are cleared;
// other components remain occupied. The interpolated hidden background is
// a Preview-only visual reconstruction, not a recovered original photo.
export function proveOwnedVariedGraphicMask(args={}){return variedGraphicMask(args);}
function variedGraphicMask({pixels,width,height,frame,source,words=[],paperWordFit=false,note=()=>{}}={},cross=null){
 const held=r=>{note(r);return null;},rect=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isSafeInteger)&&q[0]>=0&&q[1]>=0&&q[2]>q[0]&&q[3]>q[1]&&q[2]<=width&&q[3]<=height,contains=(a,b)=>b.every((v,i)=>i<2?v>=a[i]:v<=a[i]),inside=(q,x,y)=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3];
 if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||!Number.isSafeInteger(width*height*4)||!(pixels instanceof Uint8ClampedArray)||pixels.length!==width*height*4||!rect(frame)||!rect(source)||!contains(frame,source)||!Array.isArray(words)||words.length>85||words.some(q=>!rect(q)||!contains(source,q)))return held('dimensions');
 const [l,t,r,b]=frame,w=r-l,h=b-t,n=w*h,original=new Uint8ClampedArray(n*4),lum=new Uint16Array(n),insideOwner=new Uint8Array(n),wordMembership=new Uint8Array(n),free=[],freePixels=[],channels=[[],[],[]];
 // Exact existing word geometry, once per source cell (not a new margin).
 for(const q of words)for(let y=q[1];y<q[3];y++)wordMembership.fill(1,(y-t)*w+q[0]-l,(y-t)*w+q[2]-l);
 let lightInk=false;const rawLuminance=(a,i)=>Math.round((54*a[i]+183*a[i+1]+19*a[i+2])/256),luminance=(a,i)=>lightInk?255-rawLuminance(a,i):rawLuminance(a,i),offset=(x,y)=>(y*width+x)*4;
 for(let y=t;y<b;y++)for(let x=l;x<r;x++){
  const i=offset(x,y),j=(y-t)*w+x-l;if(pixels[i+3]!==255)return held('alpha');
  original.set(pixels.subarray(i,i+4),j*4);lum[j]=luminance(pixels,i);insideOwner[j]=inside(source,x,y)?1:0;
  if(!insideOwner[j]){free.push(lum[j]);freePixels.push(j);for(let c=0;c<3;c++)channels[c].push(pixels[i+c]);}
 }
 // Exact actual word gaps provide a second local background sampling
 // option when the recognized source fills every available frame pixel.
 if(!free.length&&words.length)for(let j=0;j<n;j++){
  if(wordMembership[j])continue;
  free.push(lum[j]);freePixels.push(j);for(let c=0;c<3;c++)channels[c].push(original[j*4+c]);
 }
 if(!free.length)return held('background-unresolved');
 if(!words.length)return held('unowned-component');
 const quantile=(a,p)=>{const s=a.slice().sort((x,y)=>x-y);return s[Math.floor((s.length-1)*p)];};
 // Byte-valued populations use the exact same sorted-rank statistic. One
 // fixed histogram per distribution replaces repeated allocation/sorting.
 const byteRanks=(a,ps)=>{const counts=new Uint32Array(256);for(const v of a)counts[v]++;return ps.map(p=>{const rank=Math.floor((a.length-1)*p);let total=0;for(let v=0;v<256;v++){total+=counts[v];if(total>rank)return v;}return undefined;});};
 // Measure actual foreground polarity from every printed word versus the
 // independent free-background population. Choose light ink only when a
 // substantial bright population dominates any darker source contrast.
 // Invert the luminance *classification*, never the original RGB/alpha,
 // sampled ink, neighboring pixels, or reconstructed background.
 const [backgroundMedian,backgroundHigh]=byteRanks(free,[.5,.975]);
 const wordLight=words.map(q=>{const observed=[];for(let y=q[1];y<q[3];y++)for(let x=q[0];x<q[2];x++)observed.push(lum[(y-t)*w+x-l]);const [lo,hi]=byteRanks(observed,[.1,.9]);return hi-backgroundHigh>=25&&hi-backgroundMedian>=Math.max(45,backgroundMedian-lo+25);});
 lightInk=wordLight.length>0&&wordLight.every(Boolean);
 if(lightInk){for(let j=0;j<n;j++)lum[j]=255-lum[j];for(let j=0;j<free.length;j++)free[j]=255-free[j];}
 const background=channels.map(a=>byteRanks(a,[.5])[0]),[freeFloor,freeMedian,freeShoulder]=byteRanks(free,[.025,.5,.1]);
 // Polarity-normalized source cores must be distinct from the actually observed free
 // population, not from an ideal white or an arbitrary margin.
 let darkest=-1;for(let j=0;j<n;j++)if(insideOwner[j]&&wordMembership[j]&&(darkest<0||lum[j]<lum[darkest]))darkest=j;
 if(darkest<0||lum[darkest]>=freeFloor||freeShoulder<=lum[darkest])return held('ink-unresolved');
 const ink=Array.from(original.subarray(darkest*4,darkest*4+3)),direction=ink.map((v,c)=>v-background[c]),length=direction.reduce((n,v)=>n+v*v,0);
 if(!length||freeMedian<=lum[darkest])return held('ink-unresolved');
 const core=new Uint8Array(n),weak=new Uint8Array(n),owned=new Uint8Array(n),available=new Uint8Array(n),seen=new Uint8Array(n),retainedSupport=new Uint8Array(n),crossed=new Uint8Array(n);
 const pigmentAt=(a,i)=>direction[0]*(a[i]-background[0])+direction[1]*(a[i+1]-background[1])+direction[2]*(a[i+2]-background[2]);
 const pigment=j=>pigmentAt(original,j*4);
 const colorDistance=j=>{const i=j*4;return Math.max(Math.abs(original[i]-background[0]),Math.abs(original[i+1]-background[1]),Math.abs(original[i+2]-background[2]));};
 const freePigmentShoulder=quantile(freePixels.map(pigment),.95),freeDistances=freePixels.map(colorDistance),[q1,q3]=byteRanks(freeDistances,[.25,.75]),colorFence=q3+3*(q3-q1);
 const wordOwner=j=>wordMembership[j]!==0;
 // A free-pixel quantile is a background measurement, NOT a strong
 // exterior ink threshold. It necessarily labels some genuine free pixels
 // as dark. Measure actual pigment contrast halfway between the actual
 // selected ink and free shoulder; softer edges are connected support.
 const coreCut=(freeFloor+lum[darkest])/2;
 const pigmentFit=(a,i,d=pigmentAt(a,i))=>{const mix=Math.max(0,Math.min(1,d/length));return Math.max(Math.abs(a[i]-background[0]-mix*direction[0]),Math.abs(a[i+1]-background[1]-mix*direction[1]),Math.abs(a[i+2]-background[2]-mix*direction[2]))<=colorFence;};
 // The measured free-pixel distribution itself is not occupied
 // artwork. Treat actual strong contrast or chromatic outliers as retained
 // foreground; ordinary variation within the measured background class is
 // available for actual target ink even if darker than another free pixel.
 const foregroundFlag=new Uint8Array(n),strongFlag=new Uint8Array(n),supportedFlag=new Uint8Array(n);
 // The exact immutable contrast/pigment predicates are independent of the
 // component walk; calculate each cell once and retain its actual flags.
 for(let j=0;j<n;j++){
  foregroundFlag[j]=lum[j]<coreCut||colorDistance(j)>colorFence?1:0;
  if(lum[j]<coreCut||lum[j]<freeShoulder){const d=pigment(j);if(d>freePigmentShoulder&&pigmentFit(original,j*4,d)){strongFlag[j]=lum[j]<coreCut?1:0;supportedFlag[j]=lum[j]<freeShoulder?1:0;}}
 }
 const foreground=j=>foregroundFlag[j]!==0,strong=j=>strongFlag[j]!==0,supported=j=>supportedFlag[j]!==0;
 for(let j=0;j<n;j++){
  // Source-derived contrast shoulder accounts for the observed raster
  // variation. Connected antialias support may be softer than the core.
  if(insideOwner[j]&&wordOwner(j)&&strong(j))core[j]=1;
  if(insideOwner[j]&&supported(j)&&(!strong(j)||wordOwner(j)))weak[j]=1;
  if(!foreground(j))available[j]=1;
 }
 const ownedWords=words.map(()=>false);
 let count=0,components=0;
 for(let j=0;j<n;j++)if(core[j]&&!seen[j]){
  const q=[j];seen[j]=1;let wordOwned=false,hasForeignCore=false;
  // The high-resolution source-only pass may inspect additional connected
  // pixels only if the independently proved host source actually supports
  // the same physical pixel cell. These remain retained, never owned paint.
  const follow=(m,X,Y,strongPixel)=>{
   if(strongPixel&&(!cross||!cross(X,Y))){hasForeignCore=true;return;}
   available[m]=0;retainedSupport[m]=1;
   if(cross&&!seen[m]){seen[m]=1;crossed[m]=1;q.push(m);}
  };
  for(let k=0;k<q.length;k++){
   const v=q[k],xx=v%w,yy=Math.floor(v/w),x=l+xx,y=t+yy;
   if(core[v])wordOwned=true;
   for(let Y=y-1;Y<=y+1;Y++)for(let X=x-1;X<=x+1;X++){
    if(!inside(frame,X,Y)){
     if(X>=0&&Y>=0&&X<width&&Y<height&&luminance(pixels,offset(X,Y))<coreCut&&pigmentFit(pixels,offset(X,Y)))hasForeignCore=true;
     continue;
    }
    const m=(Y-t)*w+X-l;
    if(!insideOwner[m]){
     // The whole recognized line is the ownership boundary; the exact
     // word boxes seed components, not an artificial clipping margin.
     // A softly antialiased pixel outside is retained and unavailable,
     // not evidence of a strong foreign object. Real strong connected
     // exterior foreground is still a refusal.
     if(strong(m))follow(m,X,Y,true);
     // A pale same-pigment connected exterior may be within the measured
     // background color class; nevertheless it is retained, not target
     // vacancy. If the high path follows a connected exterior edge, keep
     // examining it for every further genuine strong foreign component.
     if(supported(m)){available[m]=0;retainedSupport[m]=1;if(crossed[v]&&!strong(m))follow(m,X,Y,false);}
     continue;
    }
    // A weak connected edge may extend inside the OCR line,
    // but an independently unowned strong shape cannot become a source
    // glyph solely by touching a recognized word.
    if(!wordOwner(m)&&strong(m)){follow(m,X,Y,true);continue;}
    if((core[m]||weak[m])&&!seen[m]){seen[m]=1;q.push(m);}
   }
  }
  // Actual distinct foreign marks stay occupied; a connected external
  // strong component cannot be erased as source merely because OCR is near.
  if(hasForeignCore)return held('connected-foreign');
  if(!wordOwned)continue;
  components++;for(const v of q){if(crossed[v])continue;owned[v]=1;available[v]=1;count++;const x=l+v%w,y=t+Math.floor(v/w);for(let a=0;a<words.length;a++)if(inside(words[a],x,y))ownedWords[a]=true;}
 }
 if(!count||!components)return held('ink-unresolved');
 if(ownedWords.some(v=>!v))return held('word-ink-unresolved');
 // Unconnected dark or pigment-like features remain exactly unchanged and
 // unavailable for target ink, including within an OCR rectangle.
 for(let j=0;j<n;j++)if(!owned[j]&&(core[j]||weak[j]||foreground(j)))available[j]=0;
 // On actual neutral dark-on-paper OCR labels, a softly shaded word
 // pixel above the source-derived core contrast is background/antialias,
 // not independent foreground unless retained by the connected foreign
 // proof. Restore usable word space while preserving every unrelated dark
 // or colored object. A true neighboring observed word is not in this mask.
 const neutral=Math.max(...background)-Math.min(...background)<=4&&Math.max(...ink)-Math.min(...ink)<=4;
 const neutralPixel=j=>{const i=j*4;return Math.max(original[i],original[i+1],original[i+2])-Math.min(original[i],original[i+1],original[i+2])<=8;};
 if(neutral&&paperWordFit===true){
  const priorOwned=owned.slice();
  for(let j=0;j<n;j++)if(wordMembership[j]&&!priorOwned[j]&&!retainedSupport[j]&&lum[j]>=coreCut&&lum[j]<freeShoulder&&neutralPixel(j)){
   const x=j%w,y=Math.floor(j/w);let attached=false;for(let yy=Math.max(0,y-1);yy<=Math.min(h-1,y+1);yy++)for(let xx=Math.max(0,x-1);xx<=Math.min(w-1,x+1);xx++)if(priorOwned[yy*w+xx])attached=true;
   if(attached){owned[j]=1;available[j]=1;count++;}
  }
  for(let j=0;j<n;j++)if(wordMembership[j]&&!owned[j]&&!retainedSupport[j]&&lum[j]>=coreCut&&neutralPixel(j))available[j]=1;
 }
 // Preserve the actual local background variation rather than fill the
 // entire rectangle. Sample only visible, unowned background on each
 // horizontal/vertical ray, then interpolate at cleared glyph pixels.
 const replacement=original.slice(),good=j=>j>=0&&j<n&&!owned[j]&&available[j]&&lum[j]>=freeShoulder;
 const rays=[new Int32Array(n).fill(-1),new Int32Array(n).fill(-1),new Int32Array(n).fill(-1),new Int32Array(n).fill(-1)];
 for(let y=0;y<h;y++){let last=-1;for(let x=0;x<w;x++){const j=y*w+x;rays[0][j]=last;if(good(j))last=j;}last=-1;for(let x=w-1;x>=0;x--){const j=y*w+x;rays[1][j]=last;if(good(j))last=j;}}
 for(let x=0;x<w;x++){let last=-1;for(let y=0;y<h;y++){const j=y*w+x;rays[2][j]=last;if(good(j))last=j;}last=-1;for(let y=h-1;y>=0;y--){const j=y*w+x;rays[3][j]=last;if(good(j))last=j;}}
 for(let j=0;j<n;j++)if(owned[j]){
  const neighbors=[...new Set(rays.map(a=>a[j]).filter(v=>v>=0))];if(!neighbors.length)return held('background-unresolved');
  const weights=neighbors.map(v=>1/(Math.abs(v%w-j%w)+Math.abs(Math.floor(v/w)-Math.floor(j/w)))),sum=weights.reduce((a,v)=>a+v,0);
  for(let c=0;c<3;c++)replacement[j*4+c]=Math.round(neighbors.reduce((a,v,k)=>a+original[v*4+c]*weights[k],0)/sum);
  replacement[j*4+3]=255;
 }
 const proof=brandTightMask({background,ink,mask:owned,available,replacement,original,w,h,count,components,mode:'varied',...(paperWordFit===true?{paperWordFit:true}:{}),sourceOnly:true,paintAuthority:false});
 retainedGraphicSupport.set(proof,retainedSupport);return proof;
}

// The strict flat sampler cannot distinguish a pale rasterized glyph
// fringe from a genuinely connected foreign object. Use the independently
// measured word-seeded source/background mask only for an authenticated
// word-owned current label when the flat shape itself is inconclusive.
// The varied proof still refuses real connected strong foreign ink.
export function proveOwnedGraphicMaskForPreview(args={}){
 let reason=null;const note=r=>{reason=r;};
 let value=proveOwnedTightGraphicMask({...args,note});
 const first=reason;
 if(!value&&['foreign-background','connected-foreign'].includes(reason)&&Array.isArray(args.words)&&args.words.length){
  reason=null;value=proveOwnedVariedGraphicMask({...args,note});
 }
 return {value,refusal:value?null:reason,firstRefusal:first};
}

// The actual host and independently higher-sampled original planes refer
// to the same upright source geometry. Source-derived pixel-cell projection
// is exact; it does not invent a margin or an epsilon around OCR boxes.
function graphicPixelRatio(a,b){
 const fraction=n=>{const m=String(n).match(/^(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/iu);if(!m)return null;
  const tail=m[2]??'',exp=Number(m[3]??0)-tail.length,v=BigInt(m[1]+tail);
  return exp>=0?[v*10n**BigInt(exp),1n]:[v,10n**BigInt(-exp)];};
 const x=fraction(a),y=fraction(b);return x&&y&&x[0]>0n&&y[0]>0n?[x[0]*y[1],x[1]*y[0]]:null;
}
export function proveOwnedGraphicMaskPair({high,host,sourceBox,wordBoxes,frameBox,current}={}){
 try{
  if(typeof current!=='function'||current()!==true)return null;
  // Preserve the previously independently proved source routes, including
  // source scopes with no retained word geometry. Cross-resolution evidence
  // is relevant only to this exact measured higher-plane refusal.
  const hostResult=proveOwnedGraphicMaskForPreview(host?.args),highResult=proveOwnedGraphicMaskForPreview(high?.args);
  if(current()!==true)return null;
  if(!hostResult.value||highResult.value||highResult.refusal!=='connected-foreign'||!Array.isArray(wordBoxes)||!wordBoxes.length)return {host:hostResult,high:highResult};
  const same=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((x,i)=>x===b[i]);
  const capture=p=>{
   const {args,view,origin}=p??{},matrix=view?.transform,viewBox=view?.viewBox;
   if(!args||!Array.isArray(origin)||origin.length!==2||!origin.every(Number.isSafeInteger)||
      !Array.isArray(matrix)||matrix.length!==6||!matrix.every(Number.isFinite)||matrix[0]<=0||matrix[1]!==0||matrix[2]!==0||matrix[3]!==-matrix[0]||
      view.rotation!==0||view.offsetX!==0||view.offsetY!==0||!Array.isArray(viewBox)||viewBox.length!==4||!viewBox.every(Number.isFinite)||
      typeof view.convertToViewportPoint!=='function')return null;
   const project=q=>{const a=view.convertToViewportPoint(q[0],q[3]),z=view.convertToViewportPoint(q[2],q[1]);
    return [Math.floor(a[0])-origin[0],Math.floor(a[1])-origin[1],Math.ceil(z[0])-origin[0],Math.ceil(z[1])-origin[1]];};
   const ob=origin.slice(),mv=matrix.slice(),vb=viewBox.slice(),convert=view.convertToViewportPoint,words=wordBoxes.map(q=>q.slice()),source=sourceBox.slice(),frame=frameBox.slice();
   const fixed=()=>p.args===args&&p.view===view&&p.origin===origin&&same(origin,ob)&&view.transform===matrix&&same(matrix,mv)&&view.viewBox===viewBox&&same(viewBox,vb)&&
    view.rotation===0&&view.offsetX===0&&view.offsetY===0&&view.convertToViewportPoint===convert&&same(sourceBox,source)&&same(frameBox,frame)&&wordBoxes.length===words.length&&wordBoxes.every((q,i)=>same(q,words[i]))&&
    same(args.source,project(sourceBox))&&same(args.frame,project(frameBox))&&args.words.length===words.length&&args.words.every((q,i)=>same(q,project(wordBoxes[i])));
   return fixed()?{args,origin:ob,matrix:mv,viewBox:vb,fixed}:null;
  };
  const highPlane=capture(high),hostPlane=capture(host);
  if(!highPlane||!hostPlane||!same(highPlane.viewBox,hostPlane.viewBox)||highPlane.matrix[0]<=hostPlane.matrix[0])return {host:hostResult,high:highResult};
  let active=true;const live=()=>{try{return active=active&&highPlane.fixed()&&hostPlane.fixed()&&current()===true&&highPlane.fixed()&&hostPlane.fixed();}catch{return active=false;}};
  if(!live())return null;
  const proof=hostResult.value,privateMask=tightMasks.get(proof),retained=retainedGraphicSupport.get(proof),ratio=graphicPixelRatio(hostPlane.matrix[0],highPlane.matrix[0]);
  if(!privateMask?.current()||!ratio)return {host:hostResult,high:highResult};
  // Exact rational scale of two actual viewport pixel cells. A positive
  // overlap with real owned ink or its independently retained connected
  // weak fringe is required; mere adjacency or free pixels cannot qualify.
  const [num,den]=ratio,hostFrame=hostPlane.args.frame,highOrigin=highPlane.origin,hostOrigin=hostPlane.origin;
  const floor=n=>n>=0n?n/den:-((-n+den-1n)/den),ceil=n=>-floor(-n);
  const cells=(v,axis)=>{const start=BigInt(v+highOrigin[axis])*num-BigInt(hostOrigin[axis])*den,end=start+num;return [Number(floor(start)),Number(ceil(end))];};
  const cross=(X,Y)=>{
   // No callback or mutable external dispatch occurs during this exact
   // synchronous cell scan. The private host source is checked on both
   // sides of the complete proof, not rescanned for every glyph pixel.
   const [a,z]=cells(X,0),[b,t]=cells(Y,1);
   for(let y=b;y<t;y++)for(let x=a;x<z;x++){
    if(x<hostFrame[0]||x>=hostFrame[2]||y<hostFrame[1]||y>=hostFrame[3])continue;
    const j=(y-hostFrame[1])*proof.w+x-hostFrame[0];
    if(proof.mask[j]||retained?.[j])return true;
   }return false;
  };
  let reason=null;const value=variedGraphicMask({...highPlane.args,note:r=>reason=r},cross);
  if(!live()||!privateMask.current())return null;
  return {host:hostResult,high:{value,refusal:value?null:reason,firstRefusal:highResult.firstRefusal}};
 }catch{return null;}
}

// Actual available pixels may have an irregular occupied shape. Choose the
// largest available rectangle, not a fixed margin or hard line count, only
// if the initial real glyph footprint collides with retained content.
function largestAvailableGraphicRect(available,w,h){
 let best=null;const heights=new Uint32Array(w);
 for(let y=0;y<h;y++){
  for(let x=0;x<w;x++)heights[x]=available[y*w+x]?heights[x]+1:0;
  const stack=[];for(let x=0;x<=w;x++){
   const height=x===w?0:heights[x];let start=x;
   while(stack.length&&stack.at(-1).height>height){const q=stack.pop();start=q.start;const area=q.height*(x-q.start);if(area&&(!best||area>best.area))best={x:q.start,y:y-q.height+1,w:x-q.start,h:q.height,area};}
   if(height&&(!stack.length||stack.at(-1).height<height))stack.push({start,height});
  }
 }
 return best;
}

// Measure actual glyph extents and available space; preserve every source
// character of the Chinese reading, breaking only at a legal text boundary.
export function fitTightGraphicTarget(text,w,h,measure,maxSize){
 if(typeof text!=='string'||!text||!Number.isFinite(w)||!Number.isFinite(h)||w<=0||h<=0||typeof measure!=='function')return null;
 const segments=text.match(/\p{Script=Han}|\s+|[^\p{Script=Han}\s]+/gu);if(!segments||segments.join('')!==text)return null;
 const attempt=size=>{const lines=[];let value='';
  const get=t=>{const m=measure(t,size);return m&&[m.left,m.right,m.ascent,m.descent].every(Number.isFinite)&&m.left+m.right>=0&&m.ascent+m.descent>0?m:null;};
  for(const piece of segments){const next=value+piece,m=get(next);if(m&&m.left+m.right<=w){value=next;continue;}if(!value)return null;const before=get(value);if(!before||before.left+before.right>w)return null;lines.push({text:value,...before});value=piece;const n=get(value);if(!n||n.left+n.right>w)return null;}
  if(value){const m=get(value);if(!m||m.left+m.right>w)return null;lines.push({text:value,...m});}
  const total=lines.reduce((n,m)=>n+m.ascent+m.descent,0);if(!lines.length||total>h)return null;
  const gap=(h-total)/(lines.length+1);let y=gap;return {size,lines:lines.map(m=>{const x=(w-m.left-m.right)/2+m.left,baseline=y+m.ascent;y+=m.ascent+m.descent+gap;return {text:m.text,x,y:baseline};})};
 };
 // An explicit maxSize belongs to a caller's one chosen candidate, not a
 // global font cap. Otherwise bound the fit by real glyph geometry, growing
 // the measured test size until the owner's available region cannot fit it.
 let low=0,high=Number.isFinite(maxSize)&&maxSize>0?maxSize:h,best=null,at=attempt(high);
 if(at&&maxSize!==undefined)return at;
 if(at){best=at;low=high;for(;;){const next=high*2;if(!Number.isFinite(next)||next<=high)return best;high=next;at=attempt(high);if(!at)break;
   if(JSON.stringify(at.lines)===JSON.stringify(best.lines))return best;
   best=at;low=high;
 }}
 for(let i=0;i<30;i++){const mid=(low+high)/2,r=attempt(mid);if(r){best=r;low=mid;}else high=mid;}
 return best;
}

// Actual Canvas glyph pixels, composed only on the already proved source
// mask and actual available flat pixels. The caller still owns the detached
// protected host transaction and compares its complete actual result.
export function composeOwnedTightGraphicTarget({host,translation,createCanvas,current,disabledControl=false}={}){
 let glyph,tile;
 try{
  const {w:rw,h:rh,original:origin,mask,background,ink,available,replacement}=host??{};
  if(!Number.isSafeInteger(rw)||!Number.isSafeInteger(rh)||rw<1||rh<1||!Number.isSafeInteger(rw*rh)||!(origin instanceof Uint8ClampedArray)||origin.length!==rw*rh*4||!(mask instanceof Uint8Array)||mask.length!==rw*rh||!Array.isArray(background)||background.length!==3||!Array.isArray(ink)||ink.length!==3||[...background,...ink].some(v=>!Number.isInteger(v)||v<0||v>255)||typeof translation!=='string'||!translation||typeof createCanvas!=='function'||typeof current!=='function')return null;
  const varied=host.mode==='varied',paperWordFit=varied&&host.paperWordFit===true;
  if(varied&&(!(available instanceof Uint8Array)||available.length!==rw*rh||!(replacement instanceof Uint8ClampedArray)||replacement.length!==origin.length||mask.some((v,i)=>v&&!available[i])))return null;
  const owned=mask.slice(),original=origin.slice(),bg=background.slice(),originalInk=ink.slice(),fg=disabledControl?ink.map((v,i)=>Math.round(v*.55+bg[i]*.45)):ink.slice(),allowed=varied?available.slice():null,clean=varied?replacement.slice():null;
  let valid=true;const fixed=()=>host.original===origin&&host.mask===mask&&host.background===background&&host.ink===ink&&host.w===rw&&host.h===rh&&origin.every((v,i)=>v===original[i])&&mask.every((v,i)=>v===owned[i])&&background.every((v,i)=>v===bg[i])&&ink.every((v,i)=>v===originalInk[i])&&(!varied||host.mode==='varied'&&(host.paperWordFit===true)===paperWordFit&&host.available===available&&host.replacement===replacement&&available.every((v,i)=>v===allowed[i])&&replacement.every((v,i)=>v===clean[i]));
  const live=()=>{try{return valid=valid&&fixed()&&current()===true&&fixed();}catch{return valid=false;}};
  if(!live())return null;
  glyph=createCanvas(rw+2,rh+2);tile=createCanvas(rw,rh);
  const g=glyph.getContext('2d',{willReadFrequently:true}),out=tile.getContext('2d',{willReadFrequently:true}),family='"PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';
  const measure=(text,size)=>{g.font=size+'px '+family;const m=g.measureText(text);return {left:m.actualBoundingBoxLeft,right:m.actualBoundingBoxRight,ascent:m.actualBoundingBoxAscent,descent:m.actualBoundingBoxDescent};};
  const render=fit=>{g.clearRect(0,0,glyph.width,glyph.height);g.font=fit.size+'px '+family;g.fillStyle='rgb('+fg.join(',')+')';g.textAlign='left';g.textBaseline='alphabetic';for(const line of fit.lines)g.fillText(line.text,line.x+1,line.y+1);const p=g.getImageData(0,0,glyph.width,glyph.height).data;let count=0;for(let yy=0;yy<glyph.height;yy++)for(let xx=0;xx<glyph.width;xx++){if(p[(yy*glyph.width+xx)*4+3]===0)continue;if(xx===0||yy===0||xx===glyph.width-1||yy===glyph.height-1||allowed&&!allowed[(yy-1)*rw+xx-1])return null;count++;}return count?{pixels:p,count}:null;};
  const place=(region,maxSize)=>{const f=fitTightGraphicTarget(translation,region.w,region.h,measure,maxSize);return f?{...f,lines:f.lines.map(line=>({...line,x:line.x+region.x,y:line.y+region.y}))}:null;};
  // A centered rectangle is not the only readable placement. At a measured
  // size, rasterize the complete target once then search integer positions
  // using its actual glyph alpha support (including anti-alias). This avoids
  // collapsing each word to specks merely because one occupied cell crosses
  // the center. No proposed alpha pixel may cover unowned artwork.
  let shiftVisible=true;const tryShift=fit=>{if(!fit||!allowed)return null;
    g.clearRect(0,0,glyph.width,glyph.height);g.font=fit.size+'px '+family;g.fillStyle='rgb('+fg.join(',')+')';g.textAlign='left';g.textBaseline='alphabetic';for(const line of fit.lines)g.fillText(line.text,line.x+1,line.y+1);
    const p=g.getImageData(0,0,glyph.width,glyph.height).data,points=[];let l=Infinity,t=Infinity,r=-1,b=-1,strong=0;
    for(let y=0;y<glyph.height;y++)for(let x=0;x<glyph.width;x++){const a=p[(y*glyph.width+x)*4+3];if(!a)continue;points.push([x-1,y-1]);l=Math.min(l,x-1);t=Math.min(t,y-1);r=Math.max(r,x-1);b=Math.max(b,y-1);if(a>=153)strong++;}
    if(!points.length||!strong){shiftVisible=false;return null;}let best=null,score=Infinity;
    for(let dy=-t;dy<=rh-1-b;dy++)for(let dx=-l;dx<=rw-1-r;dx++){
      const distance=dx*dx+dy*dy;if(distance>=score||!points.every(([x,y])=>allowed[(y+dy)*rw+x+dx]))continue;score=distance;best={dx,dy};
    }
    if(!best)return null;const moved={...fit,lines:fit.lines.map(q=>({...q,x:q.x+best.dx,y:q.y+best.dy}))};return render(moved)?moved:null;
  };

  let region={x:0,y:0,w:rw,h:rh},fit=place(region),drawn=fit&&render(fit);
  if(paperWordFit&&!drawn&&fit){
    const natural=fit.size;let best=null;
    for(const size of geometryFitSizes(natural,{preferred:natural*.5,step:Math.max(.5,natural/24),coordinateExtent:Math.max(rw,rh)})){const q=place(region,size),m=tryShift(q);if(m){best=m;break;}if(!shiftVisible)break;}
    if(best){fit=best;drawn=render(fit);}
  }
  if(varied&&!drawn){const q=largestAvailableGraphicRect(allowed,rw,rh);if(q){region=q;fit=place(region);drawn=fit&&render(fit);}}
  if(fit&&!drawn){let low=0,highSize=fit.size,best=null;for(let n=0;n<12;n++){const size=(low+highSize)/2,q=place(region,size),actual=q&&render(q);if(actual){best=q;low=size;}else highSize=size;}fit=best;drawn=fit&&render(fit);}
  if(paperWordFit&&drawn){let strong=0;for(let i=3;i<drawn.pixels.length;i+=4)if(drawn.pixels[i]>=153)strong++;const glyphs=[...translation].filter(c=>! /\s/u.test(c)).length;if(strong<Math.max(4,glyphs*2))return null;}
  if(!fit||!drawn||fit.lines.map(r=>r.text).join('')!==translation||!live())return null;
  const cleaned=original.slice();for(let j=0;j<owned.length;j++)if(owned[j]){cleaned.set(varied?clean.subarray(j*4,j*4+4):[...bg,255],j*4);}
  out.putImageData(new ImageData(cleaned,rw,rh),0,0);out.drawImage(glyph,-1,-1);
  const planned=out.getImageData(0,0,rw,rh).data;
  for(let j=0;j<owned.length;j++){
   const i=j*4,xx=j%rw,yy=Math.floor(j/rw),alpha=drawn.pixels[((yy+1)*glyph.width+xx+1)*4+3];
   if(!owned[j]&&alpha===0&&[0,1,2,3].some(k=>planned[i+k]!==original[i+k]))return null;
   if(owned[j]&&alpha===0&&[0,1,2,3].some(k=>planned[i+k]!==cleaned[i+k]))return null;if(allowed&&!allowed[j]&&[0,1,2,3].some(k=>planned[i+k]!==original[i+k]))return null;
  }
  if(!live())return null;
  const value={pixels:new Uint8ClampedArray(planned),size:fit.size,lines:fit.lines.map(q=>q.text),targetInk:drawn.count,previewCandidate:true,paintAuthority:false};
  const maskProof=tightMasks.get(host);
  if(maskProof?.current()){const source=original.slice(),target=value.pixels.slice(),ref=value.pixels;let valid=true;tightCompositions.set(value,{source,target,w:rw,h:rh,current:()=>{try{return valid=valid&&Object.getPrototypeOf(value)===Object.prototype&&maskProof.current()&&ownValue(value,"pixels")===ref&&samePixels(ref,target)&&maskProof.current();}catch{return valid=false;}}});}
  return value;
 }catch{return null;}finally{if(glyph)glyph.width=glyph.height=0;if(tile)tile.width=tile.height=0;}
}

// The bilingual reading is immutable. Only the existing verified lexical
// visual policy can omit a redundant original term, and only after full fit.
// Geometry, source-pixel and output ownership proofs remain caller gates.
export function fitFlatOcrLabel({source,translation,nativePageLines,w,h},measure){
 if(typeof source!=='string'||typeof translation!=='string'||!Number.isFinite(w)||!Number.isFinite(h)||
    w<=0||h<=0||typeof measure!=='function')return null;
 const nominal=h-Math.min(2,h*.2),available=w-Math.min(2,w*.25),preferred=Math.min(6,nominal),step=Math.max(.5,nominal/64);
 const fit=(text,compact,small=false)=>{
  for(const size of geometryFitSizes(nominal,{preferred,step,coordinateExtent:Math.max(w,h)})){
   if(!small&&size<preferred)break;if(small&&size>=preferred)continue;
   const m=measure(text,size),width=typeof m==='number'?m:m?.width;
   if(!Number.isFinite(width)||width<=0)return undefined;
   if(typeof m!=='number'){if(![m.left,m.right,m.ascent,m.descent].every(Number.isFinite)||m.left+m.right<=0||m.ascent+m.descent<=0)return undefined;const yh=(h-Math.min(2,h*.25))/2;if(m.left>available/2||m.right>available/2||m.ascent>yh||m.descent>yh)continue;}
   if(width<=available)return {text,size,compact};
  }
  return null;
 };
 const full=fit(translation,false);if(full===undefined)return null;if(full)return full;
 const compact=compactVerifiedEquipmentLabel(source,translation,nativePageLines),abbreviated=compact&&compact!==translation?fit(compact,true):null;
 if(abbreviated===undefined)return null;if(abbreviated)return abbreviated;
 // Below the old editorial preference, keep measuring the complete reading;
 // do not reject a real geometry-fit solely because its font is smaller.
 const smaller=fit(translation,false,true);if(smaller===undefined)return null;
 return smaller??(compact&&compact!==translation?fit(compact,true,true)??null:null);
}

// A short verified compact noun may propose a balanced expansion toward
// the ordinary editing height preference; exact source ownership and white
// extension proof still gate the resulting region.
// This is a geometric candidate, not permission to erase a source pixel.
export function smallFlatLabelFrame({box,figure,source,translation,nativePageLines,protectedBoxes}){
 const data=(a,i)=>{const d=Object.getOwnPropertyDescriptor(a,String(i));return d&&Object.hasOwn(d,'value')?d.value:undefined;};
 const valid=q=>Array.isArray(q)&&q.length===4&&Array.from({length:4},(_,i)=>data(q,i)).every(Number.isFinite)&&q[2]>q[0]&&q[3]>q[1];
 if(!valid(box)||!valid(figure)||!Array.isArray(protectedBoxes)||protectedBoxes.length>100000||
    !Array.from({length:protectedBoxes.length},(_,i)=>data(protectedBoxes,i)).every(valid)||
    typeof source!=='string'||typeof translation!=='string'||!compactVerifiedEquipmentLabel(source,translation,nativePageLines))return null;
 const [l,b,r,t]=box,pad=1.6,base=[l-pad,b-pad,r+pad,t+pad],w=base[2]-base[0],h=base[3]-base[1];
 if(w<=0||h<=0||h>=8)return null;
 const middle=(b+t)/2,rect=[base[0],middle-4,base[2],middle+4];
 // Limit to exact source owner, with no horizontal growth; every other
 // proved owner remains a hard exclusion.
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
    !Number.isSafeInteger(width*height)||pixels?.length!==4*width*height||!Array.isArray(inner)||inner.length!==4||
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
