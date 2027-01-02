import {currentFo13FigureWholeSource} from './current-fo13-figure-source.mjs';
import {publisherEquipmentUiAuthoredTerm} from './publisher-equipment-ui-relations.mjs';
import {readAcceptedPageAssociation,exactCurrentApprovedNativeBodyAuthority} from './reviewed-accepted-page-associations.mjs';
import {nativeRaisedDegreeGroups} from './native-raised-degree-groups.mjs';
// Private visual-only evidence for an actual current complete supplemental
// reading. The logical target belongs to the entire group, never a fragment.
import {readPublicReconstructedFullRawGroups} from './public-reconstructed-body-reading.mjs';
import {readCommittedExactSupplementalWhole} from './native-main-body-projection.mjs';
import {nativeOwnedPrimaryLineIndicesForDocument,readNativeOwnedMultilineLineIndicesAndOwner,captureNativeOwnedOrdinaryLineMemberships,nativeItemOwnershipForDocument} from './native-item-ownership.mjs';
import {acquireAdaptivePreviewSourcePage,currentOrdinaryVisualOperatorScene} from './adaptive-preview-source-session.mjs';
import {ordinaryVisualTracePaintModesAllowed,captureOrdinaryVisualLogicalSourceTranscript,matchOrdinaryAffineVisualSource,readOrdinaryAffineVisualSource} from './pdf-native-scoped-omission.mjs';
import {matchBoundedNativeLineShows,matchOwnedShiftedNativeLineShows,matchOwnedAlignedMixedRunShows,matchOwnedNativeFiLigatureLineShows} from './native-recovered-line-matching.mjs';
import {matchOwnedSharedShowLine,readNativeSharedShowOwnerSource} from './native-shared-show-owner-source.mjs';
import {readOrdinaryWhiteRenderedShowRoles,readOrdinaryFlexibleAuthoredSpans} from './native-adaptive-authored-font.mjs';
import {projectRequiredTerminology} from './required-chamber-terminology.mjs';
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import localCatalogue from './public-local-native-group-reading.json' with {type:'json'};
import draftPacks from './public-draft-result-pack.json' with {type:'json'};
import {readExactLocalNativeGroup} from './local-native-group-reading.mjs';
import {printedNumericInvariant,printedLiteralPolicy} from './printed-literal-policy.mjs';
import {readOrdinaryReviewedRetainedGroupClaims,isOrdinaryReviewedRetainedGroupClaim,captureCompactBodyUnresolved,readApprovedWholeCorrectionSeparateTargets} from './ordinary-reviewed-retained-group.mjs';
const termSnapshot=terms=>terms instanceof Map?JSON.stringify([[...terms],[...terms.userKeys??[]]]):null;
const sourceHasUserKey=(source,terms)=>terms?.userKeys instanceof Set&&[...terms.userKeys].some(k=>typeof k==='string'&&k.trim()&&source.toLowerCase().includes(k.trim().toLowerCase()));
const localAuthority=new WeakMap(),issuedCompleteGroupSets=new WeakMap();
// Only the actual private raised native o, adjoining numeral and C source
// proof permits Celsius normalization for QA. Keep the raw source literal.
function raisedCelsiusWitness(g,section,owners){
 try{const spec=g.raisedCelsius,ids=g.ordinals,source=ids.map(i=>section.units[i].orig);
 if(!spec)return null;
 if(spec.redundant===true){
  if(ids.length!==2||source[1]!=='o'||!source[0].endsWith(spec.temperature+' degrees C'))return null;
  const found=nativeRaisedDegreeGroups(section).filter(x=>x.role==='redundant-raised-celsius-mark'&&x.temperature===spec.temperature&&same(x.memberOrdinals,ids));
  if(found.length!==1)return null;const role=found[0];
  if(!same(owners[0].indices,[role.rawOrdinals[0]])||!same(owners[1].indices,[role.rawOrdinals[1]]))return null;
  return {qaSource:source[0].replace(/ degrees C$/u,'°C'),current:()=>nativeRaisedDegreeGroups(section).includes(role)};
 }
 if(ids.length<3||!source[0].endsWith(spec.temperature)||source[1]!=='o'||!/^C(?:$|[.,;:!?\s])/u.test(source[2]))return null;
 const match=nativeRaisedDegreeGroups(section).filter(x=>x.role==='raised-celsius-unit'&&x.temperature===spec.temperature&&same(x.memberOrdinals,ids.slice(0,3)));if(match.length!==1)return null;const role=match[0];if(!owners[0].indices.includes(role.rawOrdinals[0])||!same(owners[1].indices,[role.rawOrdinals[1]])||!owners[2].indices.includes(role.rawOrdinals[2]))return null;
 return {qaSource:[source[0]+'°'+source[2],...source.slice(3)].join(' '),current:()=>nativeRaisedDegreeGroups(section).includes(role)};
 }catch{return null;}
}
// The current approved complete temperature reading may supersede a
// historical reconstruction of the *same* source group, not another owner.
// Require the exact document/page body-group association and the private
// raised glyph proof below; the old target is never a fallback.
// Same verified quantitative reading, only a source-anchored hours display
// may differ; the current approved target, not the old presentation, is used.
function sameApprovedTypedTarget(source,prior,now){
 if(prior===now)return true;
 const matches=[...prior.matchAll(/(\d+(?:\.\d+)?)\s+hours（小時）/giu)];if(matches.length!==1)return false;const m=matches[0],printed=[...source.matchAll(/(\d+(?:\.\d+)?)\s+hours\b/giu)];
 return printed.filter(x=>x[1]===m[1]).length===1&&prior.slice(0,m.index)+m[1]+' 小時'+prior.slice(m.index+m[0].length)===now;
}
function matchingCurrentApprovedTypedOwner(g,x,terms){
 try{return x.approvedCurrentGroup===true&&x.current?.()===true&&same(x.ordinals,g.ordinals)&&x.source===g.source.join(' ')&&x.sourceSHA===sha(x.source)&&(sameApprovedTypedTarget(x.source,g.targetLines.join(''),x.expectedTarget)||terms instanceof Map&&projectRequiredTerminology(x.source,g.targetLines.join(''),terms)===x.expectedTarget)&&readAcceptedPageAssociation({edition:g.edition,page:g.page,kind:'body-group',source:x.source})?.targetSHA===sha(x.expectedTarget);}catch{return false;}
}
const currentApprovedHasLocalTypedOwner=(x,edition,page,terms)=>localCatalogue.groups.some(g=>g.edition===edition&&g.page===page&&!g.sourceVisualCorrection&&matchingCurrentApprovedTypedOwner(g,x,terms));
function matchingTypedInstalledOwner(g,x,terms){
 if(matchingCurrentApprovedTypedOwner(g,x,terms))return true;
 if(!g.raisedCelsius||x.exactSupplementalWhole===true||x.current?.()!==true||!same(x.ordinals,g.ordinals)||x.source!==g.source.join(' '))return false;
 const target=g.targetLines.join('');
 if(x.prior?.target===target)return true;
 if(g.raisedCelsius.redundant!==true)return false;
 const r=readAcceptedPageAssociation({edition:g.edition,page:g.page,kind:'body-group',source:x.source});
 return r?.targetSHA===sha(target)&&r.translation===target&&x.sourceSHA===sha(x.source);
}
const overlappingInstalled=(g,installed,terms)=>installed.some(x=>x.ordinals.some(n=>g.ordinals.includes(n))&&!matchingTypedInstalledOwner(g,x,terms));

export function preferEquivalentCurrentWholeSourceGroup(candidateRows){return candidateRows.filter(g=>!candidateRows.some(h=>h!==g&&h.requiredWholeReading===true&&isOrdinaryReviewedRetainedGroupClaim(h)&&!isOrdinaryReviewedRetainedGroupClaim(g)&&same(h.ordinals,g.ordinals)&&same(h.source,g.source)&&same(h.sourceSHA,g.sourceSHA)&&normal(h.targetLines.join(''))===normal(g.targetLines.join(''))));}

