// Native source item and neighbor bounds come from the same PDF.js page.
// Clip only excess frame/antialiasing halo into a proven positive gap. Never
// trim the source item's full bound, intersect a neighbor, or admit real
// source/neighbor overlap. Raw glyph omission and independent pixel vetoes
// still have to succeed on the clipped scope; this is geometry only.
const rect=r=>Array.isArray(r)&&r.length===4&&r.every(Number.isFinite)&&r[0]<r[2]&&r[1]<r[3];
const contains=(a,b)=>a[0]<=b[0]&&a[1]<=b[1]&&a[2]>=b[2]&&a[3]>=b[3];
const overlap=(a,b)=>Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]);
const area=r=>(r[2]-r[0])*(r[3]-r[1]);
export function fenceDisplayScope(scope,source,neighbors){
 if(!rect(scope)||!rect(source)||!contains(scope,source)||!Array.isArray(neighbors)||neighbors.some(b=>!rect(b)))return null;
 let out=scope.slice();
 for(const b of neighbors){
  if(!overlap(out,b))continue;if(overlap(source,b))return null;
  const candidates=[],add=(i,value)=>{const next=out.slice();next[i]=value;if(rect(next)&&contains(next,source)&&!overlap(next,b)&&contains(out,next))candidates.push(next);};
  // A positive gap is required, not merely touching boxes. Keep a midpoint
  // buffer on both sides. In uncertain geometry the complete row stays held.
  if(b[2]<source[0])add(0,(b[2]+source[0])/2);
  if(b[3]<source[1])add(1,(b[3]+source[1])/2);
  if(b[0]>source[2])add(2,(b[0]+source[2])/2);
  if(b[1]>source[3])add(3,(b[1]+source[3])/2);
  if(!candidates.length)return null;
  candidates.sort((a,b)=>area(b)-area(a));out=candidates[0];
 }
 return contains(out,source)&&!neighbors.some(b=>overlap(out,b))?out:null;
}

// Adjacent independently bound rows may each include a small antialias halo
// beyond the common blank gap; place both at the SAME source-item midpoint.
// True source overlap is ineligible. The worker still proves each raw omission
// and both visible outputs jointly; geometry alone is not acceptance.
export function fenceJointDisplayScopes(rows){
 if(!Array.isArray(rows)||rows.some(x=>!rect(x?.scope)||!rect(x?.source)||!contains(x.scope,x.source)))return null;
 const out=rows.map(x=>x.scope.slice());
 for(let i=0;i<rows.length;i++)for(let j=i+1;j<rows.length;j++){
  if(!overlap(out[i],out[j]))continue;const a=rows[i].source,b=rows[j].source,choices=[];
  function add(ai,bi,fence,ab){const x=out[i].slice(),y=out[j].slice();x[ai]=ab?Math.min(x[ai],fence):Math.max(x[ai],fence);y[bi]=ab?Math.max(y[bi],fence):Math.min(y[bi],fence);if(rect(x)&&rect(y)&&contains(x,a)&&contains(y,b)&&contains(out[i],x)&&contains(out[j],y)&&!overlap(x,y))choices.push([x,y]);}
  if(a[2]<b[0])add(2,0,(a[2]+b[0])/2,true);
  if(b[2]<a[0])add(0,2,(b[2]+a[0])/2,false);
  if(a[3]<b[1])add(3,1,(a[3]+b[1])/2,true);
  if(b[3]<a[1])add(1,3,(b[3]+a[1])/2,false);
  if(!choices.length)return null;
  choices.sort((x,y)=>area(y[0])+area(y[1])-area(x[0])-area(x[1]));[out[i],out[j]]=choices[0];
 }
 return out.every((q,i)=>contains(q,rows[i].source)&&out.every((r,j)=>j===i||!overlap(q,r)))?out:null;
}
