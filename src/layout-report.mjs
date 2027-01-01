import {printedAbrasiveGradeSpans} from './printed-abrasive-grade.mjs';
import {printedEngineeringLiteralRanges} from './operation-bindings.mjs';
import {countedBomReadingPair} from './pdf-legacy-counted-bom.mjs';
const plainPdfAtoms=text=>text.match(/[A-Za-z0-9_.·-]+|[^A-Za-z0-9_.·-]/gu)??[];

// Treat complete printed value+unit ranges as layout atoms, without rewriting a
// single character. Emphasis can change paint style inside an atom, never its
// break position. Keep explicit line breaks and SKU suffixes out of the rule.
export function pdfWrapAtoms(text,styleTargets=[]){
 const protectedRanges=[...printedEngineeringLiteralRanges(text),...printedAbrasiveGradeSpans(text).map(g=>[g.start,g.end])].filter(([start,end])=>
  !/[\r\n\u2028\u2029]/u.test(text.slice(start,end))&&!/[A-Za-z0-9][_/.-]$/u.test(text.slice(Math.max(0,start-2),start)));
 for(const target of new Set(styleTargets)){
  if(!target)continue;
  for(let index=text.indexOf(target);index!==-1;index=text.indexOf(target,index+target.length))
   protectedRanges.push([index,index+target.length]);
 }
 if(!protectedRanges.length)return plainPdfAtoms(text);
 const union=[];
 for(const range of protectedRanges.sort((a,b)=>a[0]-b[0]||b[1]-a[1])){
  const previous=union.at(-1);
  if(previous&&range[0]<previous[1])previous[1]=Math.max(previous[1],range[1]);
  else union.push(range);
 }
 const atoms=[];let start=0;
 for(const [left,right] of union){
  atoms.push(...plainPdfAtoms(text.slice(start,left)),text.slice(left,right));start=right;
 }
 return atoms.concat(plainPdfAtoms(text.slice(start)));
}
// The source typography candidates are preferences, never an acceptance
// limit. Search the actual measured fit when preferred geometry is exhausted.
export function fitLargestMeasuredRatio(attempt,{preferredOnly=false,preferred=[1,.93,.86,.79,.72,.65]}={}){
 for(const ratio of preferred){const fit=attempt(ratio);if(fit)return fit;}
 if(preferredOnly)return null;
 let lo=0,hi=preferred.at(-1),best=null;
 // Bisect floating-point measurement precision; no imposed font ratio,
 // point size or pixel dimensions. A zero-sized glyph is not a fit.
 while(hi-lo>Number.EPSILON*Math.max(1,hi)*8){
  const ratio=(lo+hi)/2;if(!(ratio>lo&&ratio<hi))break;
  const fit=attempt(ratio);
  if(fit){best=fit;lo=ratio;}else hi=ratio;
 }
 return best;
}
// Explicit authored field/paragraph breaks are boundaries, not paintable
// glyphs. Preserve every supplied atom inside its line and the exact hard
// break order. An empty or edge-spaced hard line is not an independently
// proved original native text owner for this strict reviewed route.
export function pdfHardLineAtomGroups(atoms){
 if(!Array.isArray(atoms)||!atoms.length||atoms.some(a=>typeof a!=='string'||!a))return null;
 const groups=[[]];
 for(let i=0;i<atoms.length;i++){
  const a=atoms[i];
  if(a==='\r'||a==='\n'||a==='\r\n'){
   if(a==='\r'&&atoms[i+1]==='\n')i++;
   groups.push([]);continue;
  }
  if(/[\r\n]/u.test(a))return null;
  groups.at(-1).push(a);
 }
 if(groups.length>1&&groups.some(g=>{const text=g.join('');return !text||text.trim()!==text;}))return null;
 return groups;
}

