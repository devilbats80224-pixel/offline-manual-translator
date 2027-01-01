import {readCurrentProfilometerDefaultRecipeReference} from './publisher-profilometer-ui-relations.mjs';
// Style alignment only. Source/target meanings are independently verified by
// the existing reviewed relation; this module does not translate, approve,
// store, paint, or change numerical/geometry safeguards.
import {readApprovedDomainRelation} from './approved-domain-relations.mjs';
import {projectRequiredTerminology} from './required-chamber-terminology.mjs';
import {readProtectedOperationalRelation} from './protected-operational-relations.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {translationIssues} from './translation-quality.mjs';

const normalize=s=>s.trim().replace(/\s+/gu,' ');
const quote=s=>s.replace(/[.*+?^${}()|[\]\\]/gu,'\\$&');
const count=(text,phrase)=>[...text.matchAll(new RegExp('(?<![\\p{L}\\p{N}_-])'+quote(phrase)+'(?![\\p{L}\\p{N}_-])','gu'))].length;
const once=(text,phrase)=>phrase&&text.indexOf(phrase)>=0&&text.indexOf(phrase)===text.lastIndexOf(phrase);
const roleOptions=[
 [/^THOROUGH AND EFFECTIVE FINAL WIPE(?:[- ]DOWN| PROCEDURE)?$/iu,['徹底且有效地最終擦拭']],
 [/^THOROUGH AND EFFECTIVELY WIPE(?:[- ]?DOWN)?$/iu,['徹底且有效地擦拭']],
 [/^SCRUB [-–—] WIPE [-–—] RINSE$/iu,['刷洗、擦拭、沖洗']],
 [/^safety guidelines$/iu,['安全規範']],
 [/^safety procedures and guidelines$/iu,['安全程序及準則','安全程序與準則']],
 [/^lightly dampened$/iu,['稍微沾濕']],
 [/^more effective$/iu,['效果會更好']],
 [/^DO NOT SCRUB$/u,['不得刷洗','不可刷洗']],
];
export function contextualEmphasisMapper(source,target,{nativePageLines,edition,page,nativeAdjacentPageLines}={}){
 if(typeof source!=='string'||typeof target!=='string'||!source.trim()||!target.trim()||
    source.length>1600||target.length>2400||!printedNumericInvariant(source,target).exact||
    translationIssues(source,target,true).length)return ()=>null;
 const full=normalize(source);
 let verified;
 const reviewed=()=>{
  if(verified!==undefined)return verified;
  try{verified=Array.isArray(nativePageLines)&&nativePageLines.every(x=>typeof x==='string')&&
   nativePageLines.filter(x=>normalize(x)===full).length===1;
   if(verified){const reading=readApprovedDomainRelation(source,nativePageLines,{documentDigest:edition,sourcePage:page,nativeAdjacentPageLines});verified=typeof reading==='string'&&(reading===target||projectRequiredTerminology(source,reading)===target);}}
  catch{verified=false;}return verified;
 };
 const unique=t=>once(target,t)?t:null;
 return text=>{
  if(typeof text!=='string'||!text.trim())return null;
  const atom=normalize(text);if(count(full,atom)!==1)return null;
  // An isolated numbered list/section prefix must be printed unchanged.
  // A decimal measurement, signed number or interior numeral is not one.
  if(/^[1-9]\d{0,2}[.)]$|^[1-9]\d{0,2}(?:\.\d{1,3}){2,}[.)]?$/u.test(atom)&&
     full.startsWith(atom+' ')&&target.startsWith(atom+' ')&&once(target,atom))return atom;
  const step=atom.match(/^Step ([1-9]\d{0,2})(:?)$/iu);
  if(step&&full.startsWith(atom+(step[2]?' ':':'))){
   const span='步驟 '+step[1]+(step[2]?'：':'');
   if(target.startsWith(span+(step[2]?'':'：'))&&unique(span))return span;
  }
  // Semantic roles require the same complete current reviewed relation,
  // including its native neighbor context. A phrase alone is not approval.
  if(!reviewed())return null;
  const recipe=readCurrentProfilometerDefaultRecipeReference(source,nativePageLines,{edition,page});
  if(recipe&&target===recipe.target&&atom===recipe.sourceSpan)return unique(recipe.targetSpan);
  if(/^WARNING:$/u.test(atom)&&/^\(?WARNING:/u.test(full)&&/^[（(]?警告：/u.test(target))return unique('警告：');
  const duration=atom.match(/^(\d+(?:\.\d+)?) (HOURS?|MINUTES?|SECONDS?)$/u);
  if(duration){const unit=duration[2].startsWith('HOUR')?'小時':duration[2].startsWith('MINUTE')?'分鐘':'秒',localized=duration[1]+' '+unit;
   // Only the independently current reviewed target may supply the exact
   // numeric/unit span. Never change the value or invent a role.
   if(unique(localized)&&printedNumericInvariant(atom,localized).exact)return localized;
   if(unique(atom))return atom;
  }
  if(atom==='CRITICAL'&&/\bmost CRITICAL(?: STEP\b|$)/u.test(full))return unique('最重要的');
  if(atom==='STEP'&&/^STEP of the PM procedure\b/iu.test(full))return unique('步驟');
  if(atom==='OR'&&/\bHT[A-Z0-9-]+ OR HT[A-Z0-9-]+\b/u.test(full))return unique('或');
  const figure=atom.match(/^Fig(?:ure)?\.? (\d{1,3}[a-z]?(?: & \d{1,3}[a-z]?)*)$/iu);
  if(figure){const t='圖 '+figure[1];if(unique(t)&&!new RegExp(quote(t)+'[A-Za-z0-9]','u').test(target))return t;}
  for(const [match,choices] of roleOptions)if(match.test(atom)){
   const matches=choices.filter(t=>unique(t));if(matches.length===1)return matches[0];
  }
  return null;
 };
}

