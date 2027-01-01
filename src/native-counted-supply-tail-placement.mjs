// Placement only. These checks cannot approve a reading or grant native Save.
const rect=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isSafeInteger)&&q[0]>=0&&q[1]>=0&&q[2]>q[0]&&q[3]>q[1];
const area=q=>(q[2]-q[0])*(q[3]-q[1])*4;
const pixels=(d,q)=>d instanceof Uint8ClampedArray&&d.length===area(q);
const white=(d,i)=>d[i]===255&&d[i+1]===255&&d[i+2]===255&&d[i+3]===255;
// The expansion starts at the original right edge. A neighbouring owner
// blocks the extension even when its conservative bounding box is blank.
export function countedSupplyTailVacantRight({box,limit,protectedBoxes,readOriginal,readCurrent}={}){
 try{
  if(!rect(box)||!Number.isSafeInteger(limit)||limit<box[2]||!Array.isArray(protectedBoxes)||protectedBoxes.some(q=>!rect(q)))return null;
  let right=limit;for(const q of protectedBoxes)if(q[1]<box[3]&&q[3]>box[1]&&q[2]>box[2])right=Math.min(right,Math.max(box[2],q[0]));
  if(right<=box[2])return box[2];
  const scan=[box[2],box[1],right,box[3]],a=readOriginal(scan),b=readCurrent(scan),w=right-box[2];
  if(!pixels(a,scan)||!pixels(b,scan))return null;
  for(let x=0;x<w;x++)for(let y=0;y<box[3]-box[1];y++){const k=(y*w+x)*4;if(!white(a,k)||!white(b,k))return box[2]+x;}
  return right;
 }catch{return null;}
}
export function countedSupplyFullTailPlacement({source,target,prefix,description,painted,prefixBox,tailBox,readOriginal,readCurrent,current}={}){
 try{
  if(current?.()!==true||typeof source!=='string'||typeof target!=='string'||typeof prefix!=='string'||typeof description!=='string'||!prefix||!source.startsWith(prefix+' ')||target!==prefix+' '+description||painted!==description||!/\p{Script=Han}/u.test(description)||!rect(prefixBox)||!rect(tailBox)||prefixBox[2]>tailBox[0])return null;
  const a=readOriginal(prefixBox),b=readCurrent(prefixBox),x=readOriginal(tailBox),y=readCurrent(tailBox);
  if(!pixels(a,prefixBox)||!pixels(b,prefixBox)||!pixels(x,tailBox)||!pixels(y,tailBox)||a.some((v,i)=>v!==b[i])||!a.some((v,i)=>i%4===0&&!white(a,i)))return null;
  // Actual foreground ink must exist at a changed target pixel. A merely
  // erased source, unchanged English, or empty stamp stays unplaced.
  if(!y.some((v,i)=>i%4===0&&!white(y,i)&&[0,1,2].some(k=>y[i+k]!==x[i+k]))||current()!==true)return null;
  return [prefixBox.slice(),tailBox.slice()];
 }catch{return null;}
}
