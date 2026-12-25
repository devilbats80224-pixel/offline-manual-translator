// Source-only diagnostic. Numeric omission and independent visibility-
// suppressed original glyph groups must agree pixel-for-pixel. Nothing
// returned here is a paint mask or a placement authorization.
export function attributeAtomicSourceFringe({original,omitted,isolated,width,height,scopes,nativeProtected,vectorProtected}={}){
 const valid=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isSafeInteger)&&q[0]>=0&&q[1]>=0&&q[2]<=width&&q[3]<=height&&q[0]<q[2]&&q[1]<q[3];
 const has=(q,x,y)=>q[0]<=x&&x<q[2]&&q[1]<=y&&y<q[3];
 if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||width*height>2_000_000||
  !Array.isArray(scopes)||scopes.length<2||scopes.length>12||!Array.isArray(isolated)||isolated.length!==scopes.length||
  ![original,omitted,...isolated].every(a=>a instanceof Uint8ClampedArray&&a.length===width*height*4)||
  !Array.isArray(nativeProtected)||!Array.isArray(vectorProtected)||![...scopes,...nativeProtected,...vectorProtected].every(valid))return null;
 const eq=(a,b,k)=>a[k]===b[k]&&a[k+1]===b[k+1]&&a[k+2]===b[k+2]&&a[k+3]===b[k+3];
 const typedRemoval=()=>({pixels:0,alpha:0,sourceChroma:0,cleanChroma:0,cleanBelow244:0,channelDarkening:0,neutralWhiteRemoval:0,opaqueChromaOnly:0});
 const removal={inside:typedRemoval(),outside:typedRemoval()};
 const owners=scopes.map(()=>({inside:0,outside:0,left:0,right:0,top:0,bottom:0,corner:0,maxDistance:0}));let outside=0,ambiguous=0,unattributed=0,isolatedOnly=0,wrongOwner=0,nativeNeighbor=0,vectorNeighbor=0,nonWhiteRemoval=0;
 for(let k=0;k<original.length;k+=4){
  const changed=!eq(original,omitted,k),hits=isolated.flatMap((a,i)=>eq(original,a,k)?[]:[i]);if(!changed&&!hits.length)continue;
  const x=k/4%width,y=Math.floor(k/4/width),geometric=scopes.flatMap((q,i)=>has(q,x,y)?[i]:[]);
  if(!changed){isolatedOnly++;continue;}if(!geometric.length)outside++;
  if(hits.length!==1){if(hits.length>1)ambiguous++;else unattributed++;continue;}
  const i=hits[0],q=scopes[i];if(!eq(omitted,isolated[i],k)){unattributed++;continue;}
  if(geometric.length>1||geometric.length===1&&geometric[0]!==i){wrongOwner++;continue;}
  const hi=Math.max(original[k],original[k+1],original[k+2]),lo=Math.min(original[k],original[k+1],original[k+2]),afterHi=Math.max(omitted[k],omitted[k+1],omitted[k+2]),afterLo=Math.min(omitted[k],omitted[k+1],omitted[k+2]);
  const r=geometric.length?removal.inside:removal.outside;
  const alpha=original[k+3]!==255||omitted[k+3]!==255,sourceChroma=hi-lo>2,cleanChroma=afterHi-afterLo>2,cleanBelow244=afterLo<244,channelDarkening=[0,1,2].some(j=>original[k+j]>omitted[k+j]);
  r.pixels++;for(const [name,failed] of Object.entries({alpha,sourceChroma,cleanChroma,cleanBelow244,channelDarkening}))if(failed)r[name]++;
  if(alpha||sourceChroma||cleanChroma||cleanBelow244||channelDarkening)nonWhiteRemoval++;else r.neutralWhiteRemoval++;
  if(sourceChroma&&!alpha&&!cleanChroma&&!cleanBelow244&&!channelDarkening)r.opaqueChromaOnly++;
  if(geometric.length){owners[i].inside++;continue;}
  if(nativeProtected.some(r=>has(r,x,y)))nativeNeighbor++;
  if(vectorProtected.some(r=>has(r,x,y)))vectorNeighbor++;
  const [L,T,R,B]=q,dx=x<L?L-x:x>=R?x-R+1:0,dy=y<T?T-y:y>=B?y-B+1:0;
  owners[i].outside++;owners[i].maxDistance=Math.max(owners[i].maxDistance,dx,dy);
  if(dx&&dy)owners[i].corner++;else if(dx)owners[i][x<L?'left':'right']++;else if(dy)owners[i][y<T?'top':'bottom']++;else wrongOwner++;
 }
 const eligible=owners.every(o=>o.inside>=20)&&owners.reduce((n,o)=>n+o.outside,0)===outside&&[ambiguous,unattributed,isolatedOnly,wrongOwner,nativeNeighbor,vectorNeighbor,nonWhiteRemoval].every(n=>n===0);
 return {outside,ambiguous,unattributed,isolatedOnly,wrongOwner,nativeNeighbor,vectorNeighbor,nonWhiteRemoval,removal,owners,eligible,sourceOnly:true,paintAuthority:false};
}
