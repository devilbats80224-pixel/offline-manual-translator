import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {printedLiteralPolicy} from './printed-literal-policy.mjs';
const preservedIdentifier=source=>{const r=printedLiteralPolicy(source);return r.preserve&&['part-number-form','standalone-structured-identifier'].includes(r.role);};
function exactRetainedIdentifier({unit,row,sourceOwner,body,current}){
 const source=unit?.orig,i=row?.rowId;
 return preservedIdentifier(source)&&unit.tr==null&&unit.text===source&&Number.isSafeInteger(i)&&i>=0&&row.source===source&&sourceOwner?.role==='native-extraction-source-items-only'&&sourceOwner.sourceSHA===sha(source)&&sourceOwner.indices?.length>0&&body?.lines?.[i]===source&&body.result?.[i]===source&&body.unresolved?.[i]===false&&current?.()===true;
}
// Keep the source content which is intentionally not replaced. The actual
// original bitmap is already mounted; there is no new PDF render, OCR, or
// translated-image pixel acceptance. Only disjoint original tiles may copy.
export function preserveUntranslatedSourceTiles({units,rows,rawItems,owners,physical,before,target,protectedBoxes,current,body,retainedReadingCurrent}={}){
 const outcome={restored:0,held:0};
 if(!current?.()||!before||!target?.canvas||before.width!==target.canvas.width||before.height!==target.canvas.height||
    !Array.isArray(units)||!Array.isArray(rows)||!Array.isArray(protectedBoxes))return outcome;
 const W=before.width,H=before.height;
 const box=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3]?[
  Math.max(0,Math.floor(q[0])),Math.max(0,Math.floor(q[1])),Math.min(W,Math.ceil(q[2])),Math.min(H,Math.ceil(q[3]))]:null;
 const overlap=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
 const forbidden=protectedBoxes.map(box).filter(Boolean),seen=new Set();
 const restore=q=>{
  const b=box(q);if(!b||b[0]>=b[2]||b[1]>=b[3]||!current())return;
  const k=b.join(',');if(seen.has(k))return;seen.add(k);
  if(forbidden.some(r=>overlap(b,r))){outcome.held++;return;}
  const [x,y,r,t]=b;
  // If the exact source is already visible, avoid writing that tile again.
  // Restoration is only necessary for a changed, independently disjoint
  // original tile; no new native render is requested.
  try{const a=before.getContext?.('2d')?.getImageData(x,y,r-x,t-y).data,c=target.getImageData?.(x,y,r-x,t-y).data;if(a&&c&&a.length===c.length&&a.every((v,i)=>v===c[i]))return;}catch{}
  target.drawImage(before,x,y,r-x,t-y,x,y,r-x,t-y);outcome.restored++;
 };
 for(const row of rows){
  const u=units[row.rowId];if(!u||typeof u.orig!=='string'||!u.orig.trim()||row.source!==u.orig||u.tr!==u.orig&&!exactRetainedIdentifier({unit:u,row,sourceOwner:owners?.rows?.[row.rowId],body,current:()=>retainedReadingCurrent?.(row.rowId,u,owners?.rows?.[row.rowId])===true}))continue;
  for(const q of row.boxes??[])restore(q);
 }
 // A physically separated section number is a source literal, not a word
 // to translate. Only an unbound numeric item immediately to the left of
 // one actual translated heading on the same source baseline can qualify.
 if(!Array.isArray(rawItems)||!Array.isArray(owners?.rows)||typeof physical!=='function'||owners.rows.length!==units.length||
    Number.isSafeInteger(owners.itemCount)&&owners.itemCount!==rawItems.length||owners.rows.some(r=>!r||!Array.isArray(r.indices)))return outcome;
 const bound=new Set(owners.rows.flatMap(r=>r.indices));
 for(const [i,raw] of rawItems.entries()){
  if(bound.has(i)||typeof raw?.str!=='string'||!/^\d+(?:\.\d+){1,3}$/u.test(raw.str.trim())||
     !Array.isArray(raw.transform)||raw.transform.length!==6||!raw.transform.every(Number.isFinite)||
     !Number.isFinite(raw.width)||raw.width<=0||!Number.isFinite(raw.height)||raw.height<=0||
     Math.abs(raw.transform[1])>.2||raw.transform[0]<=0)continue;
  const x=raw.transform[4],y=raw.transform[5],h=raw.height,w=raw.width;
  const matches=units.filter(u=>typeof u?.tr==='string'&&u.tr!==u.orig&&u.orig&&!/^\d/u.test(u.orig.trim())&&u.boxes?.length===1&&
    u.boxes[0].x>=x+w&&Math.abs(u.boxes[0].y-y)<=Math.min(h,u.boxes[0].h)*.35&&
    Math.max(h,u.boxes[0].h)/Math.min(h,u.boxes[0].h)<=2);
  if(matches.length!==1)continue;
  restore(physical([x,y-h*.22,x+w,y+h]));
 }
 return outcome;
}

