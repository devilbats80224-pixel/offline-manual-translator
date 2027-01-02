// Ordinary source-only crop arithmetic. A renderer can antialias untouched
// neighbors differently. Never copy those unrelated differences. For an
// independently authenticated SHOW owner on a flat opaque backing, restore
// only real retained source ink which is an exact quantized authored-color
// blend. This proves no target pixels, semantics, native paint or Save.
const int=Number.isSafeInteger,rect=q=>Array.isArray(q)&&q.length===4&&q.every(int)&&q[0]<q[2]&&q[1]<q[3];
const inside=(a,b)=>a[0]>=b[0]&&a[1]>=b[1]&&a[2]<=b[2]&&a[3]<=b[3],contains=(r,x,y)=>r[0]<=x&&x<r[2]&&r[1]<=y&&y<r[3],overlap=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
const same=(a,b,k)=>a[k]===b[k]&&a[k+1]===b[k+1]&&a[k+2]===b[k+2]&&a[k+3]===b[k+3];
const inputs=(original,clean,w,h,L,T,protectedPixels)=>int(w)&&int(h)&&w>0&&h>0&&int(L)&&int(T)&&original instanceof Uint8ClampedArray&&clean instanceof Uint8ClampedArray&&original.length===w*h*4&&clean.length===original.length&&Array.isArray(protectedPixels)&&protectedPixels.every(rect);
export function exactSelectedSourceDelta({original,clean,width:w,height:h,L=0,T=0,supports,protectedPixels=[]}={}){
 if(!inputs(original,clean,w,h,L,T,protectedPixels)||!Array.isArray(supports)||!supports.length||supports.some(q=>!rect(q)))return null;
 let changed=0;
 for(let k=0;k<clean.length;k+=4){if(same(original,clean,k))continue;const x=L+k/4%w,y=T+Math.floor(k/4/w);
  if(!supports.some(q=>contains(q,x,y))||protectedPixels.some(q=>contains(q,x,y))||clean[k+3]!==255)return null;changed++;
 }
 return changed?{changed}:null;
}
// Exact existence of one common alpha whose three channel roundings produce
// the retained opaque source pixel. Half-unit intervals represent integer
// channel quantization, not an arbitrary cross-renderer pixel tolerance.
export function quantizedOrdinaryAuthoredInk(p,b,ink){
 if(!p||!b||!ink||p.length!==4||b.length!==4||ink.length!==3||[...p,...b,...ink].some(n=>!int(n)||n<0||n>255)||p[3]!==255||b[3]!==255||Math.max(...ink.map((v,i)=>Math.abs(v-b[i])))<20)return false;
 let lo=0,hi=1;
 for(let i=0;i<3;i++){const d=ink[i]-b[i];if(!d){if(p[i]!==b[i])return false;continue;}const x=(p[i]-b[i]-.5)/d,y=(p[i]-b[i]+.5)/d;lo=Math.max(lo,Math.min(x,y));hi=Math.min(hi,Math.max(x,y));}
 if(lo>hi)return false;
 // Check actual common alpha, including the interval boundaries where one
 // channel can fall exactly on a half-unit and round away from the other.
 return [lo,(lo+hi)/2,hi].some(a=>ink.every((v,i)=>Math.round(b[i]+a*(v-b[i]))===p[i]));
}
export function reconcileRetainedSelectedSourceCrop({original,clean,width:w,height:h,L=0,T=0,rows,protectedPixels=[],onRefusal}={}){
 const refuse=(reason,x,y,row)=>{try{onRefusal?.({reason,...(int(x)&&int(y)&&int(row)?{x,y,row}:{})});}catch{}return null;};
 try{
  if(!inputs(original,clean,w,h,L,T,protectedPixels)||!Array.isArray(rows)||!rows.length)return null;
  const crop=[L,T,L+w,T+h],rows0=rows.map(r=>({...r,ink:typeof r?.ink==='string'&&/^#[0-9a-f]{6}$/iu.test(r.ink)?r.ink.slice(1).match(/../gu).map(x=>parseInt(x,16)):null}));
  if(rows0.some(r=>!r.ink||!rect(r.scope)||!inside(r.scope,crop)||!Array.isArray(r.supports)||!r.supports.length||r.supports.some(q=>!rect(q)||!inside(q,crop))))return null;
  for(let i=0;i<rows0.length;i++)if(rows0.slice(i+1).some(b=>rows0[i].supports.some(a=>b.supports.some(q=>overlap(a,q)))))return null;
  const pixels=original.slice(),counts=[],blocked=(x,y)=>protectedPixels.some(q=>contains(q,x,y)),at=(x,y)=>((y-T)*w+x-L)*4;
  for(const [row,r] of rows0.entries()){
   const sample=at(r.supports[0][0],r.supports[0][1]),backing=Array.from(clean.subarray(sample,sample+4));if(backing[3]!==255)return null;
   const owner=(x,y)=>r.supports.some(q=>contains(q,x,y)),other=(x,y)=>rows0.some(q=>q!==r&&q.supports.some(s=>contains(s,x,y)));
   const bounds=[Math.min(r.scope[0],...r.supports.map(q=>q[0])),Math.min(r.scope[1],...r.supports.map(q=>q[1])),Math.max(r.scope[2],...r.supports.map(q=>q[2])),Math.max(r.scope[3],...r.supports.map(q=>q[3]))];let count=0;
   for(let y=bounds[1];y<bounds[3];y++)for(let x=bounds[0];x<bounds[2];x++){
    const k=at(x,y),flat=p=>backing.every((v,i)=>p[k+i]===v);
    if(!owner(x,y)){if(contains(r.scope,x,y)&&!blocked(x,y)&&!other(x,y)&&!flat(original))return refuse('unowned-original-ink',x,y,row);continue;}
    if(!flat(clean))return refuse('nonflat-clean',x,y,row);
    if(flat(original))continue;
    if(blocked(x,y))return refuse('protected-owner',x,y,row);
    if(!quantizedOrdinaryAuthoredInk(original.subarray(k,k+4),backing,r.ink))return refuse('authored-ink',x,y,row);
    pixels.set(backing,k);count++;
   }
   if(!count)return null;counts.push(count);
  }
  let changed=0,ignoredExteriorPixels=0;
  for(let k=0;k<original.length;k+=4){const x=L+k/4%w,y=T+Math.floor(k/4/w),owner=rows0.some(r=>r.supports.some(q=>contains(q,x,y)));
   if(!same(original,pixels,k)){if(!owner||blocked(x,y))return null;changed++;}
   if(!owner&&!same(original,clean,k))ignoredExteriorPixels++;
  }
  return changed===counts.reduce((a,b)=>a+b,0)?{pixels,changed,counts,ignoredExteriorPixels,sourceOnly:true,paintAuthority:false,saveAuthority:false}:null;
 }catch{return null;}
}

// A conservative foreign native envelope is not itself proof of visible
// foreign ink at a point. Select only candidates inside the already-bound
// selected SHOW support, with every separately protected non-native and
// same-SHOW retained raw owner excluded. This is an attempt predicate only;
// the caller MUST independently retain every unselected SHOW and verify
// its actual opaque clean pixel and the original/current host equality.
export function ordinarySharedNativeCounterfactualCandidate({x,y,selectedSupports,foreignNative,nonNative,sameShowForeign}={}){
 return int(x)&&int(y)&&[selectedSupports,foreignNative,nonNative,sameShowForeign].every(a=>Array.isArray(a)&&a.every(rect))&&selectedSupports.some(q=>contains(q,x,y))&&foreignNative.some(q=>contains(q,x,y))&&!nonNative.some(q=>contains(q,x,y))&&!sameShowForeign.some(q=>contains(q,x,y));
}

// Only a current exact foreign-retaining counterfactual can establish that a
// protected geometric overlap has no actual foreign paint. A changed host,
// colored/nonopaque backing or differently rendered foreign pixel remains held.
export function exactApprovedNativeSharedPixel({original,host,clean,foreignOnly,ink}={}){
 return [original,host,clean,foreignOnly].every(p=>p?.length===4)&&original.every((v,i)=>v===host[i])&&clean.every((v,i)=>v===255&&v===foreignOnly[i])&&original.some((v,i)=>i<3&&v!==255)&&quantizedOrdinaryAuthoredInk(original,clean,ink);
}
