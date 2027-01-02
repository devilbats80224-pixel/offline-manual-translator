import {readAdaptiveTransparentTargetCoverage} from './pdf-native-display-replacement.mjs';
// Adaptive paragraph geometry: source omission is independent of target reflow.
// A fit is never a paint authorization. Preview and Save must reprove actual
// strokes and source removal against independently rendered frames.
import {pdfWrapAtoms} from './layout-report.mjs';
import {geometryFitSizes} from './geometry-fit-sizes.mjs';
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
import {readRecoveredAuthoredInkPolicy,recoveredAuthoredTargetRunsCurrent} from './pdf-adaptive-paragraph-style.mjs';
import {reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes} from './native-reviewed-fixed-bytes.mjs';
import {recoveredOpticalSourceRowsCurrent} from './native-recovered-overlap-optical.mjs';
import {adaptivePreviewMeasuredSourceMatches,ordinaryUniformAuthoredSourceMatches} from './native-ordinary-primary-adaptive-source.mjs';
const typed=Object.getPrototypeOf(Uint8Array.prototype),get=k=>Object.getOwnPropertyDescriptor(typed,k).get;
const bufferGet=get('buffer'),lengthGet=get('length'),offsetGet=get('byteOffset'),byteLengthGet=get('byteLength');
const ownData=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
const clampedView=p=>reviewedFixedBytes(p,true)?new Uint8Array(bufferGet.call(p),offsetGet.call(p),byteLengthGet.call(p)):null;
const equalClamped=(p,q)=>{const a=clampedView(p),b=clampedView(q);return Boolean(a&&b&&equalReviewedFixedBytes(a,b));};
const clampedCopy=p=>{const b=copyReviewedFixedBytes(p,true);return new Uint8ClampedArray(bufferGet.call(b));};
const finite=n=>typeof n==='number'&&Number.isFinite(n);
const rect=q=>Array.isArray(q)&&q.length===4&&q.every(finite)&&q[0]<q[2]&&q[1]<q[3];
const inside=(a,b)=>a[0]>=b[0]&&a[1]>=b[1]&&a[2]<=b[2]&&a[3]<=b[3];
const intersection=(a,b)=>[Math.max(a[0],b[0]),Math.max(a[1],b[1]),Math.min(a[2],b[2]),Math.min(a[3],b[3])];
const cut=(a,b)=>{const i=intersection(a,b);return !rect(i)?[a]:[[a[0],a[1],i[0],a[3]],[i[2],a[1],a[2],a[3]],[i[0],a[1],i[2],i[1]],[i[0],i[3],i[2],a[3]]].filter(rect);};
const overlap=(a,b)=>rect(intersection(a,b));
const unowned=(q,owners)=>owners.reduce((pieces,r)=>pieces.flatMap(p=>cut(p,r)),[q]);
const opening=/[（「『【《〈〔〖〘〚“‘（［｛]$/u,closing=/^[、。，．！？；：）］｝」』】》〉〕〗〙〛”’]/u;
const immutable=x=>{if(x&&typeof x==='object'){for(const v of Object.values(x))immutable(v);Object.freeze(x);}return x;};
const union=qs=>[Math.min(...qs.map(q=>q[0])),Math.min(...qs.map(q=>q[1])),Math.max(...qs.map(q=>q[2])),Math.max(...qs.map(q=>q[3]))];

// Derive a bounded writing-direction search from actual paragraph and
// neighbor geometry. These rectangles are NOT vacancy authority: each
// occupied extension still has to pass exact original+clean pixels.
function candidateWritingAreas(base,page,protectedScopes,nominalSize,fullVacantOwnerArea=false){
 const [l,b,r,t]=base,margin=.75;
 const right=Math.min(page[2]-margin,...protectedScopes.filter(q=>q[0]>=r&&q[1]<t&&q[3]>b).map(q=>q[0]-margin));
 const bottom=rightEdge=>Math.max(page[1]+margin,...protectedScopes.filter(q=>q[3]<=b&&q[0]<rightEdge&&q[2]>l).map(q=>q[3]+margin));
 const rr=Math.max(r,right),bb=Math.min(b,bottom(r)),bc=Math.min(b,bottom(rr));
 const options=[[l,b,rr,t],[l,bb,r,t],[l,bc,rr,t]].filter(q=>rect(q)&&inside(base,q)&&inside(q,page)&&JSON.stringify(q)!==JSON.stringify(base));
 return [base,...[...new Map(options.map(q=>[JSON.stringify(q),q])).values()].sort((a,b)=>(a[2]-a[0])*(a[3]-a[1])-(b[2]-b[0])*(b[3]-b[1]))];
}

