// Source-owned visual-only fallback for conventional red outlined figure
// captions. Use real original/current canvases, no OCR, PDF replay or target
// line-count/width-match requirement. All original artwork stays untouched.
const valid=b=>Array.isArray(b)&&b.length===4&&b.every(Number.isFinite)&&b[0]<b[2]&&b[1]<b[3];
const overlaps=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
// Independent authored stroked segments are foreign to a white-body text
// replacement. Unlike the existing filled/typed underline classifier, a
// real stroked rule has its own paint operator and its measured line width;
// a three-point rule (or any other valid width) is not a text-size limit.
// Conservative full cap/affine bounds are protection only, never paint.
export function ordinaryIndependentStrokeFootprints(list,OPS){
 try{
  if(!Array.isArray(list?.fnArray)||!Array.isArray(list?.argsArray)||list.fnArray.length!==list.argsArray.length)return null;
  const stack=[],unique=new Map();let m=[1,0,0,1,0,0],width=1,stroke='#000000';
  for(const [i,k] of list.fnArray.entries()){
   const a=list.argsArray[i];
   if(k===OPS.save){stack.push({m,width,stroke});continue;}
   if(k===OPS.restore){const old=stack.pop();if(!old)return null;({m,width,stroke}=old);continue;}
   if(k===OPS.transform){if(!a||a.length!==6||!Array.from(a).every(Number.isFinite))return null;const [s,b,c,d,e,f]=m,[g,h,j,l,x,y]=a;m=[s*g+c*h,b*g+d*h,s*j+c*l,b*j+d*l,s*x+c*y+e,b*x+d*y+f];continue;}
   if(k===OPS.setLineWidth){if(!Number.isFinite(a?.[0])||a[0]<0)return null;width=a[0];continue;}
   if(k===OPS.setStrokeRGBColor||k===OPS.setStrokeGray){stroke=a?.[0];continue;}
   if(k!==OPS.constructPath||a?.[0]!==OPS.stroke)continue;
   const path=a[1]?.[0],raw=a[2];
   // Exact PDF.js path shape: one move and one straight line, including
   // the equivalent repeated move. No filled glyph/underline ownership
   // is inferred here, and no path is selected by a visual size threshold.
   if(a[1]?.length!==1||!path||!raw||raw.length!==4||!Array.from(raw).every(Number.isFinite)||path[0]!==0)continue;
   const n=path.length===6&&path[3]===1?3:path.length===9&&path[3]===0&&path[6]===1&&path[1]===path[4]&&path[2]===path[5]?6:-1;
   if(n<0||![path[1],path[2],path[n+1],path[n+2]].every(Number.isFinite))continue;
   const [x,y,X,Y]=[path[1],path[2],path[n+1],path[n+2]];
   if(x===X&&y===Y||!Array.from(raw).every((v,j)=>v===[Math.min(x,X),Math.min(y,Y),Math.max(x,X),Math.max(y,Y)][j]))continue;
   if(stroke==='#ffffff')continue;
   const project=(u,v)=>[m[0]*u+m[2]*v+m[4],m[1]*u+m[3]*v+m[5]],p=project(x,y),q=project(X,Y),dx=width*Math.hypot(m[0],m[2])/2,dy=width*Math.hypot(m[1],m[3])/2;
   // A zero-width PDF hairline has a one-device-pixel stroke. Retain its
   // exact centre geometry for the viewport's independent raster fringe.
   const box=[Math.min(p[0],q[0])-dx,Math.min(p[1],q[1])-dy,Math.max(p[0],q[0])+dx,Math.max(p[1],q[1])+dy];
   if(!box.every(Number.isFinite))return null;
   const key=JSON.stringify(box),old=unique.get(key);if(old)old.indices.push(i);else unique.set(key,{box,indices:[i]});
  }
  if(stack.length)return null;
  return [...unique.values()];
 }catch{return null;}
}
export function closedWhiteCaptionRegion({original,host,width:W,height:H,boxes,foreign=[]}={}){
 if(!Number.isSafeInteger(W)||!Number.isSafeInteger(H)||W<1||H<1||original?.length!==W*H*4||host?.length!==W*H*4||!Array.isArray(boxes)||!boxes.length||!boxes.every(valid)||!foreign.every(valid))return null;
 const [a,b,c,d]=[Math.floor(Math.min(...boxes.map(x=>x[0]))),Math.floor(Math.min(...boxes.map(x=>x[1]))),Math.ceil(Math.max(...boxes.map(x=>x[2]))),Math.ceil(Math.max(...boxes.map(x=>x[3])))];
 if(a<2||b<2||c>=W-2||d>=H-2)return null;
 const red=(x,y)=>{let i=(y*W+x)*4;return original[i]>120&&original[i]>original[i+1]+55&&original[i]>original[i+2]+55};
 const horizontal=y=>{let n=0;for(let x=a;x<c;x++)if(red(x,y))n++;return n/(c-a)>.82};
 // Search the nearest actual enclosing outline. No target width cap.
 let top=-1,bottom=-1,left=-1,right=-1;
 for(let y=b-1;y>=0;y--)if(horizontal(y)){top=y;break;}
 for(let y=d;y<H;y++)if(horizontal(y)){bottom=y;break;}
 if(top<0||bottom<0)return null;
 const vertical=x=>{let n=0;for(let y=top;y<=bottom;y++)if(red(x,y))n++;return n/(bottom-top+1)>.80};
 for(let x=a-1;x>=0;x--)if(vertical(x)){left=x;break;}
 for(let x=c;x<W;x++)if(vertical(x)){right=x;break;}
 if(left<0||right<0)return null;
 const region=[left+2,top+2,right-1,bottom-1];
 if(!valid(region)||boxes.some(q=>q[0]<region[0]||q[1]<region[1]||q[2]>region[2]||q[3]>region[3])||foreign.some(q=>overlaps(q,region)))return null;
 // White/grayscale text backing only. Compare the current original owner
 // before deletion, not the expected translated pixels. Reject any photo,
 // separate label, arrow, already-painted target, or foreign ink.
 let ink=0;
 for(let y=region[1];y<region[3];y++)for(let x=region[0];x<region[2];x++){
  let i=(y*W+x)*4,r=original[i],g=original[i+1],bl=original[i+2];
  if(original[i+3]!==255||Math.max(r,g,bl)-Math.min(r,g,bl)>12||[0,1,2,3].some(j=>original[i+j]!==host[i+j]))return null;
  if(Math.min(r,g,bl)<240){ink++;if(!boxes.some(q=>x>=q[0]-3&&x<q[2]+3&&y>=q[1]-3&&y<q[3]+3))return null;}
 }
 return ink?region:null;
}
// The same source-owner transaction for ordinary unboxed paragraphs.
 // Only actual unchanged original white backing with disjoint native source
 // membership. A verified blue printed part number may keep its ink colour.
