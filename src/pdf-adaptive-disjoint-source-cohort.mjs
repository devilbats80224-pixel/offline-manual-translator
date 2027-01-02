// Reusable Preview-only source-isolation proposal. It has no paint, Save,
// or source authority. The renderer caller must independently bind the
// actual original PDF.js recorded support and exact raw show operands.
// For disjoint alpha-only operations, one genuine full joint render gives
// each source row's actual delta; never infer support from that joint output.
import {reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes} from './native-reviewed-fixed-bytes.mjs';
const own=(x,k)=>{const d=x&&Object.getOwnPropertyDescriptor(x,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
const equal=(a,b)=>equalReviewedFixedBytes(new Uint8Array(a.buffer,a.byteOffset,a.byteLength),new Uint8Array(b.buffer,b.byteOffset,b.byteLength));
const ownArray=q=>{if(!Array.isArray(q)||q.length>6000||Object.getPrototypeOf(q)!==Array.prototype||'toJSON' in q||Reflect.ownKeys(q).length!==q.length+1)return false;for(let i=0;i<q.length;i++){const d=Object.getOwnPropertyDescriptor(q,String(i));if(!d||!Object.hasOwn(d,'value'))return false;}return true;};
const shape=q=>ownArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3];
const inside=(a,b)=>a[0]>=b[0]&&a[1]>=b[1]&&a[2]<=b[2]&&a[3]<=b[3];
const overlap=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
const has=(q,x,y)=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3];
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const pixel=(a,b,k)=>a[k]===b[k]&&a[k+1]===b[k+1]&&a[k+2]===b[k+2]&&a[k+3]===b[k+3];
export function prepareAdaptiveDisjointSourceCohort({original,clean,scopes,protectedScopes=[],groups,decorations,operatorCount,current,sourceGeometry=null,cleanGeometry=null,onRefusal,wholeOwner=false,partialOwner=false,recoveredDisplay=false}={}){
 try{
  const w=own(original,'w'),h=own(original,'h'),a=own(original,'pixels'),b=own(clean,'pixels'),point=own(original,'point'),cleanPoint=own(clean,'point'),support=own(original,'sourcePaintSupport'),decorationSupport=own(original,'sourceDecorationPaintSupport');
  if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||!Number.isSafeInteger(w*h*4)||own(clean,'w')!==w||own(clean,'h')!==h||!reviewedFixedBytes(a,true)||!reviewedFixedBytes(b,true)||a.length!==w*h*4||b.length!==a.length||a.buffer===b.buffer||typeof point!=='function'||typeof cleanPoint!=='function'||typeof current!=='function'||!Number.isSafeInteger(operatorCount)||operatorCount<1||operatorCount>6000)return null;
  if(!ownArray(scopes)||scopes.length<2||scopes.length>24||!scopes.every(shape)||!ownArray(protectedScopes)||protectedScopes.some(q=>!shape(q))||!ownArray(groups)||groups.length!==scopes.length||!ownArray(decorations)||decorations.length!==scopes.length||!ownArray(support)||support.length!==scopes.length)return null;
  if(groups.some((g,i)=>!ownArray(g)||!g.length||g.length>(recoveredDisplay===true?operatorCount:24)||g.some((n,j)=>!Number.isSafeInteger(n)||n<0||n>=operatorCount||j&&n<=g[j-1])||!ownArray(decorations[i])||!ownArray(support[i])||support[i].length!==g.length||support[i].some(q=>!shape(q)))||new Set(groups.flat()).size!==groups.flat().length||decorations.flat().some(n=>!Number.isSafeInteger(n)||n<0||n>=operatorCount||groups.flat().includes(n))||new Set(decorations.flat()).size!==decorations.flat().length)return null;
  const held=(reason,detail)=>{try{onRefusal?.(reason,detail);}catch{}return null;};
  // Whole-owner mode still requires an independently rendered joint
  // source update. It is NOT a license to treat the clean PDF as an
  // isolated row. Its exact owned decoration bounds must come from the
  // original renderer, one raw-matched recorded support per operator.
  const hasDecoration=decorations.some(g=>g.length);
  if(wholeOwner!==true&&wholeOwner!==false||partialOwner!==true&&partialOwner!==false||partialOwner&&!wholeOwner)return null;
  if(wholeOwner&&hasDecoration&&(!ownArray(decorationSupport)||decorationSupport.length!==scopes.length||decorationSupport.some((g,i)=>!ownArray(g)||g.length!==decorations[i].length||g.some(q=>!shape(q)))))return held('decoration');
  const paintSupport=wholeOwner&&hasDecoration?support.map((g,i)=>[...g,...decorationSupport[i]]):support;
  // No pixel copies, viewport callbacks, or live proof are needed to
  // reject an impossible cohort. This is rejection only; every candidate
  // still independently projects both actual viewports and checks full
  // original/clean bytes before any joint render can be admitted.
  if(!wholeOwner&&decorations.filter(g=>g.length===0).length<2)return held('decoration');
  const eligibleRows=(rows,blocked,paint)=>rows.map((_q,i)=>i).filter(i=>!decorations[i].length&&inside(rows[i],[0,0,w,h])&&paint[i].every(q=>inside(q,rows[i]))&&!rows.some((q,j)=>j!==i&&overlap(q,rows[i]))&&!blocked.some(q=>overlap(q,rows[i])));
  const fastSource=own(original,'viewportTransform'),fastClean=own(clean,'viewportTransform');
  if(!wholeOwner&&ownArray(fastSource)&&ownArray(fastClean)&&fastSource.length===6&&fastClean.length===6&&fastSource.every(Number.isFinite)&&fastClean.every(Number.isFinite)&&fastSource.every((v,i)=>v===fastClean[i])&&own(sourceGeometry,'transform')===fastSource&&own(cleanGeometry,'transform')===fastClean){
   const [m0,m1,m2,m3,m4,m5]=fastSource;
   if(m0*m3-m1*m2!==0){
    const projectFast=q=>{const xy=[[q[0],q[1]],[q[0],q[3]],[q[2],q[1]],[q[2],q[3]]].map(([x,y])=>[m0*x+m2*y+m4,m1*x+m3*y+m5]);
     return [Math.floor(Math.min(...xy.map(x=>x[0]))),Math.floor(Math.min(...xy.map(x=>x[1]))),Math.ceil(Math.max(...xy.map(x=>x[0]))),Math.ceil(Math.max(...xy.map(x=>x[1])))];};
    const quickRows=scopes.map(projectFast),quickBlocked=protectedScopes.map(projectFast),quickPaint=support.map(g=>g.map(projectFast));
    if(eligibleRows(quickRows,quickBlocked,quickPaint).length<2)return held('geometry');
   }
  }
  // Independent recorded original support is projected through both actual
  // viewports. Pixel-domain overlap (including fractional fringe) never
  // enters a cohort; the older independent per-line route remains available.
  const arrays=[scopes,protectedScopes,groups,decorations,support,...scopes,...protectedScopes,...groups,...decorations,...support,...support.flat(),...(wholeOwner&&hasDecoration?[decorationSupport,...decorationSupport,...decorationSupport.flat()]:[])];
  const snapshots=arrays.map(q=>({q,values:q.slice()})),geometryCurrent=()=>snapshots.every(({q,values})=>ownArray(q)&&q.length===values.length&&values.every((v,i)=>Object.is(own(q,String(i)),v)));
  const aa=copyReviewedFixedBytes(a,true),bb=copyReviewedFixedBytes(b,true);
  const all=[...scopes,...protectedScopes,...paintSupport.flat()],project=q=>{const corners=[[q[0],q[1]],[q[0],q[3]],[q[2],q[1]],[q[2],q[3]]],p=corners.map(v=>point(...v));if(p.some((x,i)=>!Array.isArray(x)||x.length!==2||!x.every(Number.isFinite)||!same(x,cleanPoint(...corners[i]))))throw Error('projection');
   return [Math.floor(Math.min(...p.map(x=>x[0]))),Math.floor(Math.min(...p.map(x=>x[1]))),Math.ceil(Math.max(...p.map(x=>x[0]))),Math.ceil(Math.max(...p.map(x=>x[1])))];};
  const projected=all.map(project),rows=projected.slice(0,scopes.length),blocked=projected.slice(scopes.length,scopes.length+protectedScopes.length),paint=paintSupport.map(g=>g.map(project));
  // Actual renderer-private affine views, when provided by the sole
  // retained source session, were independently projected above. Their
  // current closures bind actual viewport and frame identity continuously;
  // generic proof callers still reproject every bound at each checkpoint.
  const sourceTransform=own(original,'viewportTransform'),cleanTransform=own(clean,'viewportTransform'),affine=Array.isArray(sourceTransform)&&sourceTransform.length===6&&sourceTransform.every(Number.isFinite)&&Array.isArray(cleanTransform)&&same(sourceTransform,cleanTransform)&&sourceGeometry?.transform===sourceTransform&&cleanGeometry?.transform===cleanTransform&&sourceGeometry.current?.()===true&&cleanGeometry.current?.()===true;
  const transformStamp=affine?sourceTransform.slice():null;
  const projectionCurrent=()=>affine?own(original,'viewportTransform')===sourceTransform&&own(clean,'viewportTransform')===cleanTransform&&same(sourceTransform,transformStamp)&&same(cleanTransform,transformStamp)&&sourceGeometry.current()===true&&cleanGeometry.current()===true:all.every((q,i)=>same(project(q),projected[i]));
  let valid=true,joint=null;
  const fixed=()=>own(original,'w')===w&&own(original,'h')===h&&own(clean,'w')===w&&own(clean,'h')===h&&own(original,'pixels')===a&&own(clean,'pixels')===b&&own(original,'point')===point&&own(clean,'point')===cleanPoint&&own(original,'sourcePaintSupport')===support&&(!wholeOwner||!hasDecoration||own(original,'sourceDecorationPaintSupport')===decorationSupport)&&geometryCurrent()&&projectionCurrent()&&equal(a,aa)&&equal(b,bb);
  const live=()=>{try{return valid=valid&&fixed()&&current()===true&&fixed();}catch{return valid=false;}};
  if(!live())return null;
  let eligible=wholeOwner?rows.map((_q,i)=>i):eligibleRows(rows,blocked,paint);
  if(eligible.length<2)return held('geometry');
  const owner=new Int16Array(w*h);owner.fill(-1);
  // This rejection-only census allows overlapping *blank* conservative
  // rectangles but never a pixel claimed by two actual recorded owners.
  // The independently rendered joint must later equal the complete clean
  // frame byte-for-byte; no pixel can be taken from the proposed clean
  // frame without this distinct actual rendering witness.
  const changedByRow=rows.map(()=>[]);
  if(wholeOwner){
   const excluded=new Set();
   if(partialOwner){
    // Partial owner requires independently recorded selected paint support
    // disjoint from ALL other rows, not merely a unique clean delta. Rows
    // with an ambiguous support never contribute to the joint.
    for(const i of eligible)if(!inside(rows[i],[0,0,w,h])||paint[i].some(q=>paint.some((g,j)=>j!==i&&g.some(r=>overlap(q,r)))))excluded.add(i);
   }else if(rows.some(q=>!inside(q,[0,0,w,h])))return held('geometry','page');
   for(let cell=0;cell<owner.length;cell++){
    const k=cell*4;if(aa[k+3]!==255||bb[k+3]!==255)return held('geometry','opacity');if(pixel(aa,bb,k))continue;
    const x=cell%w,y=Math.floor(cell/w),candidates=eligible.filter(i=>paint[i].some(q=>has(q,x,y)));
    if(blocked.some(q=>has(q,x,y))){if(!partialOwner)return held('geometry','protected');for(const i of candidates)excluded.add(i);continue;}
    if(candidates.length!==1){if(!partialOwner||!candidates.length)return held('geometry',candidates.length?'ambiguous':'unowned');for(const i of candidates)excluded.add(i);continue;}
    const i=candidates[0];if(!has(rows[i],x,y)){if(!partialOwner)return held('geometry','outside-own');excluded.add(i);continue;}
    owner[cell]=i;changedByRow[i].push(cell);
   }
   if(partialOwner){eligible=eligible.filter(i=>!excluded.has(i)&&changedByRow[i].length>0);if(eligible.length<2)return null;
    // An omitted row may still need its old independent renderer. The
    // candidate has no authority outside its exact unique recorded paint.
    const selected=new Set(eligible);for(let cell=0;cell<owner.length;cell++)if(!selected.has(owner[cell]))owner[cell]=-1;
   }else if(changedByRow.some(q=>q.length===0))return held('geometry','blank');
  }else for(const i of eligible){const [l,t,r,bot]=rows[i];for(let y=t;y<bot;y++)for(let x=l;x<r;x++){const cell=y*w+x;if(owner[cell]!==-1)return null;owner[cell]=i;}}
  if(!live())return null;
  const selectedGroups=Object.freeze(eligible.map(i=>Object.freeze(groups[i].slice())));
  const admit=frame=>{
   try{
    const f=own(frame,'pixels'),fpoint=own(frame,'point');
    if(joint||!live()||own(frame,'w')!==w||own(frame,'h')!==h||!reviewedFixedBytes(f,true)||f.length!==a.length||f.buffer===a.buffer||f.buffer===b.buffer||typeof fpoint!=='function')return false;
    const raw=copyReviewedFixedBytes(f,true);
    if(all.some(q=>[[q[0],q[1]],[q[2],q[3]]].some(v=>!same(fpoint(...v),point(...v))))||own(frame,'pixels')!==f||!equal(f,raw)||!live())return false;
    if(wholeOwner){if(partialOwner){for(let c=0;c<owner.length;c++){const k=c*4;if(!pixel(raw,owner[c]<0?aa:bb,k))return false;}}else if(!equal(raw,bb))return false;if(!equal(f,raw)||!live())return false;joint=raw;return true;}
    const counts=new Uint32Array(rows.length);
    for(let c=0;c<owner.length;c++){const k=c*4,i=owner[c];if(raw[k+3]!==255)return false;
     if(i<0){if(!pixel(raw,aa,k))return false;continue;}
     if(!pixel(raw,bb,k))return false;
     if(!pixel(raw,aa,k)){if(!paint[i].some(q=>has(q,c%w,Math.floor(c/w))))return false;counts[i]++;}
    }
    if(eligible.some(i=>counts[i]===0)||!equal(f,raw)||!live())return false;
    joint=raw;return true;
   }catch{return false;}
  };
  const read=i=>{try{if(!joint||!eligible.includes(i)||!live())return null;const out=new Uint8ClampedArray(aa);if(wholeOwner){for(const cell of changedByRow[i]){const at=cell*4;out.set(joint.subarray(at,at+4),at);}}else{const [l,t,r,bot]=rows[i];for(let y=t;y<bot;y++){const at=(y*w+l)*4,end=(y*w+r)*4;out.set(joint.subarray(at,end),at);}}return live()?{w,h,pixels:out,point}:null;}catch{return null;}};
  return Object.freeze({indices:Object.freeze(eligible.slice()),groups:selectedGroups,wholeOwner,partialOwner,admit,read,current:live,sourceOnly:true,paintAuthority:false,saveVerified:false});
 }catch{return null;}
}
