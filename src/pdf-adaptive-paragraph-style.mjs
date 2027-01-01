// Exact source-authored style projection for adaptive paragraph reflow.
// Semantic translation ownership is provided independently by the current
// source lease; this module does not approve or alter a translation.
import {readPublisherResidueToolRelation,resolvePublisherResidueToolCommittedTarget,isPublisherResidueToolReflowSource} from './publisher-residue-tool-relations.mjs';
import {pdfEmphasisPlan} from './pdf-style.mjs';
import {compileNativeMicroUnitIdentity} from './native-micro-unit-identity.mjs';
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

export function resolveAdaptiveParagraphStyles({source,target,runs,context,edition,page,ordinal,approvedTargetCurrent=()=>false,committedTarget,onRefusal}={}){
 const refuse=code=>{try{onRefusal?.(code);}catch{}return null;};
 try{
  if(typeof source!=='string'||typeof target!=='string'||!source.trim()||!target.trim()||!Array.isArray(runs)||!runs.length||
    runs.length>300||runs.some(r=>!valid(r)))return refuse('p1');
  if(!compileNativeMicroUnitIdentity(source)?.exact(runs.map(r=>r.text).join('')))return refuse('p2');
  if(approvedTargetCurrent()!==true)return refuse('p3');
  const totals=new Map();for(const r of runs){const key=JSON.stringify(role(r)),record=totals.get(key)??{style:role(r),weight:0};record.weight+=normal(r.text).length;totals.set(key,record);}
  const ranked=[...totals.values()].sort((a,b)=>b.weight-a.weight);
  if(!ranked.length||ranked[1]?.weight===ranked[0].weight)return refuse('p4');
  const baseStyle=ranked[0].style;
  // This neutral-ink carrier retains exact bold/italic variants. Other
  // authored foreground colors use the existing independent color witness
  // lane rather than a generalized near-color or guessed paint mapping.
  if(ranked.some(r=>r.style.ink!=='#000000'))return refuse('p5');
  const minors=[];let next=null;
  for(const r of runs){
   if(!normal(r.text))continue;
   if(same(role(r),baseStyle)){next=null;continue;}
   if(next&&same(role(next),role(r)))next.text+=r.text;
   else {next={...role(r),text:r.text};minors.push(next);}
  }
  if(!minors.length)return approvedTargetCurrent()===true?freeze({baseStyle,styles:[]}):refuse('p3');
  let styles=null;
  if(minors.length===1){const exact=residueToolSpan(source,target,context,minors[0],committedTarget);if(exact)styles=[exact];}
  if(!styles){
   const plan=pdfEmphasisPlan(runs,target,{source,edition,page,ordinal});
   if(!plan||!same({...plan.base,ink:plan.base.ink??'#000000'},baseStyle)||plan.spans.length!==minors.length)return refuse('p6');
   styles=plan.spans.map((span,i)=>{const at=exactOnce(target,span.target),s={ink:span.ink??'#000000',bold:span.bold,italic:span.italic};return at<0||!same(s,role(minors[i]))?null:{start:at,end:at+span.target.length,...s};});
  }
  if(styles.some(x=>!x)||styles.some((x,i)=>i&&x.start<styles[i-1].end))return refuse('p7');
  if(approvedTargetCurrent()!==true)return refuse('p3');
  return freeze({baseStyle,styles});
 }catch{return refuse('p8');}
}

