// Exact source-authored style projection for adaptive paragraph reflow.
// Semantic translation ownership is provided independently by the current
// source lease; this module does not approve or alter a translation.
import {readPublisherResidueToolRelation,resolvePublisherResidueToolCommittedTarget,isPublisherResidueToolReflowSource} from './publisher-residue-tool-relations.mjs';
import {pdfEmphasisPlan} from './pdf-style.mjs';
const normal=t=>t.normalize('NFC').replace(/\s/gu,'');
const role=r=>({ink:r.ink,bold:r.bold,italic:r.italic});
const same=(a,b)=>a?.ink===b?.ink&&a?.bold===b?.bold&&a?.italic===b?.italic;
const valid=r=>r&&typeof r.text==='string'&&typeof r.bold==='boolean'&&typeof r.italic==='boolean'&&typeof r.ink==='string'&&/^#[0-9a-f]{6}$/iu.test(r.ink);
const exactOnce=(text,part)=>{const i=text.indexOf(part);return i>=0&&text.indexOf(part,i+part.length)<0?i:-1;};
const freeze=x=>{if(x&&typeof x==='object'){for(const v of Object.values(x))freeze(v);Object.freeze(x);}return x;};

// Reuse the publisher's current closed whole-clause relation, not a
// page-specific guessed emphasis or a detached legacy phrase. Preserve
// parentheses only when those actual source glyphs have the same role.
function residueToolSpan(source,target,ctx,minor,committedTarget){
 const chosen=resolvePublisherResidueToolCommittedTarget(source,ctx,target);if(!chosen||chosen.variant&&committedTarget!==target)return null;
 if(!isPublisherResidueToolReflowSource(source))return null;
 const sourceFocus=normal(minor.text),stem=normal('UNLOAD ScrubPAD AS NECESSARY');
 const left=sourceFocus.startsWith('('),right=sourceFocus.endsWith(')');
 if(sourceFocus!==(left?'(':'')+stem+(right?')':''))return null;
 const targetFocus=(left?'（':'')+('視需要清除 ScrubPAD '+(chosen.variant?'清潔':'')+'研磨墊附著的沉積物')+(right?'）':'');
 const at=exactOnce(target,targetFocus);if(at<0)return null;
 return {start:at,end:at+targetFocus.length,...role(minor)};
}

export function resolveAdaptiveParagraphStyles({source,target,runs,context,edition,page,ordinal,approvedTargetCurrent=()=>false,committedTarget}={}){
 try{
  if(typeof source!=='string'||typeof target!=='string'||!source.trim()||!target.trim()||!Array.isArray(runs)||!runs.length||
    runs.length>300||runs.some(r=>!valid(r))||normal(runs.map(r=>r.text).join(''))!==normal(source)||approvedTargetCurrent()!==true)return null;
  const totals=new Map();for(const r of runs){const key=JSON.stringify(role(r)),record=totals.get(key)??{style:role(r),weight:0};record.weight+=normal(r.text).length;totals.set(key,record);}
  const ranked=[...totals.values()].sort((a,b)=>b.weight-a.weight);
  if(!ranked.length||ranked[1]?.weight===ranked[0].weight)return null;
  const baseStyle=ranked[0].style;
  // This neutral-ink carrier retains exact bold/italic variants. Other
  // authored foreground colors use the existing independent color witness
  // lane rather than a generalized near-color or guessed paint mapping.
  if(ranked.some(r=>r.style.ink!=='#000000'))return null;
  const minors=[];let next=null;
  for(const r of runs){
   if(!normal(r.text))continue;
   if(same(role(r),baseStyle)){next=null;continue;}
   if(next&&same(role(next),role(r)))next.text+=r.text;
   else {next={...role(r),text:r.text};minors.push(next);}
  }
  if(!minors.length)return approvedTargetCurrent()===true?freeze({baseStyle,styles:[]}):null;
  let styles=null;
  if(minors.length===1){const exact=residueToolSpan(source,target,context,minors[0],committedTarget);if(exact)styles=[exact];}
  if(!styles){
   const plan=pdfEmphasisPlan(runs,target,{source,edition,page,ordinal});
   if(!plan||!same({...plan.base,ink:plan.base.ink??'#000000'},baseStyle)||plan.spans.length!==minors.length)return null;
   styles=plan.spans.map((span,i)=>{const at=exactOnce(target,span.target),s={ink:span.ink??'#000000',bold:span.bold,italic:span.italic};return at<0||!same(s,role(minors[i]))?null:{start:at,end:at+span.target.length,...s};});
  }
  if(styles.some(x=>!x)||styles.some((x,i)=>i&&x.start<styles[i-1].end)||approvedTargetCurrent()!==true)return null;
  return freeze({baseStyle,styles});
 }catch{return null;}
}