// A previously repaired draft can still contain independently unapproved
// fragment wording. Admit only the *whole vector* pinned to the same
// authentic installed source group, for replacement by its accepted whole
// reading. This never certifies fragment semantics or positions.
export function readExactApprovedLocalDraftVector(g,{edition,page,source,targets,terms}={}){
 try{
  if(g?.edition!==edition||g.page!==page||g.source?.join(' ')!==source||!Array.isArray(g.currentDraftMemberTargetSHA)||g.currentDraftMemberTargetSHA.length!==g.ordinals?.length||!g.currentApprovedWholeTargetSHA||!Array.isArray(targets)||targets.length!==g.ordinals.length||sourceHasUserKey(source,terms))return false;
  const p=draftPacks.find(x=>x.rawSHA===edition),b=p?.body?.[page-1],ids=g.ordinals;
  if(!b||ids.some((n,i)=>b.lines[n]!==g.source[i]||sha(b.lines[n])!==g.sourceSHA[i]||sha(b.result[n])!==g.currentDraftMemberTargetSHA[i]))return false;
  const prior=ids.map(n=>b.result[n]),projected=prior.map((t,i)=>projectRequiredTerminology(g.source[i],t,terms));
  if(!same(targets,prior)&&!same(targets,projected))return false;
  const accepted=readAcceptedPageAssociation({edition,page,kind:'body-group',source});
  return !!accepted&&accepted.targetSHA===g.currentApprovedWholeTargetSHA&&sha(accepted.translation)===accepted.targetSHA&&projectRequiredTerminology(source,g.targetLines.join(''),terms)===accepted.translation&&printedNumericInvariant(source,accepted.translation).exact;
 }catch{return false;}
}
// Only existing independently approved readings on one actual shared SHOW
// compose into this physical owner. Store exact identity, never a duplicate
// target dictionary or new translation authority.
const nativeCompoundPins=Object.freeze([{edition:'7aa52f4996f7c78b6d61d3768cba3408fa5bb1f2b7af23d18c473ad967b6c451',page:1,ordinals:[20,21],sourceSHA:['ac2cb8579669f5f3c4359aa13f92895a590f02c5a3527e2c18b9d43ee81a4e73','357b9733b401e232050ba5160b374ec3a7a7cfc1155d0ccf26ba219c1d834cc4'],targetSHA:['52b097c71879d5bac19ec3fc66346614bf014a365d4e0fa9b6cb9873480f9da7','7488a7693e3689325631b19483bb5964cb43ae6cb4991c3b9a7e867217064c7d'],show:556,rawIndices:[78,80]}]);
function currentNativeCompoundClaims({doc,section,body,terms,current,blocked}){
 return nativeCompoundPins.filter(p=>p.edition===doc.fileDigest&&p.page===section.p).flatMap(p=>{
  const source=p.ordinals.map(i=>section.units[i]?.orig),approved=source.map(s=>readAcceptedPageAssociation({edition:p.edition,page:p.page,kind:'body',source:s})),targets=approved.map(a=>a?.translation);
  const live=()=>current()===true&&p.ordinals.every((n,i)=>!blocked(section.units[n])&&section.units[n]?.orig===source[i]&&body.lines[n]===source[i]&&body.result[n]===targets[i]&&sha(source[i])===p.sourceSHA[i]&&approved[i]?.targetSHA===p.targetSHA[i]&&sha(targets[i])===p.targetSHA[i]&&!!exactCurrentApprovedNativeBodyAuthority(approved[i],{edition:p.edition,page:p.page,source:source[i]})&&!sourceHasUserKey(source[i],terms));
  if(!live())return [];
  return [{id:'exact-current-native-compound-'+p.ordinals[0],edition:p.edition,page:p.page,ordinals:p.ordinals,source,sourceSHA:p.sourceSHA,priorTargets:targets,priorTargetSHA:p.targetSHA,targetLines:[targets.join('')],layout:'whole',nativeCompound:p,current:live}];
 });
}
// Exact native label with an adjacent unchanged printed identifier in the
// same SHOW. The identifier is an independently owned original suffix, not
// translated target text or a new source/target association.
const nativeRetainedSuffixPins=Object.freeze([{edition:'1d868d583cf795292b20658601aab07d0e36960c072ca77d3ed3755e3b4338f4',page:1,label:25,literal:26,labelSHA:'3c1ee23d0ea5078ba34c1ba0ac9c0732e04a11dcb6318710b23f890f96c8c961',labelTargetSHA:'9756962437326ecfea8632fbf26c99adcf5156aaad282cfb6fa40f59481aa89e',literalSHA:'8e0ae81d46e501fa7e011fddddefe730329d0921c76bfceab590785dcfb59f42',show:483,labelRaw:88,literalRaw:90}]);
function currentNativeRetainedSuffixClaims({doc,section,body,terms,current,blocked}){
 return nativeRetainedSuffixPins.filter(p=>p.edition===doc.fileDigest&&p.page===section.p).flatMap(p=>{
  const u=section.units[p.label],v=section.units[p.literal],source=u?.orig,literal=v?.orig,approved=readAcceptedPageAssociation({edition:p.edition,page:p.page,kind:'body',source}),target=approved?.translation;
  const live=()=>current()===true&&section.units[p.label]===u&&section.units[p.literal]===v&&u?.orig===source&&v?.orig===literal&&u.text===source&&v.text===literal&&sha(source)===p.labelSHA&&sha(literal)===p.literalSHA&&approved?.targetSHA===p.labelTargetSHA&&sha(target)===p.labelTargetSHA&&!!exactCurrentApprovedNativeBodyAuthority(approved,{edition:p.edition,page:p.page,source})&&body.lines[p.label]===source&&body.result[p.label]===target&&body.unresolved?.[p.label]===false&&body.lines[p.literal]===literal&&body.result[p.literal]===literal&&body.unresolved?.[p.literal]===false&&(v.tr==null||v.tr===literal)&&printedLiteralPolicy(literal).preserve===true&&!blocked(u)&&!blocked(v)&&!sourceHasUserKey(source,terms)&&!sourceHasUserKey(literal,terms);
  if(!live())return [];
  return [{id:'exact-native-retained-suffix-'+p.label,edition:p.edition,page:p.page,ordinals:[p.label],source:[source],sourceSHA:[p.labelSHA],priorTargets:[target],priorTargetSHA:[p.labelTargetSHA],targetLines:[target],layout:'whole',visualRoute:'exact-ordinary-group',nativePreservedSuffix:p,current:live}];
 });
}
function currentLocalCompleteSupplementGroups({doc,section,body,terms,current,blocked=()=>false,blockedGroup=blocked,installedGroups=[]}={}){
 try{
  if(localCatalogue.schema!=='exact-local-native-group-reading-v1'||!localCatalogue.sourceOnly||localCatalogue.paintAuthority!==false||localCatalogue.automaticStore!==false||localCatalogue.saveAuthority!==false||current?.()!==true||doc?.sections?.[section.p-1]!==section||!Array.isArray(body?.lines)||!Array.isArray(body.result))return [];
  const status=captureCompactBodyUnresolved(body);if(!status)return [];
  const candidateRows=[...localCatalogue.groups,...currentNativeCompoundClaims({doc,section,body,terms,current,blocked}),...currentNativeRetainedSuffixClaims({doc,section,body,terms,current,blocked}),...readOrdinaryReviewedRetainedGroupClaims({doc,section,body,terms,current,blocked,blockedGroup,installedGroups})].filter(g=>g.edition===doc.fileDigest&&g.page===section.p&&Array.isArray(g.ordinals)&&g.ordinals.length>=1&&(g.ordinals.length>1||g.visualRoute==="exact-ordinary-group")&&g.ordinals.length<=6&&!g.sourceVisualCorrection&&g.ordinals.every((n,i)=>Number.isSafeInteger(n)&&n>=0&&(!i||n===g.ordinals[i-1]+1))&&!overlappingInstalled(g,installedGroups,terms));
  // Two independent catalogues can identify the exact same physical owner
  // and whole meaning. Prefer the live required-whole reading whose current
  // actual target vector is authenticated; don't reject both as an overlap.
  // Any distinct members, source, target or genuinely conflicting meaning
  // still goes through the ordinary overlap refusal.
  const candidates=preferEquivalentCurrentWholeSourceGroup(candidateRows);
  const ordinals=[...new Set(candidates.flatMap(g=>g.ordinals))];
  if(!ordinals.length)return [];
  const census=nativeItemOwnershipForDocument(doc,section.p),memberships=captureNativeOwnedOrdinaryLineMemberships(doc,section.p,ordinals);if(!census||!memberships)return [];
  const groups=[];
  for(const g of candidates){
   if(candidates.some(h=>h!==g&&h.ordinals.some(n=>g.ordinals.includes(n))))continue;
   const ids=freeze(g.ordinals),units=ids.map(n=>section.units[n]),sources=units.map(u=>u?.orig),whole=sources.join(' ');
   const reviewed=g.id?.startsWith('reviewed-retained-ordinary-')===true;if(reviewed&&!isOrdinaryReviewedRetainedGroupClaim(g))continue;
   const local=readExactLocalNativeGroup(g,{edition:doc.fileDigest,page:section.p,lines:body.lines,current:()=>current()===true&&(!(reviewed||g.nativeCompound||g.nativePreservedSuffix)||g.current())});
   if(!local?.current()||sourceHasUserKey(whole,terms)||!Array.isArray(g.priorTargetSHA)||g.priorTargetSHA.length!==ids.length||!Array.isArray(g.priorTargets)||g.priorTargets.length!==ids.length||g.priorTargets.some((t,i)=>typeof t!=='string'||sha(t)!==g.priorTargetSHA[i])||units.some((u,i)=>!u||blocked(u)||u.text!==sources[i]||sources[i]!==g.source[i]))continue;
   const alternate=g.raisedCelsius?.actualFragmentTargets,alternateSHAs=g.raisedCelsius?.actualFragmentTargetSHA,alternateCurrent=Array.isArray(alternate)&&alternate.length===ids.length&&Array.isArray(alternateSHAs)&&same(alternate.map(sha),alternateSHAs);const values=ids.map(n=>[body.result[n],status.at(n),section.units[n].tr]),allowed=(n,i)=>body.lines[n]===sources[i]&&(values[i][1]===true?values[i][2]===null&&(values[i][0]===sources[i]||reviewed&&(sha(values[i][0])===g.priorTargetSHA[i]||values[i][0]===projectRequiredTerminology(sources[i],g.priorTargets[i],terms)||alternateCurrent&&values[i][0]===alternate[i])):(values[i][0]===values[i][2]||reviewed&&values[i][2]===null)&&(sha(values[i][0])===g.priorTargetSHA[i]||values[i][0]===projectRequiredTerminology(sources[i],g.priorTargets[i],terms)||alternateCurrent&&values[i][0]===alternate[i]));
   const exactCurrentDraft=values.every(v=>v[1]===false&&v[0]===v[2])&&readExactApprovedLocalDraftVector(g,{edition:doc.fileDigest,page:section.p,source:whole,targets:values.map(v=>v[0]),terms});
   if(!ids.every(allowed)&&!exactCurrentDraft)continue;
   const receipts=ids.map(n=>memberships.get(n)),owners=receipts.map((r,i)=>readNativeOwnedMultilineLineIndicesAndOwner(r,{doc,page:section.p,ordinal:ids[i]})?.owner);
   if(owners.some((o,i)=>!o||o.sourceSHA!==sha(sources[i])||!same(o,census.rows[ids[i]])))continue;
   const indices=owners.flatMap(o=>o.indices);if(!indices.length||new Set(indices).size!==indices.length||indices.some((n,i)=>i&&n<=indices[i-1])||census.rows.some((o,i)=>!ids.includes(i)&&o?.indices?.some(n=>indices.includes(n))))continue;
   const degree=raisedCelsiusWitness(g,section,owners);if(g.raisedCelsius&&!degree?.current())continue;const qaSource=degree?.qaSource??whole,approved=installedGroups.find(x=>matchingCurrentApprovedTypedOwner(g,x,terms)),target=projectRequiredTerminology(qaSource,approved?.expectedTarget??local.targetLines.join(''),terms),stamp=termSnapshot(terms);
   if(typeof target!=='string'||!target||!/\p{Script=Han}/u.test(target)||!printedNumericInvariant(qaSource,target).exact)continue;
   let valid=true;
   const live=()=>{try{return valid=valid&&current()===true&&status.current(ids)&&local.current()&&(!approved||approved.current()&&matchingCurrentApprovedTypedOwner(g,approved,terms))&&(!degree||degree.current())&&doc.sections[section.p-1]===section&&doc.fileDigest===g.edition&&termSnapshot(terms)===stamp&&!sourceHasUserKey(whole,terms)&&ids.every((n,i)=>section.units[n]===units[i]&&!blocked(units[i])&&body.lines[n]===sources[i]&&same([body.result[n],status.at(n),units[i].tr],values[i])&&receipts[i].current());}catch{return valid=false;}};
   if(!live())continue;
   const out=Object.freeze({ordinals:ids,source:whole,target,current:live,localVisualOnly:true,requiredWholeReading:g.requiredWholeReading===true});localAuthority.set(out,Object.freeze({candidate:g,body,terms,memberships:receipts,owners,layout:g.layout,targetLines:local.targetLines,approvedSeparateTargets:readApprovedWholeCorrectionSeparateTargets(g),section,sourceLiteralWitness:g.sourceLiteralWitness??null,qaSource:degree?.qaSource,approvedWholePixelTargetSHA:exactCurrentDraft&&sha(target)===g.currentApprovedWholeTargetSHA?g.currentApprovedWholeTargetSHA:null,current:live}));groups.push(out);
  }
  return Object.freeze(groups);
 }catch{return [];}
}

