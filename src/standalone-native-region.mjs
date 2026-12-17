// Screen coordinates come from the same unrotated direct preview that supplied
// both canvases. This never reconstructs pixels from OCR or a cached unrelated PDF.
const overlap=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
const contains=(a,b)=>a[0]<=b[0]&&a[1]<=b[1]&&a[2]>=b[2]&&a[3]>=b[3];
const valid=b=>Array.isArray(b)&&b.length===4&&b.every(Number.isFinite)&&b[2]>b[0]&&b[3]>b[1];
const intersect=(a,b)=>[Math.max(a[0],b[0]),Math.max(a[1],b[1]),Math.min(a[2],b[2]),Math.min(a[3],b[3])];
// disjoint right/left strips exclude rows already covered by top/bottom strips
const complement=(b,inside)=>[
 [b[0],b[1],b[2],inside[1]],[b[0],inside[3],b[2],b[3]],
 [b[0],inside[1],inside[0],inside[3]],[inside[2],inside[1],b[2],inside[3]],
].filter(valid);
const rectangleArea=b=>(b[2]-b[0])*(b[3]-b[1]);
export function planNativePreviewRegion(frame,box,readSourcePixels,readCanonicalPixels){
 if(!frame||!box)return {state:'unavailable'};
 const {width,height,rows,placements,protectedPaint=[]}=frame;
 if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||!Array.isArray(rows)||!Array.isArray(placements))return {state:'unavailable'};
 const crop=[Math.floor(box.x*width),Math.floor(box.y*height),Math.ceil((box.x+box.w)*width),Math.ceil((box.y+box.h)*height)];
 const page=[0,0,width,height];
 if(!valid(crop)||!contains(page,crop)||rows.some(row=>!row.boxes?.length||row.boxes.some(b=>!valid(b))))return {state:'unavailable'};
 // PDF text metrics include invisible ascent and descent margins. Do not count
 // a partly hit row when every hit fragment is proven opaque paper in the
 // original rendered page. Missing pixel evidence remains conservative.
 let budget=32_768;
 function hits(b){
  if(!overlap(crop,b))return false;
  if(contains(crop,b)||typeof readSourcePixels!=='function')return true;
  const x=Math.max(b[0],crop[0]),y=Math.max(b[1],crop[1]);
  const w=Math.min(b[2],crop[2])-x,h=Math.min(b[3],crop[3])-y;
  if(![x,y,w,h].every(Number.isSafeInteger)||w*h>budget)return true;
  budget-=w*h;
  try{
   const data=readSourcePixels(x,y,w,h)?.data;
   return !data||data.length!==w*h*4||data.some(v=>v!==255);
  }catch{return true;}
 }
 const matches=rows.filter(row=>row.boxes.some(hits));
 if(!matches.length)return {state:'no-native'};
 if(matches.length>12)return {state:'partial'};
 const crosses=matches.some(r=>r.boxes.some(b=>!contains(crop,b)));
 // Eligibility is limited to one unambiguous coordinate-bound row. No
 // percentage or proximity shortcut can admit a missing visible glyph.
 let fringeBudget=4096;
 function tinyComplement(b){
  if(!contains(page,b)||!overlap(crop,b)||!b.every(Number.isSafeInteger))return null;
  const i=intersect(b,crop);
  if(b.some((v,k)=>Math.abs(v-i[k])>3)||rectangleArea(i)<.8*rectangleArea(b))return null;
  return complement(b,i);
 }
 function proveRect(r,reader){
  if(typeof reader!=='function'||rectangleArea(r)>fringeBudget)return null;
  fringeBudget-=rectangleArea(r);
  try{
   const d=reader(r[0],r[1],r[2]-r[0],r[3]-r[1])?.data;
   return d&&d.length===rectangleArea(r)*4?d:null;
  }catch{return null;}
 }
 if(crosses){
  if(matches.length!==1||typeof readCanonicalPixels!=='function')return {state:'partial'};
  const row=matches[0];
  if(rows.filter(r=>r.rowId===row.rowId||r.source===row.source).length!==1)return {state:'partial'};
  for(const b of row.boxes){
   if(contains(crop,b))continue;
   const lost=tinyComplement(b);
   if(!lost?.length||lost.some(r=>protectedPaint.some(a=>!valid(a)||overlap(a,r))||!(proveRect(r,readSourcePixels)?.every(p=>p===255))))return {state:'partial'};
  }
 }
 const source=matches.map(r=>r.source).join('\n');
 const units=matches.map(({rowId,source})=>({rowId,source}));
 if(!source||source.length>1400)return {state:'partial'};
 const tiles=matches.map(row=>{
  const found=placements.filter(p=>p.rowId===row.rowId&&p.source===row.source);
  return found.length===1?found[0]:null;
 });
 if(tiles.some(p=>!p||!/\p{Script=Han}/u.test(p.translation)||!p.boxes?.length||
   p.boxes.some(b=>!valid(b)||!contains(page,b)||(!crosses&&!contains(crop,b)))))return {state:'native-unplaced',source,units};
 const boxes=tiles.flatMap(p=>p.boxes);
 const other=[...protectedPaint,...placements.filter(p=>!tiles.includes(p)).flatMap(p=>p.boxes)];
 if(boxes.some(b=>other.some(x=>!valid(x)||overlap(b,x))))return {state:'native-unplaced',source,units};
 const clipped=[];
 for(const b of boxes){
  if(contains(crop,b)){clipped.push(b);continue;}
  const omitted=tinyComplement(b);
  if(!omitted?.length||omitted.some(r=>{
   const a=proveRect(r,readSourcePixels),d=proveRect(r,readCanonicalPixels);
   return !a||!d||!a.every((value,i)=>value===d[i]);
  }))return {state:'native-unplaced',source,units};
  clipped.push(intersect(b,crop));
 }
 return {state:'placed',source,units,translation:tiles.map(p=>p.translation).join('\n'),boxes:clipped};
}

// Discovery only; no grant, fetch or reconstruction from selected/OCR text.
export function currentNativeRegionLookup(plan,page,units){
 if(!Number.isSafeInteger(page)||page<1||!Array.isArray(plan)||!Array.isArray(units))return [];
 const exact=s=>typeof s==='string'?s.normalize('NFC').replace(/ +/gu,' ').trim():null;
 return plan.filter(r=>r.section===page-1&&units.some(u=>u.rowId===r.unit&&exact(u.source)===r.text));
}

// Rebind visible tiles to canonical current-page outputs, not a separate model.
// Unresolved or missing rows remain distinct even if another row is available.
export function canonicalNativeRegionResult(entry,units){
 const results=(units??[]).map(({rowId,source})=>entry?.lines?.[rowId]===source&&
   !entry.unresolved?.[rowId]&&typeof entry.result?.[rowId]==='string'&&/\p{Script=Han}/u.test(entry.result[rowId])?entry.result[rowId]:null);
 return {complete:results.length>0&&results.every(r=>r!==null),results};
}