// Source-only alignment for a complete approved native group's equipment-name
// emphasis. This helper has no approval/paint authority; the caller must first
// bind the entire current reviewed relation and independently replay all runs.
export function reviewedEquipmentEmphasisRanges(source,target,boldSpans){
 try{
  if(typeof source!=='string'||typeof target!=='string'||!source.trim()||!target.trim()||source.length>3000||target.length>3000||!printedNumericInvariant(source,target).exact||!Array.isArray(boldSpans)||Object.getPrototypeOf(boldSpans)!==Array.prototype||boldSpans.length<1||boldSpans.length>24||Reflect.ownKeys(boldSpans).length!==boldSpans.length+1)return null;
  const full=normalize(source),ranges=[];let sourceEnd=0,targetEnd=0;
  for(let i=0;i<boldSpans.length;i++){
   const raw=Object.getOwnPropertyDescriptor(boldSpans,String(i))?.value;if(typeof raw!=='string')return null;
   const atom=normalize(raw),role=/^([A-Z][A-Za-z0-9 .-]{2,70} [gi]-line) Wafer Stepper$/u.exec(atom);
   if(!role||!/\d/u.test(role[1]))return null;
   // PDF.js may insert one digit/DSW boundary space in its searchable
   // item while the exact bold show operators retain the original glyphs.
   // Accept only this closed model boundary; every identifier character
   // and wavelength remains byte-for-byte exact in the resulting role.
   const prefixes=[...new Set([role[1],role[1].replace(/(?<=\d)DSW\b/u,' DSW'),role[1].replace(/(?<=\d) DSW\b/u,'DSW')])];
   const sourceForms=prefixes.map(p=>p+' Wafer Stepper').filter(v=>full.includes(v));
   if(sourceForms.length!==1||!once(full,sourceForms[0]))return null;
   const matches=[...full.matchAll(new RegExp('(?<![\\p{L}\\p{N}_-])'+quote(sourceForms[0])+'(?![\\p{L}\\p{N}_-])','gu'))];
   if(matches.length!==1)return null;const at=matches[0].index;if(at<sourceEnd)return null;
   const names=prefixes.map(p=>p+' 晶圓步進式曝光機').filter(t=>target.includes(t));
   if(names.length!==1||!once(target,names[0])||!printedNumericInvariant(atom,names[0]).exact)return null;
   const name=names[0],start=target.indexOf(name);if(start<targetEnd||/[A-Za-z0-9._/-]/u.test(target[start-1]??''))return null;
   sourceEnd=at+sourceForms[0].length;targetEnd=start+name.length;ranges.push(Object.freeze({start,end:targetEnd}));
  }
  return Object.freeze(ranges);
 }catch{return null;}
}

