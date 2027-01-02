// A physically separated outline number can belong to its same-baseline
// authored heading/body. Only an independently printed parent/child
// hierarchy proves this role. Do not retain table cells, footer indices,
// model numbers, menu items, or stand-alone values by numeric shape.
const numeric=/^[1-9]\d{0,2}(?:\.\d{1,3}){0,4}$/u;
const upright=r=>r?.dir==='ltr'&&Array.isArray(r.transform)&&r.transform.length===6&&r.transform.every(Number.isFinite)&&r.transform[0]>0&&r.transform[3]>0&&r.transform[1]===0&&r.transform[2]===0&&Number.isFinite(r.width)&&r.width>0&&typeof r.fontName==='string'&&r.fontName;
const sameFace=(a,b)=>upright(a)&&upright(b)&&a.fontName===b.fontName&&a.transform.slice(0,4).every((v,i)=>v===b.transform[i])&&Math.abs(a.transform[5]-b.transform[5])<.025;
const near=(a,b)=>Math.abs(a-b)<.025;
// Same exact native tab geometry uses the existing PDF authored-run
// endpoint arithmetic resolution (.16pt), not glyph/pixel tolerance.
const tabEnd=(a,b)=>Math.abs(a-b)<=.16;
function candidate(raw,i,verifiedPeerContext=false){
 const n=raw[i];if(!upright(n)||!numeric.test(n.str)||n.hasEOL||!Number.isFinite(n.height)||n.height<=0)return null;
 let j=i+1,x=n.transform[4]+n.width;
 for(;j<raw.length;j++){
  const q=raw[j];if(typeof q?.str!=='string'||!q.str.trim()){
   if(!q||!/^\s+$/u.test(q.str)||q.hasEOL||!sameFace(n,q)||!tabEnd(q.transform[4],x))return null;
   x=q.transform[4]+q.width;continue;
  }break;
 }
 const text=raw[j];if(j===i+1||!sameFace(n,text)||!tabEnd(x,text.transform[4])||!/[A-Za-z]/u.test(text.str))return null;
 const gap=text.transform[4]-n.transform[4]-n.width;
 // The normal same-line path already handles narrow spacing; these are
 // explicit hanging outline tabs with genuine whitespace run custody.
 if(gap<Math.max(11,n.height*(verifiedPeerContext?1:1.5))||gap>n.height*3.5)return null;
 return {index:i,body:j,n,text,number:n.str};
}
export function nativeAuthoredOutlinePrefixes(raw){
 try{
  if(!Array.isArray(raw)||raw.length>20000)return new Map();
  const candidates=raw.flatMap((_,i)=>{const c=candidate(raw,i);return c?[c]:[]}),out=new Map();
  // Subsections use the same original hanging tab as a chapter, but
  // often a bold heading followed by a regular-font, indented child of
  // identical height. The printed .1 child, not the target layout, proves
  // the source number belongs to the heading. Ordinary table values have
  // no such exact hierarchy.
  for(const parent of candidates){
   if(!parent.number.includes('.')||!/[A-Za-z]/u.test(parent.text.str))continue;
   let j=parent.body+1;while(j<raw.length&&typeof raw[j]?.str==='string'&&!raw[j].str.trim())j++;
   const child=raw[j];
   if(!upright(child)||child.str!==parent.number+'.1'||child.fontName===parent.n.fontName||
      !tabEnd(parent.text.transform[4],child.transform[4])||child.transform[5]>=parent.n.transform[5])continue;
   out.set(parent.body,parent.index);
  }
  // Explicit adjacent scope restrictions numbered under one real authored
  // chapter can have the same bold face as the chapter. Confirm both
  // sequential peers, indentation, and the independently printed heading.
  const peerCandidates=raw.flatMap((_,i)=>{const c=candidate(raw,i,true);return c?[c]:[]});
  for(const [i,a] of peerCandidates.entries()){
   const b=peerCandidates[i+1],m=a.number.match(/^(\d+)\.1$/u);
   if(!m||!b||b.number!==m[1]+'.2'||a.n.fontName!==b.n.fontName||!near(a.n.transform[4],b.n.transform[4])||!near(a.text.transform[4],b.text.transform[4])||b.n.transform[5]>=a.n.transform[5]||b.n.transform[5]-a.n.transform[5]<-a.n.height*4||!/^No\b/iu.test(a.text.str)||!/^No\b/iu.test(b.text.str)||raw.slice(a.body+1,b.index).some(r=>typeof r?.str!=='string'||r.str.trim()))continue;
   let k=a.index-1;while(k>=0&&typeof raw[k]?.str==='string'&&!raw[k].str.trim())k--;
   const heading=raw[k],space=raw[k-1],chapter=raw[k-2];
   if(!upright(chapter)||!upright(heading)||chapter.fontName!==heading.fontName||!near(chapter.transform[5],heading.transform[5])||!sameFace(chapter,space)||chapter.str!==m[1]||!/^APPROPRIATE USES OF THE TOOL$/iu.test(heading.str)||!/^\s+$/u.test(space.str)||!tabEnd(chapter.transform[4]+chapter.width,space.transform[4])||!tabEnd(space.transform[4]+space.width,heading.transform[4])||chapter.transform[4]>=a.n.transform[4]||heading.transform[4]>=a.n.transform[4]||chapter.transform[5]<=a.n.transform[5]||chapter.transform[5]-a.n.transform[5]>chapter.height*4)continue;
   out.set(a.body,a.index);out.set(b.body,b.index);
  }
  for(const [i,parent] of candidates.entries()){
   const child=candidates[i+1];
   if(!child||!/^[1-9]\d{0,2}$/u.test(parent.number)||child.number!==parent.number+'.1'||!/^\p{Lu}[A-Z\s-]{8,}$/u.test(parent.text.str)||parent.text.str.trim().split(/\s+/u).length<3||!/^\p{Lu}[a-z].{20,}$/u.test(child.text.str)||parent.text.hasEOL||
      parent.n.height<=child.n.height||parent.n.fontName!==child.n.fontName||
      !near(parent.text.transform[4],child.n.transform[4])||child.n.transform[5]>=parent.n.transform[5]||parent.n.transform[5]-child.n.transform[5]>parent.n.height*3||
      raw.slice(parent.body+1,child.index).some(r=>typeof r?.str!=='string'||r.str.trim()))continue;
   // Previous adjacent actual numbered body must end the preceding
   // chapter, not an arbitrary number in a different table/column.
   let preceding=null;
   for(let z=parent.index-1;z>=Math.max(0,parent.index-12);z--){const r=raw[z];if(typeof r?.str==='string'&&numeric.test(r.str)){preceding=r;break;}}
   if(!preceding||!upright(preceding)||!preceding.str.startsWith(String(Number(parent.number)-1)+'.')||preceding.transform[4]<=parent.n.transform[4]||preceding.transform[5]<=parent.n.transform[5]||
      preceding.transform[5]-parent.n.transform[5]>parent.n.height*4)continue;
   out.set(parent.body,parent.index);out.set(child.body,child.index);
  }
  return out;
 }catch{return new Map();}
}

// An admitted hanging outline body ends with a comparison whose actual
// next same authored body column begins the printed quantity. Preserve
// that full clause even if the line is wider than the preceding English
// row; other numbered/table/foreign lines receive no new group role.
export function isNativeOutlineMeasuredContinuation(previous,next){
 try{
  const first=previous?.boxes?.[0],marker=first?.styleRuns?.[0],body=first?.styleRuns?.[1],following=next?.styleRuns?.[0];
  if(previous?.boxes?.length!==1||!marker||!body||!following||!/^\d+(?:\.\d+)+$/u.test(marker.text)||
     !/\b(?:greater than|less than|at least|at most|no more than|no less than)\s*$/iu.test(previous.text??'')||
     !/^\d+(?:\.\d+)?\s*(?:um|µm|nm|mm|cm|mV|V|mA|A|Pa|kPa|sccm|%)(?=[,;.]|\s)/u.test(next.text??'')||
     body.fontName!==following.fontName||!near(body.x,following.x)||!near(first.h,next.h)||first.noOverlay||next.noOverlay)return false;
  const dy=first.y-next.y;
  return dy>=first.h*.78&&dy<=first.h*1.5&&next.x===following.x&&next.w>first.h*4;
 }catch{return false;}
}