// Preserve supplied source anchors and indivisible printed values. The
// caller still must prove safe placement and the actual visible ink.
export function fitPdfRows({boxes,glyphs,scale,measureFor,absoluteSize=null,preferredOnly=false,hardLineBreaks=false}){
 if(!boxes.length||!Number.isFinite(scale)||scale<=0||boxes.some(b=>![b.x,b.y,b.w,b.h].every(Number.isFinite)||b.w*scale<=.6||b.h<=0))return null;
 const absolute=Number.isFinite(absoluteSize),groups=hardLineBreaks?pdfHardLineAtomGroups(glyphs):[glyphs];
 if(!groups)return null;
 const attempt=ratio=>{
  const draw=[];let at=0,group=0;
  for(const box of boxes){
   const size=absolute?absoluteSize:box.h*ratio,max=box.w*scale-.6;
   if(!Number.isFinite(size)||size<=0||!Number.isFinite(max))return null;
   const measure=measureFor(box,size);let line='';const atoms=groups[group];
   if(atoms){
    while(at<atoms.length&&measure(line+atoms[at])<=max)line+=atoms[at++];
    if(at===atoms.length){group++;at=0;}
   }
   if(line.trim()&&!(measure(line.trim())>0))return null;
   draw.push({box,s:line.trim(),size});
  }
  return group===groups.length?{draw,ratio}:null;
 };
 return absolute?attempt(absoluteSize/Math.min(...boxes.map(b=>b.h))):fitLargestMeasuredRatio(attempt,{preferredOnly});
}

// The PDF exporter passes the actual glyph-width measurement from its canvas.
export function estimatedLines(glyphs, width, measure){
  if(!glyphs.length)return 0;
  if(width<=0)return null;
  let count=1,line='';
  for(const glyph of glyphs){
    if(!line&&!glyph.trim())continue;
    if(measure(line+glyph)<=width){line+=glyph;continue;}
    if(measure(glyph)>width)return null;
    count++;line=glyph.trimStart();
  }
  return count;
}
const spans=x=>x.split(/\r\n|\r|\n/u);
const columnUnits=x=>Array.from(x).reduce((n,ch)=>n+(/[^\x00-\xff]/u.test(ch)?2:1),0);
export function officeReflowRisk(source,translation){
  const a=spans(source),b=spans(translation);
  const longest=lines=>lines.reduce((width,line)=>Math.max(width,columnUnits(line)),0);
  const from=longest(a),to=longest(b);
  if(b.length>a.length || (to-from>=4 && to>=from*1.15)){
    // This is only a risk indicator. Microsoft Office chooses fonts, kerning and actual line breaks.
    return {sourceLines:a.length,translatedExplicitLines:b.length,sourceWidthUnits:from,translatedWidthUnits:to};
  }
  return null;
}

// Same-list typography is a source-geometric concern: only consecutive
// counted SKU rows of one aligned column share a readable visual point size.
// Different headings, lists, slopes or unknown identifiers remain independent.
export function contiguousUniformBomGroups(units){
 const groups=[],parse=u=>{
  const b=u?.boxes?.[0],pair=countedBomReadingPair(u?.orig,u?.tr,b);
  return pair&&u.boxes.length===1&&!b.noOverlay&&[b.x,b.y,b.w,b.h].every(Number.isFinite)&&b.h>=8?{unit:u,box:b}:null;
 };
 // A single genuine counted owner is also a complete typography cohort.
 // Source/SKU ownership and protected ink are verified by the painter.
 let group=[];const close=()=>{if(group.length)groups.push(group);group=[];};
 for(const u of units){const r=parse(u),last=group.at(-1);if(!r){close();continue;}
  if(last&&(Math.abs(r.box.x-last.box.x)>1.5||last.box.y-r.box.y<Math.min(r.box.h,last.box.h)*.75||last.box.y-r.box.y>Math.max(r.box.h,last.box.h)*1.6||Math.abs(r.box.h-last.box.h)>2))close();group.push(r);
 }close();return groups;
}
export function uniformBomGroupFit(rows,measure){
 if(!rows?.length||rows.some(r=>!r.boxes?.length||r.boxes.length!==1))return null;
 const base=Math.min(...rows.map(r=>r.boxes[0].h));
 return fitLargestMeasuredRatio(ratio=>{
  const size=base*ratio;if(!Number.isFinite(size)||size<=0)return null;
  const choices=rows.map(r=>[r.full,r.compact].filter(Boolean).find(t=>{const w=measure(t,size,r);return w>0&&w<=r.boxes[0].w;}));
  return choices.every(Boolean)?{size,rows:rows.map((r,i)=>({...r,text:choices[i]}))}:null;
 },{preferred:[1,.96,.92,.88,.84]});
}