// A repeated emphasis word is not generally a unique target span. Only the
// complete, previously reviewed paired reservation/engagement role can
// bind the two identical preconditions (Before -> 前). The two distinct
// printed commands are independently styled; CORAL and the mandatory
// explanatory text keep the regular base. This remains a contextual plan:
// the existing live native-row and independent per-run ink gates still run.
// Source-only role check shared with the actual font/ink painter. It
// establishes no bold or paint authority: those remain in the renderer.
function pairedReservationSourceRoles(atoms,source,target,{nativePageLines,edition,page,nativeAdjacentPageLines}={}){
 if(!Array.isArray(atoms)||atoms.length!==8||typeof source!=='string'||typeof target!=='string'||!printedNumericInvariant(source,target).exact||translationIssues(source,target,true).length)return false;
  if(atoms.join(' ')!==normalize(source)||!/^Before$/iu.test(atoms[0])||atoms[4]!==atoms[0]||
     !/^using (?:this|the) system, you must first$/iu.test(atoms[1])||
     !/^using (?:this|the) system, you must use the$/iu.test(atoms[5])||
     atoms[2]!=='RESERVE THE SYSTEM'||atoms[6]!=='ENGAGE THE MACHINE'||
     !/^in CORAL[.;]?$/u.test(atoms[3])||!/^in CORAL[.]?$/u.test(atoms[7]))return false;
  const context={documentDigest:edition,sourcePage:page,nativeAdjacentPageLines};
  if(readProtectedOperationalRelation(source,nativePageLines,context)!==target||
     readApprovedDomainRelation(source,nativePageLines,context)!==target)return false;
  const clauses=target.split('；'),before='使用本系統前，';
  // Both visible occurrences of the exact target precondition must be the
  // sole occurrences of 前, one before its own unique printed command.
  if(clauses.length!==2||!clauses.every(c=>c.startsWith(before))||target.split('前').length!==3||
     target.split(atoms[2]).length!==2||target.split(atoms[6]).length!==2||
     !clauses[0].includes(atoms[2])||!clauses[1].includes(atoms[6]))return false;
  return true;
}
export function pairedReservationPreconditionEmphasis(runs,source,target,{nativePageLines,edition,page,nativeAdjacentPageLines}={}){
 try{
  if(typeof source!=='string'||source.length>800||typeof target!=='string'||target.length>1200||
     !Array.isArray(runs)||Object.getPrototypeOf(runs)!==Array.prototype||runs.length!==8||Reflect.ownKeys(runs).length!==9||
     !printedNumericInvariant(source,target).exact||translationIssues(source,target,true).length)return null;
  const data=(o,k)=>Object.getOwnPropertyDescriptor(o,k)?.value;
  const r=Array.from({length:8},(_,i)=>data(runs,String(i)));
  if(r.some((v,i)=>!v||Object.getPrototypeOf(v)!==Object.prototype||typeof data(v,'text')!=='string'||
      data(v,'bold')!==(i%2===0)||data(v,'italic')!==false))return null;
  const atoms=r.map(v=>normalize(data(v,'text')));
  if(!pairedReservationSourceRoles(atoms,source,target,{nativePageLines,edition,page,nativeAdjacentPageLines}))return null;
  const inks=r.map(v=>data(v,'ink')),hasInk=inks.some(v=>v!==undefined);
  const validInk=v=>{const m=typeof v==='string'&&v.match(/^rgb\((\d{1,3}), (\d{1,3}), (\d{1,3})\)$/u);return !!m&&m.slice(1).every(c=>Number(c)<=255);};
  if(hasInk&&(!inks.every(validInk)||inks[0]!==inks[4]||![3,5,7].every(i=>inks[i]===inks[1])))return null;
  const style=i=>({bold:i%2===0,italic:false,...(hasInk?{ink:inks[i]}:{})});
  return {base:style(1),spans:[{target:'前',...style(0)},{target:atoms[2],...style(2)},{target:atoms[6],...style(6)}],contextual:true};
 }catch{return null;}
}

