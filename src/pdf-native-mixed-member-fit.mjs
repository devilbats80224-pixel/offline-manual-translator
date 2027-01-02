// Bounded typesetting for one independently reviewed native member, not a
// new translation or placement grant. Only break its exact target inside its
// existing ordered physical line scopes; never redistribute across members.
import {printedEngineeringLiteralRanges} from './operation-bindings.mjs';
import {exactSourceSHA256} from './bounded-source-sha.mjs';
const number=x=>typeof x==='number'&&Number.isFinite(x);
const han=/\p{Script=Han}/u,allowed=/^[\p{Script=Han}A-Za-z0-9 ()（）。，、；：®™.+/%°\-–—「」『』!?！？:,'"“”]$/u;
const rectangle=q=>Array.isArray(q)&&q.length===4&&q.every(number)&&q[0]<q[2]&&q[1]<q[3];
function atomBoundaries(text,spans){
 const prohibited=new Set(),protect=(a,b)=>{for(let i=a+1;i<b;i++)prohibited.add(i);};
 for(const s of spans)protect(s.start,s.end);
 for(const [a,b] of printedEngineeringLiteralRanges(text))protect(a,b);
 for(const m of text.matchAll(/[A-Za-z0-9][A-Za-z0-9._/%°-]*/gu))protect(m.index,m.index+m[0].length);
 return i=>i===text.length||!prohibited.has(i)&&!/^\s$/u.test(text[i-1]??'')&&!/^\s$/u.test(text[i]??'');
}
// `measure` must return actual glyph metrics in points at the requested
// size/style. The future worker uses its existing CJK canvas/font and glyph
// availability check; this helper can be tested without creating pixels.
export function fitMixedNativeMember({target,spans,scopes,placements,measure}={}){
 try{
  if(typeof target!=='string'||target.length<1||target.trim()!==target||!han.test(target)||Array.from(target).some(c=>c.length!==1||!allowed.test(c))||
     !Array.isArray(spans)||!spans.length||!Array.isArray(scopes)||scopes.length<1||!Array.isArray(placements)||placements.length!==scopes.length||typeof measure!=='function')return null;
  if(spans.some((s,i)=>!Number.isSafeInteger(s?.start)||!Number.isSafeInteger(s?.end)||s.start<0||s.end>target.length||s.start>=s.end||i>0&&s.start<spans[i-1].end||s.bold!==true||s.italic!==false))return null;
  if(scopes.some((q,i)=>!rectangle(q)||!placements[i]||![placements[i].x,placements[i].y,placements[i].size].every(number)||placements[i].size<=0||
    i>0&&q[3]>scopes[i-1][1]))return null;
  const canBreak=atomBoundaries(target,spans),styleAt=i=>spans.some(s=>i>=s.start&&i<s.end),top=Math.min(...placements.map(p=>p.size));
  // Use requested source geometry, not a global font floor or ceiling.
  // Preserve the existing quarter-point progression at normal scales; large
  // fonts contract proportionally and fractional fits remain measurable.
  // All trials use actual ordered glyph metrics and unchanged line fences.
  const smaller=points=>points>.25?points-Math.max(.25,points*.01):points/2;
  for(let points=top;points>0;points=smaller(points)){
   const cache=new Map(),glyphs=[];
   for(let i=0;i<target.length;i++){
    const c=target[i],bold=styleAt(i),key=String(bold)+c;
    if(!cache.has(key)){
     const m=measure(c,{bold,italic:false},points);
     if(!m||![m.width,m.left,m.right,m.ascent,m.descent].every(number)||m.width<=0)return null;
     cache.set(key,{...m,advance:Math.round(m.width/points*1000)});
    }
    glyphs.push({text:c,bold,italic:false,...cache.get(key)});
   }
   const line=(a,b,j)=>{
    if(b<=a||!han.test(target.slice(a,b)))return null;
    const q=scopes[j],p=placements[j],actual=glyphs.slice(a,b);let used=0,left=0,right=0,top=points*.9,bottom=points*.2;
    for(const g of actual){left=Math.min(left,used-g.left);right=Math.max(right,used+g.right);top=Math.max(top,g.ascent);bottom=Math.max(bottom,g.descent);used+=g.advance*points/1000;}
    right=Math.max(right,used);
    if(right-left>q[2]-q[0]||top+bottom>q[3]-q[1])return null;
    const x=Math.max(q[0]-left,Math.min(p.x+.75,q[2]-right)),y=Math.max(q[1]+bottom,Math.min(p.y,q[3]-top));let cursor=x;
    const out=[];
    for(const g of actual){
     if(cursor-g.left<q[0]||cursor+g.right>q[2]||y+g.ascent>q[3]||y-g.descent<q[1])return null;
     out.push({text:g.text,bold:g.bold,italic:false,x:cursor,advance:g.advance});cursor+=g.advance*points/1000;
    }
    if(cursor>q[2])return null;
    return {box:q.slice(),localized:target.slice(a,b),placement:{x,y,size:points},glyphs:out};
   };
   const visited=new Set();
   const partition=(start,j)=>{
    if(j===scopes.length)return start===target.length?[]:null;
    const key=start+':'+j;if(visited.has(key))return null;visited.add(key);
    const remaining=scopes.length-j-1;
    for(let end=target.length-remaining;end>start;end--){
     if(!canBreak(end)||(!remaining&&end!==target.length)||remaining&&end===target.length)continue;
     const next=line(start,end,j);if(!next)continue;
     const rest=partition(end,j+1);if(rest)return [next,...rest];
    }
    return null;
   };
   const lines=partition(0,0);
   if(lines&&lines.map(r=>r.localized).join('')===target)return {lines,size:points,sourceOnly:true,paintAuthority:false};
  }
  return null;
 }catch{return null;}
}

// The mixed invisible Type3 carrier uses a separate code for each distinct
// character/width pair. Audit the actual reopened string and its *ordered*
// per-occurrence advances, never a whitespace-normalized or merely contained
// search item. 0.08pt matches the existing PDF.js numeric transform tolerance
// and is additionally bounded by the actual smallest allowed glyph scale.
export const mixedCarrierReadbackTolerance=.08;
export function mixedCarrierLineReceipt(line){
 try{
  const {localized,glyphs,placement,box}=line??{}, {x,y,size}=placement??{};
  if(typeof localized!=='string'||!localized.length||!Array.isArray(glyphs)||glyphs.length!==localized.length||!rectangle(box)||![x,y,size].every(number)||size<=0||y-size*.2<box[1]||y+size*.9>box[3]||x<box[0])return null;
  let units=0;
  for(const [i,g] of glyphs.entries()){
   if(g?.text!==localized[i]||typeof g.bold!=='boolean'||g.italic!==false||!Number.isSafeInteger(g.advance)||g.advance<0||!number(g.x)||Math.abs(g.x-(x+units*size/1000))>1e-6)return null;
   units+=g.advance;
  }
  const width=units*size/1000;if(!number(width)||width<=0||x+width>box[2])return null;
  const targetSHA=exactSourceSHA256(localized);return targetSHA?{targetSHA,width}:null;
 }catch{return null;}
}
export function exactMixedCarrierReadback(item,line){
 try{
  const expected=mixedCarrierLineReceipt(line),[text,tr,w,h]=item??[],{x,y,size}=line?.placement??{},e=Math.min(mixedCarrierReadbackTolerance,size*.0275);
  return !!expected&&text===line.localized&&Array.isArray(tr)&&tr.length===6&&tr.every(number)&&[w,h].every(number)&&w>0&&h>0&&
   [size,0,0,size,x,y].every((v,i)=>Math.abs(tr[i]-v)<=e)&&Math.abs(w-expected.width)<=e&&
   tr[4]>=line.box[0]-e&&tr[4]+w<=line.box[2]+e&&tr[5]-size*.2>=line.box[1]-e&&tr[5]+size*.9<=line.box[3]+e;
 }catch{return false;}
}
