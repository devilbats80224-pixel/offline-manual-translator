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