export function whiteBodyOwnerRegion({original,host,width:W,height:H,boxes,foreign=[],source,target,extend=false,explicitRegion=null}={}){
 if(!Number.isSafeInteger(W)||!Number.isSafeInteger(H)||original?.length!==W*H*4||host?.length!==W*H*4||!Array.isArray(boxes)||!boxes.length||!boxes.every(valid)||!foreign.every(valid)||typeof source!=='string'||typeof target!=='string')return null;
 const region=explicitRegion?[...explicitRegion]:[Math.floor(Math.min(...boxes.map(q=>q[0])))-2,Math.floor(Math.min(...boxes.map(q=>q[1])))-2,Math.ceil(Math.max(...boxes.map(q=>q[2])))+2,Math.ceil(Math.max(...boxes.map(q=>q[3])))+2];
 if(!valid(region)||region[0]<0||region[1]<0||region[2]>W||region[3]>H||foreign.some(q=>overlaps(q,region)))return null;
 // The extra band is genuinely untouched white in BOTH current rasters.
 // Clearing the owner region cannot change any pixels in that blank extension.
 if(extend){let right=region[2];while(right<W&&!foreign.some(q=>overlaps(q,[right,region[1],right+1,region[3]]))){let blank=true;for(let y=region[1];y<region[3];y++){const i=(y*W+right)*4;if([0,1,2,3].some(j=>original[i+j]!==255||host[i+j]!==255)){blank=false;break;}}if(!blank)break;right++;}region[2]=Math.max(region[2],right-2);}
 const allCodes=[...new Set(source.match(/\bHT[0-9][A-Z0-9-]+\b/gu)??[])],codes=allCodes.filter(q=>target.includes(q));if(codes.length!==allCodes.length)return null;
 let ink=0,blue=0,white=0;const bluePalette=new Map();
 for(let y=region[1];y<region[3];y++)for(let x=region[0];x<region[2];x++){
  const i=(y*W+x)*4,r=original[i],g=original[i+1],b=original[i+2];
  if(original[i+3]!==255||[0,1,2,3].some(j=>original[i+j]!==host[i+j]))return null;
  if(Math.min(r,g,b)>=246){white++;continue;}
  if(!boxes.some(q=>x>=q[0]-2&&x<q[2]+2&&y>=q[1]-2&&y<q[3]+2))return null;
  if(Math.max(r,g,b)-Math.min(r,g,b)>12){if(b<g||g<=r)return null;blue++;const key=[r,g,b].join(',');bluePalette.set(key,(bluePalette.get(key)??0)+1);}
  ink++;
 }
 // The backing must really be a white body area, not a photo/coloured band.
 if(!ink||white<=ink)return null;
 const fullBlue=blue>ink-blue;if(blue&&!fullBlue&&!codes.length)return null;const mode=fullBlue?[...bluePalette].sort((a,b)=>b[1]-a[1])[0][0].split(',').map(Number):null;return mode?{region,blueCodes:[],inkColor:mode,bold:/^NOTE:|^[A-Z][A-Z0-9 ,().®™–—-]+$/u.test(source)}:{region,blueCodes:blue?codes:[],bold:/^\d+\.\d+\s+(?:Start Program|Shutdown)$/iu.test(source)};
}
// Adjacent native owners can share a reading band without requiring their
// old translated pixels to equal the original. The complete original and
// current ink are each bound to their own member boxes; a foreign row,
// separate drawing or photo is still never cleared by this transaction.
export function whiteBodyGroupOwnerRegion({original,host,width:W,height:H,sourceBoxes,currentBoxes,foreign=[],source,target}={}){
 if(!Number.isSafeInteger(W)||!Number.isSafeInteger(H)||W<1||H<1||original?.length!==W*H*4||host?.length!==W*H*4||!sourceBoxes?.length||!currentBoxes?.length||!sourceBoxes.every(valid)||!currentBoxes.every(valid)||!foreign.every(valid)||typeof source!=='string'||typeof target!=='string')return null;
 const boxes=[...sourceBoxes,...currentBoxes],region=[Math.floor(Math.min(...boxes.map(b=>b[0])))-3,Math.floor(Math.min(...boxes.map(b=>b[1])))-3,Math.ceil(Math.max(...boxes.map(b=>b[2])))+3,Math.ceil(Math.max(...boxes.map(b=>b[3])))+3];
 if(region[0]<0||region[1]<0||region[2]>W||region[3]>H||foreign.some(b=>overlaps(b,region)))return null;
 const codes=[...new Set(source.match(/\bHT[0-9][A-Z0-9-]+\b/gu)??[])];if(codes.some(c=>!target.includes(c)))return null;
 let originalInk=0,currentInk=0,sourceBlue=0;
 const inside=(boxes,x,y)=>boxes.some(b=>x>=b[0]-3&&x<b[2]+3&&y>=b[1]-3&&y<b[3]+3);
 const inkKind=(data,i)=>{const [r,g,b,a]=data.subarray(i,i+4);if(a!==255)return -1;if(Math.min(r,g,b)>=246)return 0;if(Math.max(r,g,b)-Math.min(r,g,b)<=12)return 1;if(b>=g&&g>r)return 2;return -1;};
 // Native rectangles are measured from a font baseline, so an actual
 // descender may cross their edge. Admit connected glyph ink, not detached
 // marks and not a numerical pixel-distance acceptance criterion.
 const [left,top,right,bottom]=region,rw=right-left,rh=bottom-top;
 for(const [data,owners,isSource] of [[original,sourceBoxes,true],[host,currentBoxes,false]]){
  const ink=new Uint8Array(rw*rh),seen=new Uint8Array(rw*rh),queue=[];
  for(let y=top;y<bottom;y++)for(let x=left;x<right;x++){
   const a=inkKind(data,(y*W+x)*4),k=(y-top)*rw+x-left;if(a<0)return null;if(!a)continue;ink[k]=a;
   if(isSource){originalInk++;if(a===2)sourceBlue++;}else currentInk++;
   if(inside(owners,x,y)){seen[k]=1;queue.push(k);}
  }
  for(let i=0;i<queue.length;i++){const k=queue[i],x=k%rw,y=Math.floor(k/rw);
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const xx=x+dx,yy=y+dy;if(xx<0||xx>=rw||yy<0||yy>=rh)continue;const n=yy*rw+xx;if(ink[n]&&!seen[n]){seen[n]=1;queue.push(n);}}}
  if(ink.some((a,i)=>a&&!seen[i]))return null;
 }
 if(!originalInk||!currentInk||sourceBlue&&!codes.length)return null;
 return {region,blueCodes:sourceBlue?codes:[],bold:false};
}
// A native extraction's conservative owner rectangle can touch a nearby
// already-painted line. Restrict the new text to the actual disjoint white
// area and clear only the unchanged source glyph components connected to it
// outside that area. Never repaint the neighboring translated line.
export function trimmedWhiteBodyOwnerRegion({original,host,width:W,height:H,boxes,foreign=[],source,target,extend=false,retainedRuleProof=null}={}){
 if(!Number.isSafeInteger(W)||!Number.isSafeInteger(H)||original?.length!==W*H*4||host?.length!==W*H*4||!boxes?.length||!boxes.every(valid)||!foreign.every(valid))return null;
 const full=[Math.floor(Math.min(...boxes.map(q=>q[0])))-2,Math.floor(Math.min(...boxes.map(q=>q[1])))-2,Math.ceil(Math.max(...boxes.map(q=>q[2])))+2,Math.ceil(Math.max(...boxes.map(q=>q[3])))+2];
 if(!valid(full)||full[0]<0||full[1]<0||full[2]>W||full[3]>H)return null;
 // The two-pixel source fringe is not part of the owner. A foreign
 // band reaching the actual owner edge may stop inside this fringe; trim
 // the paint at the band, preserving the remainder and foreign pixels.
 const sourceTop=Math.min(...boxes.map(q=>q[1])),sourceBottom=Math.max(...boxes.map(q=>q[3]));
 let top=full[1],bottom=full[3];for(const q of foreign){if(!overlaps(q,full))continue;if(q[1]<=sourceTop&&q[3]<full[3])top=Math.max(top,Math.ceil(q[3]));else if(q[3]>=sourceBottom&&q[1]>full[1])bottom=Math.min(bottom,Math.floor(q[1]));else return null;}
 if(top===full[1]&&bottom===full[3]||top>=bottom)return null;
 const base=whiteBodyOwnerRegion({original,host,width:W,height:H,boxes,foreign,source,target,extend,explicitRegion:[full[0],top,full[2],bottom]});if(!base)return null;
 const [l,t,r,b]=[full[0],full[1],base.region[2],full[3]],w=r-l,h=b-t,background=new Uint8ClampedArray(w*h*4),seen=new Uint8Array(w*h),queue=[];
 const inMain=(x,y)=>x>=base.region[0]&&x<base.region[2]&&y>=top&&y<bottom;
 const belongs=(x,y)=>boxes.some(q=>x>=q[0]-2&&x<q[2]+2&&y>=q[1]-2&&y<q[3]+2);
 const protectedAt=(x,y)=>foreign.some(q=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3]);
 const ink=(x,y)=>{if(x<l||x>=r||y<t||y>=b||!belongs(x,y))return false;const z=(y*W+x)*4;return Math.min(original[z],original[z+1],original[z+2])<246&&[0,1,2,3].every(j=>original[z+j]===host[z+j]);};
 for(let y=t;y<b;y++)for(let x=l;x<r;x++){const k=((y-t)*w+x-l)*4,i=(y*W+x)*4;background.set(host.subarray(i,i+4),k);if(inMain(x,y)){background.set([255,255,255,255],k);if((y===top||y===bottom-1)&&ink(x,y)){seen[k/4]=1;queue.push([x,y]);}}}
 for(let k=0;k<queue.length;k++){const [x,y]=queue[k];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const X=x+dx,Y=y+dy;if(inMain(X,Y)||!ink(X,Y))continue;const i=(Y-t)*w+X-l;if(seen[i])continue;if(protectedAt(X,Y)){if(currentIndependentWhiteRuleAt(retainedRuleProof,original,host,X,Y))continue;return null;}seen[i]=1;queue.push([X,Y]);background.set([255,255,255,255],i*4);}}
 return {...base,region:[l,t,r,b],paintArea:base.region,background};
}
// A genuine authored rule can be emitted as a filled thin path rather
// than a PDF stroke. Its original opaque grayscale run crosses the entire
// selected source envelope and continues into independent exterior on
// BOTH sides; it therefore cannot be owned by this paragraph. Protect the
// exact current original run, including its anti-aliased edge. No inferred
// vector width, copied target, or guessed replacement line is needed.
export function independentWhiteRasterRules({original,host,width:W,height:H,boxes}={}){
 try{
  if(!Number.isSafeInteger(W)||!Number.isSafeInteger(H)||original?.length!==W*H*4||host?.length!==W*H*4||!Array.isArray(boxes)||boxes.length<2||!boxes.every(valid))return null;
  const l=Math.floor(Math.min(...boxes.map(q=>q[0]))),r=Math.ceil(Math.max(...boxes.map(q=>q[2]))),t=Math.max(0,Math.floor(Math.min(...boxes.map(q=>q[1])))-2),b=Math.min(H,Math.ceil(Math.max(...boxes.map(q=>q[3])))+2);
  if(l<1||r>=W||l>=r||t>=b)return [];
  const ink=(x,y)=>{const i=(y*W+x)*4;return original[i+3]===255&&original[i]===original[i+1]&&original[i]===original[i+2]&&original[i]!==255;};
  const out=[];
  for(let y=t;y<b;y++){
   // Start in the actual source envelope, not in unrelated page art.
   let a=l,z=l;if(!ink(l,y))continue;
   while(a>0&&ink(a-1,y))a--;
   while(z<W&&ink(z,y))z++;
   if(a>=l||z<=r)continue;
   // The exact interior is a uniform authored strip extending beyond
   // the selected source on both sides. A touching glyph with its own
   // distinguishable pixels cannot be silently classified as this rule.
   const shade=original[(y*W+l)*4];let uniform=true;
   for(let x=l-1;x<=r;x++)if(original[(y*W+x)*4]!==shade){uniform=false;break;}
   if(!uniform)continue;
   // If the independently anchored rule has already changed, never hide
   // that conflicting current paint by overwriting it with old pixels.
   for(let x=a;x<z;x++){const k=(y*W+x)*4;if([0,1,2,3].some(j=>original[k+j]!==host[k+j]))return null;}
   out.push([a,y,z,y+1]);
  }
  return out;
 }catch{return null;}
}
const independentWhiteRuleProofs=new WeakSet();
function captureIndependentWhiteRuleProof(args){
 const rules=independentWhiteRasterRules(args);if(!rules)return null;
 const proof=Object.freeze({original:args.original,host:args.host,rules:Object.freeze(rules.map(q=>Object.freeze(q.slice())))});
 independentWhiteRuleProofs.add(proof);return proof;
}
function currentIndependentWhiteRuleAt(proof,original,host,x,y){
 return independentWhiteRuleProofs.has(proof)&&proof.original===original&&proof.host===host&&proof.rules.some(q=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3]);
}
// A clipped union can retain an entire shorter source line when a
// foreign owner occupies only the extra width of a wider earlier line.
// Verify the complete selected source ink, not simply the first paint area.
function completeWhiteSourceClear({original,host,width:W,height:H,boxes,foreign,proof}){
 const [l,t,r,b]=proof.region,w=r-l;
 const contains=(q,x,y)=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3];
 for(const q of boxes){
  let ink=0;
  for(let y=Math.max(0,Math.floor(q[1]));y<Math.min(H,Math.ceil(q[3]));y++)for(let x=Math.max(0,Math.floor(q[0]));x<Math.min(W,Math.ceil(q[2]));x++){
   if(foreign.some(f=>contains(f,x,y)))continue;
   const i=(y*W+x)*4;if(original[i+3]!==255||Math.min(original[i],original[i+1],original[i+2])>=246)continue;
   ink++;if(!contains(proof.region,x,y)||[0,1,2,3].some(j=>host[i+j]!==original[i+j]))return false;
   const k=((y-t)*w+x-l)*4;if(proof.background&&[0,1,2,3].some(j=>proof.background[k+j]!==255))return false;
  }
  if(!ink)return false;
 }
 return true;
}
// Reuse existing independently measured per-line clearance. Reconcile
// only changes proved by each one-line transaction into the same original
// current host; the union is storage geometry, not a white paint region.
export function disjointWhiteBodyOwnerRegion({original,host,width:W,height:H,boxes,foreign=[],source,target,extend=false,retainedRuleProof=null}={}){
 try{
  if(!Array.isArray(boxes)||boxes.length<2||!boxes.every(valid)||!foreign.every(valid))return null;
  const proofs=boxes.map((box,i)=>{
   const args={original,host,width:W,height:H,boxes:[box],foreign:[...foreign,...boxes.filter((_,j)=>i!==j)],source,target,extend,retainedRuleProof};
   return whiteBodyOwnerRegion(args)??trimmedWhiteBodyOwnerRegion(args);
  });
  if(proofs.some(p=>!p||p.blueCodes?.length||p.inkColor||p.bold!==proofs[0].bold))return null;
  const [l,t,r,b]=[Math.min(...proofs.map(p=>p.region[0])),Math.min(...proofs.map(p=>p.region[1])),Math.max(...proofs.map(p=>p.region[2])),Math.max(...proofs.map(p=>p.region[3]))],w=r-l,h=b-t;
  if(!Number.isSafeInteger(w*h*4))return null;
  const background=new Uint8ClampedArray(w*h*4),contains=(q,x,y)=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3];
  for(let y=t;y<b;y++)background.set(host.subarray((y*W+l)*4,(y*W+r)*4),(y-t)*w*4);
  for(const p of proofs){
   const [x0,y0,x1,y1]=p.region,pw=x1-x0;
   for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
    const src=((y-y0)*pw+x-x0)*4,dst=((y-t)*w+x-l)*4,i=(y*W+x)*4;
    const value=p.background?p.background.subarray(src,src+4):[255,255,255,255];
    if(value.every((v,j)=>v===host[i+j]))continue;
    if(value.some(v=>v!==255)||foreign.some(q=>contains(q,x,y))||value.some((_,j)=>host[i+j]!==original[i+j]))return null;
    background.set(value,dst);
   }
  }
  const paintArea=proofs.map(p=>p.paintArea??p.region).sort((a,b)=>(b[2]-b[0])*(b[3]-b[1])-(a[2]-a[0])*(a[3]-a[1]))[0];
  const out={region:[l,t,r,b],paintArea,background,bold:proofs[0].bold,blueCodes:[],disjoint:true};
  return completeWhiteSourceClear({original,host,width:W,height:H,boxes,foreign,proof:out})?out:null;
 }catch{return null;}
}
// Authored coloured section bands are not text-size restrictions. On the
// unchanged actual source, identify the real full horizontal fill and clear
// only the text owner; reconstruct the original background from the empty
// end of each row, preserving the outer band and adjacent source.
export function highlightedBodyOwnerRegion({original,host,width:W,height:H,boxes,foreign=[],source,target}={}){
 if(!/^\d+\.\s+[A-Z]/u.test(source??'')||typeof target!=='string'||!Number.isSafeInteger(W)||!Number.isSafeInteger(H)||original?.length!==W*H*4||host?.length!==W*H*4||boxes?.length!==1||!valid(boxes[0])||!foreign.every(valid))return null;
 const q=boxes[0],x0=Math.max(0,Math.floor(q[0])-2),y0=Math.max(0,Math.floor(q[1])-2),x1=Math.min(W,Math.ceil(q[2])+2),y1=Math.min(H,Math.ceil(q[3])+2);
 const palette=new Map(),rgb=(x,y)=>{const i=(y*W+x)*4;return [original[i],original[i+1],original[i+2]]};
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const a=rgb(x,y);if(Math.min(...a)>100&&Math.max(...a)-Math.min(...a)>12){const k=a.join(',');palette.set(k,(palette.get(k)??0)+1);}}
 if(!palette.size)return null;
 const bg=[...palette.entries()].sort((a,b)=>b[1]-a[1])[0][0].split(',').map(Number),equal=(x,y)=>rgb(x,y).every((v,i)=>v===bg[i]);
 let band=null;for(let y=y0;y<y1;y++){let x=0;while(x<W){if(!equal(x,y)){x++;continue;}const l=x;while(x<W&&equal(x,y))x++;if(l<=q[0]+3&&x>=q[2]&&(!band||x-l>band[1]-band[0]))band=[l,x,y];}}
 if(!band)return null;
 const [left,right,ym]=band;if(right<=q[2]+2)return null;
 const ref=right-2;let top=ym,bottom=ym+1;while(top>y0&&equal(ref,top-1))top--;while(bottom<y1&&equal(ref,bottom))bottom++;
 const region=[left,y0,right,y1],paintArea=[left,top,right,bottom];if(!valid(region)||!valid(paintArea)||foreign.some(b=>overlaps(b,region)))return null;
 const w=right-left,h=y1-y0,background=new Uint8ClampedArray(w*h*4);let ink=0;
 for(let y=y0;y<y1;y++){const base=rgb(ref,y);for(let x=left;x<right;x++){const i=(y*W+x)*4,k=((y-y0)*w+x-left)*4;
   if(original[i+3]!==255||[0,1,2,3].some(j=>original[i+j]!==host[i+j]))return null;
   const col=rgb(x,y),same=col.every((v,j)=>v===base[j]);
   if(!same&&x>=x0&&x<x1){if(col.some((v,j)=>v>base[j]+3))return null;const ratios=col.map((v,j)=>v/Math.max(1,base[j]));if(Math.max(...ratios)-Math.min(...ratios)>.10)return null;ink++;background.set([...base,255],k);}
   else{if(!same&&x>=x1&&col.some((v,j)=>Math.abs(v-base[j])>3))return null;background.set([...col,255],k);}
 }}
 if(!ink)return null;return {region,paintArea,background,bold:true,blueCodes:[]};
}
// An incomplete native caption and its immediately following printed
// consumable name may belong to one actual outline. The caller still has
// to prove both source owners share the closed white caption.
export function closedCaptionFragmentParts(first,second){
 if(!/^Fig(?:ure)?\.?\s*\d+[a-z]?\s*:\s*(?:Loaded-up|Unloaded|Loaded with deposition|Free of deposition)\s*$/iu.test(first?.source??'')||!/^圖\s*\d+[a-z]?\s*[：:]\s*.+的$/u.test(first?.target??'')||!/^(?:UltraSOLV[®™]? (?:Sponge|Swab)|MiraWIPEs?[®™]?|(?:Diamond )?ScrubPADs?[®™]?)$/iu.test(second?.source??'')||!/\p{Script=Han}/u.test(second?.target??''))return null;
 return [first.target,second.target];
}
const family='"PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';
function wrap(text,width,measure){
 const parts=text.match(/[A-Za-z0-9®™*–—-]+(?:[./%][A-Za-z0-9]+)*|[^A-Za-z0-9®™*–—-]/gu)??[],tokens=[];
 for(const t of parts){if('。，、；：！？）)]』」》'.includes(t)&&tokens.length)tokens[tokens.length-1]+=t;else tokens.push(t);}
 const rows=[];let line='';
 for(const t of tokens){if(line.trim()&&measure(line+t)>width){rows.push(line.trim());line=t.trimStart();}else line+=t;}
 if(line.trim())rows.push(line.trim());return rows;
}
export function prepareClosedWhiteCaption({before,host,boxes,foreign=[],translation,source,parts=null,unboxed=false,extend=unboxed,sourceGroup=null,createCanvas,current}={}){
 try{
  if(typeof translation!=='string'||!/\p{Script=Han}/u.test(translation)||parts&&(!Array.isArray(parts)||parts.length<2||parts.some(t=>typeof t!=='string'||!t.trim())||parts.join(' ')!==translation)||!current?.()||!before||!host)return null;
  const W=before.width,H=before.height;if(host.canvas.width!==W||host.canvas.height!==H)return null;
  const original=before.getContext('2d').getImageData(0,0,W,H),prior=host.getImageData(0,0,W,H);
  let retainedRuleProof=null;
  if(unboxed&&!sourceGroup&&boxes?.length>1){retainedRuleProof=captureIndependentWhiteRuleProof({original:original.data,host:prior.data,width:W,height:H,boxes});if(!retainedRuleProof)return null;foreign=[...foreign,...retainedRuleProof.rules];}
  const args={original:original.data,host:prior.data,width:W,height:H,boxes,foreign,source,target:translation,extend,retainedRuleProof};const proof=unboxed?(sourceGroup?whiteBodyGroupOwnerRegion({original:original.data,host:prior.data,width:W,height:H,sourceBoxes:sourceGroup.sourceBoxes,currentBoxes:sourceGroup.currentBoxes,foreign,source,target:translation}):whiteBodyOwnerRegion({original:original.data,host:prior.data,width:W,height:H,boxes,foreign,source,target:translation,extend})??(()=>{const trimmed=trimmedWhiteBodyOwnerRegion(args);return trimmed&&completeWhiteSourceClear({...args,proof:trimmed})?trimmed:disjointWhiteBodyOwnerRegion(args);})()??highlightedBodyOwnerRegion({original:original.data,host:prior.data,width:W,height:H,boxes,foreign,source,target:translation})):null,region=unboxed?proof?.region:closedWhiteCaptionRegion({original:original.data,host:prior.data,width:W,height:H,boxes,foreign});
  if(!region)return null;
  const [x,y,x1,y1]=region,w=x1-x,h=y1-y,canvas=createCanvas(w,h),ctx=canvas.getContext('2d');
  const natural=Math.max(1,Math.floor(Math.min(...boxes.map(q=>q[3]-q[1]))*.86));
  let plan=null;const padding=Math.max(2,Math.round(natural*.18)),area=proof?.paintArea??region,aw=area[2]-area[0],ah=area[3]-area[1],offsetX=area[0]-x,offsetY=area[1]-y,fontStyle=proof?.bold?'bold ':'';
  for(let size=natural;size>=1;size--){
   ctx.font=fontStyle+size+'px '+family;const groups=(parts??[translation]).map(t=>wrap(t,aw-2*padding,s=>ctx.measureText(s).width)),lines=groups.flat();
   if(!lines.length||lines.some(s=>ctx.measureText(s).width>aw-2*padding))continue;
   const ms=lines.map(s=>ctx.measureText(s)),asc=Math.max(...ms.map(m=>m.actualBoundingBoxAscent||size)),desc=Math.max(...ms.map(m=>m.actualBoundingBoxDescent||0)),step=Math.ceil(asc+desc+Math.max(1,size*.13));
   if(asc+desc+(lines.length-1)*step<=ah-2*padding){plan={size,lines,asc,desc,step,partLineCounts:groups.map(g=>g.length)};break;}
  }
  if(!plan||!current())return null;
  if(proof?.background){const bg=ctx.createImageData(w,h);bg.data.set(proof.background);ctx.putImageData(bg,0,0);}else{ctx.fillStyle='white';ctx.fillRect(0,0,w,h);}ctx.fillStyle=proof?.inkColor?'rgb('+proof.inkColor.join(',')+')':'black';ctx.font=fontStyle+plan.size+'px '+family;ctx.textBaseline='alphabetic';
  const placed=[];for(const [i,line]of plan.lines.entries()){const baseline=offsetY+padding+plan.asc+i*plan.step,metric=ctx.measureText(line);if(proof?.blueCodes?.length){let xx=offsetX+padding,rest=line;const re=new RegExp('('+proof.blueCodes.join('|')+')','g');for(const seg of rest.split(re)){if(!seg)continue;ctx.fillStyle=proof.blueCodes.includes(seg)?'#0069a7':'black';ctx.fillText(seg,xx,baseline);xx+=ctx.measureText(seg).width;}}else ctx.fillText(line,offsetX+padding,baseline);placed.push([x+offsetX+padding,y+baseline-(metric.actualBoundingBoxAscent||plan.asc),x+offsetX+padding+metric.width,y+baseline+(metric.actualBoundingBoxDescent||plan.desc)]);}
  const data=ctx.getImageData(0,0,w,h),backup=host.getImageData(x,y,w,h);
  if(proof?.disjoint)for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){
   const k=(yy*w+xx)*4,X=x+xx,Y=y+yy,inTarget=X>=area[0]&&X<area[2]&&Y>=area[1]&&Y<area[3];
   if((!inTarget||foreign.some(q=>X>=q[0]&&X<q[2]&&Y>=q[1]&&Y<q[3]))&&[0,1,2,3].some(j=>data.data[k+j]!==proof.background[k+j]))return null;
  }
  // Every change is in the proven caption interior; actual red border and
  // all neighboring source artwork are never written to.
  let at=0;const partBoxes=plan.partLineCounts.map(n=>{const b=placed.slice(at,at+n);at+=n;return b;});return {region,boxes:placed,partBoxes,imageData:data,x,y,plan,commit:()=>{if(!current())return false;const check=host.getImageData(x,y,w,h).data;if(check.some((v,i)=>v!==backup.data[i]))return false;host.putImageData(data,x,y);if(!current()){host.putImageData(backup,x,y);return false;}return true;},rollback:()=>host.putImageData(backup,x,y)};
 }catch{return null;}
}