// Check only live native owners and the exact reviewed whole correction
// decomposition. Existing physical individual rows can certify the complete
// reading without moving text to a forced synthetic group box.
export function currentApprovedSeparateWholeVisualReading(g,{body,frameRows,nativeSection}={}){
 try{
  const proof=localAuthority.get(g),targets=proof?.approvedSeparateTargets,ids=g?.ordinals;
  if(!proof||!proof.current()||!Array.isArray(targets)||targets.length!==ids.length||nativeSection!==proof.section||!Array.isArray(frameRows)||!Array.isArray(body?.lines)||!Array.isArray(body.result)||ids.map(n=>body.lines[n]).join(' ')!==g.source||!['',' '].some(sep=>targets.join(sep)===g.target)||ids.some((n,i)=>body.unresolved?.[n]||body.result[n]!==targets[i]||nativeSection.units[n]?.orig!==body.lines[n]||!proof.memberships[i].current()))return false;
  const owners=frameRows.filter(r=>ids.includes(r.rowId)||r.memberOrdinals?.some(n=>ids.includes(n)));
  if(owners.length!==ids.length)return false;
  const physical=b=>Array.isArray(b)&&b.length===4&&b.every(Number.isFinite)&&b[0]<b[2]&&b[1]<b[3];
  const rows=ids.map((n,i)=>owners.find(r=>r.rowId===n&&same(r.memberOrdinals??[r.rowId],[n])&&r.source===body.lines[n]&&r.translation===targets[i]&&Array.isArray(r.boxes)&&r.boxes.length&&r.boxes.every(physical)));
  if(rows.some(r=>!r))return false;
  // The independently corrected vector is a horizontal native paragraph
  // in source reading order: each physical member's first visible band must
  // advance, rather than be detached/reversed or share another owner.
  const top=r=>Math.min(...r.boxes.map(b=>b[1]));
  if(rows.some((r,i)=>i&&top(r)<=top(rows[i-1])))return false;
  return proof.current()&&g.current();
 }catch{return false;}
}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),normal=s=>s.normalize('NFC').replace(/\s/gu,'');
const freeze=a=>Object.freeze(a.slice()),receipts=new WeakMap();
// Current installed whole source reading, not an approval or paint receipt.
export function currentOrdinaryCompleteSupplementGroups({doc,section,body,terms,current,blocked=()=>false,blockedGroup=blocked}={}){
 try{if(current?.()!==true||doc.sections[section.p-1]!==section)return [];
  const status=captureCompactBodyUnresolved(body);if(!status)return [];
  const installed=doc.publicReconstructedBodyReadingAt?.(section.p),allInstalled=readPublicReconstructedFullRawGroups(installed,{doc,page:section.p}),out=[];
  for(const g of allInstalled){
   if(!g.exactSupplementalWhole||!g.current()||currentApprovedHasLocalTypedOwner(g,doc.fileDigest,section.p,terms)||g.approvedCurrentGroup&&sourceHasUserKey(g.source,terms))continue;
   const ordinals=g.ordinals,units=ordinals.map(n=>section.units[n]),sources=units.map(u=>u.orig),values=ordinals.map(n=>[body.result[n],status.at(n),section.units[n].tr]);
   if(units.some(blocked)||sources.join(' ')!==g.source||!ordinals.every((n,i)=>body.lines[n]===sources[i]&&units[i].text===sources[i]&&(values[i][1]===true?typeof values[i][0]==='string'&&values[i][2]===null:values[i][0]===values[i][2])))continue;
   const prior=readCommittedExactSupplementalWhole({doc,body,ordinals}),target=projectRequiredTerminology(g.source,prior?.target??g.expectedTarget??installed.readings.find(r=>r.source===g.source&&r.sourceSHA===g.sourceSHA)?.target,terms);
   if(typeof target!=='string'||!target||!/\p{Script=Han}/u.test(target))continue;
   let valid=true;const live=()=>{try{return valid=valid&&current()===true&&status.current(ordinals)&&g.current()&&(!prior||prior.current())&&doc.sections[section.p-1]===section&&ordinals.every((n,i)=>section.units[n]===units[i]&&!blocked(units[i])&&body.lines[n]===sources[i]&&same([body.result[n],status.at(n),units[i].tr],values[i]));}catch{return valid=false;}};
   if(live())out.push(Object.freeze({ordinals,source:g.source,target,current:live}));
  }const local=currentLocalCompleteSupplementGroups({doc,section,body,terms,current,blocked,blockedGroup,installedGroups:allInstalled});const groups=Object.freeze([...out.filter(g=>!local.some(l=>same(g.ordinals,l.ordinals)&&g.source===l.source&&g.target===l.target)),...local]);issuedCompleteGroupSets.set(groups,{doc,section,body});return groups;
 }catch{return [];}
}
// The actual numbered assembly title is bold, step number and prose are
// regular black ink. Uppercase RED names the marker; it does not authorize
// a red glyph color. Normalize only presentation ligatures that the selected
// raw-line private source witness independently proved.
function exactLocalNumberedAssemblyHeadingStylePlan(source,target,roles,fi){
 try{
  const a=source.match(/^(\d+\.)\s+([A-Za-z][A-Za-z0-9-]*[®™]) Assembly:/u),b=target.match(/^(\d+\.)\s+([A-Za-z][A-Za-z0-9-]*[®™]) [^：:]+組裝[：:]/u);
  if(!a||!b||a[1]!==b[1]||a[2]!==b[2]||!roles.length||roles.some(r=>r.ink!=='#000000'||r.italic))return null;
  const actual=roles.map(r=>r.text).join('');if(normal(fi?actual.replace(/\uFB01/gu,'fi'):actual)!==normal(source))return null;
  const bold=roles.filter(r=>r.bold);if(bold.length!==1||normal(bold[0].text)!==normal(a[2]+' Assembly:')||normal(roles[0].text)!==a[1]||roles[0].bold||roles.indexOf(bold[0])!==1)return null;
  const start=b[0].indexOf(b[2]),end=b[0].length,baseStyle=Object.freeze({ink:'#000000',bold:false,italic:false});return Object.freeze({baseStyle,styles:Object.freeze([Object.freeze({start,end,...baseStyle,bold:true})])});
 }catch{return null;}
}
// A run-in authored Step/Fig prefix can be bold while the prose is
// normal. Map only the exact proven prefix and its matching printed
// number, never infer emphasis from translation text or change other ink.
function exactLocalHeadingStylePlan(source,target,roles){
 try{
  const a=source.match(/^(Step|Fig)\s+(\d+(?:\s*&\s*\d+)?)\s*:/u),b=target.match(/^(步驟|圖)\s*(\d+(?:\s*[、和]\s*\d+)?)\s*[：:]/u);
  if(!a||!b||(a[1]==='Step'?'步驟':'圖')!==b[1]||JSON.stringify(a[2].match(/\d+/gu))!==JSON.stringify(b[2].match(/\d+/gu))||!roles.length||roles.some(r=>r.italic||r.ink!==roles[0].ink||typeof r.text!=='string'))return null;
  const compact=normal(source),prefix=normal(a[0]);if(normal(roles.map(r=>r.text).join(''))!==compact)return null;
  let at=0,colonBold=false;for(const r of roles)for(const char of normal(r.text)){if(at===prefix.length-1){if(char!==':')return null;colonBold=r.bold;}else if(r.bold!==(at<prefix.length-1))return null;at++;}
  if(at!==compact.length||at<=prefix.length)return null;
  return Object.freeze({baseStyle:Object.freeze({ink:roles[0].ink,bold:false,italic:false}),styles:Object.freeze([Object.freeze({start:0,end:b[0].length-(colonBold?0:1),ink:roles[0].ink,bold:true,italic:false})])});
 }catch{return null;}
}
// Preserve a literal's authored source role only when an independently
// selected complete native run aligns with the same exact retained token.
// Retain actual authored bold hazard label or red warning sentence only
// after the exact raised Celsius source witness admitted the full group.
function exactRaisedCelsiusStylePlan(source,target,roles){
 try{if(normal(roles.map(r=>r.text).join(''))!==normal(source)||roles.some(r=>r.italic))return null;
 const baseStyle=Object.freeze({ink:'#000000',bold:false,italic:false});
 let start,end,style;
 const bold=roles.filter(r=>r.bold),red=roles.filter(r=>r.ink==='#ff0000');
 // A physically proved split temperature can be fully bold while its
 // neighboring prose is regular; the separately authored = is the actual
 // printed control. Keep both exact target spans, never bold unrelated text.
 const temperature=source.match(/\btemperature to ([+-]?\d+(?:\.\d+)?) o C, select = and start the chamber heating\.$/u)?.[1];
 if(temperature&&!red.length&&roles.every(r=>r.ink==='#000000')&&same(bold.map(r=>normal(r.text)),[temperature,'o','C','='])){
  const literals=[temperature+'°C','='];if(literals.some(x=>target.indexOf(x)<0||target.indexOf(x)!==target.lastIndexOf(x)))return null;
  const styles=literals.map(x=>{const start=target.indexOf(x);return Object.freeze({start,end:start+x.length,...baseStyle,bold:true});});if(styles[0].end>styles[1].start)return null;return Object.freeze({baseStyle,styles:Object.freeze(styles)});
 }

 // A raised temperature can share a physical line with a navigation
 // sentence. Its actual bold menu name may wrap across native lines;
 // coalesce contiguous authored runs rather than forcing one run per label.
 const nav=source.match(/\bo C\.\s+Go to ([^.!?]+)\./u);
 if(nav&&!red.length&&roles.every(r=>r.ink==='#000000')){
  const labels=nav[1].split(/,\s+|\s+and\s+/u),blocks=[];let active='';
  for(const r of roles){if(r.bold){active+=r.text;}else if(active){blocks.push(normal(active));active='';}}if(active)blocks.push(normal(active));
  if(!same(labels.map(normal),blocks))return null;
  const styles=[];
  for(const literal of labels){
   const term=publisherEquipmentUiAuthoredTerm(literal);if(!term)return null;
   const label=term.gloss+'（'+literal+'）',offset=target.indexOf(label);
   if(offset<0||offset!==target.lastIndexOf(label)||styles.some(s=>s.end>offset))return null;
   styles.push(Object.freeze({start:offset,end:offset+label.length,...baseStyle,bold:true}));
  }
  return Object.freeze({baseStyle,styles:Object.freeze(styles)});
 }

 if(bold.length===1&&!red.length&&roles.every(r=>r.ink==='#000000')&&bold[0].text.trim()==='Burn'&&/^5\.1\.4 Burn [–-]/u.test(source)&&target.startsWith('5.1.4 燙傷風險：')){start=target.indexOf('燙傷');end=start+'燙傷風險'.length;style={...baseStyle,bold:true};}
 else if(!bold.length&&red.length&&roles.every(r=>r.ink==='#000000'||r.ink==='#ff0000')&&normal(red.map(r=>r.text).join(''))==='Warning!Donotenergizelampsbeforechamberispumpeddown'&&source.endsWith('Warning! Do not energize lamps before chamber is pumped down!')&&target.endsWith('警告！腔室完成抽真空前，請勿開啟燈管電源！')){start=target.indexOf('警告');end=target.length-1;style={...baseStyle,ink:'#ff0000'};}
 else return null;
 return Object.freeze({baseStyle,styles:Object.freeze([Object.freeze({start,end,...style})])});
 }catch{return null;}
}
export function exactLocalLiteralRolePlan(source,target,roles){
 try{
  if(!roles.length||roles.some(r=>r.italic||typeof r.text!=='string')||normal(roles.map(r=>r.text).join(''))!==normal(source))return null;
  // RIT's independently accepted complete current source retains the literal
  // Run button name. Its authored minority role may not bold unrelated text.
  if(sha(source)==='784b87a4f3e86e83453fbd80a22f7aa0dc28dacb1c1e043bbc345f4824659da7'&&sha(target)==='62daba7b95b1982d858e1763717a3bc1da2abc045929a047010dbab172908399'){
   const start=source.indexOf('Run'),out=target.indexOf('Run'),prefix=normal(source.slice(0,start)).length;let at=0;
   if(roles.some(r=>r.ink!=='#000000'||typeof r.bold!=='boolean'))return null;
   for(const r of roles)for(const c of normal(r.text)){if(r.bold!==(at>=prefix&&at<prefix+3))return null;at++;}
   if(at!==normal(source).length)return null;
   const baseStyle=Object.freeze({ink:'#000000',bold:false,italic:false});return Object.freeze({baseStyle,styles:Object.freeze([Object.freeze({start:out,end:out+3,...baseStyle,bold:true})])});
  }
  const from=source.match(/^(2\.5 HOURS,?)\s/i),to=target.match(/^(2\.5 小時[，,])/u);
  const sku=source.match(/(HT[0-9]+\s*[–-]\s*[A-Z0-9]+ PM KIT)$/u);
  const styled=(base,start,end,role)=>Object.freeze({baseStyle:Object.freeze({ink:base.ink,bold:base.bold,italic:false}),styles:Object.freeze([Object.freeze({start,end,ink:role.ink,bold:role.bold,italic:false})])});
  if(from&&to&&roles.every(r=>r.ink===roles[0].ink)){
   const prefix=normal(from[1]).replace(/,$/u,''),joined=roles.map(r=>({text:normal(r.text),bold:r.bold}));let at=0;
   for(const r of joined)for(const c of r.text){if(c!==','&&r.bold!==(at<prefix.length))return null;at++;}
   if(at!==normal(source).length)return null;
   return styled({...roles.at(-1),bold:false},0,to[0].length-1,{...roles[0],bold:true});
  }
  if(sku&&target.endsWith(sku[1])&&roles.every(r=>r.bold&&r.ink===roles[0].ink||r.bold&&r.ink===roles.at(-1).ink)){
   const prefix=normal(source.slice(0,sku.index));let at=0;
   for(const r of roles)for(const c of normal(r.text)){if(r.ink!==(at<prefix.length?roles[0].ink:roles.at(-1).ink))return null;at++;}
   if(at!==normal(source).length)return null;
   return styled(roles[0],target.length-sku[1].length,target.length,roles.at(-1));
  }
  const symbol=source.indexOf('™'),outSymbol=target.indexOf('™');
  if(symbol>=0&&outSymbol>=0&&source.indexOf('™',symbol+1)<0&&target.indexOf('™',outSymbol+1)<0&&roles.every(r=>r.ink===roles[0].ink)&&roles.some(r=>r.bold)){
   let at=0;const pos=normal(source.slice(0,symbol)).length;
   for(const r of roles)for(const c of normal(r.text)){if(r.bold!==(at===pos)||at===pos&&c!=='™')return null;at++;}
   if(at===normal(source).length)return styled({...roles[0],bold:false},outSymbol,outSymbol+1,{...roles[0],bold:true});
  }
  const a=source.match(/^\(WARNING:\s/u),b=target.match(/^（警告：/u);
  if(a&&b&&roles.every(r=>r.ink===roles[0].ink)){
   const prefix=normal(a[0]);let at=0;
   for(const r of roles)for(const c of normal(r.text)){if(c!=='('&&r.bold!==(at<prefix.length))return null;at++;}
   if(at!==normal(source).length)return null;
   return styled({...roles.at(-1),bold:false},1,b[0].length,{...roles[0],bold:true});
  }
  return null;
 }catch{return null;}
}
// A physical SHOW may contain contiguous words which native extraction
// split into several independently owned logical units. Join ONLY verified
// raw memberships on the SAME authored baseline, with no intervening
// nonblank foreign item, no reversed/overlapping horizontal geometry. The
// existing exact SHOW text, unioned source scopes and selected-clean pixel
// transaction still must succeed; never enlarge a foreign owner rectangle.
// Some genuine PDF source words are authored out of visual order inside
// the same table cell (Heat, Assem, er, bly). The source assignment and SHOW
// proof must retain raw operator order, while the separately reviewed visual
// cell identity is measured by raw glyph coordinates. It is one cell only;
// neighboring actual table values/rows never merge with it.
export function composeInterleavedOwnedCellRows(rows,raw,spec){
 try{
  if(!Array.isArray(rows)||!Array.isArray(raw)||!Array.isArray(spec?.members)||!Array.isArray(spec.fragmentSHA)||spec.members.length!==spec.fragmentSHA.length||spec.members.length<2)return null;
  const hits=rows.flatMap((q,i)=>spec.members.every((n,j)=>rows[i+j]?.ordinal===n&&sha(rows[i+j].b.text)===spec.fragmentSHA[j])?[i]:[]);
  if(hits.length!==1)return null;
  const start=hits[0],pieces=rows.slice(start,start+spec.members.length),indices=pieces.flatMap(q=>q.indices);
  if(!indices.length||indices.some((n,i)=>!Number.isSafeInteger(n)||i&&n<=indices[i-1])||new Set(indices).size!==indices.length)return null;
  const selected=new Set(indices),records=indices.map(i=>raw[i]),y=pieces[0].b.y,h=pieces[0].b.h;
  if(pieces.some(q=>q.b.y!==y||q.b.h!==h||normal(q.indices.map(i=>raw[i]?.str??'').join(''))!==normal(q.b.text)))return null;
  const geom=r=>{const t=r?.transform;return typeof r?.str==='string'&&normal(r.str)&&Array.isArray(t)&&t.length===6&&t.every(Number.isFinite)&&t[0]>0&&t[3]>0&&t[1]===0&&t[2]===0&&Number.isFinite(r.width)&&r.width>0&&Number.isFinite(r.height)&&r.height>0?[t[4],t[5],t[4]+r.width,r.height]:null;};
  if(records.some(r=>!geom(r)||r.transform[5]!==y||r.height!==h))return null;
  const visual=records.slice().sort((a,b)=>a.transform[4]-b.transform[4]),rects=visual.map(geom);
  if(rects.some((q,i)=>i&&rects[i-1][2]>q[0]))return null;
  if(sha(normal(records.map(r=>r.str).join('')))!==spec.operatorRawSHA||sha(normal(visual.map(r=>r.str).join('')))!==spec.visibleRawSHA)return null;
  const l=rects[0][0],r=rects.at(-1)[2];
  if(raw.some((q,i)=>{const g=geom(q);return !selected.has(i)&&g&&g[1]===y&&g[0]<r&&l<g[2];}))return null;
  const operatorText=pieces.map(q=>q.b.text).join(' '),b={...pieces[0].b,text:operatorText,orig:operatorText,x:l,w:r-l,h,y};
  return [...rows.slice(0,start),{b,indices,ordinal:pieces[0].ordinal,joined:true},...rows.slice(start+pieces.length)];
 }catch{return null;}
}
// A compound source may occupy several distinct raw extraction items but
// one actual SHOW. Both complementary independently owned slices must
// consume that same SHOW in order, with no omitted or foreign source glyph.
export function composeOrdinaryNativeCompoundRows(physical,raw,trace,spec,current){
 try{
  if(!Array.isArray(physical)||physical.length!==spec?.ordinals?.length||!same(physical.map(q=>q.ordinal),spec.ordinals)||!same(physical.flatMap(q=>q.indices),spec.rawIndices)||current?.()!==true)return null;
  const source=physical.map(q=>q.b.text),show=trace.out.find(r=>r.i===spec.show);
  if(!show?.eligible||normal(show.text)!==normal(source.join(' '))||!same(source.map(sha),spec.sourceSHA))return null;
  const slices=physical.map(({b,indices})=>matchOwnedSharedShowLine(trace.out,[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88],b,raw,indices,current));
  if(slices.some(p=>!p?.current()||p.entries.length!==1||p.entries[0].operatorIndex!==show.i)||slices[0].entries[0].prefix||slices.at(-1).entries[0].suffix)return null;
  const entries=slices.map(p=>p.entries[0]);if(normal(entries.map(e=>e.roleText).join(''))!==normal(show.text)||entries.some((e,i)=>i&&entries[i-1].selectedBounds[2]>e.selectedBounds[0]))return null;
  const first=physical[0].b,b={...first,text:source.join(' '),orig:source.join(' '),x:show.bounds[0],w:show.bounds[2]-show.bounds[0]};
  return current()?[{b,indices:physical.flatMap(q=>q.indices),ordinal:physical[0].ordinal,memberOrdinals:spec.ordinals.slice(),joined:true}]:null;
 }catch{return null;}
}
export function localPhysicalRows(rows,raw){
 try{
  const out=[];
  for(const q of rows){
   const prior=out.at(-1),b=q.b,a=prior?.b,first=q.indices[0],last=prior?.indices.at(-1);
   // A raised trademark increases the extractor's *row* height even
   // though both adjacent source owners start on the same authored
   // baseline and font scale. Use their genuine raw start glyphs, not
   // inflated aggregate height, to establish the shared native row.
   const ra=raw[prior?.indices[0]],rb=raw[first],sameRawBaseline=ra&&rb&&Array.isArray(ra.transform)&&Array.isArray(rb.transform)&&ra.transform.slice(0,4).every((v,i)=>v===rb.transform[i])&&Math.abs(ra.transform[5]-rb.transform[5])<.025&&ra.fontName===rb.fontName;
   const sameBaseline=a&&Math.abs(a.y-b.y)<.025&&(Math.abs(a.h-b.h)<.025||sameRawBaseline)&&a.x+a.w<=b.x+.025&&last<first;
   const gap=sameBaseline&&raw[last]?.hasEOL!==true&&raw.slice(last+1,first).every(r=>typeof r?.str==='string'&&!normal(r.str));
   if(!gap){out.push({b,indices:q.indices.slice(),ordinal:q.ordinal,memberOrdinals:[q.ordinal],joined:false});continue;}
   const merged={...a,text:a.text+' '+b.text,orig:a.orig+' '+b.orig,w:b.x+b.w-a.x,h:Math.max(a.h,b.h)};
   const indices=[...prior.indices,...q.indices];if(normal(indices.map(k=>raw[k].str).join(''))!==normal(merged.text))return null;
   prior.b=merged;prior.indices=indices;prior.memberOrdinals.push(q.ordinal);prior.joined=true;
  }
  return out;
 }catch{return null;}
}
// A reviewed semantic emphasis partition is admitted only on exact live
// source membership and complete ordered physical native rows. No target
// color, line count or coordinates are guessed from the translated string.
export function bindOrdinaryAuthoredBackdropSegments({edition,page,members,sources,target,rows}={}){
 try{
  const found=localCatalogue.groups.filter(g=>g.edition===edition&&g.page===page&&g.authoredBackdropSegments&&same(g.ordinals,members));
  if(!found.length)return null;
  if(found.length!==1)return false;
  const g=found[0],segments=g.authoredBackdropSegments;
  if(!same(g.source,sources)||!same(g.sourceSHA,sources.map(sha))||g.targetLines.join('')!==target||segments.map(s=>s.target).join('')!==target||normal(segments.map(s=>s.source).join(' '))!==normal(sources.join(' '))||!Array.isArray(rows)||segments.length<2||new Set(segments.map(s=>s.backdrop)).size<2)return false;
  let at=0;const result=[];
  for(const segment of segments){
   const exact=normal(segment.source),indices=[];let joined='';
   while(at<rows.length&&joined.length<exact.length){joined+=normal(rows[at].original);indices.push(at++);if(!exact.startsWith(joined))return false;}
   if(joined!==exact||!indices.length)return false;
   result.push(Object.freeze({rows:Object.freeze(indices),target:segment.target,backdrop:segment.backdrop}));
  }
  return at===rows.length?Object.freeze(result):false;
 }catch{return false;}
}
// A currently reconstructed, source-owned Fo13 caption is not an older
// installed catalogue group. Its exact semantic source recipe already binds
// the complete target. Physical native member/SHOW proof remains mandatory.
export function currentClosedFo13SupplementReading({group,edition,page,target,terms}={}){
 try{return group?.currentClosedSemantic===true&&group.plainTermsRole==='fo13-figure-caption'&&group.prior===null&&group.sourceOnly===true&&group.paintAuthority===false&&group.automaticStore===false&&group.exactSupplementalWhole===true&&group.sourceSHA===sha(group.source)&&group.current()===true&&typeof target==='string'&&target===group.expectedTarget&&currentFo13FigureWholeSource(group.source,edition,page)===target&&!sourceHasUserKey(group.source,terms)&&projectRequiredTerminology(group.source,target,terms)===target;}catch{return false;}
}
// Independently current Fo13 native Fig6 caption has a separate authored
// figure prefix and regular following prose. Use the exact run-in proof
// already used by local headings, not historical catalogue style authority.
export function currentClosedFo13CaptionStylePlan({edition,page,source,target,roles}={}){
 try{return typeof target==='string'&&currentFo13FigureWholeSource(source,edition,page)===target?exactLocalHeadingStylePlan(source,target,roles):null;}catch{return null;}
}
export async function prepareOrdinaryCompleteSupplementSource({doc,section,body,ordinals,target,terms=null,source,edition,sourceSession,OPS,current,preparedReading=null,onRefusal}={}){
 const hold=(reason,position)=>{try{onRefusal?.(reason,position);}catch{}return null;};
 try{
  if(typeof current!=='function'||current()!==true||typeof target!=='string'||!target||doc?.fileDigest!==edition||doc.sections?.[section?.p-1]!==section||
   !Array.isArray(ordinals)||ordinals.length<1||ordinals.length>section.units.length||ordinals.some((n,i)=>!Number.isSafeInteger(n)||n<0||i&&n!==ordinals[i-1]+1)||!body||!Array.isArray(body.lines)||!Array.isArray(body.result))return hold("input");
  const status=captureCompactBodyUnresolved(body);if(!status)return hold("body-status");
  const members=freeze(ordinals),units=members.map(n=>section.units[n]),sources=units.map(u=>u?.orig),translations=units.map(u=>u?.tr),whole=sources.join(' '),sourceSHA=sha(whole);
  if(sources.some((s,i)=>typeof s!=='string'||units[i].text!==s)||members.some((n,i)=>body.lines[n]!==sources[i]))return hold("body-owner");
  const installed=doc.publicReconstructedBodyReadingAt?.(section.p),allInstalled=readPublicReconstructedFullRawGroups(installed,{doc,page:section.p}),group=allInstalled.filter(g=>g.exactSupplementalWhole&&g.current()&&g.source===whole&&g.sourceSHA===sourceSHA&&same(g.ordinals,members));
  // Installed native whole-source requirements are unchanged. An independently
  // authenticated local reading can only enter when no installed source group
  // claims those same members; it never inherits an installed role or Save.
  let reading=[],committed=null,local=null,localProof=null,expected,exactTarget;
  const approved=group.length===1&&group[0].approvedCurrentGroup===true?group[0]:null;
  const approvedLocal=approved&&preparedReading===null?currentLocalCompleteSupplementGroups({doc,section,body,terms,current,installedGroups:allInstalled}).filter(g=>same(g.ordinals,members)&&g.source===whole&&g.target===target&&g.current()):[];
  const typedApproved=Boolean(approved&&(currentApprovedHasLocalTypedOwner(approved,edition,section.p,terms)||matchingCurrentApprovedTypedOwner(localAuthority.get(preparedReading)?.candidate??{},approved,terms)||approvedLocal.length===1));
  const closedFo13=group.length===1&&currentClosedFo13SupplementReading({group:group[0],edition,page:section.p,target,terms});
  if(closedFo13){
   expected=()=>group[0].expectedTarget;committed=readCommittedExactSupplementalWhole({doc,body,ordinals:members});
   exactTarget=()=>currentClosedFo13SupplementReading({group:group[0],edition,page:section.p,target,terms})&&(!committed||committed.target===target);
  }else if(group.length===1&&group[0].approvedCurrentGroup===true&&!typedApproved){
   expected=()=>group[0].expectedTarget;committed=readCommittedExactSupplementalWhole({doc,body,ordinals:members});
   exactTarget=()=>group[0].current()&&!sourceHasUserKey(whole,terms)&&target===expected()&&projectRequiredTerminology(whole,target,terms)===target&&(!committed||committed.target===target);
  }else if(group.length===1&&installed&&members.length>=2&&!typedApproved){
   reading=installed.readings.filter(r=>r.source===whole&&r.sourceSHA===sourceSHA&&r.sourceOnly===true&&r.paintAuthority===false&&r.review===true&&sha(r.target)===r.targetSHA);
   if(reading.length!==1||!members.every((n,i)=>installed.affectedRows.some(r=>r.index===n&&r.sourceSHA===sha(sources[i]))))return hold("installed-reading");
   committed=readCommittedExactSupplementalWhole({doc,body,ordinals:members});expected=()=>committed?committed.target:group[0].expectedTarget??reading[0].target;
   exactTarget=()=>target===projectRequiredTerminology(whole,expected(),terms);
  }else{
   if(group.length!==0&&!typedApproved)return hold("competing-reading");
   // Reuse the very same private current source/owner receipt selected by
   // the cover. A second catalogue walk must not substitute another group
   // or reconstruct the exact source from individually held fragments.
   // The independently read current raw operators and physical source below
   // remain mandatory. An unissued, stale or unrelated claim is refused.
   if(preparedReading!==null){
    const proof=localAuthority.get(preparedReading);
    if(!proof||proof.section!==section||proof.body!==body||proof.terms!==terms||!proof.current()||!preparedReading.current()||!same(preparedReading.ordinals,members)||preparedReading.source!==whole||preparedReading.target!==target||overlappingInstalled(proof.candidate,allInstalled,terms))return hold("prepared-reading");
    local=preparedReading;localProof=proof;
   }else{
    const choices=approved?approvedLocal:currentLocalCompleteSupplementGroups({doc,section,body,terms,current,installedGroups:allInstalled}).filter(g=>same(g.ordinals,members)&&g.source===whole&&g.target===target&&g.current());
    if(choices.length!==1)return hold("local-reading");local=choices[0];localProof=localAuthority.get(local);
   }
   if(!localProof?.current())return hold("local-reading-current");exactTarget=()=>local.current()&&target===local.target;
  }
  if(!exactTarget()||committed&&!committed.current())return hold("target-current");
  const bodyRefs=[body.lines,body.result],bodyRows=()=>members.map(n=>[body.lines[n],body.result[n],status.at(n)]),bodyStamp=JSON.stringify(bodyRows()),termStamp=terms instanceof Map?JSON.stringify([[...terms],[...terms.userKeys??[]]]):null;
  const sourceReader=doc.publicReconstructedBodyReadingAt;
  let logicalValid=true;const logicalCurrent=()=>{try{const now=doc.publicReconstructedBodyReadingAt?.(section.p),sourceCurrent=local?localProof?.current()===true&&local.current():(group[0]?.approvedCurrentGroup===true||closedFo13)?group[0].current():now?.readings.includes(reading[0])&&group[0].current();return logicalValid=Boolean(logicalValid&&current()===true&&doc.sections[section.p-1]===section&&doc.publicReconstructedBodyReadingAt===sourceReader&&sourceCurrent&&(!committed||committed.current())&&exactTarget()&&
    (terms instanceof Map?JSON.stringify([[...terms],[...terms.userKeys??[]]]):null)===termStamp&&body.lines===bodyRefs[0]&&body.result===bodyRefs[1]&&status.current(members)&&JSON.stringify(bodyRows())===bodyStamp&&members.every((n,i)=>section.units[n]===units[i]&&units[i].orig===sources[i]&&units[i].tr===translations[i]));}catch{return logicalValid=false;}};
  let valid=true;
  if(!logicalCurrent())return hold("logical-current");
  const a=await acquireAdaptivePreviewSourcePage(sourceSession,{doc,source,page:section.p,edition});
  if(!currentOrdinaryVisualOperatorScene(a,{page:a?.page,list:a?.list}))return hold("scene-current");
  const trace=captureOrdinaryVisualLogicalSourceTranscript(a.page,a.list,OPS,a);if(!ordinaryVisualTracePaintModesAllowed(trace,true))return hold("source-trace");
  // A formula typo is retained literally: prove digit zero and the same
  // page warning letter O from separate actual native owner glyphs.
  if(localProof?.sourceLiteralWitness){
   const w=localProof.sourceLiteralWitness,raw=a.raw.items,has=(glyph,x)=>{
    const hits=raw.flatMap((r,i)=>r.str===glyph&&Math.abs(r.transform?.[4]-x)<.02&&raw[i-1]?.str==='2'&&raw[i+1]?.str==='2'?[i]:[]);return hits.length===1?hits[0]:null;
   },zero=has(w.oldBaselineGlyph,w.oldBaselineX),oxygen=has(w.warningBaselineGlyph,w.warningBaselineX);
   if(zero===null||oxygen===null||w.oldBaselineGlyph!=='0'||w.warningBaselineGlyph!=='O'||w.printedLiteral!=='H202'||!localProof.owners[0].indices.includes(zero)||!a.proofRows[w.samePageWarningOrdinal]?.indices.includes(oxygen)||!target.includes(w.printedLiteral)||!printedNumericInvariant(whole,target).exact)return hold("literal-witness");
  }
  const memberships=local?localProof.memberships:members.map(n=>nativeOwnedPrimaryLineIndicesForDocument(doc,section.p,n)),rows=[],selected=[],physical=[],sharedShowSources=[],affineSources=[];
  for(const [i,n] of members.entries()){
   const u=units[i],other=a.independent.units[n],owner=readNativeOwnedMultilineLineIndicesAndOwner(memberships[i],{doc,page:section.p,ordinal:n})?.owner;
   const independent=a.proofRows[n];
   if(!owner||!independent||!same([owner.sourceSHA,owner.geometrySHA,owner.indices],[independent.sourceSHA,independent.geometrySHA,independent.indices])||u.orig!==other.orig||u.boxes.length!==other.boxes.length||!same(memberships[i].lines.flatMap(l=>l.indices),owner.indices))return hold("native-owner");
   for(const [j,b] of other.boxes.entries()){
    const indices=memberships[i].lines[j].indices;if(!same(['text','orig','x','y','w','h','noOverlay'].map(k=>u.boxes[j][k]),['text','orig','x','y','w','h','noOverlay'].map(k=>b[k]))||b.noOverlay||!indices.length||normal(indices.map(k=>a.raw.items[k].str).join(''))!==normal(b.text)||indices.some(k=>selected.includes(k)))return hold("physical-member");
    physical.push({b,indices,ordinal:n});selected.push(...indices);
   }
  }
  const interleaved=localProof?.candidate?.interleavedCell,compound=localProof?.candidate?.nativeCompound,actualRows=compound?composeOrdinaryNativeCompoundRows(physical,a.raw.items,trace,compound,logicalCurrent):interleaved?composeInterleavedOwnedCellRows(physical,a.raw.items,interleaved):(local||group[0]?.approvedCurrentGroup===true)?localPhysicalRows(physical,a.raw.items):physical;if(!actualRows)return hold("physical-rows");
  for(const [physicalRow,{b,indices,joined,ordinal}] of actualRows.entries()){
    let scope=[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88],refusal,detail,matched=matchBoundedNativeLineShows(trace.out,scope,b.text,{microIdentity:true,onRefusal:(x,y)=>{refusal=x;detail=y;}});
    if(matched?.length===0&&refusal==='m7'&&detail==='n10'){const shifted=matchOwnedShiftedNativeLineShows(trace.out,scope,b,a.raw.items,indices)??matchOwnedAlignedMixedRunShows(trace.out,scope,b,a.raw.items,indices);if(shifted){scope=shifted.scope;matched=shifted.matches;}}
    const fi=(local||group[0]?.approvedCurrentGroup===true)&&matched?.length===0?matchOwnedNativeFiLigatureLineShows(trace.out,scope,b,a.raw.items,indices):null;if(fi)matched=fi.matches;
    // Exact independently owned source slices and genuine authored sheared
    // raw owners are ordinary visual-only, never strict whole-SHOW authority.
    const affine=(local||group[0]?.approvedCurrentGroup===true)&&matched?.length===0?matchOrdinaryAffineVisualSource({trace,scene:a,box:b,indices,ordinal,current:logicalCurrent}):null;
    if(affine){affineSources.push(affine);scope=affine.scope.slice();matched=[[affine.rowIndex]];}
    const partial=(local||group[0]?.approvedCurrentGroup===true)&&matched?.length===0?matchOwnedSharedShowLine(trace.out,scope,b,a.raw.items,indices,logicalCurrent):null;
    if(partial?.current()){sharedShowSources.push(partial);scope=partial.scope.slice();matched=[partial.entries.map(e=>e.rowIndex)];}
    if(matched?.length!==1){return hold(refusal==="m7"&&detail==="n08"?"show-ineligible":refusal==="m7"&&detail==="n10"?"show-geometry":"show-identity",{ordinal,physicalRow});}
    rows.push(Object.freeze({scope:freeze(scope),original:b.text,ordinal,indices:freeze(indices),shows:freeze(matched[0].map(k=>trace.out[k].i)),fiLigature:!!fi,h:b.h,y:b.y}));
  }
  const retainedSuffix=localProof?.candidate?.nativePreservedSuffix;
  let siblingProof=null;
  if(retainedSuffix){
   const spec=retainedSuffix,sibling=section.units[spec.literal],other=a.independent.units[spec.literal],membership=nativeOwnedPrimaryLineIndicesForDocument(doc,section.p,spec.literal),owner=readNativeOwnedMultilineLineIndicesAndOwner(membership,{doc,page:section.p,ordinal:spec.literal})?.owner,b=other?.boxes?.[0];
   const labelPart=sharedShowSources[0]?.entries?.[0],label=rows[0];
   if(!localProof.candidate.current()||members.length!==1||members[0]!==spec.label||rows.length!==1||!same(label.indices,[spec.labelRaw])||sharedShowSources.length!==1||!labelPart||labelPart.operatorIndex!==spec.show||labelPart.prefix||!labelPart.suffix||labelPart.foreign.length!==1||labelPart.foreign[0].index!==spec.literalRaw||sha(labelPart.foreign[0].text)!==spec.literalSHA||!owner||!same(owner.indices,[spec.literalRaw])||!same(owner.indices,a.proofRows[spec.literal]?.indices)||owner.sourceSHA!==spec.literalSHA||sibling.orig!==other?.orig||sibling.boxes.length!==1||!b||!same(['text','orig','x','y','w','h','noOverlay'].map(k=>sibling.boxes[0][k]),['text','orig','x','y','w','h','noOverlay'].map(k=>b[k])))return hold('retained-suffix-owner');
   const scope=[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88],part=matchOwnedSharedShowLine(trace.out,scope,b,a.raw.items,membership.lines[0].indices,()=>logicalCurrent()&&membership.current()&&localProof.candidate.current()),entry=part?.entries?.[0];
   if(!part?.current()||part.entries.length!==1||entry.operatorIndex!==spec.show||entry.suffix||!entry.prefix||entry.foreign.length!==1||entry.foreign[0].index!==spec.labelRaw||normal(labelPart.suffix)!==normal(sibling.orig)||normal(entry.prefix)!==normal(label.original)||normal(labelPart.roleText+entry.roleText)!==normal(labelPart.fullText))return hold('retained-suffix-show');
   siblingProof=part;
  }
  const chosen=rows.flatMap(r=>r.shows);if(!chosen.length||selected.some((n,i)=>i&&n<=selected[i-1])||chosen.some((n,i)=>i&&n<=chosen[i-1])||!logicalCurrent())return hold("show-order");
  const authored=await readOrdinaryWhiteRenderedShowRoles({source,pageNumber:section.p,page:a.page,list:a.list,OPS,indices:chosen,edition,sourceSession,current:logicalCurrent,ordinaryAuthoredInk:true,sharedShowSources,affineSources});
  const first=authored?.roles[0];if(!first||authored.roles.length!==chosen.length||authored.roles.some((r,i)=>r.index!==chosen[i])||!authored.current())return hold("show-role");
  const uniform=authored.roles.every(r=>r.ink===first.ink&&r.bold===first.bold&&r.italic===first.italic);
  const rolePlan=local?(localProof?.qaSource?exactRaisedCelsiusStylePlan(whole,target,authored.roles):null)??exactLocalLiteralRolePlan(whole,target,authored.roles):null;
  const runLiteral=sha(whole)==='784b87a4f3e86e83453fbd80a22f7aa0dc28dacb1c1e043bbc345f4824659da7';
  if(runLiteral&&!uniform&&!rolePlan)return hold("literal-style");
  const flexible=(local||group[0]?.approvedCurrentGroup===true)&&!uniform&&!runLiteral?readOrdinaryFlexibleAuthoredSpans({source:whole,target,roleProof:authored}):null;
  const flexiblePlan=flexible?.current()&&Array.isArray(flexible.spans)?Object.freeze({baseStyle:flexible.baseStyle,styles:flexible.spans}):null;
  const stylePlan=uniform?Object.freeze({baseStyle:Object.freeze({ink:first.ink,bold:first.bold,italic:first.italic}),styles:Object.freeze([])}):closedFo13?currentClosedFo13CaptionStylePlan({edition,page:section.p,source:whole,target,roles:authored.roles}):(local||group[0]?.approvedCurrentGroup===true)?(exactLocalHeadingStylePlan(whole,target,authored.roles)??exactLocalNumberedAssemblyHeadingStylePlan(whole,target,authored.roles,rows.some(r=>r.fiLigature))??rolePlan??flexiblePlan):null;
  if(!stylePlan||!authored.current()){return hold("style");}
  const live=()=>{try{return valid=Boolean(logicalCurrent()&&a.current()&&memberships.every(m=>m.current())&&authored.current()&&sharedShowSources.every(p=>readNativeSharedShowOwnerSource(p,{rows:trace.out,raw:a.raw.items}))&&affineSources.every(p=>readOrdinaryAffineVisualSource(p,{trace,scene:a}))&&(!siblingProof||readNativeSharedShowOwnerSource(siblingProof,{rows:trace.out,raw:a.raw.items})));}catch{return valid=false;}};
  const backdropSegments=bindOrdinaryAuthoredBackdropSegments({edition,page:section.p,members,sources,target,rows});
  if(backdropSegments===false)return hold("backdrop");
  const token=Object.freeze({}),data=Object.freeze({token,members,backdropSegments,rows:freeze(rows),source:whole,sourceSHA,target,qaSource:localProof?.qaSource,memberTargets:null,selectedRawIndices:freeze(selected),selectedShows:freeze(chosen),stylePlan,exactLocalVisual:Boolean(localProof),exactApprovedNativeVisual:group[0]?.approvedCurrentGroup===true||Boolean(localProof?.current()&&(localProof.approvedWholePixelTargetSHA===sha(target)||compound&&localProof.candidate.current()===true&&rows.length===1&&same(selected,compound.rawIndices)&&same(chosen,[compound.show])&&target===localProof.targetLines.join('')||retainedSuffix&&siblingProof?.current()&&localProof.candidate.current()&&same(selected,[retainedSuffix.labelRaw])&&same(chosen,[retainedSuffix.show])&&target===localProof.targetLines.join(''))),distinctTargetLines:["separate-physical-rows","separate-physical-segments"].includes(localProof?.layout)&&localProof.targetLines.join("")===target&&localProof.targetLines.length===rows.length?localProof.targetLines:null,authoredInkPolicy:null,sourceRoleProof:authored,sharedShowSources:Object.freeze(sharedShowSources),affineSources:Object.freeze(affineSources),retainedSuffix:siblingProof,current:live,mountedLogicalCurrent:logicalCurrent,sourceOnly:true,paintAuthority:false,saveAuthority:false});
  if(!live())return hold("final-current");receipts.set(token,data);return data;
 }catch{return hold("exception");}
}
export function readOrdinaryCompleteSupplementSource(token){const r=receipts.get(token);return r?.current()?r:null;}

// Exact whole group is counted only after its actual captured source/target
// ledger; raw body and durable learning remain untouched.
export function captureOrdinarySupplementVisualBody({doc,section,body,terms,rows,current,preparedGroups}={}){
 try{
 const prepared=issuedCompleteGroupSets.get(preparedGroups),groups=prepared?.doc===doc&&prepared.section===section&&prepared.body===body&&current()&&preparedGroups.every(g=>g.current())?preparedGroups:currentOrdinaryCompleteSupplementGroups({doc,section,body,terms,current});
 const status=captureCompactBodyUnresolved(body);if(!status)return null;
 const used=new Set(),picked=[],result=body.result.slice(),unresolved=status.copy();
 for(const g of groups){const hit=rows.filter(r=>r.source===g.source&&r.translation===g.target&&same(r.memberOrdinals,g.ordinals)&&r.boxes?.length);if(hit.length!==1||g.ordinals.some(n=>used.has(n)))continue;g.ordinals.forEach((n,i)=>{used.add(n);result[n]=i?'':g.target;unresolved[n]=false;});picked.push(g);}
 if(!picked.length)return null;const effective={...body,result,unresolved};let valid=true;const live=()=>{try{return valid=valid&&current()===true&&status.current([...used])&&picked.every(g=>g.current());}catch{return valid=false;}};return live()?Object.freeze({effective,current:live,groups:Object.freeze(picked)}):null;
 }catch{return null;}
}