// Accept only independently established source scopes and, optionally, a
// caller-proved larger writing area. Every new occupied target rectangle must
// be vacant in original and clean frames and not overlap protected content.
// Measure returns actual glyph geometry for a styled run (PDF point units),
// not an average-character estimate. Exact white vacancy is separately
// checked below; caller must still prove all source paint/removal.
// When the exact recovered owner's first authored row follows a retained
// run-in heading, its union's top-left may belong to that heading rather
// than the translated text. Candidate starts are actual original row edges
// and retained geometry boundaries, not an invented margin or source
// line count. Every target cell outside the removed source still needs
// exact original/clean vacancy.
function recoveredWritingAreas(regions,sourceScopes,protectedScopes,page){
 const options=[...regions];for(const q of regions){
  const [l,b,r,t]=q;
  for(const s of sourceScopes){
   const x=Math.max(l,s[0]),y=Math.min(t,s[3]);
   for(const a of [[x,b,r,t],[l,b,r,y],[x,b,r,y]])if(rect(a)&&inside(a,q)&&inside(a,page))options.push(a);
  }
  for(const p of protectedScopes)if(overlap(p,q)){
   for(const a of [[Math.max(l,p[2]),b,r,t],[l,b,r,Math.min(t,p[1])]])if(rect(a)&&inside(a,q)&&inside(a,page))options.push(a);
  }
 }
 return [...new Map(options.map(q=>[JSON.stringify(q),q])).values()];
}
export function planAdaptivePdfParagraph({target,sourceScopes,page,protectedScopes=[],area=null,
  nominalSize,minSize=Math.min(8,nominalSize*.85),measure,styles=[],baseStyle,isVacant=()=>false,verifyVacancy=null,targetVacant=null,targetInkVacant=null,targetInkLeft=null,current=()=>false,memoizedMeasurement=false,fullVacantOwnerArea=false,authoredInkPolicy=null,ordinaryActualInkVacancy=false,ordinaryStartTop=null,requiredLineStarts=[]}={}){
 try{
  if(typeof target!=='string'||target.length<1||target.trim()!==target||
   /[\r\n\u2028\u2029]/u.test(target)||!rect(page)||!Array.isArray(sourceScopes)||
   !sourceScopes.length||sourceScopes.some(q=>!rect(q)||!inside(q,page))||
   !Array.isArray(protectedScopes)||protectedScopes.some(q=>!rect(q))||
   sourceScopes.some(q=>protectedScopes.some(p=>overlap(q,p)))||
   !finite(nominalSize)||nominalSize<=0||typeof measure!=='function'||typeof isVacant!=='function'||verifyVacancy!==null&&typeof verifyVacancy!=='function'||targetVacant!==null&&typeof targetVacant!=='function'||targetInkVacant!==null&&typeof targetInkVacant!=='function'||targetInkLeft!==null&&typeof targetInkLeft!=='function'||typeof current!=='function'||current()!==true)return null;
  const authored=authoredInkPolicy?readRecoveredAuthoredInkPolicy(authoredInkPolicy,target):null;if(authoredInkPolicy&&!authored)return null;
  const base=union(sourceScopes),bounds=area??base;
  if(!rect(bounds)||!inside(base,bounds)||!inside(bounds,page))return null;
  const styleValid=s=>s&&typeof s.bold==="boolean"&&typeof s.italic==="boolean"&&typeof s.ink==="string"&&/^#[0-9a-f]{6}$/iu.test(s.ink);
  if(!styleValid(baseStyle)||!Array.isArray(styles)||styles.length>128)return null;
  const underlineOk=s=>s.underlineOffset===undefined&&s.underlineThickness===undefined||finite(s.underlineOffset)&&finite(s.underlineThickness)&&s.underlineOffset>=.06&&s.underlineThickness>0&&s.underlineThickness<=.14&&s.underlineOffset+s.underlineThickness<=.31;
  let cursor=0;for(const s of styles){if(!s||!underlineOk(s)||!Number.isSafeInteger(s.start)||!Number.isSafeInteger(s.end)||s.start<cursor||s.start>=s.end||s.end>target.length||typeof s.bold!=='boolean'||typeof s.italic!=='boolean'||typeof s.ink!=='string'||!/^#[0-9a-f]{6}$/iu.test(s.ink))return null;cursor=s.end;}
  // Authored style follows characters through wrapping; a long emphasized
  // phrase is not one indivisible geometric atom. Printed engineering
  // literals and Latin words remain indivisible in pdfWrapAtoms.
  const atoms=pdfWrapAtoms(target);
  if(!atoms.length||atoms.join('')!==target)return null;
  const offsets=[0];for(const a of atoms)offsets.push(offsets.at(-1)+a.length);
  if(!Array.isArray(requiredLineStarts)||requiredLineStarts.some((n,i)=>!Number.isSafeInteger(n)||n<=0||n>=target.length||!offsets.includes(n)||i>0&&n<=requiredLineStarts[i-1]))return null;
  const requiredStarts=requiredLineStarts.map(n=>offsets.indexOf(n));
  const styleAt=(from,to)=>{
   const runs=[];let p=from;
   while(p<to){const s=styles.find(s=>s.start<=p&&p<s.end),next=styles.find(s=>s.start>p);
    const end=Math.min(to,s?.end??next?.start??to);
    runs.push({text:target.slice(p,end),start:p,end,bold:s?.bold??baseStyle.bold,italic:s?.italic??baseStyle.italic,ink:s?.ink??baseStyle.ink,...(s?.underlineOffset!==undefined?{underlineOffset:s.underlineOffset,underlineThickness:s.underlineThickness}:{})});p=end;}
   return runs;
  };
  const measures=new Map();
  const actualMeasure=(r,size)=>{if(!memoizedMeasurement)return measure(r.text,size,r);
   const key=JSON.stringify([r.text,size,r.bold,r.italic,r.ink,r.underlineOffset,r.underlineThickness]);if(measures.has(key))return measures.get(key);
   const m=measure(r.text,size,r);if(!m||![m.width,m.left,m.right,m.ascent,m.descent].every(finite))return null;
   const fixed=Object.freeze({width:m.width,left:m.left,right:m.right,ascent:m.ascent,descent:m.descent});if(measures.size<12000)measures.set(key,fixed);return fixed;};
  const fit=(from,to,size)=>{
   const runs=styleAt(offsets[from],offsets[to]);let advance=0,left=0,right=0,ascent=0,descent=0;
   for(const r of runs){const m=actualMeasure(r,size);if(!m||![m.width,m.left,m.right,m.ascent,m.descent].every(finite)||m.width<0||m.ascent+m.descent<0)return null;
    // Canvas ink metrics are signed relative to the baseline. A comma or
    // raised symbol can have negative descent; the enclosing line keeps
    // the nonnegative maximum of every run without rejecting valid ink.
    left=Math.min(left,advance-m.left);right=Math.max(right,advance+m.right);ascent=Math.max(ascent,m.ascent);descent=Math.max(descent,m.descent,r.underlineOffset===undefined?0:size*(r.underlineOffset+r.underlineThickness));
    r.advance=advance;r.width=m.width;advance+=m.width;}
   return {text:target.slice(offsets[from],offsets[to]),start:offsets[from],end:offsets[to],runs,width:Math.max(right,advance)-left,left,right:Math.max(right,advance),ascent,descent};
  };
  // Original size first; then tighter leading; then quarter-point reduction.
  // Width/height are independent of the original number of rows.
  const sizes=geometryFitSizes(nominalSize,{preferred:minSize,coordinateExtent:Math.max(...page.map(Math.abs))});
  for(const size of sizes){
   for(const allowHorizontal of ordinaryActualInkVacancy&&targetInkLeft?[false,true]:[false])for(const region of (()=>{const regions=area?[base,...(JSON.stringify(base)!==JSON.stringify(area)?[area]:[])]:candidateWritingAreas(base,page,protectedScopes,nominalSize,fullVacantOwnerArea);
   // A genuinely authenticated single authored-literal owner can use the
   // contiguous vacant strip immediately before its source line. Geometry
   // is only a candidate: both optical vacancy proofs and live host guard
   // must verify every added cell. Never cross a foreign owner.
   if(authored?.styleProjection==='authored-exact-literal-owner'&&sourceScopes.length===1&&!area&&verifyVacancy){
    const [l,b,r,t]=base,left=Math.max(page[0]+.75,...protectedScopes.filter(q=>q[2]<=l&&q[1]<t&&q[3]>b).map(q=>q[2]+.75));
    const strip=[left,b,l,t];if(rect(strip)&&!protectedScopes.some(q=>overlap(q,strip))&&isVacant(strip)===true&&verifyVacancy(strip)===true)regions.push([left,b,r,t]);
   }
   return authored?recoveredWritingAreas(regions,sourceScopes,protectedScopes,page):regions;})())for(const leading of [1.35,1.2,1.1]){
    let at=0,top=ordinaryActualInkVacancy&&finite(ordinaryStartTop)?Math.min(region[3]-.75,ordinaryStartTop):region[3]-.75;const lines=[];
    while(at<atoms.length){
     if(current()!==true)return null;
     let best=null;const ordinaryCandidates=[];
     const rowEnd=requiredStarts.find(n=>n>at)??atoms.length;
     for(let end=at+1;end<=rowEnd;end++){
      const m=fit(at,end,size);if(!m)return null;if(m.width>region[2]-region[0]-1.5)break;
      if(end!==atoms.length&&(opening.test(m.text)||closing.test(atoms[end])||/^\s/u.test(atoms[end])))continue;
      if(!m.text.trim()||!(m.width>0)||!(m.ascent+m.descent>0))continue;
      best={...m,next:end};if(ordinaryActualInkVacancy&&targetInkVacant)ordinaryCandidates.push(best);
     }
     if(!best)break;
     // Ordinary placement searches the actual free writing band, not a
     // fixed two-pixel baseline offset or the longest original line. All
     // occupied target ink still has to pass current source/host vacancy.
     let ordinaryChosen=null;
     if(ordinaryActualInkVacancy&&targetInkVacant){
      const rowBottom=region[1]+.75;let firstGap=null;
      for(let gap=0;gap<=Math.max(0,Math.ceil(top-rowBottom))&&(firstGap===null||gap<=firstGap+Math.ceil(size));gap++){
       for(const m of ordinaryCandidates.slice().reverse()){
        const asc=Math.max(m.ascent,size*.9),desc=Math.max(m.descent,size*.2),y=top-asc-gap;let x=region[0]+.75-m.left;
        let q=[x+m.left-.75,y-desc-.75,x+m.right+.75,y+asc+.75],ink=[x+m.left,y-m.descent,x+m.right,y+m.ascent];
        // Original reading geometry may be genuinely staggered. If the
        // nominal left position is occupied, derive the first actual free
        // horizontal ink band from the same already-checked occupancy.
        if(rect(ink)&&rect(q)&&inside(q,region)&&targetInkVacant(ink)!==true&&allowHorizontal){
         const dx=targetInkLeft(ink,region);if(finite(dx)&&dx>0){x+=dx;q=[q[0]+dx,q[1],q[2]+dx,q[3]];ink=[ink[0]+dx,ink[1],ink[2]+dx,ink[3]];}
        }
        if(!rect(q)||!inside(q,region)||protectedScopes.some(p=>overlap(p,q))||lines.some(l=>overlap(l.scope,q))||targetVacant&&targetVacant(q)!==true||!rect(ink)||targetInkVacant(ink)!==true)continue;
        if(firstGap===null)firstGap=gap;if(!ordinaryChosen||m.next>ordinaryChosen.m.next)ordinaryChosen={m,x,y,q,desc};break;
       }
       if(ordinaryChosen?.m.next===atoms.length)break;
      }
      if(!ordinaryChosen)break;const {m,x,y,q,desc}=ordinaryChosen,{next,...line}=m;lines.push({...line,x,y,size,scope:q});at=next;top=y-desc-Math.max(1.5,size*(leading-1));continue;
     }
     const asc=Math.max(best.ascent,size*.9),desc=Math.max(best.descent,size*.2);
     const x=region[0]+.75-best.left,baseline=top-asc;let y=baseline,scope=null;
     // Ordinary local geometry may choose the first vacant actual glyph
     // bounds within the available line. No repeated canvas paint occurs.
     for(const dy of targetInkVacant?[0,-.5,-1,-1.5,-2,.5,1,1.5,2]:[0]){
      const b=baseline+dy,q=[x+best.left-.75,b-desc-.75,x+best.right+.75,b+asc+.75],ink=[x+best.left,b-best.descent,x+best.right,b+best.ascent];
      if(!rect(q)||!inside(q,region)||protectedScopes.some(p=>overlap(p,q))||lines.some(l=>overlap(l.scope,q))||targetVacant&&targetVacant(q)!==true||targetInkVacant&&(!rect(ink)||targetInkVacant(ink)!==true)||(!ordinaryActualInkVacancy||!targetInkVacant)&&unowned(q,sourceScopes).some(q=>isVacant(q)!==true))continue;
      y=b;scope=q;break;
     }
     if(!scope)break;
     const {next,...line}=best;lines.push({...line,x,y,size,scope});at=next;
     top=y-desc-Math.max(1.5,size*(leading-1));
    }
    if(at===atoms.length&&lines.map(l=>l.text).join('')===target&&(!verifyVacancy||lines.every(l=>unowned(l.scope,sourceScopes).every(q=>verifyVacancy(q)===true)))&&current()===true&&(!authored||recoveredAuthoredTargetRunsCurrent(authoredInkPolicy,target,lines.flatMap(l=>l.runs))))
     return immutable({lines,sourceScopes:sourceScopes.map(q=>q.slice()),targetScopes:lines.map(l=>l.scope),
       size,leading,sourceLineCount:sourceScopes.length,targetLineCount:lines.length,
       complete:true,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held'});
   }
  }
  return null;
 }catch{return null;}
}

// Only exact, independently captured white pixels count as added space. A
// geometry-only plan can use a sentinel callback for diagnosis but may never
// claim actual vacancy. Each supplied scale is checked and the source/clean
// buffers must not alias. Coordinates are native PDF points.
const exactProjectedVacancy=(a,b,w,h,projected,background,owned=[])=>{
 const [l,t,r,d]=projected;
 if(l<0||t<0||r>w||d>h||l>=r||t>=d)return false;
 for(let y=t;y<d;y++)for(let x=l;x<r;x++){const i=(y*w+x)*4,sourceOwned=owned.some(q=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3]);for(let j=0;j<4;j++)if((!sourceOwned&&a[i+j]!==background[j])||b[i+j]!==background[j])return false;}
 return true;
};
// Fit can probe many candidate rectangles. Seal fixed source/clean
// frames once; every geometry callback and each subsequent probe still
// checks exact full immutable buffer identity, without cloning full pages
// for each candidate rectangle.
export function prepareAdaptiveParagraphVacancy(frames,authoredBackground=[255,255,255,255]){
 try{
  if(!Array.isArray(frames)||!frames.length||!Array.isArray(authoredBackground)||authoredBackground.length!==4||authoredBackground.some(v=>!Number.isInteger(v)||v<0||v>255)||authoredBackground[3]!==255)return null;
  const seen=new Set(),background=authoredBackground.slice(),records=[];
  for(const pair of frames){
   const a=ownData(pair,'before'),b=ownData(pair,'clean'),w=ownData(a,'w'),h=ownData(a,'h'),ap=ownData(a,'pixels'),bp=ownData(b,'pixels'),pa=ownData(a,'point'),pb=ownData(b,'point');
   if(!a||!b||a===b||w!==ownData(b,'w')||h!==ownData(b,'h')||!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||!Number.isSafeInteger(w*h*4)||
      typeof pa!=='function'||typeof pb!=='function'||!reviewedFixedBytes(ap,true)||!reviewedFixedBytes(bp,true)||lengthGet.call(ap)!==w*h*4||lengthGet.call(bp)!==w*h*4)return null;
   for(const p of [ap,bp]){const backing=bufferGet.call(p);if(seen.has(backing))return null;seen.add(backing);}
   records.push({pair,a,b,w,h,ap,bp,pa,pb,as:clampedCopy(ap),bs:clampedCopy(bp)});
  }
  let valid=true;
  const unchanged=()=>{try{return valid=valid&&records.every(({pair,a,b,w,h,ap,bp,pa,pb,as,bs})=>ownData(pair,'before')===a&&ownData(pair,'clean')===b&&ownData(a,'w')===w&&ownData(b,'w')===w&&ownData(a,'h')===h&&ownData(b,'h')===h&&ownData(a,'point')===pa&&ownData(b,'point')===pb&&ownData(a,'pixels')===ap&&ownData(b,'pixels')===bp&&equalClamped(ap,as)&&equalClamped(bp,bs));}catch{return valid=false;}};
  return unchanged()?Object.freeze({current:unchanged,isVacant(q,sourceScopes=[]){
   try{if(!rect(q)||!Array.isArray(sourceScopes)||sourceScopes.length>24||sourceScopes.some(s=>!rect(s))||!unchanged())return false;const ownScopes=sourceScopes.map(s=>s.slice()),sourceCurrent=()=>JSON.stringify(sourceScopes)===JSON.stringify(ownScopes);for(const {w,h,pa,pb,as,bs} of records){
    const project=r=>{const points=[[r[0],r[1]],[r[0],r[3]],[r[2],r[1]],[r[2],r[3]]].map(p=>{const v=pa(...p);if(!unchanged())throw Error('geometry');const w=pb(...p);if(!unchanged()||!Array.isArray(v)||v.length!==2||!v.every(finite)||JSON.stringify(v)!==JSON.stringify(w))throw Error('geometry');return v;});
    return [Math.floor(Math.min(...points.map(p=>p[0]))),Math.floor(Math.min(...points.map(p=>p[1]))),Math.ceil(Math.max(...points.map(p=>p[0]))),Math.ceil(Math.max(...points.map(p=>p[1])))];};
    const bounds=project(q),owned=ownScopes.map(project);
    // A fractional point boundary can round to the same native pixel on
    // both sides. That pixel is source-owned only by the independently
    // projected exact source scope; it must still be clean-background.
    // Every genuinely unowned original pixel must remain white.
    if(!sourceCurrent()||!exactProjectedVacancy(as,bs,w,h,bounds,background,owned))return false;
   }return sourceCurrent()&&unchanged();}catch{return valid=false;}
  }}):null;
 }catch{return null;}
}
// A single bounded actual pixel occupancy plane per original/clean
// render. A real PDF.js viewport receipt supplies the exact affine
// projection; no point callback or repeated full-buffer scan is needed
// per geometric query. The caller must check current() at synchronous
// planning boundaries and independently prove actual physical pixels.
export function prepareAdaptiveParagraphPixelOccupancy({before,clean,beforeGeometry,cleanGeometry,background=[255,255,255,255]}={}){
 try{
  if(!beforeGeometry||!cleanGeometry||typeof beforeGeometry.current!=='function'||typeof cleanGeometry.current!=='function'||!Array.isArray(background)||background.length!==4||background.some(v=>!Number.isInteger(v)||v<0||v>255)||background[3]!==255)return null;
  const a=before,b=clean,w=ownData(a,'w'),h=ownData(a,'h'),ap=ownData(a,'pixels'),bp=ownData(b,'pixels'),pa=ownData(a,'point'),pb=ownData(b,'point'),transform=beforeGeometry.transform;
  if(!a||!b||a===b||w!==ownData(b,'w')||h!==ownData(b,'h')||!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||!Number.isSafeInteger(w*h*4)||
    !reviewedFixedBytes(ap,true)||!reviewedFixedBytes(bp,true)||lengthGet.call(ap)!==w*h*4||lengthGet.call(bp)!==w*h*4||bufferGet.call(ap)===bufferGet.call(bp)||typeof pa!=='function'||typeof pb!=='function'||
    !Array.isArray(transform)||transform.length!==6||transform.some(v=>!finite(v))||JSON.stringify(transform)!==JSON.stringify(cleanGeometry.transform)||beforeGeometry.current()!==true||cleanGeometry.current()!==true)return null;
  const sealedTransform=transform.slice(),as=clampedCopy(ap),bs=clampedCopy(bp),stride=w+1,bg=background.slice();let valid=true;
  const current=()=>{try{return valid=valid&&beforeGeometry.current()===true&&cleanGeometry.current()===true&&ownData(a,'w')===w&&ownData(b,'w')===w&&ownData(a,'h')===h&&ownData(b,'h')===h&&ownData(a,'pixels')===ap&&ownData(b,'pixels')===bp&&ownData(a,'point')===pa&&ownData(b,'point')===pb&&JSON.stringify(beforeGeometry.transform)===JSON.stringify(sealedTransform)&&JSON.stringify(cleanGeometry.transform)===JSON.stringify(sealedTransform)&&equalClamped(ap,as)&&equalClamped(bp,bs);}catch{return valid=false;}};
  if(!current())return null;
  const sums=[new Uint32Array((w+1)*(h+1)),new Uint32Array((w+1)*(h+1))];
  for(let y=0;y<h;y++){let ac=0,bc=0;for(let x=0;x<w;x++){const i=(y*w+x)*4,j=(y+1)*stride+x+1;
   if(as[i]!==bg[0]||as[i+1]!==bg[1]||as[i+2]!==bg[2]||as[i+3]!==bg[3])ac++;
   if(bs[i]!==bg[0]||bs[i+1]!==bg[1]||bs[i+2]!==bg[2]||bs[i+3]!==bg[3])bc++;
   sums[0][j]=sums[0][j-stride]+ac;sums[1][j]=sums[1][j-stride]+bc;
  }}
  const project=q=>{if(!rect(q))throw Error('vacancy-scope');const [a,b,c,d,e,f]=sealedTransform,pts=[[q[0],q[1]],[q[0],q[3]],[q[2],q[1]],[q[2],q[3]]].map(([x,y])=>[a*x+c*y+e,b*x+d*y+f]);return [Math.floor(Math.min(...pts.map(p=>p[0]))),Math.floor(Math.min(...pts.map(p=>p[1]))),Math.ceil(Math.max(...pts.map(p=>p[0]))),Math.ceil(Math.max(...pts.map(p=>p[1])))];};
  const insideFrame=q=>rect(q)&&q[0]>=0&&q[1]>=0&&q[2]<=w&&q[3]<=h;
  const count=(sum,[l,t,r,d])=>sum[d*stride+r]-sum[t*stride+r]-sum[d*stride+l]+sum[t*stride+l];
  if(!current())return null;
  return Object.freeze({current,isVacant(q,sourceScopes=[]){try{
   if(!valid||!Array.isArray(sourceScopes)||sourceScopes.length>24)return false;
   const target=project(q);if(!insideFrame(target)||count(sums[1],target)!==0)return false;
   const owned=sourceScopes.map(project);if(owned.some(q=>!insideFrame(q)))return false;
   return unowned(target,owned).every(piece=>count(sums[0],piece)===0);
  }catch{return false;}}});
 }catch{return null;}
}
// A clipped source-clean frame keeps original pixels outside precisely
// proved source scopes. Its viewport is still the independently recorded
// original/clean viewport. Consume an opt-in private clip once to index
// those exact current pixels; the final exact vacancy proof stays separate.
const clippedVacancyWitnesses=new WeakMap();
export function prepareAdaptiveClippedPixelOccupancy({clip,beforeGeometry,cleanGeometry,background=[255,255,255,255]}={}){
 try{
  const r=clippedVacancyWitnesses.get(clip);if(!r)return null;
  clippedVacancyWitnesses.delete(clip);
  const {original,derived,frame,a,b,out,aa,bb,sealed,pointA,pointB,w,h}=r;
  let valid=true;
  const fixed=()=>{try{return valid=valid&&clip.frame===frame&&frame.w===w&&frame.h===h&&original.w===w&&original.h===h&&derived.w===w&&derived.h===h&&
   ownData(original,'pixels')===a&&ownData(derived,'pixels')===b&&ownData(frame,'pixels')===out&&ownData(original,'point')===pointA&&ownData(derived,'point')===pointB&&ownData(frame,'point')===pointA&&
   equalClamped(a,aa)&&equalClamped(b,bb)&&equalClamped(out,sealed);}catch{return valid=false;}};
  if(!fixed()||beforeGeometry?.current?.()!==true||cleanGeometry?.current?.()!==true)return null;
  const plane=prepareAdaptiveParagraphPixelOccupancy({before:original,clean:frame,beforeGeometry,cleanGeometry,background});
  const current=()=>{try{return valid=valid&&fixed()&&plane?.current()===true&&fixed();}catch{return valid=false;}};
  return current()?Object.freeze({current,isVacant(q,sourceScopes=[]){return valid&&plane.isVacant(q,sourceScopes);}}):null;
 }catch{return null;}
}
export function exactAdaptiveParagraphVacancy(frames,q,authoredBackground=[255,255,255,255]){
 return prepareAdaptiveParagraphVacancy(frames,authoredBackground)?.isVacant(q)===true;
}
// Convenience for small in-memory fixtures. Both small and full-page
// cases use the same exact streaming proof and byte-custody implementation.
export function proveAdaptiveParagraphFrames({isolatedClean,isolatedVisible,final,...rest}={}){
 if(!Array.isArray(isolatedClean)||!Array.isArray(isolatedVisible)||isolatedClean.length!==rest.plan?.sourceScopes?.length||isolatedVisible.length!==rest.plan?.targetScopes?.length)return Promise.resolve(null);
 return proveAdaptiveParagraphFramesStreaming({...rest,readIsolatedClean:async i=>isolatedClean[i],readIsolatedVisible:async i=>isolatedVisible[i],readFinal:async()=>final});
}


// Shared exact source-removal kernel. Actual independently rendered
// source line pixels, not synthetic glyph masks, must equal the combined
// clean frame at every change; all original ink/color and protected
// geometry checks are the same in both live Preview and split receipts.
const samePixel=(p,q,k)=>p[k]===q[k]&&p[k+1]===q[k+1]&&p[k+2]===q[k+2]&&p[k+3]===q[k+3];
// All callers below use private fixed clampedCopy frames. Exact one-word
// comparison is equivalent to four RGBA byte comparisons, with no
// tolerance, conversion, allocation, or skipped pixel.
const privatePixelWords=p=>new Uint32Array(bufferGet.call(p),offsetGet.call(p),lengthGet.call(p)/4);
function adaptiveNeutralCoverage(p,k,background){
 const rgb=background.slice(0,3);if(p[k+3]!==255||rgb.some((v,i)=>p[k+i]>v))return 0;
 const parts=rgb.flatMap((v,i)=>v===0?[]:[1-p[k+i]/v]),alpha=parts.reduce((n,v)=>n+v,0)/parts.length;
 return alpha>0&&alpha<=1&&rgb.every((v,i)=>Math.abs(p[k+i]-v*(1-alpha))<=1)?alpha:0;
}
function adaptiveAuthoredCoverage(p,k,background,inkDirections){
 if(!inkDirections)return adaptiveNeutralCoverage(p,k,background);
 if(p[k+3]!==255)return 0;const rgb=background.slice(0,3),value=[p[k],p[k+1],p[k+2]],d=inkDirections,y=value.map((x,i)=>x-rgb[i]);
 let best=0;
 const check=(a,b=null,x,z=0)=>{if(!Number.isFinite(x)||!Number.isFinite(z)||x<0||z<0||x+z>1+1e-9||!rgb.every((v,i)=>Math.abs(value[i]-v-a[i]*x-(b?.[i]??0)*z)<=1))return;best=Math.max(best,x+z);};
 for(const a of d){const den=a.reduce((n,x)=>n+x*x,0);if(den)check(a,null,a.reduce((n,x,i)=>n+x*y[i],0)/den);}
 for(let i=0;i<d.length;i++)for(let j=i+1;j<d.length;j++){const a=d[i],b=d[j],dot=(u,v)=>u.reduce((n,x,k)=>n+x*v[k],0),aa=dot(a,a),bb=dot(b,b),ab=dot(a,b),ay=dot(a,y),by=dot(b,y),det=aa*bb-ab*ab;if(det>0)check(a,b,(ay*bb-by*ab)/det,(by*aa-ay*ab)/det);}
 return best;
}
const authoredDirections=(inks,background)=>inks?.map(s=>s.slice(1).match(/../gu).map((x,i)=>parseInt(x,16)-background[i]))??null;
function exactAdaptiveSourceLineDelta(a,c,p,W,H,q,blocked,background,marker,inks=null,refuse=()=>null,underlyingClean=false,exactOrdinarySource=false){
 const has=(r,x,y)=>x>=r[0]&&x<r[2]&&y>=r[1]&&y<r[3],indices=[],aw=privatePixelWords(a),cw=privatePixelWords(c),pw=privatePixelWords(p);let dark=0;const directions=authoredDirections(inks,background);
 for(let cell=0;cell<pw.length;cell++){
  if(aw[cell]===pw[cell])continue;
  const k=cell*4,x=cell%W,y=Math.floor(cell/W);
  if(marker?.[cell])return refuse('duplicate-pixel',indices.length);if(cw[cell]!==pw[cell])return refuse('independent-combined-pixel',indices.length);if(!has(q,x,y))return refuse('outside-row',indices.length);if(blocked.some(r=>has(r,x,y)))return refuse('protected-pixel',indices.length);if(!underlyingClean&&background.some((v,j)=>c[k+j]!==v))return refuse('clean-background',indices.length);if(a[k+3]!==255||p[k+3]!==255||c[k+3]!==255)return refuse('opaque-frame',indices.length);
  // The genuine recovered row is a real independently isolated native
  // source SHOW deletion, not a color-based segmentation. Its complete
  // exact delta already proves every changed original/clean pixel. Ideal
  // RGB alpha is useful as an observation, never its ownership gate.
  const underlying=underlyingClean?[c[k],c[k+1],c[k+2],c[k+3]]:background;const alpha=adaptiveAuthoredCoverage(a,k,underlying,underlyingClean?authoredDirections(inks,underlying):directions);if(!underlyingClean&&!alpha)return refuse('authored-color-coverage',indices.length);
  if(marker)marker[cell]=1;indices.push(cell);if(alpha>=.75)dark++;
 }
 return (inks||exactOrdinarySource?indices.length>0:indices.length>=20&&dark>=8)?{changed:indices.length,dark,indices}:refuse('positive-ink-coverage',indices.length);
}

// Same exact optical target pixel kernel as the existing full streaming
// proof: every target change belongs to its actual row, uses clean
// background, preserves protected pixels and cannot overlap another row.
function exactAdaptiveTargetLineDelta(a,c,v,p,W,H,q,blocked,sourceQ,background,marker,inks=null,refuse=()=>null,renderedCoverage=null){
 const has=(r,x,y)=>x>=r[0]&&x<r[2]&&y>=r[1]&&y<r[3],indices=[],cw=privatePixelWords(c),vw=privatePixelWords(v),pw=privatePixelWords(p);let dark=0;const directions=authoredDirections(inks,background);
 for(let cell=0;cell<pw.length;cell++){
  if(cw[cell]===pw[cell])continue;const k=cell*4,x=cell%W,y=Math.floor(cell/W);
  if(marker?.[cell])return refuse('duplicate-pixel',indices.length);if(vw[cell]!==pw[cell])return refuse('independent-combined-pixel',indices.length);if(!has(q,x,y))return refuse('outside-row',indices.length);if(blocked.some(r=>has(r,x,y)))return refuse('protected-pixel',indices.length);if(background.some((z,j)=>c[k+j]!==z))return refuse('clean-background',indices.length);if(c[k+3]!==255||p[k+3]!==255||v[k+3]!==255)return refuse('opaque-frame',indices.length);
  const alpha=renderedCoverage?renderedCoverage.alphaAt(cell):adaptiveAuthoredCoverage(v,k,background,directions);if(!alpha)return refuse('authored-color-coverage',indices.length);if(!sourceQ.some(r=>has(r,x,y))&&background.some((z,j)=>a[k+j]!==z))return refuse('original-vacancy',indices.length);
  if(marker)marker[cell]=1;indices.push(cell);if(alpha>=.75)dark++;
 }
 return (inks?indices.length>0:indices.length>=20&&dark>=8)?{changed:indices.length,dark,indices}:refuse('positive-ink-coverage',indices.length);
}
function adaptiveSplitSourceFrames({original,clean,visible,isolated,scope,protectedScopes=[],sourceScopes=[],authoredBackground,current}){
 try{
  const W=ownData(original,'w'),H=ownData(original,'h'),frames=[original,clean,...(visible?[visible]:[]),...(isolated?[isolated]:[])],records=[],seen=new Set();
  if(!Number.isSafeInteger(W)||!Number.isSafeInteger(H)||W<1||H<1||!Number.isSafeInteger(W*H*4)||typeof current!=='function'||!Array.isArray(authoredBackground)||authoredBackground.length!==4||authoredBackground.some(v=>!Number.isInteger(v)||v<0||v>255)||authoredBackground[3]!==255||!authoredBackground.slice(0,3).some(Boolean)||!Array.isArray(protectedScopes)||!Array.isArray(sourceScopes)||scope&&(!rect(scope)||[...protectedScopes,...sourceScopes].some(q=>!rect(q))))return null;
  for(const f of frames){const p=ownData(f,'pixels'),point=ownData(f,'point');if(ownData(f,'w')!==W||ownData(f,'h')!==H||!reviewedFixedBytes(p,true)||lengthGet.call(p)!==W*H*4||seen.has(bufferGet.call(p))||typeof point!=='function')return null;seen.add(bufferGet.call(p));records.push({f,p,point,pixels:clampedCopy(p)});}
  let valid=true;const live=()=>{try{const sameFrames=()=>records.every(r=>ownData(r.f,'pixels')===r.p&&ownData(r.f,'w')===W&&ownData(r.f,'h')===H&&ownData(r.f,'point')===r.point&&equalClamped(r.p,r.pixels));return valid=valid&&sameFrames()&&current()===true&&sameFrames();}catch{return valid=false;}};
  const project=q=>{const pp=[[q[0],q[1]],[q[0],q[3]],[q[2],q[1]],[q[2],q[3]]].map(v=>{const a=records[0].point(...v);if(!Array.isArray(a)||a.length!==2||!a.every(finite)||!live()||records.slice(1).some(r=>JSON.stringify(r.point(...v))!==JSON.stringify(a)||!live()))throw Error('split-source-geometry');return a;});return [Math.floor(Math.min(...pp.map(v=>v[0]))),Math.floor(Math.min(...pp.map(v=>v[1]))),Math.ceil(Math.max(...pp.map(v=>v[0]))),Math.ceil(Math.max(...pp.map(v=>v[1])))];};
  if(!live())return null;const q=scope?project(scope):null,blocked=scope?protectedScopes.map(project):[],sourceQ=scope?sourceScopes.map(project):[];
  return (!q||inside(q,[0,0,W,H]))&&sourceQ.every(r=>inside(r,[0,0,W,H]))&&live()?{W,H,records,q,blocked,sourceQ,background:authoredBackground.slice(),live}:null;
 }catch{return null;}
}

// Row receipts never transfer paint/Save authority. Within a live runtime,
// aggregate only genuine private role/geometry/frame-bound receipts; a
// serialized copy is diagnostic evidence and cannot be reused as authority.

const adaptivePhysicalRows=new WeakMap();
const adaptiveDense=(a,limit)=>{if(!Array.isArray(a)||Object.getPrototypeOf(a)!==Array.prototype||a.length>limit||Reflect.ownKeys(a).length!==a.length+1)return null;const out=[];for(let i=0;i<a.length;i++){const d=Object.getOwnPropertyDescriptor(a,String(i));if(!d||!Object.hasOwn(d,'value'))return null;out.push(d.value);}return out;};
const adaptiveRectCopy=q=>{const a=adaptiveDense(q,4);return a&&rect(a)?a:null;};
const adaptiveGeometryCopy=(a,limit=2048)=>{const list=adaptiveDense(a,limit);if(!list)return null;const out=list.map(adaptiveRectCopy);return out.every(Boolean)?out:null;};
// Snapshot frame references, geometry and exact authored background before
// the first current/point callback. A callback cannot mint another row by
// mutating then restoring its inputs between initial capture and binding.
function captureAdaptiveRowArgs(args,aggregate=false){
 try{
  const keys=['original','clean','visible','isolated','current','scope','scopes','sourceScopes','protectedScopes','authoredBackground','receipts'],refs=Object.fromEntries(keys.map(k=>[k,ownData(args,k)]));
  const scope=aggregate?null:adaptiveRectCopy(refs.scope),scopes=aggregate?adaptiveGeometryCopy(refs.scopes,24):[],sources=adaptiveGeometryCopy(refs.sourceScopes??[]),protectedScopes=adaptiveGeometryCopy(refs.protectedScopes??[]),background=adaptiveDense(refs.authoredBackground,4),receipts=aggregate?adaptiveDense(refs.receipts,24):[];
  if(aggregate&&(!scopes?.length||!receipts?.length)||!aggregate&&!scope||!sources||!protectedScopes||!background||background.length!==4||background.some(v=>!Number.isInteger(v)||v<0||v>255)||typeof refs.current!=='function')return null;
  let valid=true;const sameGeometry=()=>keys.every(k=>ownData(args,k)===refs[k])&&(!aggregate?JSON.stringify(adaptiveRectCopy(refs.scope))===JSON.stringify(scope):JSON.stringify(adaptiveGeometryCopy(refs.scopes,24))===JSON.stringify(scopes)&&adaptiveDense(refs.receipts,24)?.every((r,i)=>r===receipts[i])&&refs.receipts.length===receipts.length)&&JSON.stringify(adaptiveGeometryCopy(refs.sourceScopes??[]))===JSON.stringify(sources)&&JSON.stringify(adaptiveGeometryCopy(refs.protectedScopes??[]))===JSON.stringify(protectedScopes)&&JSON.stringify(adaptiveDense(refs.authoredBackground,4))===JSON.stringify(background);
  const current=()=>{try{return valid=valid&&sameGeometry()&&refs.current()===true&&sameGeometry();}catch{return valid=false;}};
  return {original:refs.original,clean:refs.clean,visible:refs.visible,isolated:refs.isolated,current,scope,scopes,sourceScopes:sources,protectedScopes,authoredBackground:background,receipts};
 }catch{return null;}
}
function bindAdaptivePhysicalRow(role,args,f,row){
 if(!row||!f.live())return null;
 const token=immutable({...row,role,sourceOnly:true,paintAuthority:false});
 let valid=true;const live=()=>{try{return valid=valid&&f.live()&&args.current()&&f.live();}catch{return valid=false;}};
 adaptivePhysicalRows.set(token,{role,original:args.original,clean:args.clean,visible:args.visible,scope:args.scope.slice(),protectedScopes:args.protectedScopes.map(q=>q.slice()),sourceScopes:args.sourceScopes.map(q=>q.slice()),background:args.authoredBackground.slice(),live});return live()?token:null;
}
export function proveAdaptiveSourceLineReceipt(raw={}){
 try{const args=captureAdaptiveRowArgs(raw),f=args&&adaptiveSplitSourceFrames(args);if(!f||f.records.length!==3||!f.q||args.visible)return null;const [a,c,p]=f.records.map(r=>r.pixels);
  return bindAdaptivePhysicalRow('source',args,f,exactAdaptiveSourceLineDelta(a,c,p,f.W,f.H,f.q,f.blocked,f.background,null));
 }catch{return null;}
}
export function proveAdaptiveTargetLineReceipt(raw={}){
 try{const args=captureAdaptiveRowArgs(raw),f=args&&adaptiveSplitSourceFrames(args);if(!f||f.records.length!==4||!f.q||!f.sourceQ.length)return null;const [a,c,v,p]=f.records.map(r=>r.pixels);
  return bindAdaptivePhysicalRow('target',args,f,exactAdaptiveTargetLineDelta(a,c,v,p,f.W,f.H,f.q,f.blocked,f.sourceQ,f.background,null));
 }catch{return null;}
}
function aggregateAdaptivePhysicalRows(role,rawArgs){
 try{const args=captureAdaptiveRowArgs(rawArgs,true);if(!args)return null;const {original,clean,visible,receipts,scopes,sourceScopes,protectedScopes,authoredBackground,current}=args;
  if(!Array.isArray(scopes)||!scopes.length||scopes.length>24||!Array.isArray(receipts)||receipts.length!==scopes.length||!Array.isArray(sourceScopes)||!Array.isArray(protectedScopes))return null;
  const raw=role==='source'?{original,clean}:{original:clean,clean:visible},f=adaptiveSplitSourceFrames({...raw,authoredBackground,current});if(!f)return null;
  const [a,c]=f.records.map(r=>r.pixels),marker=new Uint8Array(f.W*f.H);let changed=0;
  const live=()=>f.live()&&receipts.every((r,i)=>{const p=adaptivePhysicalRows.get(r);return p?.role===role&&p.original===original&&p.clean===clean&&p.visible===visible&&JSON.stringify(p.scope)===JSON.stringify(scopes[i])&&JSON.stringify(p.sourceScopes)===JSON.stringify(sourceScopes)&&JSON.stringify(p.protectedScopes)===JSON.stringify(protectedScopes)&&JSON.stringify(p.background)===JSON.stringify(authoredBackground)&&p.live();})&&f.live();
  if(!live())return null;
  for(const row of receipts){
   if(!Array.isArray(row.indices)||row.changed!==row.indices.length||row.changed<20||row.dark<8||row.dark>row.changed)return null;
   for(const [i,v] of row.indices.entries()){if(!Number.isSafeInteger(v)||v<0||v>=marker.length||i&&v<=row.indices[i-1]||marker[v]||samePixel(a,c,v*4))return null;marker[v]=1;changed++;}
  }
  const aw=privatePixelWords(a),cw=privatePixelWords(c);for(let cell=0;cell<aw.length;cell++)if(Boolean(marker[cell])===(aw[cell]===cw[cell]))return null;
  return live()?Object.freeze({[role+'LineCount']:scopes.length,changed,sourceOnly:true,paintAuthority:false}):null;
 }catch{return null;}
}
export function aggregateAdaptiveSourceLineReceipts({original,clean,receipts,sourceScopes,protectedScopes=[],authoredBackground,current}={}){
 // For source receipts, sourceScopes names each independently selected
 // line; the line receipt has no additional source role geometry.
 return aggregateAdaptivePhysicalRows('source',{original,clean,receipts,scopes:sourceScopes,protectedScopes,authoredBackground,current});
}
export function aggregateAdaptiveTargetLineReceipts({original,clean,visible,receipts,targetScopes,sourceScopes,protectedScopes=[],authoredBackground,current}={}){
 return aggregateAdaptivePhysicalRows('target',{original,clean,visible,receipts,scopes:targetScopes,sourceScopes,protectedScopes,authoredBackground,current});
}
// A full-page proof at larger scales must not retain one full bitmap per
// native source and target row. Keep only the before/combined pair and one
// independently reopened isolated frame, plus one exact changed-pixel marker.
export async function proveAdaptiveParagraphFramesStreaming({plan,original,clean,visible,readIsolatedClean,readIsolatedVisible,readFinal,previewOnly=false,protectedScopes=[],authoredBackground=[255,255,255,255],current=()=>false,authoredInkPolicy=null,recoveredSourceRows=null,ordinaryDraftSourceToken=null,onRefusal=null}={}){
 let first=null;const refuse=(phase,reason,row=-1,attributed=0)=>{first??=Object.freeze({phase,reason,row,attributed});return null;};
 try{
  if(!plan?.complete||plan.paintAuthority!==false||current()!==true||!Array.isArray(protectedScopes)||
   !Array.isArray(authoredBackground)||authoredBackground.length!==4||authoredBackground.some(v=>!Number.isInteger(v)||v<0||v>255)||authoredBackground[3]!==255||!authoredBackground.slice(0,3).some(Boolean)||
   typeof previewOnly!=='boolean'||typeof readIsolatedClean!=='function'||typeof readIsolatedVisible!=='function'||!previewOnly&&typeof readFinal!=='function'||
   !Array.isArray(plan.lines))return refuse('admission','plan-current');
  const targetText=plan.lines.map(l=>l.text).join(''),policy=authoredInkPolicy?readRecoveredAuthoredInkPolicy(authoredInkPolicy,targetText):null;if(authoredInkPolicy&&(!previewOnly||!policy||policy.sourceInkRows.length!==plan.sourceScopes.length||!recoveredAuthoredTargetRunsCurrent(authoredInkPolicy,targetText,plan.lines.flatMap(l=>l.runs)))||plan.lines.some(l=>l.runs.some(r=>policy?!policy.palette.includes(r.ink):r.ink!=='#000000')))return refuse('admission','authored-target-policy');
  const own=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
  // Real independently attributed native SHOW deltas establish source ink
  // even at a scale where a thin glyph has no high-opacity pixel core.
  // Ordinary drafts retain neutral source/clean background checks.
  const exactOrdinary=!!ordinaryDraftSourceToken,uniformOrdinary=exactOrdinary&&policy?.styleProjection==='authored-uniform-owner',exactLiteralOrdinary=exactOrdinary&&policy?.styleProjection==='authored-exact-literal-owner';
  const ordinaryCurrent=()=>!exactOrdinary||previewOnly&&(!policy?adaptivePreviewMeasuredSourceMatches(ordinaryDraftSourceToken,targetText,plan.sourceScopes.length):(uniformOrdinary||exactLiteralOrdinary)&&ordinaryUniformAuthoredSourceMatches(ordinaryDraftSourceToken,targetText,plan.sourceScopes.length,authoredInkPolicy));
  const exactRowsCurrent=()=>!recoveredSourceRows||recoveredOpticalSourceRowsCurrent(recoveredSourceRows,{original,clean,sourceScopes:plan.sourceScopes,ordinaryDraftSourceToken});
  if(exactOrdinary&&(!recoveredSourceRows||!ordinaryCurrent())||recoveredSourceRows&&(!policy&&!exactOrdinary||!exactRowsCurrent()))return refuse('admission','recovered-optical-source-current');
  const underlyingClean=!!recoveredSourceRows&&!exactOrdinary;
  const W=own(original,'w'),H=own(original,'h');if(!Number.isSafeInteger(W)||!Number.isSafeInteger(H)||W<1||H<1||!Number.isSafeInteger(W*H*4))return refuse('geometry','frame-dimensions');
  const srcScopes=plan.sourceScopes.map(q=>q.slice()),dstScopes=plan.targetScopes.map(q=>q.slice()),protect=protectedScopes.map(q=>q.slice()),background=authoredBackground.slice();
  const extra=dstScopes.flatMap(q=>unowned(q,srcScopes)),allScopes=[...srcScopes,...dstScopes,...protect,...extra];
  if(allScopes.some(q=>!rect(q)))return refuse('geometry','scope-rectangles');
  const corners=allScopes.flatMap(q=>[[q[0],q[1]],[q[0],q[3]],[q[2],q[1]],[q[2],q[3]]]);
  // All external geometry callbacks run before their private pixel snapshot.
  // The snapshots themselves do not retain views on externally mutable storage.
  const points=own(original,'point');if(typeof points!=='function')return refuse('geometry','point-projection');
  const originPoints=corners.map(p=>points(...p));if(originPoints.some(v=>!Array.isArray(v)||v.length!==2||!v.every(finite)))return refuse('geometry','projected-corners');
  const projection=new Map(corners.map((p,i)=>[JSON.stringify(p),originPoints[i].slice()])),point=(x,y)=>projection.get(JSON.stringify([x,y]))?.slice();
  const seen=new WeakSet();
  const fixed=p=>reviewedFixedBytes(p,true)&&lengthGet.call(p)===W*H*4;
  const equal=equalClamped;
  const capture=f=>{
   const p=own(f,'pixels'),project=own(f,'point');
   if(!f||own(f,'w')!==W||own(f,'h')!==H||!fixed(p)||typeof project!=='function'||seen.has(bufferGet.call(p)))return null;
   // Copy before external point callbacks; reject any geometry callback
   // that modifies its own buffer during the comparison.
   const pixels=clampedCopy(p);
   if(corners.some((q,i)=>JSON.stringify(project(...q))!==JSON.stringify(originPoints[i]))||own(f,'pixels')!==p||!equal(p,pixels))return null;
   seen.add(bufferGet.call(p));return {input:f,p,pixels,w:W,h:H,point};
  };
  const aa=capture(original),cc=capture(clean),vv=capture(visible);if(!aa||!cc||!vv)return refuse('baseline','independent-frame-capture');
  let valid=true;
  // Check sticky exact baseline identity after every externally supplied
  // callback; use only private fixed pixel copies for all comparisons.
  const live=()=>{try{return valid=valid&&current()===true&&(!policy||recoveredAuthoredTargetRunsCurrent(authoredInkPolicy,targetText,plan.lines.flatMap(l=>l.runs)))&&ordinaryCurrent()&&exactRowsCurrent()&&[aa,cc,vv].every(r=>own(r.input,'pixels')===r.p&&equal(r.p,r.pixels));}catch{return valid=false;}};
  if(!live())return refuse('baseline','current');
  // Re-prove the complete extra occupied area, not only changed glyphs.
  const project=q=>{
   const pp=[[q[0],q[1]],[q[0],q[3]],[q[2],q[1]],[q[2],q[3]]].map(v=>point(...v));
   return [Math.floor(Math.min(...pp.map(v=>v[0]))),Math.floor(Math.min(...pp.map(v=>v[1]))),Math.ceil(Math.max(...pp.map(v=>v[0]))),Math.ceil(Math.max(...pp.map(v=>v[1])))];
  };
  if(extra.some(q=>!exactProjectedVacancy(aa.pixels,cc.pixels,W,H,project(q),background)))return refuse('vacancy','extra-occupied-area');
  const srcQ=srcScopes.map(project),dstQ=dstScopes.map(project),blocked=protect.map(project);
  if([...srcQ,...dstQ].some(q=>!inside(q,[0,0,W,H])))return refuse('geometry','frame-bounds');
  const has=(q,x,y)=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3];
  const a=aa.pixels,c=cc.pixels,v=vv.pixels,rgb=background.slice(0,3);
  const eq=(p,q,k)=>p[k]===q[k]&&p[k+1]===q[k+1]&&p[k+2]===q[k+2]&&p[k+3]===q[k+3];
  const bg=(p,k)=>background.every((v,i)=>p[k+i]===v);
  const coverage=(p,k)=>adaptiveNeutralCoverage(p,k,background);
  const check=async(base,combined,scopes,read,sourcePhase)=>{
   const marker=new Uint8Array(W*H),counts=[],phase=sourcePhase?'source':'target';
   for(const [i,q] of scopes.entries()){
    if(!live())return refuse(phase,'before-isolate-current',i);
    let f=capture(await read(i));if(!f)return refuse(phase,'isolated-capture',i);if(!live())return refuse(phase,'after-isolate-current',i);
    const p=f.pixels;
    if(sourcePhase){const row=exactAdaptiveSourceLineDelta(base,combined,p,W,H,q,blocked,background,marker,policy?.sourceInkRows[i]??null,(why,n)=>refuse(phase,why,i,n),underlyingClean,exactOrdinary);if(!row||!live()||!equal(f.p,p))return refuse(phase,'row-current',i);if((uniformOrdinary||exactLiteralOrdinary)&&(row.changed<20||row.dark<8))return refuse(phase,'positive-ink-coverage',i,row.changed);counts.push({changed:row.changed,dark:row.dark});f=null;continue;}
    const renderedCoverage=uniformOrdinary&&previewOnly?readAdaptiveTransparentTargetCoverage({frame:f.input,baseline:clean,scope:dstScopes[i],owner:ordinaryDraftSourceToken,policy:authoredInkPolicy,target:targetText,row:i,background}):null;
    if(renderedCoverage&&!renderedCoverage.current())return refuse(phase,'renderer-alpha-current',i);
    const row=exactAdaptiveTargetLineDelta(a,c,v,p,W,H,q,blocked,srcQ,background,marker,policy?[...new Set(plan.lines[i].runs.map(r=>r.ink))]:null,(why,n)=>refuse(phase,why,i,n),renderedCoverage);
    if(!row||!live()||!equal(f.p,p)||renderedCoverage&&!renderedCoverage.current())return refuse(phase,'row-current',i);if((uniformOrdinary||exactLiteralOrdinary)&&(row.changed<20||row.dark<8))return refuse(phase,'positive-ink-coverage',i,row.changed);counts.push({changed:row.changed,dark:row.dark,...(renderedCoverage?{rendererAlpha:true}:{})});f=null;
   }
   const bw=privatePixelWords(base),cw=privatePixelWords(combined);for(let cell=0;cell<bw.length;cell++)if(Boolean(marker[cell])!==(bw[cell]!==cw[cell]))return refuse(phase,'full-union-coverage',-1,counts.reduce((n,r)=>n+r.changed,0));
   return counts;
  };
  const source=await check(a,c,srcQ,recoveredSourceRows?i=>recoveredSourceRows.read(i):readIsolatedClean,true);if(!source)return null;
  const target=await check(c,v,dstQ,readIsolatedVisible,false);if(!target)return null;
  // Immediate Preview proves the actual optical source/target composition
  // without manufacturing a downloadable Save or running its equality
  // regression. This explicitly cannot grant Save authority.
  if(previewOnly)return live()?immutable({source,target,sourceLineCount:source.length,targetLineCount:target.length,sourceOnly:true,paintAuthority:false,physicalAcceptance:'preview-candidate-held',saveVerified:false}):refuse('terminal','preview-current');
  const f=capture(await readFinal());if(!f||!live())return refuse('terminal','final-capture-current');
  for(let k=0;k<v.length;k+=4)if(!eq(v,f.pixels,k))return refuse('terminal','final-frame-equality');
  return live()&&equal(f.p,f.pixels)?immutable({source,target,sourceLineCount:source.length,targetLineCount:target.length,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held'}):refuse('terminal','final-current');
 }catch{return refuse('internal','exception');}finally{if(first&&typeof onRefusal==='function')try{onRefusal(first);}catch{}}
}

// Derive a uniform actual authored background only from source pixels that
// were independently removed within this exact source owner. Source-cleaned
// pixels may be shaded; a nonuniform/foreign removal does not authorize a
// guessed background or overwrite. Worker subsequently proves every change
// at all independent physical scales.
export function deriveAdaptiveParagraphBackdrop({before,clean,sourceScopes,recoveredSourceRows=null,ordinaryDraftSourceToken=null}={}){
 try{
  const w=ownData(before,'w'),h=ownData(before,'h'),a=ownData(before,'pixels'),b=ownData(clean,'pixels'),pa=ownData(before,'point'),pb=ownData(clean,'point');
  if(!before||!clean||before===clean||w!==ownData(clean,'w')||h!==ownData(clean,'h')||!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||!Number.isSafeInteger(w*h*4)||
    !reviewedFixedBytes(a,true)||!reviewedFixedBytes(b,true)||lengthGet.call(a)!==w*h*4||lengthGet.call(b)!==w*h*4||bufferGet.call(a)===bufferGet.call(b)||
    typeof pa!=='function'||typeof pb!=='function'||!Array.isArray(sourceScopes)||!sourceScopes.length||sourceScopes.some(q=>!rect(q)))return null;
  const aa=clampedCopy(a),bb=clampedCopy(b);
  const scopes=sourceScopes.map(q=>{
   const points=[[q[0],q[1]],[q[0],q[3]],[q[2],q[1]],[q[2],q[3]]].map(p=>{const x=pa(...p),y=pb(...p);if(!Array.isArray(x)||x.length!==2||!x.every(finite)||JSON.stringify(x)!==JSON.stringify(y))throw Error('geometry');return x;});
   return [Math.floor(Math.min(...points.map(p=>p[0]))),Math.floor(Math.min(...points.map(p=>p[1]))),Math.ceil(Math.max(...points.map(p=>p[0]))),Math.ceil(Math.max(...points.map(p=>p[1])))];
  });
  if(scopes.some(q=>!inside(q,[0,0,w,h]))||!equalClamped(a,aa)||!equalClamped(b,bb)||ownData(before,'pixels')!==a||ownData(clean,'pixels')!==b)return null;
  const recovered=!!recoveredSourceRows;if(recovered&&!recoveredOpticalSourceRowsCurrent(recoveredSourceRows,{original:before,clean,sourceScopes,ordinaryDraftSourceToken}))return null;
  let color=null,count=0;const colors=new Map();
  for(let k=0;k<aa.length;k+=4){
   if(aa[k]===bb[k]&&aa[k+1]===bb[k+1]&&aa[k+2]===bb[k+2]&&aa[k+3]===bb[k+3])continue;
   const x=k/4%w,y=Math.floor(k/4/w);
   if(aa[k+3]!==255||bb[k+3]!==255||!scopes.some(q=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3]))return null;
   const observed=[bb[k],bb[k+1],bb[k+2],bb[k+3]];color??=observed;if(!recovered&&!color.every((v,i)=>v===observed[i]))return null;if(recovered){const key=observed.join(','),entry=colors.get(key)??{color:observed,count:0};entry.count++;colors.set(key,entry);}count++;
  }
  if(recovered){if(!recoveredOpticalSourceRowsCurrent(recoveredSourceRows,{original:before,clean,sourceScopes,ordinaryDraftSourceToken}))return null;const ranked=[...colors.values()].sort((a,b)=>b.count-a.count);color=ranked[0]?.color??null;}return count&&color?Object.freeze(color):null;
 }catch{return null;}
}

// Preview-only raster clipping: never claim the raw PDF has exterior
// equality. Independently proven native source scopes and exact target
// scopes are the only regions copied from the derivative renderer.
export function clipAdaptivePreviewFrame({original,derived,scopes,protectedScopes=[],expectedExterior=null,retainVacancy=false}={}){
 try{
  const w=ownData(original,'w'),h=ownData(original,'h'),a=ownData(original,'pixels'),b=ownData(derived,'pixels'),pa=ownData(original,'point'),pb=ownData(derived,'point');
  if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||!Number.isSafeInteger(w*h*4)||w!==ownData(derived,'w')||h!==ownData(derived,'h')||!reviewedFixedBytes(a,true)||!reviewedFixedBytes(b,true)||lengthGet.call(a)!==w*h*4||lengthGet.call(b)!==w*h*4||bufferGet.call(a)===bufferGet.call(b)||typeof pa!=='function'||typeof pb!=='function'||!Array.isArray(scopes)||!scopes.length||!Array.isArray(protectedScopes)||[...scopes,...protectedScopes].some(q=>!rect(q)))return null;
  const control=expectedExterior?ownData(expectedExterior,'pixels'):null,pc=expectedExterior?ownData(expectedExterior,'point'):null;
  if(expectedExterior&&(w!==ownData(expectedExterior,'w')||h!==ownData(expectedExterior,'h')||!reviewedFixedBytes(control,true)||lengthGet.call(control)!==w*h*4||typeof pc!=='function'))return null;
  const aa=clampedCopy(a),bb=clampedCopy(b),cc=expectedExterior?clampedCopy(control):null,project=q=>{const v=[[q[0],q[1]],[q[2],q[3]]].map(x=>{const u=pa(...x),v=pb(...x);if(!Array.isArray(u)||u.length!==2||!u.every(finite)||JSON.stringify(u)!==JSON.stringify(v)||pc&&JSON.stringify(u)!==JSON.stringify(pc(...x)))throw Error('geometry');return u;});return [Math.floor(Math.min(v[0][0],v[1][0])),Math.floor(Math.min(v[0][1],v[1][1])),Math.ceil(Math.max(v[0][0],v[1][0])),Math.ceil(Math.max(v[0][1],v[1][1]))];};
  const allow=scopes.map(project),blocked=protectedScopes.map(project);if(allow.some(q=>!inside(q,[0,0,w,h]))||!equalClamped(a,aa)||!equalClamped(b,bb))return null;
  const has=(q,x,y)=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3],out=clampedCopy(aa),aw=privatePixelWords(aa),bw=privatePixelWords(bb),cw=cc?privatePixelWords(cc):null,ow=privatePixelWords(out);let discarded=0;
  // Test both exact comparisons before geometry. A raw unchanged pixel
  // still checks the independent exterior control when supplied. Only
  // pixels equal in both comparisons can avoid owner/protected scans.
  for(let cell=0;cell<aw.length;cell++){
   const changed=aw[cell]!==bw[cell],exteriorChanged=cw!==null&&cw[cell]!==bw[cell];
   if(!changed&&!exteriorChanged)continue;
   const x=cell%w,y=Math.floor(cell/w);
   if(!allow.some(q=>has(q,x,y))){if(exteriorChanged)return null;if(changed)discarded++;continue;}
   if(!changed)continue;
   if(blocked.some(q=>has(q,x,y)))return null;ow[cell]=bw[cell];
  }
  if(!equalClamped(a,aa)||!equalClamped(b,bb)||ownData(original,'pixels')!==a||ownData(derived,'pixels')!==b||expectedExterior&&(ownData(expectedExterior,'pixels')!==control||!equalClamped(control,cc)))return null;
  const frame={w,h,pixels:out,point:pa},result={frame,discarded,previewOnly:true};
  if(retainVacancy===true&&expectedExterior===null)clippedVacancyWitnesses.set(result,{original,derived,frame,a,b,out,aa,bb,sealed:clampedCopy(out),pointA:pa,pointB:pb,w,h});
  return result;
 }catch{return null;}
}
// The actual original renderer supplies conservative selected-show bounds,
// already quantized outward by its paint recorder. Every recorded group
// must belong to the exact native line and the whole conservative support
// must clear independently protected geometry. Larger actual overhang is
// retained rather than silently cropped at a fixed pixel threshold.
function deriveRecordedSourceScopes({sourceScopes,sourcePaintSupport,protectedScopes=[],page}={},limit){
 try{
  if(!rect(page)||!Array.isArray(sourceScopes)||!sourceScopes.length||sourceScopes.length>24||!Array.isArray(sourcePaintSupport)||sourcePaintSupport.length!==sourceScopes.length||!Array.isArray(protectedScopes)||[...sourceScopes,...protectedScopes].some(q=>!rect(q)))return null;
  const out=sourceScopes.map((q,i)=>{const group=sourcePaintSupport[i];
   if(!Array.isArray(group)||!group.length||group.length>limit||group.some(r=>!rect(r)||!inside(r,page)||!overlap(r,q)||JSON.stringify(r)===JSON.stringify(page)))throw Error('recorded-source-support');
   const scope=union([q,...group]);if(!inside(scope,page)||protectedScopes.some(p=>overlap(scope,p)))throw Error('recorded-source-protection');return scope;
  });
  return out;
 }catch{return null;}
}

export function deriveAdaptiveRecordedSourceScopes(args){return deriveRecordedSourceScopes(args,24);}
// Recovered physical rows have independent exact source SHOW groups and an
// existing whole-source 332 bound. Recorded display support must cover each
// selected show, in exact order, before the ordinary envelope guards apply.
export function deriveRecoveredRecordedSourceScopes(args={}){
 try{
  const groups=args.sourceShowGroups,support=args.sourcePaintSupport;
  if(!Array.isArray(groups)||!Array.isArray(support)||groups.length!==support.length||groups.some((g,i)=>!Array.isArray(g)||!g.length||!Array.isArray(support[i])||support[i].length!==g.length))return null;
  const all=groups.flat();if(all.length>332||all.some((n,i)=>!Number.isSafeInteger(n)||n<0||i&&n<=all[i-1]))return null;
  return deriveRecordedSourceScopes(args,332);
 }catch{return null;}
}

// Conservative renderer recorded rectangles can cross a foreign geometric
// envelope even when no actually removed source pixel reaches it. Derive
// only minimal actual changed-pixel support of the exact original/clean
// pair, never waive protected ink. This is a source-scope proposal, not
// paint authority: the independent original isolated line renders, full
// raw exterior and target/host proof are still mandatory downstream.
export function deriveAdaptiveMeasuredSourceScopes({sourceScopes,sourcePaintSupport,protectedScopes=[],page,original,clean,current}={}){
 try{
  const w=ownData(original,'w'),h=ownData(original,'h'),a=ownData(original,'pixels'),b=ownData(clean,'pixels'),pa=ownData(original,'point'),pb=ownData(clean,'point');
  if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||!Number.isSafeInteger(w*h*4)||w!==ownData(clean,'w')||h!==ownData(clean,'h')||!reviewedFixedBytes(a,true)||!reviewedFixedBytes(b,true)||lengthGet.call(a)!==w*h*4||lengthGet.call(b)!==w*h*4||bufferGet.call(a)===bufferGet.call(b)||typeof pa!=='function'||typeof pb!=='function'||typeof current!=='function'||!rect(page)||!Array.isArray(sourceScopes)||!sourceScopes.length||sourceScopes.length>24||!Array.isArray(sourcePaintSupport)||sourcePaintSupport.length!==sourceScopes.length||!Array.isArray(protectedScopes)||protectedScopes.length>6000)return null;
  if(sourceScopes.some((q,i)=>!rect(q)||!inside(q,page)||sourceScopes.some((v,j)=>i!==j&&overlap(q,v)))||protectedScopes.some(q=>!rect(q))||sourcePaintSupport.some(g=>!Array.isArray(g)||!g.length||g.length>24||g.some(q=>!rect(q)||!inside(q,page)||JSON.stringify(q)===JSON.stringify(page))))return null;
  const aa=clampedCopy(a),bb=clampedCopy(b),geo=JSON.stringify([sourceScopes,sourcePaintSupport,protectedScopes,page]),geometrySha=boundedSourceSHA256(geo);
  if(!geometrySha)return null;
  let valid=true;const fixed=()=>ownData(original,'pixels')===a&&ownData(clean,'pixels')===b&&ownData(original,'point')===pa&&ownData(clean,'point')===pb&&ownData(original,'w')===w&&ownData(original,'h')===h&&ownData(clean,'w')===w&&ownData(clean,'h')===h&&JSON.stringify([sourceScopes,sourcePaintSupport,protectedScopes,page])===geo&&equalClamped(a,aa)&&equalClamped(b,bb);
  const live=()=>{try{return valid=valid&&fixed()&&current()===true&&fixed();}catch{return valid=false;}};
  if(!live())return null;
  const point=(x,y)=>{const v=pa(x,y);if(!fixed()||!Array.isArray(v)||v.length!==2||!v.every(finite))throw Error('measured-source-point');const z=pb(x,y);if(!fixed()||JSON.stringify(v)!==JSON.stringify(z))throw Error('measured-source-point');return v;};
  const ll=point(page[0],page[1]),lr=point(page[2],page[1]),ul=point(page[0],page[3]),ur=point(page[2],page[3]);
  if(lr[1]!==ll[1]||ul[0]!==ll[0]||ur[0]!==lr[0]||ur[1]!==ul[1]||lr[0]<=ll[0]||ul[1]>=ll[1])return null;
  const sx=(lr[0]-ll[0])/(page[2]-page[0]),sy=(ll[1]-ul[1])/(page[3]-page[1]);
  if(!finite(sx)||!finite(sy)||sx<=0||sy<=0)return null;
  // The actual two renderers gave the same upright affine viewport.
  const project=q=>[Math.floor(ll[0]+(q[0]-page[0])*sx),Math.floor(ll[1]-(q[3]-page[1])*sy),Math.ceil(ll[0]+(q[2]-page[0])*sx),Math.ceil(ll[1]-(q[1]-page[1])*sy)];
  const native=sourceScopes.map(project),recorded=sourcePaintSupport.map(g=>g.map(project)),blocked=protectedScopes.map(project),has=(q,x,y)=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3];
  if(native.some(q=>!rect(q)||!inside(q,[0,0,w,h]))||recorded.some(g=>g.some(q=>!rect(q)||!inside(q,[0,0,w,h]))))return null;
  const bounds=native.map(()=>null),counts=native.map(()=>0),aw=privatePixelWords(aa),bw=privatePixelWords(bb);let exterior=0,protectedChanges=0,ambiguous=0,changed=0;
  for(let cell=0;cell<aw.length;cell++){
   if(aw[cell]===bw[cell])continue;
   const x=cell%w,y=Math.floor(cell/w),inNative=native.flatMap((q,i)=>has(q,x,y)?[i]:[]),owners=recorded.flatMap((g,i)=>g.some(q=>has(q,x,y))?[i]:[]);
   const isProtected=blocked.some(q=>has(q,x,y));
   if(!inNative.length&&!owners.length){exterior++;if(isProtected)protectedChanges++;continue;}
   // No source paint is allowed in an independently protected pixel.
   if(isProtected){protectedChanges++;continue;}
   const owner=inNative.length===1?inNative[0]:inNative.length===0&&owners.length===1?owners[0]:-1;
   if(owner<0){ambiguous++;continue;}
   if(aa[cell*4+3]!==255||bb[cell*4+3]!==255)return null;
   const q=bounds[owner];bounds[owner]=q?[Math.min(q[0],x),Math.min(q[1],y),Math.max(q[2],x+1),Math.max(q[3],y+1)]:[x,y,x+1,y+1];counts[owner]++;changed++;
  }
  const diagnostic=(reason,scopes=null)=>live()?Object.freeze({reason,scopes,geometrySha,changedPixels:changed,protectedChanges,ambiguous,exterior,sourceOnly:true,paintAuthority:false,current:live}):null;
  if(protectedChanges)return diagnostic('protected-delta-held');
  if(ambiguous)return diagnostic('ambiguous-delta-held');
  if(bounds.some(q=>!q))return diagnostic('empty-delta-held');
  const fromPixels=q=>[page[0]+(q[0]-ll[0])/sx,page[1]+(ll[1]-q[3])/sy,page[0]+(q[2]-ll[0])/sx,page[1]+(ll[1]-q[1])/sy];
  const scopes=sourceScopes.map((q,i)=>union([q,fromPixels(bounds[i])]));
  if(scopes.some((q,i)=>!rect(q)||!inside(q,page)||protectedScopes.some(v=>overlap(q,v))||scopes.some((v,j)=>i!==j&&overlap(q,v))))return diagnostic('protected-geometry-held');
  const projected=scopes.map(project);
  if(projected.some((q,i)=>!inside(bounds[i],q)))return diagnostic('geometry-held');
  return diagnostic('current',immutable(scopes));
 }catch{return null;}
}
