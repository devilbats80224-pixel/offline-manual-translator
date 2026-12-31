// Keep the source content which is intentionally not replaced. The actual
// original bitmap is already mounted; there is no new PDF render, OCR, or
// translated-image pixel acceptance. Only disjoint original tiles may copy.
export function preserveUntranslatedSourceTiles({units,rows,rawItems,owners,physical,before,target,protectedBoxes,current}={}){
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
  const [x,y,r,t]=b;target.drawImage(before,x,y,r-x,t-y,x,y,r-x,t-y);outcome.restored++;
 };
 for(const row of rows){
  const u=units[row.rowId];if(!u||typeof u.orig!=='string'||!u.orig.trim()||row.source!==u.orig||u.tr!==u.orig)continue;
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