// Exact reviewed whole content and ordered source-emphasis correspondences.
// Neither this table nor its source marks authorize a translation or paint.
const underlinePins=new Map([
 ['69c6aa067aa658dbf768218f0954ea913ae44fc08e9dc6cd853634789c2d8fdf',['cb973e6bc91736f21a54410532ca85106fbdb7034bd0b71528dba781d94e1252',[
 ['c30dbfb117ec9f2edf2bfc4d5ad5b6def8372291ce4474de3055308cf1ed06bd','微影製造製程只使用光罩對準機','光罩對準機']]]],
 ['465c20450a8c89963b4e1fe31596bd59ad583b3196414c5ddcca8989d7457fdf',['cce0cfce794ea4d8004c8c976bbfdb90a4abaffde1b5fd53cdfaeecaba0b700c',[
 ['f905b19542ed08c9a9c26543cca32e5711d207dcffb81b4cdb44ce0b989431c9','再只用右側標記','只'],
 ['f905b19542ed08c9a9c26543cca32e5711d207dcffb81b4cdb44ce0b989431c9','系統僅採用右側','僅'],
 ['254bb97b57f12e1608fefc4517de768427b2fd6d2cffbbfcbc09f3c818198d5f','不適用於 X 軸對準','不']]]],
 ['1edce077d8e8ae0d4f8de2c5f238723fee981793966f000c009c47decf46b9c1',['292dd9f922ebf2b373ead505c02874402fa2d22bc7133884c9a41ab273b7dc9e',[
 ['a88df23b28bd716a07daa059cbbd571cf49c2077707ed7fd347f31c99f885381','標準對準標記（Standard Keys）','標準對準標記（Standard Keys）']]]],
 ['f6a16a6cf37d1dfbb83278450345c639e587407dbe7b40ed15737632652d6039',['09e6ec2fdf98f5f3cf49f411e0e385e8663e6197663df1675d9360a7c99e7b74',[
 ['b4c2fe0b7b46cec3e4acf30bdca5982d20534f7e1a33f6a972d06bdb42a19b99','柯勒（Köhler）照明','柯勒（Köhler）']]]],
 ['f18d1bb97519ec669a5a54fb44473c0df33640a8a317face78172107a359d9bd',['636346311b86f951e13bad9be2d105db771d6484c7081f0dd5b6bdd7913cf8a3',[
 ['fe95ee7bc7fee86798bcfd17e1ca67a2003bb4a216bb6776bc82821a3c1bc4b3','稱為步進掃描曝光機','步進掃描曝光機']]]],
 ['67f629f6d2a1883c03f1e284e8f5cd2bca648591b3474dd7f8e4405200ce7300',['472779102c0339ae5c0f576981c0ed5c08871889fd42af7c977aec3683597573',[
 ['e553706eb3c16c0892741c0887a9fc4d2c3289d43bf87c8f16d7ea0c82da8463','另須考慮各設備的焦深（DOF）','焦深']]]],
 ['30b81a8d6430992430e53745bc016d15612f53c60766350000b54dab87c6c356',['e83aaaae209303eb26ef0b80ef7606cdf8972b0a34a227c42b60476bbc5a534a',[
 ['0967115f2813a3541eaef77de9d9d5773f1c0c04314b0bbfe4ff3b3b1c55b5d5','同一單元','同一'],
 ['39d02b42938b2b75d027ebeb25c9d1fd0b71b6e0453e217a2e85cedc7e4637b4','同一單元','單元'],
 ['32e4896ea5aef38d499ac4c4d8b4940bc0b1a29462817199cbaef71bfe742a1a','GDSII 檔案','GDSII'],
 ['f3c7807d475073ba009bf4801b2d934e9f0126cb96dd19a27dbffcae23a7f5a3','GDS 圖層編號','編號'],
 ['9df50fc8b2366d4f1c237f689bd58545c37f99be180ad09a866f766eaeb83fc4','最上層單元的名稱','最上層單元'],
 ['2348f2553f4cde8b82411b8ffab02605da70f91ac6afd5e2424b04e0d3611c73','所有使用到的子單元','子單元']]]],
 ['6262b540def7bb4dd3eb61f3f4aba4e4e72680787331be234fe57183786c6522',['eb3311e3a25595d733ac4d81634c8087918f0d0878dd6e7d8f2f175174be1ddb',[
 ['3c1be601d9fbe7108f40faa3bb851146505fe02e13db278d06553e5793b2a928','光罩偏置（Mask Bias）','光罩偏置（Mask Bias）'],
 ['de532817ae78b6a82735450a68f3e4b373b0c851e3384575f0f57deb6447cfa8','KLA-Tencor PROLITH 軟體','KLA-Tencor PROLITH']]]],
 ['84ef7be63dfc9d2d6eba527d69d0a6b8b73ab693f4c8bd8b2130f76811fbd680',['c29ffb67d22f0a76d8fa9d0f0653f668c2d317f20e864f0e58f7a9df0dab9220',[
 ['a5e6be46aeccb57d27f46207143db319bb19b982cbc9dc0f19f549cba7cfab6b','40% 或更大的振盪','40% 或更大'],
 ['9926855be68c301b33be788c079c22ea9f6b1e3adac062a5d2f819de09105176','擺動曲線（Swing Curve）','擺動曲線（Swing Curve）']]]],
 ['ef12444192f3926ac751c0ee558b7d0d7eda76b8ca0323db5c0bbebb3ac0d93c',['4fefcebc2f6d8443b59ad2ed7a5394b1bc844c42015d1e40d3d928681a46e530',[
 ['9c311a0ac917421a71986f5f2fab585029ebf64cebf0cd0d78e30d518f6bf3b6','焦點／曝光劑量矩陣（Focus/Dose Matrix）','焦點／曝光劑量矩陣（Focus/Dose Matrix）'],
 ['4b030d50a48ae963581080a76e6f407e5161fac8d0d1bc3c66887ebf9219858d','精細曝光陣列（Exposure Array）','精細曝光陣列（Exposure Array）']]]]
]);
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
export function mergeAdaptiveUnderlineStyles({source,target,plan,marks,shows,onRefusal}={}){
 const refuse=code=>{try{onRefusal?.(code);}catch{}return null;};
 try{
  if(!plan||!Array.isArray(marks)||!Array.isArray(shows))return refuse('u1');
  if(!marks.length)return plan;
  const pin=underlinePins.get(sha(source));if(!pin||pin[0]!==sha(target)||pin[1].length!==marks.length)return refuse('u2');
  const spans=[];let prior=-1;
  for(const [i,m] of marks.entries()){
   const [sourceSha,context,part]=pin[1][i],indices=m.showIndices??[m.showIndex],at=shows.findIndex(v=>v.i===m.showIndex),q=shows[at],group=shows.slice(at,at+indices.length);
   if(!q||!Array.isArray(indices)||!indices.length||indices.length>24||m.showIndex<=prior||group.length!==indices.length||group.some((v,j)=>v.i!==indices[j]||j&&v.i<=group[j-1].i)||m.sourceSpanSHA!==sourceSha||sha(group.map(v=>v.text).join(''))!==sourceSha||m.ink!=='#000000')return refuse('u3');
   prior=indices.at(-1);
   const a=exactOnce(target,context),b=exactOnce(context,part);if(a<0||b<0)return refuse('u4');
   const h=(q.bounds[3]-q.bounds[1])/1.1,baseline=q.bounds[1]+.22*h,underlineOffset=(baseline-m.bounds[3])/h,underlineThickness=(m.bounds[3]-m.bounds[1])/h;
   if(!Number.isFinite(underlineOffset)||!Number.isFinite(underlineThickness)||underlineOffset<.06||underlineOffset>.31||underlineThickness<=0||underlineThickness>.14||underlineOffset+underlineThickness>.31)return refuse('u5');
   spans.push({start:a+b,end:a+b+part.length,underlineOffset,underlineThickness});
  }
  if(spans.some((r,i)=>i&&r.start<spans[i-1].end))return refuse('u6');
  const points=[...new Set([...plan.styles,...spans].flatMap(r=>[r.start,r.end]))].sort((a,b)=>a-b),styles=[];
  for(let i=0;i+1<points.length;i++){const start=points[i],end=points[i+1],s=plan.styles.find(r=>r.start<=start&&r.end>=end),u=spans.find(r=>r.start<=start&&r.end>=end);if(s||u)styles.push({start,end,...role(s??plan.baseStyle),...(u?{underlineOffset:u.underlineOffset,underlineThickness:u.underlineThickness}:{})});}
  return freeze({baseStyle:plan.baseStyle,styles});
 }catch{return refuse('u7');}
}

