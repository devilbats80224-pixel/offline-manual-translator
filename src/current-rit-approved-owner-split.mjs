import {readExactAuthoredTailVariant} from './exact-authored-tail-variant.mjs';
import {cloneCurrentOrdinaryArchiveProjectionWithApprovedGroupSplit} from './ordinary-archive-body.mjs';
// Exact current source-owner reading correction. Existing whole approval
// is authoritative; members are presentation boundaries, not new pairs.
import packs from './public-draft-result-pack.json' with {type:'json'};
import catalogue from './public-local-native-group-reading.json' with {type:'json'};
import {readAcceptedPageAssociation,readPositiveApprovedSense} from './reviewed-accepted-page-associations.mjs';
import {projectRequiredTerminology} from './required-chamber-terminology.mjs';
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function currentRitApprovedOwnerSplit({edition,page,lines,targets,terms}={}){
 try{
  const g=catalogue.groups.find(r=>r.id==='reticle-contiguous-numbered-step-9');
  if(!g||g.edition!==edition||g.page!==page||!(terms instanceof Map)||!Array.isArray(lines)||!Array.isArray(targets)||targets.length!==lines.length)return null;
  const pack=packs.find(p=>p.rawSHA===edition),b=pack?.body[page-1],effective=pack&&readExactAuthoredTailVariant(pack,page)?.body,ids=g.ordinals;
  if(!b||!(same(lines,b.lines)||effective&&same(lines,effective.lines))||!same(ids.map(n=>sha(lines[n])),g.sourceSHA)||!same(ids.map(n=>sha(b.result[n])),g.currentDraftMemberTargetSHA)||!same(g.priorTargets.map(sha),g.priorTargetSHA))return null;
  const source=ids.map(n=>lines[n]).join(' '),scope={edition,page,kind:'body-group'},a=readAcceptedPageAssociation({...scope,source}),positive=readPositiveApprovedSense(source,scope);
  if(!a||a.targetSHA!==g.currentApprovedWholeTargetSHA||sha(a.translation)!==a.targetSHA||positive?.scope!=='exact-source-origin'||positive.targetSHA!==a.targetSHA||[...(terms.userKeys??[]),...(terms.conflicts??[])].some(k=>typeof k!=='string'||!k.trim()||source.toLowerCase().includes(k.toLowerCase())))return null;
  const actual=ids.map(n=>targets[n]),prior=ids.map(n=>b.result[n]),project=v=>v.map((t,i)=>projectRequiredTerminology(lines[ids[i]],t,terms,{nativePageLines:lines,retainHeldReading:true}));
  if(![prior,project(prior),g.priorTargets,project(g.priorTargets)].some(v=>same(v,actual)))return null;
  // The independently approved target's motion continues at the exact
  // existing next source boundary. Never duplicate the verb or invent a
  // translation for either fragment. The ordinary ownership and physical
  // placement transaction separately proves both native rows.
  const anchor='以 45 度角',at=a.translation.indexOf(anchor);
  if(at<=0||a.translation.lastIndexOf(anchor)!==at||!a.translation.slice(0,at).endsWith('，')||projectRequiredTerminology(source,a.translation,terms)!==a.translation)return null;
  return Object.freeze({ordinals:Object.freeze(ids.slice()),targets:Object.freeze([a.translation.slice(0,at),a.translation.slice(at)])});
 }catch{return null;}
}


// The installed current source is already the independently approved whole
// projection, not the historical fragment vector. Split only its private
// exact group and preserve every other active group and singleton.
export function splitCurrentRitInstalledWholeOwner(body,{edition,page}={}){
 try{
  const g=catalogue.groups.find(r=>r.id==='reticle-contiguous-numbered-step-9'),pack=packs.find(p=>p.rawSHA===edition),b=pack&&readExactAuthoredTailVariant(pack,page)?.body;
  if(!g||g.edition!==edition||g.page!==page||!b||!same(body?.lines,b.lines)||!same(g.ordinals.map(n=>sha(body.lines[n])),g.sourceSHA))return null;
  const source=g.ordinals.map(n=>body.lines[n]).join(' '),a=readAcceptedPageAssociation({edition,page,kind:'body-group',source});
  if(a?.targetSHA!==g.currentApprovedWholeTargetSHA||sha(a.translation)!==a.targetSHA)return null;
  const anchor='以 45 度角',at=a.translation.indexOf(anchor);
  if(at<=0||a.translation.lastIndexOf(anchor)!==at||!a.translation.slice(0,at).endsWith('，'))return null;
  return cloneCurrentOrdinaryArchiveProjectionWithApprovedGroupSplit(body,{edition,page,ordinals:g.ordinals,targets:[a.translation.slice(0,at),a.translation.slice(at)]});
 }catch{return null;}
}

// The native ordinary restore resolves publisher contextual rows again.
// Only the exact native edition/section/current complete roster can select
// one displayed member of this independently approved whole. This is not
// a standalone publisher relation and confers no physical/learning proof.
export function readCurrentRitApprovedContextualMember(source,lines,context={}){
 try{
  const g=catalogue.groups.find(r=>r.id==='reticle-contiguous-numbered-step-9'),edition=context.documentDigest,page=context.sourcePage;
  if(!g||edition!==g.edition||page!==g.page||!g.source.includes(source)||!Array.isArray(lines))return null;
  const doc=context.nativeDocumentRef,section=context.nativeSectionRef,units=context.nativePageUnits;
  if(doc?.fileDigest!==edition||doc.sections?.[page-1]!==section||section?.p!==page||section.units!==units||!Array.isArray(units)||context.nativePageLines!==lines||units.length!==lines.length||!units.every((u,i)=>u.orig===lines[i]&&u.text===lines[i]))return null;
  const pack=packs.find(p=>p.rawSHA===edition),b=pack&&readExactAuthoredTailVariant(pack,page)?.body,ids=g.ordinals;
  if(!b||!same(lines,b.lines)||!same(ids.map(n=>sha(lines[n])),g.sourceSHA))return null;
  const i=context.sourceOrdinal??lines.indexOf(source),member=ids.indexOf(i);
  if(member<0||lines[i]!==source||lines.filter(s=>s===source).length!==1)return null;
  const whole=ids.map(n=>lines[n]).join(' '),scope={edition,page,kind:'body-group'},a=readAcceptedPageAssociation({...scope,source:whole}),positive=readPositiveApprovedSense(whole,scope);
  if(a?.targetSHA!==g.currentApprovedWholeTargetSHA||sha(a.translation)!==a.targetSHA||positive?.scope!=='exact-source-origin'||positive.targetSHA!==a.targetSHA)return null;
  const anchor='以 45 度角',at=a.translation.indexOf(anchor);
  if(at<=0||a.translation.lastIndexOf(anchor)!==at||!a.translation.slice(0,at).endsWith('，'))return null;
  return [a.translation.slice(0,at),a.translation.slice(at)][member];
 }catch{return null;}
}
