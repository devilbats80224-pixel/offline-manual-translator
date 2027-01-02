// A target can wrap, resize, or move to available local whitespace. A native
// searchable text carrier must have actual nonzero glyph area on its page;
// this does not assert that the text alone proves a mounted visual frame.
export function nativeVisibleReading(items,target,view){
 const norm=s=>String(s??'').normalize('NFC').replace(/\s/gu,'');
 if(!Array.isArray(items)||!Array.isArray(view)||view.length!==4||!view.every(Number.isFinite)||typeof target!=='string'||!norm(target))return 0;
 const text=items.map(i=>{
  if(!norm(i?.str))return '';
  const t=i?.transform;if(!Array.isArray(t)||t.length!==6||!t.every(Number.isFinite)||!Number.isFinite(i.width)||!Number.isFinite(i.height)||i.width<=0||i.height<=0)return '\u0000';
  const [a,b,c,d,x,y]=t;if(a*d-b*c===0)return '\u0000';
  // Page inclusion of actual text baseline and advance/bounding direction;
  // no required previous source coordinates, width, font floor or zoom.
  const nx=Math.hypot(a,b),ny=Math.hypot(c,d),dx=a/nx*i.width,dy=b/nx*i.width,hx=c/ny*i.height,hy=d/ny*i.height;
  const corners=[[x,y],[x+dx,y+dy],[x+hx,y+hy],[x+dx+hx,y+dy+hy]],l=Math.min(...corners.map(q=>q[0])),r=Math.max(...corners.map(q=>q[0])),bot=Math.min(...corners.map(q=>q[1])),top=Math.max(...corners.map(q=>q[1]));
  return r>view[0]&&l<view[2]&&top>view[1]&&bot<view[3]?norm(i.str):'\u0000';
 }).join('');
 return text.split(norm(target)).length-1;
}

// Exact approved whole source members must be replaced with their exact
// visible targets once. Real original/page/preview identity and original
// resource preservation are checked by the caller, not by this predicate.
export function exactCurrentNativeMemberReplacement(items,rows,view){
 return Array.isArray(rows)&&rows.length>0&&rows.every(r=>typeof r?.original==='string'&&typeof r?.localized==='string'&&r.original!==r.localized&&nativeVisibleReading(items,r.localized,view)===1&&nativeVisibleReading(items,r.original,view)===0);
}