// Live host custody for a newly mapped style role. Keep the same source row,
// geometry, native run refs, whole-page and adjacent source context, and
// revision across render/fit/paint awaits. No new output/owner authority.
export function bindContextualEmphasisRow({sections,section,unit,ordinal,revision,current}={}){
 try{
  if(!Array.isArray(sections)||typeof revision!=='function'||typeof current!=='function'||
    !Number.isSafeInteger(ordinal)||ordinal<1||!section||sections[section.p-1]!==section||section.units?.[ordinal-1]!==unit||
    typeof unit?.orig!=='string'||unit.orig!==unit.text||typeof unit.tr!=='string')return null;
  const page=section.p,list=section.units,source=unit.orig,target=unit.tr,boxes=unit.boxes,view=section.view,viewBox=view?.viewBox;
  if(!Array.isArray(boxes)||!boxes.length||boxes.length>20||!Array.isArray(viewBox)||viewBox.length!==4||!viewBox.every(Number.isFinite))return null;
  const pageCount=sections.length,rev=revision(),rotation=view.rotation,viewValues=viewBox.slice();
  if(!Number.isSafeInteger(rev)||rev<0)return null;
  const equal=(a,b)=>a.length===b.length&&a.every((v,i)=>Object.is(v,b[i]));
  const boxFields=b=>[b.x,b.y,b.w,b.h,b.noOverlay,b.orig,b.text];
  const runFields=r=>[r.text,r.fontName,r.x,r.y,r.w];
  const boxState=boxes.map(b=>{
   if(!b||b.noOverlay||![b.x,b.y,b.w,b.h].every(Number.isFinite)||!Array.isArray(b.styleRuns)||!b.styleRuns.length||b.styleRuns.length>96)return null;
   const runs=b.styleRuns,refs=runs.slice();
   if(refs.some(r=>!r||typeof r.text!=='string'||typeof r.fontName!=='string'||![r.x,r.y,r.w].every(Number.isFinite)))return null;
   return {b,fields:boxFields(b),runs,refs,values:refs.map(runFields)};
  });
  if(boxState.some(x=>!x))return null;
  const start=Math.max(0,page-2),end=Math.min(pageCount,page+1);
  const contexts=sections.slice(start,end).map((p,i)=>{
   const rows=p?.units;
   if(p?.p!==start+i+1||!Array.isArray(rows)||rows.some(u=>typeof u?.orig!=='string'||u.text!==u.orig))return null;
   return {p,rows,refs:rows.slice(),source:rows.map(u=>u.orig)};
  });
  if(contexts.some(x=>!x))return null;
  const nativePageLines=Object.freeze(contexts.find(x=>x.p===section).source.slice()),nativeAdjacentPageLines=Object.freeze(contexts.flatMap(x=>x.source));
  let valid=true;
  const live=()=>{
   if(!valid)return false;
   try{valid=Boolean(current()&&revision()===rev&&sections.length===pageCount&&sections[page-1]===section&&section.p===page&&
    section.units===list&&list[ordinal-1]===unit&&unit.orig===source&&unit.text===source&&unit.tr===target&&unit.boxes===boxes&&
    section.view===view&&view.rotation===rotation&&view.viewBox===viewBox&&equal(viewBox,viewValues)&&boxes.length===boxState.length&&
    boxState.every((q,i)=>boxes[i]===q.b&&equal(boxFields(q.b),q.fields)&&q.b.styleRuns===q.runs&&q.runs.length===q.refs.length&&
      q.refs.every((r,j)=>q.runs[j]===r&&equal(runFields(r),q.values[j])))&&
    contexts.every((q,i)=>sections[start+i]===q.p&&q.p.p===start+i+1&&q.p.units===q.rows&&q.rows.length===q.refs.length&&
      q.refs.every((u,j)=>q.rows[j]===u&&u.orig===q.source[j]&&u.text===q.source[j])));}
   catch{valid=false;}return valid;
  };
  return live()?Object.freeze({source,target,nativePageLines,nativeAdjacentPageLines,current:live}):null;
 }catch{return null;}
}

// Exact canonical source with independently reviewed paired precondition
// font/ink intent; this only excludes visual-only substitution.
export const pairedReservationNativeEdition="27a4f231981ad978c7444bee3bb00f7639e58ea40c6e3ae715046323bec72b1b";

// Select the ordinary native exporter for an exact paired source role, not
// a visual-only archive. The existing native renderer still independently
// proves the actual fonts, ink, source omission and protected pixels.
export function bindPairedReservationNativeIntent({sections,section,unit,ordinal,revision,current,edition}={}){
 try{
  if(section?.view?.rotation!==0||unit?.boxes?.length!==2||unit.boxes.some(b=>b.styleRuns?.length!==4))return null;
  const bound=bindContextualEmphasisRow({sections,section,unit,ordinal,revision,current});
  if(!bound?.current())return null;
  const runs=unit.boxes.flatMap(b=>b.styleRuns),names=runs.map(r=>r.fontName);
  // The two printed runs repeat their original distinct font identities.
  // This is not proof of font weight; actual source traits are still read
  // independently by the native painter before preparing either tile.
  if(!names[0]||!names[1]||names[0]===names[1]||names.some((name,i)=>name!==names[i%2]))return null;
  const atoms=runs.map(r=>normalize(r.text));
  if(!pairedReservationSourceRoles(atoms,bound.source,bound.target,{nativePageLines:bound.nativePageLines,edition,page:section.p,nativeAdjacentPageLines:bound.nativeAdjacentPageLines})||!bound.current())return null;
  return Object.freeze({sourceOnly:true,paintAuthority:false,current:bound.current});
 }catch{return null;}
}