// Exact current recovered source prose is already independently approved
// by the primary owner. Color/emphasis is a presentation role, not a new
// translation approval. Preserve each member's real dominant foreground
// and every exact retained literal that has a proven color occurrence.
// Unknown translated emphasis uses that member's real base style, never
// leaves the correct target English or invents a different foreground.
import {projectNativeRunInCelsiusStyleRuns} from './native-run-in-celsius-source.mjs';
import {readAdaptiveRecoveredAuthoredColorRoles,adaptiveRecoveredAuthoredRolesShareCurrent,readAdaptiveRecoveredAuthoredRolesAtContinuation,readAdaptiveUniformAuthoredColorRoles,readAdaptiveExactAuthoredColorRoles} from './native-adaptive-authored-font.mjs';
const recoveredInkPolicies=new WeakMap(),uniformInkPolicies=new WeakMap(),literalInkPolicies=new WeakMap();
const inkRGB=s=>typeof s==='string'&&/^#[0-9a-f]{6}$/iu.test(s)?s.toLowerCase():null;
export function readRecoveredAuthoredInkPolicy(token,target){
 const literal=literalInkPolicies.get(token);
 if(literal){if(literal.target!==target)return null;try{literal.valid=Boolean(literal.valid&&!!readAdaptiveExactAuthoredColorRoles(literal.authoredProof)&&literal.current()===true&&!!readAdaptiveExactAuthoredColorRoles(literal.authoredProof));return literal.valid?literal.data:null;}catch{literal.valid=false;return null;}}
 const uniform=uniformInkPolicies.get(token);
 if(uniform){if(uniform.target!==target)return null;try{uniform.valid=Boolean(uniform.valid&&!!readAdaptiveUniformAuthoredColorRoles(uniform.authoredProof)&&uniform.current()===true&&!!readAdaptiveUniformAuthoredColorRoles(uniform.authoredProof));return uniform.valid?uniform.data:null;}catch{uniform.valid=false;return null;}}
 const p=recoveredInkPolicies.get(token);if(!p||p.target!==target)return null;
 try{
  // A genuine same-callback proof already executes this exact policy
  // callback once, with full authored operator/owner validation before
  // and after. Do not recursively execute the same source proof twice
  // again; distinct callbacks keep the independent original fence.
  if(!p.valid||p.physical.current()!==true){p.valid=false;return null;}
  const sameCurrent=adaptiveRecoveredAuthoredRolesShareCurrent(p.authoredProof,p.physical,p.targets,p.current);
  p.valid=Boolean(readAdaptiveRecoveredAuthoredColorRoles(p.authoredProof,p.physical,p.targets)&&
   (sameCurrent||p.current()===true&&p.physical.current()===true&&readAdaptiveRecoveredAuthoredColorRoles(p.authoredProof,p.physical,p.targets)));
  return p.valid?p.data:null;
 }catch{p.valid=false;return null;}
}
// Undefined means the exact carrier continuation lineage is not admitted;
// null means the admitted real proof has gone stale. Never fall back from
// observed stale state to a fresh callback or a copied source token.
export function readRecoveredAuthoredInkPolicyAtContinuation(token,target,continuation){
 const p=recoveredInkPolicies.get(token);if(!p||p.target!==target)return undefined;
 if(!p.valid)return null;
 try{
  if(p.physical.current()!==true){p.valid=false;return null;}
  const rows=readAdaptiveRecoveredAuthoredRolesAtContinuation(p.authoredProof,p.physical,p.targets,p.current,continuation);
  if(rows===undefined)return undefined;
  p.valid=!!rows;return p.valid?p.data:null;
 }catch{p.valid=false;return null;}
}
// The whole ordinary owner has one genuinely authored foreground and
// font trait role. No per-word guessed mapping or mixed-color flattening.
export function resolveUniformAdaptiveParagraphStyles({source,target,authoredProof,current}={}){
 try{
  const rows=readAdaptiveUniformAuthoredColorRoles(authoredProof);
  if(!rows?.length||typeof source!=='string'||typeof target!=='string'||!target.trim()||!compileNativeMicroUnitIdentity(source)?.exact(rows.flat().map(r=>r.text).join(''))||typeof current!=='function'||current()!==true)return null;
  const all=rows.flat(),baseStyle=role(all[0]);if(!valid(all[0])||baseStyle.ink==='#000000'||!all.every(r=>valid(r)&&same(r,baseStyle))||!readAdaptiveUniformAuthoredColorRoles(authoredProof))return null;
  const data=freeze({sourceInkRows:rows.map(()=>[baseStyle.ink]),palette:[baseStyle.ink],target,baseStyle,styles:[],styleProjection:'authored-uniform-owner',sourceOnly:true,paintAuthority:false}),token=Object.freeze({});
  uniformInkPolicies.set(token,{authoredProof,target,current,valid:true,data});
  return readRecoveredAuthoredInkPolicy(token,target)?Object.freeze({plan:Object.freeze({baseStyle:data.baseStyle,styles:data.styles}),token}):null;
 }catch{return null;}
}
// Exact source literal tokens can retain different authored roles inside
// the same token (e.g. SKU prefix or raised trademark). No color is inferred
// for unmatched translated prose, and every minority source glyph must map.
function projectExactAuthoredLiteralTokenStyles({source,target,runs}={}){
 try{
  if(typeof source!=='string'||typeof target!=='string'||!source||!target||!Array.isArray(runs)||!runs.length||runs.some(r=>!valid(r))||normal(runs.map(r=>r.text).join(''))!==normal(source))return null;
  const chars=runs.flatMap(r=>Array.from({length:normal(r.text).length},()=>role(r))),totals=new Map();
  for(const r of chars){const k=JSON.stringify(r),v=totals.get(k)??{style:r,n:0};v.n++;totals.set(k,v);}
  const ranked=[...totals.values()].sort((a,b)=>b.n-a.n);if(ranked.length<2||ranked[0].n===ranked[1].n||ranked.every(r=>r.style.ink==='#000000'))return null;
  const baseStyle=ranked[0].style,selected=new Set(),styles=[],tokens=[...source.matchAll(/[A-Za-z][A-Za-z0-9®™-]*|[0-9]+(?:\.[0-9]+)?/gu)];
  for(const m of tokens){
   const token=m[0],at=normal(source.slice(0,m.index)).length,end=at+token.length;
   if(!chars.slice(at,end).some(v=>!same(v,baseStyle)))continue;
   const dst=exactOnce(target,token);
   if(tokens.filter(q=>q[0]===token).length!==1||dst<0||/[A-Za-z0-9_-]/u.test(target[dst-1]??'')||/[A-Za-z0-9_-]/u.test(target[dst+token.length]??''))return null;
   let current=null;for(let j=at;j<end;j++){
    const st=chars[j],offset=dst+j-at;if(same(st,baseStyle)){current=null;continue;}
    selected.add(j);if(current&&same(current,st)&&current.end===offset)current.end++;
    else{current={start:offset,end:offset+1,...st};styles.push(current);}
   }
  }
  if(chars.some((v,i)=>!same(v,baseStyle)&&!selected.has(i))||!styles.length)return null;
  styles.sort((a,b)=>a.start-b.start);if(styles.some((r,i)=>i&&r.start<styles[i-1].end))return null;
  return freeze({baseStyle,styles});
 }catch{return null;}
}
// A complete contiguous role can be independently retained even when it
// contains more glyphs than the prose (e.g. a printed multi-part SKU).
// Likewise a whole numeric hour label has an exact value/unit correspondence.
// No arbitrary translated emphasis, mixed-role interior or guessed token is
// admitted; the existing raw/source/target/physical gates remain independent.
function projectCompleteAuthoredRoleStyles({source,target,runs}={}){
 try{
  if(typeof source!=='string'||typeof target!=='string'||!Array.isArray(runs)||!runs.length||runs.some(r=>!valid(r))||normal(runs.map(r=>r.text).join(''))!==normal(source))return null;
  const blocks=[];for(const r of runs){const last=blocks.at(-1);if(last&&same(last,r))last.text+=r.text;else blocks.push({...role(r),text:r.text});}
  if(blocks.length!==2||blocks.some(r=>!r.text.trim())||blocks.every(r=>r.ink==='#000000'))return null;
  const candidates=[];
  for(let i=0;i<2;i++){
   const block=blocks[i],part=block.text.trim();let focus=null;
   // A complete retained product designation must include an actual
   // alphanumeric identifier; arbitrary all-English translated prose
   // is not a valid reason to map a different role as base.
   if(/^[A-Za-z0-9][A-Za-z0-9®™ /–-]*[A-Za-z0-9®™]$/u.test(part)&&/[A-Za-z]+[0-9]+/u.test(part)&&exactOnce(source,part)>=0)focus=part;
   const hours=part.match(/^([0-9]+(?:\.[0-9]+)?)\s*hours?$/iu);
   if(hours&&exactOnce(normal(source),normal(part))>=0)focus=hours[1]+' 小時';
   if(!focus)continue;
   const at=exactOnce(target,focus);if(at<0||/[A-Za-z0-9_.-]/u.test(target[at-1]??'')||/[A-Za-z0-9_.-]/u.test(target[at+focus.length]??''))continue;
   if(!/\p{Script=Han}/u.test(target.slice(0,at)+target.slice(at+focus.length)))continue;
   candidates.push({baseStyle:role(blocks[1-i]),styles:[{start:at,end:at+focus.length,...role(block)}]});
  }
  return candidates.length===1?freeze(candidates[0]):null;
 }catch{return null;}
}
export function projectExactAuthoredLiteralStyles(input={}){
 return projectExactAuthoredLiteralTokenStyles(input)??projectCompleteAuthoredRoleStyles(input);
}
export function resolveExactAuthoredLiteralStyles({source,target,authoredProof,current}={}){
 try{const rows=readAdaptiveExactAuthoredColorRoles(authoredProof);if(!rows?.length||typeof current!=='function'||current()!==true)return null;
  const plan=projectExactAuthoredLiteralStyles({source,target,runs:rows.flat()});if(!plan||!readAdaptiveExactAuthoredColorRoles(authoredProof)||!current())return null;
  const data=freeze({...plan,sourceInkRows:rows.map(r=>[...new Set(r.map(z=>z.ink))]),palette:[...new Set(rows.flat().map(r=>r.ink))],target,styleProjection:'authored-exact-literal-owner',sourceOnly:true,paintAuthority:false}),token=Object.freeze({});
  literalInkPolicies.set(token,{authoredProof,target,current,valid:true,data});return readRecoveredAuthoredInkPolicy(token,target)?Object.freeze({plan,token}):null;
 }catch{return null;}
}
// Bind target color and traits to exact committed target offsets. The
// policy may choose a source-derived base when translation emphasis is
// ambiguous; no equality to the source's physical formatting is claimed.
export function recoveredAuthoredTargetRunsCurrent(token,target,runs){
 try{
  const p=readRecoveredAuthoredInkPolicy(token,target);if(!p||!Array.isArray(runs)||!runs.length)return false;
  const expected=offset=>p.styles.find(q=>q.start<=offset&&offset<q.end)??p.baseStyle;let at=0;
  for(const r of runs){
   if(!r||typeof r.text!=='string'||!r.text.length||r.start!==at||r.end!==at+r.text.length||target.slice(at,r.end)!==r.text||!same(r,expected(at)))return false;
   const points=p.styles.flatMap(q=>[q.start,q.end]).filter(n=>n>at&&n<r.end);if(points.some(n=>!same(r,expected(n))))return false;at=r.end;
  }
  return at===target.length&&!!readRecoveredAuthoredInkPolicy(token,target);
 }catch{return false;}
}
export function resolveRecoveredAdaptiveParagraphStyles({physical,authoredProof,sourceRunsByLine=null,targets,current,onRefusal}={}){
 const refuse=code=>{try{onRefusal?.(code);}catch{}return null;};
 try{
  const verified=readAdaptiveRecoveredAuthoredColorRoles(authoredProof,physical,targets);if(!verified||sourceRunsByLine!==null&&(!Array.isArray(sourceRunsByLine)||sourceRunsByLine.length!==verified.length||verified.some((row,i)=>{const r=Object.getOwnPropertyDescriptor(sourceRunsByLine,String(i))?.value;return !Array.isArray(r)||r.length!==row.length||row.some((q,j)=>{const x=Object.getOwnPropertyDescriptor(r,String(j))?.value;return !x||['text','ink','bold','italic'].some(k=>!Object.is(Object.getOwnPropertyDescriptor(x,k)?.value,q[k]));});})))return refuse('r1');sourceRunsByLine=verified;
  if(!physical?.current()||sourceRunsByLine.length!==physical.rows.length||!Array.isArray(targets)||targets.length!==physical.sources.length||targets.some(t=>typeof t!=='string'||!t.trim())||typeof current!=='function')return refuse('r2');
  const raw=sourceRunsByLine.flat(),semantic=projectNativeRunInCelsiusStyleRuns(physical,raw);
  if(!semantic||raw.some(r=>!valid(r))||current()!==true||!physical.current())return refuse('r3');
  const chars=[];for(const r of semantic){const style={...role(r),ink:inkRGB(r.ink)};if(!style.ink)return refuse('r4');for(const c of normal(r.text))for(let i=0;i<c.length;i++)chars.push(style);}
  const dominant=styles=>{const totals=new Map();for(const r of styles){const k=JSON.stringify(r),q=totals.get(k)??{style:r,n:0};q.n++;totals.set(k,q);}return [...totals.values()].sort((a,b)=>b.n-a.n)[0]?.style;};
  const baseStyle=dominant(chars);if(!baseStyle)return refuse('r5');
  const sourceInkRows=sourceRunsByLine.map(rr=>[...new Set(rr.map(r=>inkRGB(r.ink)))]),palette=[...new Set(chars.map(r=>r.ink))];
  if(sourceInkRows.some(a=>!a.length||a.some(x=>!x)))return refuse('r5');
  const target=targets.join(' '),styles=[];let srcAt=0,dstAt=0;
  for(const [i,source] of physical.sources.entries()){
   const text=targets[i],n=normal(source).length,member=chars.slice(srcAt,srcAt+n),memberStyle=dominant(member);if(!memberStyle||member.length!==n)return refuse('r6');
   // Exact literal tokens are preserved only when the same unique
   // full token exists in this exact source and committed target member.
   const tokens=[...source.matchAll(/[A-Za-z][A-Za-z0-9®™-]*|\d+(?:\.\d+)?(?:°C)?/gu)],overrides=[];
   for(const m of tokens){
    const literal=m[0];if(tokens.filter(q=>q[0]===literal).length!==1)continue;
    const a=normal(source.slice(0,m.index)).length,roles=member.slice(a,a+normal(literal).length),style=roles[0];if(!style||roles.some(r=>!same(r,style))||same(style,memberStyle))continue;
    const at=exactOnce(text,literal);if(at<0||/[A-Za-z0-9_-]/u.test(text[at-1]??'')||/[A-Za-z0-9_-]/u.test(text[at+literal.length]??''))continue;
    overrides.push({start:at,end:at+literal.length,...style});
   }
   overrides.sort((a,b)=>a.start-b.start);
   if(overrides.some((r,j)=>j&&r.start<overrides[j-1].end))return refuse('r7');
   const points=[...new Set([0,text.length,...overrides.flatMap(r=>[r.start,r.end])])].sort((a,b)=>a-b);
   for(let j=0;j+1<points.length;j++){const lo=points[j],hi=points[j+1],r=overrides.find(q=>q.start<=lo&&q.end>=hi)??memberStyle;if(!same(r,baseStyle))styles.push({start:dstAt+lo,end:dstAt+hi,...role(r)});}
   srcAt+=n;dstAt+=text.length+1;
  }
  if(srcAt!==chars.length||current()!==true||!physical.current())return refuse('r8');
  const data=freeze({sourceInkRows,palette,target,baseStyle,styles,styleProjection:'authored-member-base-and-literal',sourceOnly:true,paintAuthority:false}),token=Object.freeze({});
  recoveredInkPolicies.set(token,{physical,authoredProof,targets:Object.freeze(targets.slice()),target,current,valid:true,data});
  return readRecoveredAuthoredInkPolicy(token,target)?Object.freeze({plan:Object.freeze({baseStyle:data.baseStyle,styles:data.styles}),token}):refuse('r8');
 }catch{return refuse('r9');}
}