// The already retained original native identifier has a placement, even
// though no translated glyphs were generated. Prove actual mounted source
// ink and exact unchanged target crop; no copy/draw or new rendering here.
// A literal with lost or overwritten ink remains a placement hold.
export function captureCurrentPreservedLiteralPlacement({unit,row,sourceOwner,before,target,body,current,retainedReadingCurrent,onRefusal}={}){
 const hold=reason=>{try{onRefusal?.(reason);}catch{}return null;};
 try{
  const ordinal=row?.rowId,source=unit?.orig;
  if(!preservedIdentifier(source))return null;
  const owner=()=>current?.()===true&&Number.isSafeInteger(ordinal)&&ordinal>=0&&unit?.orig===source&&unit.text===source&&row.source===source&&sourceOwner?.role==='native-extraction-source-items-only'&&sourceOwner.sourceSHA===sha(source)&&sourceOwner.indices?.length>0;
  // A normal retained draft deliberately does not schedule a replacement for
  // an unchanged literal. Admit that no-op only from the exact current resolved
  // retained reading, not an unresolved null translation or a private override.
  const reading=()=>body?.lines?.[ordinal]===source&&body.result?.[ordinal]===source&&body.unresolved?.[ordinal]!==true&&(unit.tr===source||exactRetainedIdentifier({unit,row,sourceOwner,body,current:retainedReadingCurrent}));
  const canvas=()=>before?.width===target?.canvas?.width&&before?.height===target?.canvas?.height;
  const base=()=>owner()&&reading()&&canvas();
  if(!owner())return hold('owner-current');
  if(!reading())return hold('reading-current');
  if(!canvas()||!Array.isArray(row.boxes)||!row.boxes.length)return hold('geometry');
  const input=before.getContext('2d'),rects=row.boxes.map(q=>{if(!Array.isArray(q)||q.length!==4||!q.every(Number.isFinite)||q[0]<0||q[1]<0||q[2]>before.width||q[3]>before.height||q[0]>=q[2]||q[1]>=q[3])return null;return Object.freeze([Math.floor(q[0]),Math.floor(q[1]),Math.ceil(q[2]),Math.ceil(q[3])]);});
  if(rects.some(q=>!q))return hold('geometry');
  const take=(ctx,q)=>ctx.getImageData(q[0],q[1],q[2]-q[0],q[3]-q[1]).data;
  const expected=rects.map(q=>take(input,q)),equal=(a,b)=>a.length===b.length&&a.every((n,i)=>n===b[i]);
  // There must be real visible nonuniform source ink, not a blank rectangle
  // with metadata claiming a literal, and every original alpha must be opaque.
  if(expected.some(a=>!(a instanceof Uint8ClampedArray)||!a.length||a.some((n,i)=>i%4===3&&n!==255)||!a.some((n,i)=>i%4!==3&&n!==a[i%4])))return hold('source-ink');
  const stamp=JSON.stringify(row.boxes);let valid=true;
  const live=()=>{try{return valid=valid&&base()&&JSON.stringify(row.boxes)===stamp&&rects.every((q,i)=>equal(expected[i],take(input,q))&&equal(expected[i],take(target,q)));}catch{return valid=false;}};
  return live()?Object.freeze({rowId:ordinal,source,translation:source,boxes:Object.freeze(rects),sourceOnly:true,paintAuthority:false,saveAuthority:false,current:live}):hold('host-current');
 }catch{return hold('exception');}
}


// An unchanged, explicitly resolved original identifier is already visible
// in the current source plane. Reserve its real source geometry before
// target paint, not a late competing copy over translated neighboring ink.
export function reserveCurrentPreservedLiteralPlacements({units,rows,owners,body,before,target,current,ownerCurrent,retainedReadingCurrent,onRefusal}={}){
 try{
  if(!Array.isArray(units)||!Array.isArray(rows)||!Array.isArray(owners?.rows)||typeof ownerCurrent!=='function'||!current?.())return [];
  return rows.flatMap(row=>{
   const i=row.rowId,unit=units[i],sourceOwner=owners.rows[i];
   const proof=captureCurrentPreservedLiteralPlacement({unit,row,sourceOwner,body,before,target,current:()=>current()&&ownerCurrent(i,unit,sourceOwner)===true,retainedReadingCurrent:()=>retainedReadingCurrent?.(i,unit,sourceOwner)===true,onRefusal:reason=>onRefusal?.(i,reason)});
   return proof?.current()?[proof]:[];
  });
 }catch{return [];}
}


// Literal physical current is per source owner. A failed early reservation
// cannot poison unrelated body transactions or withdraw their real evidence.
export function reconcileCurrentLiteralPlacementReservations({reservations,placements,protectedPaint,onHeld}={}){
 const held=[];if(![reservations,placements,protectedPaint].every(Array.isArray))return held;
 for(let i=reservations.length-1;i>=0;i--){
  const r=reservations[i];let ok=false;try{ok=r?.proof.current()===true&&placements.includes(r.placement);}catch{}
  if(ok)continue;
  const n=placements.indexOf(r?.placement);if(n>=0)placements.splice(n,1);
  for(const scope of r?.protectedScopes??[]){const k=protectedPaint.indexOf(scope);if(k>=0)protectedPaint.splice(k,1);}
  reservations.splice(i,1);if(Number.isSafeInteger(r?.proof?.rowId)){held.push(r.proof.rowId);try{onHeld?.(r.proof.rowId);}catch{}}
 }
 return held.reverse();
}