// Exact reviewed whole content and ordered source-emphasis correspondences.
// Neither this table nor its source marks authorize a translation or paint.
const underlinePins=new Map([
 ['465c20450a8c89963b4e1fe31596bd59ad583b3196414c5ddcca8989d7457fdf',['cce0cfce794ea4d8004c8c976bbfdb90a4abaffde1b5fd53cdfaeecaba0b700c',[
 ['f905b19542ed08c9a9c26543cca32e5711d207dcffb81b4cdb44ce0b989431c9','再只用右側標記','只'],
 ['f905b19542ed08c9a9c26543cca32e5711d207dcffb81b4cdb44ce0b989431c9','系統僅採用右側','僅'],
 ['254bb97b57f12e1608fefc4517de768427b2fd6d2cffbbfcbc09f3c818198d5f','不適用於 X 軸對準','不']]]],
 ['1edce077d8e8ae0d4f8de2c5f238723fee981793966f000c009c47decf46b9c1',['292dd9f922ebf2b373ead505c02874402fa2d22bc7133884c9a41ab273b7dc9e',[
 ['a88df23b28bd716a07daa059cbbd571cf49c2077707ed7fd347f31c99f885381','標準對準標記（Standard Keys）','標準對準標記（Standard Keys）']]]]
]);
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
export function mergeAdaptiveUnderlineStyles({source,target,plan,marks,shows}={}){
 try{
  if(!plan||!Array.isArray(marks)||!Array.isArray(shows))return null;
  if(!marks.length)return plan;
  const pin=underlinePins.get(sha(source));if(!pin||pin[0]!==sha(target)||pin[1].length!==marks.length)return null;
  const spans=[];let prior=-1;
  for(const [i,m] of marks.entries()){
   const [sourceSha,context,part]=pin[1][i],q=shows.find(v=>v.i===m.showIndex);
   if(!q||m.showIndex<=prior||m.sourceSpanSHA!==sourceSha||sha(q.text)!==sourceSha||m.ink!=='#000000')return null;
   prior=m.showIndex;
   const a=exactOnce(target,context),b=exactOnce(context,part);if(a<0||b<0)return null;
   const h=(q.bounds[3]-q.bounds[1])/1.1,baseline=q.bounds[1]+.22*h,underlineOffset=(baseline-m.bounds[3])/h,underlineThickness=(m.bounds[3]-m.bounds[1])/h;
   if(!Number.isFinite(underlineOffset)||!Number.isFinite(underlineThickness)||underlineOffset<.06||underlineOffset>.31||underlineThickness<=0||underlineThickness>.14||underlineOffset+underlineThickness>.31)return null;
   spans.push({start:a+b,end:a+b+part.length,underlineOffset,underlineThickness});
  }
  if(spans.some((r,i)=>i&&r.start<spans[i-1].end))return null;
  const points=[...new Set([...plan.styles,...spans].flatMap(r=>[r.start,r.end]))].sort((a,b)=>a-b),styles=[];
  for(let i=0;i+1<points.length;i++){const start=points[i],end=points[i+1],s=plan.styles.find(r=>r.start<=start&&r.end>=end),u=spans.find(r=>r.start<=start&&r.end>=end);if(s||u)styles.push({start,end,...role(s??plan.baseStyle),...(u?{underlineOffset:u.underlineOffset,underlineThickness:u.underlineThickness}:{})});}
  return freeze({baseStyle:plan.baseStyle,styles});
 }catch{return null;}
}
