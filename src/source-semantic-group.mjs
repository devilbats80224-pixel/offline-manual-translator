import {actualMarianCapacityHold,recoverActualModelCapacity} from './actual-model-capacity-source.mjs';
import {recoveredMaintenanceReading} from './recovered-maintenance-reading.mjs';
import {nativeItemOwnershipForDocument} from './native-item-ownership.mjs';
// Reading scope, not semantic approval or paint ownership. The only automatic
// cross-unit candidates here are explicit interrupted conditional clauses.
// Existing native extraction remains the authority for physical row grouping.
import {denseOwnDataArray} from './source-graphic-inventory.mjs';
import {startsPdfIndependentRow,isPdfContentsRow} from './pdf-grouping.mjs';
import {printedNumericInvariant,printedLiteralPolicy} from './printed-literal-policy.mjs';
import {translationIssues} from './translation-quality.mjs';
import {admitsDomainSentence,domainCandidateIndex} from './domain-candidate-admission.mjs';
import {acceptsApprovedBrandText} from './approved-consumable-brands.mjs';
import {acceptsApprovedEtchText} from './etch-equipment-terms.mjs';
import {parseGlossary,nativeParagraphMemberEstablished} from './core.mjs';
import {defaultTerms} from './glossary.mjs';
import {contextualSemanticPageDigest,contextualUnitNeighbors} from './semantic-contextual-review-contract.mjs';
import {reviewedNativeParagraphPins} from './reviewed-native-paragraph-pins.mjs';
import {readReviewedCompleteNativeGroup,readReviewedCompleteNativeSingleton,readReviewedCompleteNativeAssociations,reviewedCompleteNativeAssociationCandidates,reviewedCompleteNativeAssociationSupersessions,publicReviewedNativeSingletonRows} from './public-reconstructed-body-reading.mjs';
import {conditionScreen,exactBrandOrder} from './whole-source-operational-screen.mjs';
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
import {deriveConsumableTerms} from './document-consumables.mjs';
import {applyCatalogFacts} from './public-catalog.mjs';
import {reviewedCorpusTerms,verifiedReviewedCorpusLexicalOccurrence} from './verified-corpus-terms.mjs';
import {verifiedPublicSource} from './verified-public-query.mjs';
import {resolveScopedLexicalTerms} from './scoped-lexical-resolution.mjs';


const own=(v,k)=>{const d=v&&Object.getOwnPropertyDescriptor(v,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
const same=(a,b)=>denseOwnDataArray(a)&&denseOwnDataArray(b)&&a.length===b.length&&a.every((x,i)=>x===b[i]);
const finite=(v)=>typeof v==='number'&&Number.isFinite(v);
const dataOptional=(v,k)=>!Object.hasOwn(v,k)||Object.hasOwn(Object.getOwnPropertyDescriptor(v,k),'value');
const snapshot=(doc,index)=>{
 const sections=own(doc,'sections');if(!denseOwnDataArray(sections))return null;
 const p=sections[index],units=own(p,'units'),view=own(p,'view'),vb=own(view,'viewBox'),transform=own(view,'transform');
 if(!p||own(p,'p')!==index+1||!denseOwnDataArray(units)||!units.length||
    own(view,'rotation')!==0||!denseOwnDataArray(transform)||transform.length!==6||!transform.every(finite)||!denseOwnDataArray(vb)||vb.length!==4||!vb.every(finite)||vb[0]!==0||vb[1]!==0||vb[2]<=0||vb[3]<=0)return null;
 const width=vb[2],height=vb[3],rows=[];
 if(own(view,'width')!==width||own(view,'height')!==height||transform[0]!==1||transform[1]!==0||transform[2]!==0||transform[3]!==-1||transform[4]!==0||transform[5]!==height)return null;
 for(const u of units){
  const text=own(u,'text'),orig=own(u,'orig'),boxes=own(u,'boxes');
  if(typeof text!=='string'||!text.trim()||orig!==text||!dataOptional(u,'noOverlay')||own(u,'noOverlay')===true||
     !denseOwnDataArray(boxes)||!boxes.length)return null;
  const members=[];
  for(const b of boxes){
   const t=own(b,'text'),x=own(b,'x'),y=own(b,'y'),w=own(b,'w'),h=own(b,'h');
   if(typeof t!=='string'||!t.trim()||!dataOptional(b,'noOverlay')||own(b,'noOverlay')===true||![x,y,w,h].every(finite)||
      x<0||y<0||w<=0||h<=0||x+w>width||y+h>height)return null;
   members.push([t,x,y,w,h]);
  }
  if(members.map(b=>b[0]).join(' ')!==text)return null;
  rows.push({u,text,boxes,refs:boxes.slice(),members});
 }
 // A duplicated physical box cannot serve as independently owned source.
 const physical=rows.flatMap(r=>r.members.map(b=>JSON.stringify(b.slice(1))));
 if(new Set(physical).size!==physical.length)return null;
 return {p,view,vb,transform,width,height,units,rows,bytes:JSON.stringify([vb,transform,rows.map(r=>r.members)])};
};
const currentSnapshot=(before,after)=>!!after&&before.p===after.p&&before.view===after.view&&before.vb===after.vb&&before.transform===after.transform&&
 before.units===after.units&&before.bytes===after.bytes&&before.rows.every((r,i)=>r.u===after.rows[i].u&&r.boxes===after.rows[i].boxes&&same(r.refs,after.rows[i].refs));
const openCondition=t=>/^(?:\d{1,3}\.\s+)?(?:before|after|when|while|if|unless|until)\b[^.!?;:]{3,220}\b(?:the|a|an|of|to|with|from|in|on|by|for)\s*$/iu.test(t.trim());
const closedContinuation=t=>/^[a-z][\s\S]{4,240}[.!?]$/u.test(t.trim())&&!startsPdfIndependentRow(t)&&!isPdfContentsRow(t);
const aligned=(a,b)=>Math.abs(a[1]-b[1])<=Math.min(3,Math.min(a[4],b[4])*.3)&&
 Math.abs(a[4]-b[4])<=Math.min(2,Math.min(a[4],b[4])*.2)&&Math.min(a[3],b[3])>=35;
const adjacent=(a,b)=>aligned(a,b)&&a[2]-b[2]>=Math.max(a[4],b[4])&&a[2]-b[2]<=Math.max(a[4],b[4])*1.65;
const singleColumn=(s,anchor)=>s.rows.every(r=>r.members.every(b=>aligned(anchor,b)));
const overlaps=(a,b)=>a[1]<b[1]+b[3]&&b[1]<a[1]+a[3]&&a[2]<b[2]+b[4]&&b[2]<a[2]+a[4];
const exclusive=(s,ordinals)=>s.rows.every((r,i)=>ordinals.includes(i)||r.members.every(b=>ordinals.every(o=>s.rows[o].members.every(a=>!overlaps(a,b)))));
// The physical extractor deliberately caps ordinary text blocks at six
// lines. A source-only semantic paragraph may bridge such a boundary only
// where the exact current original lines prove one continuous column/font,
// open tail followed by lowercase continuation, and closed whole prose.
const closedProse=t=>/[.!?]$/u.test(t.trim())&&!/\b(?:Fig|No|Dr|Mr|Mrs|Ms|vs|e\.g|i\.e|approx|min|sec)\.$/iu.test(t.trim());
const paragraphStart=t=>/^[A-Z][a-zA-Z]/u.test(t.trim())&&!startsPdfIndependentRow(t)&&!isPdfContentsRow(t);
const paragraphContinuation=t=>/^[a-z][a-zA-Z]/u.test(t.trim())&&!startsPdfIndependentRow(t)&&!isPdfContentsRow(t);
function paragraphFonts(rows){
 const fonts=[];
 for(const r of rows)for(const b of r.boxes){
  const style=own(b,'styleRuns');if(!denseOwnDataArray(style)||!style.length)return null;
  const names=style.map(x=>own(x,'fontName'));if(names.some(n=>typeof n!=='string'||!n))return null;
  fonts.push(names);
 }
 return JSON.stringify(fonts);
}
function sameParagraphFont(rows){
 const stamp=paragraphFonts(rows);if(!stamp)return false;
 return new Set(JSON.parse(stamp).flat()).size===1;
}
function completeNativeOwners(doc,page,ordinals){
 const ownership=nativeItemOwnershipForDocument(doc,page),rows=ordinals.map(n=>ownership?.rows[n]);
 return rows.every(r=>r?.role==='native-extraction-source-items-only')&&rows.flatMap(r=>r.indices).every((n,i,a)=>i===0||n>a[i-1]);
}

// The extractor also stops after caption-like heading words. A long body
// ending in the same sentinel may still be an open paragraph. Do not relax
// the physical extractor or the ordinary six-line case: require two complete
// source-owned rows and full-width original body lines, not a heading or label.
const shortParagraphBoundary=(a,b)=>{
 if(!b||a.members.length<3||a.members.length>5||a.text.length<160||
    (a.text.match(/[A-Za-z]+/gu)??[]).length<25||
    !/\b(?:technique|procedure|instructions)$/iu.test(a.text.trim())||
    b.members.length<2||b.members.length>5||!closedProse(b.text))return false;
 const tail=a.members.at(-1)[0];if(!/^[a-z][a-zA-Z]/u.test(tail)||tail.length<30||(tail.match(/[A-Za-z]+/gu)??[]).length<5)return false;
 const lines=[...a.members,...b.members],width=Math.max(...lines.map(m=>m[3]));
 return width>0&&lines.slice(0,-1).every(m=>m[3]>=width*.85);
};
function continuedParagraphs(doc,index,s){
 const groups=[];
 for(let i=0;i<s.rows.length;i++){
  const a=s.rows[i],first=a.members[0],prior=s.rows[i-1];
  const short=shortParagraphBoundary(a,s.rows[i+1]);
  if(i===0&&index>0||!short&&(a.members.length<6||a.text.length<400)||!paragraphStart(a.text)||
     prior&&adjacent(prior.members.at(-1),first)&&!closedProse(prior.text))continue;
  const ordinals=[i];let end=i;
  while(!closedProse(s.rows[end].text)&&end+1<s.rows.length){
   const left=s.rows[end],right=s.rows[end+1],last=left.members.at(-1),next=right.members[0];
   if(left.members.length<6&&!(short&&end===i)||!paragraphContinuation(right.text)||!adjacent(last,next)||!aligned(first,next)||
      !sameParagraphFont([a,left,right]))break;
   ordinals.push(++end);
  }
  if(ordinals.length<2||!closedProse(s.rows[end].text)||!exclusive(s,ordinals)||!sameParagraphFont(ordinals.map(n=>s.rows[n]))||
     !completeNativeOwners(doc,index+1,ordinals))continue;
  // Every internal original physical line must share the same exact column
  // and ordinary leading, not just the two outer row rectangles.
  const lines=ordinals.flatMap(n=>s.rows[n].members);
  if(lines.some((b,k)=>{
   if(k===lines.length-1&&b[3]<35&&closedProse(b[0])){
    const prior=lines[k-1],dy=prior[2]-b[2];
    return b[3]<b[4]*1.5||Math.abs(first[1]-b[1])>Math.min(3,b[4]*.3)||Math.abs(first[4]-b[4])>Math.min(2,b[4]*.2)||dy<b[4]||dy>b[4]*1.65;
   }
   return !aligned(first,b)||k>0&&!adjacent(lines[k-1],b);
  }))continue;
  groups.push(ordinals);i=end;
 }
 return groups;
}
// A short step may have a distinct hanging-indent continuation even though
// its first physical row is not a long paragraph. Only sequential printed
// bullet context, single-font native ownership and a closed second row
// produce this source proposal; no unmatched step enters the group model.
const bullet=t=>/^(?:([a-z])|([1-9]\d{0,2}))\.\s+[A-Z]/u.exec(t);
const bulletNumber=m=>m[1]?m[1].charCodeAt(0):Number(m[2]);
function shortOrderedSteps(doc,index,s){
 const out=[];
 for(let i=1;i+2<s.rows.length;i++){
  const a=s.rows[i],b=s.rows[i+1],start=bullet(a.text),next=s.rows[i+2],following=bullet(next.text);
  if(!start||a.members.length!==1||a.text.length<55||closedProse(a.text)||!paragraphContinuation(b.text)||!closedProse(b.text)||b.members.length>3||a.text.length+b.text.length>549||!sameParagraphFont([a,b])||!completeNativeOwners(doc,index+1,[i,i+1])||!exclusive(s,[i,i+1]))continue;
  const first=a.members[0],second=b.members[0],end=b.members.at(-1),indent=second[1]-first[1],h=first[4];
  const alignedBullet=(row,m,offset)=>!!m&&!!m[1]===!!start[1]&&bulletNumber(m)===bulletNumber(start)+offset&&Math.abs(row.members[0][1]-first[1])<=Math.min(2,h*.2)&&Math.abs(row.members[0][4]-h)<=Math.min(2,h*.2);
  const prev=s.rows.slice(Math.max(0,i-3),i).reverse().find(row=>bullet(row.text));
  if(!alignedBullet(next,following,1)&&!(prev&&alignedBullet(prev,bullet(prev.text),-1)))continue;
  if(indent<h*.8||indent>h*2.4||first[3]<h*6||first[2]-second[2]<h||first[2]-second[2]>h*1.65||b.members.some((line,k)=>Math.abs(line[1]-second[1])>Math.min(2,h*.2)||Math.abs(line[4]-h)>Math.min(2,h*.2)||line[1]+line[3]>first[1]+first[3]+h*1.5||k>0&&!adjacent(b.members[k-1],line))||end[2]-next.members[0][2]<h)continue;
  out.push([i,i+1]);i++;
 }
 return out;
}
const receipts=new WeakMap();
function make(doc,edition,role,pages,occurrences){
 const members=Object.freeze(occurrences.map(([index,ordinal])=>Object.freeze({page:index+1,ordinal})));
 const source=occurrences.map(([index,ordinal])=>pages.get(index).rows[ordinal].text).join(' ');
 const itemProof=members.map(m=>nativeItemOwnershipForDocument(doc,m.page)?.rows[m.ordinal]??null);
 const sourceProvenance=itemProof.every(Boolean)?'native-item-bound':'native-geometry-only';
 const itemGraph=JSON.stringify(itemProof);
 const token=Object.freeze({}),group=Object.freeze({token,source,members,role,sourceProvenance});receipts.set(token,{group,doc,edition,pages,source,members,role,itemGraph,...(['native-continued-paragraph','native-reviewed-short-step'].includes(role)?{fontStamp:paragraphFonts(occurrences.map(([i,n])=>pages.get(i).rows[n]))}:{})});
 return group;
}
// A singleton is eligible only from an independently reviewed native row
// and its exact original private page token. It participates in the same
// whole-reading lifecycle, not the ordinary physical target/learning path.
export function reviewedNativeSingletonGroupsForPage(doc,index,{profile,scope}={}){
 try{
  const page=index+1,section=doc?.sections?.[index],pins=publicReviewedNativeSingletonRows.filter(p=>p.edition===doc?.fileDigest&&p.page===page&&p.profile===profile&&p.scope===scope);
  if(!pins.length||!section||!own(doc,'renderComparison'))return [];
  const proof=doc.publicReconstructedBodyReadingAt?.(page);if(!proof)return [];
  return pins.flatMap(p=>{
   const unit=section.units[p.ordinal],prior=readReviewedCompleteNativeSingleton(proof,{doc,page,ordinal:p.ordinal,unit,profile,scope});if(!prior?.current())return [];
   const token=Object.freeze({}),members=Object.freeze([Object.freeze({page,ordinal:p.ordinal})]),source=unit.text,role='native-reviewed-singleton',group=Object.freeze({token,source,members,role,sourceProvenance:'native-item-bound'});
   receipts.set(token,{group,doc,edition:doc.fileDigest,source,members,role,unit,proof,prior,profile,scope});
   return [group];
  });
 }catch{return [];}
}
// One exact reviewed whole-source lookup serves both the supplemental
// reading and the optional no-inference paragraph path. A changed relevant
// term or active correction holds this particular association.
// The exact raised-degree reviewed occurrence preserves printed material
// and SKU identity. Catalog-only grit values are not part of this original
// procedure; the existing QA must still compare printed numbers exactly.
function closedFragmentCatalogueCurrent(prior,doc,profile,terms){
 try{
  if(prior.closedFragmentRole!=='raised-degree-procedure-v1'||!prior.current())return null;
  const specs=new Map([
   ['ht4790',['6e762d88fc4d99a442b9d1686ece6ef13f72f8fb79bb8a0a396433b47ca50d6d','UltraSOLV® HT4790 無塵泡棉擦拭片']],
   ['re-adhesion',['7a2825890d7d16bebe14ed00672fa11db4b657f0f2f43879c9bbd123eafeeb68','再次附著']],
   ['ht4536d-10',['14a157ec6d36ed02eb4f8f7f59a67469a0eecbe0e4fc7cf2a304dccdd30b61ee','HT4536D-10 鑽石基材']],
   ['ht4540s-10',['c57de094a5d928b7ce29655ce739bbd969bdc6c18185d994c781ec7fa4bc5228','HT4540S-10 碳化矽（SIC）基材開槽式']]
  ]);
  const sections=doc.sections,refs=sections.map(s=>[s,s.units,s.units.map(u=>[u,u.text])]),source=prior.source,target=prior.text,normalized=source.toLowerCase(),keys=terms.userKeys,stamp=JSON.stringify([...terms]);
  const relevant=k=>typeof k!=='string'||!k.trim()||normalized.includes(k.toLowerCase());
  let valid=true;const current=()=>{if(!valid)return false;try{return valid=prior.current()&&doc.sections===sections&&sections.length===refs.length&&refs.every(([s,units,rows],i)=>sections[i]===s&&s.units===units&&units.length===rows.length&&rows.every(([u,text],j)=>units[j]===u&&u.text===text))&&JSON.stringify([...terms])===stamp&&terms.userKeys===keys&&(keys===undefined||keys instanceof Set&&Object.getPrototypeOf(keys)===Set.prototype&&![...Set.prototype.values.call(keys)].some(relevant));}catch{return valid=false;}};
  if(!current())return null;
  const defaults=parseGlossary(defaultTerms(profile)),baseline=domainCandidateIndex(defaults),catalogue=applyCatalogFacts(deriveConsumableTerms(sections),sections,[]),reviewed=reviewedCorpusTerms(sections,doc.fileDigest),trusted=resolveScopedLexicalTerms({defaults,current:defaults,catalogue,reviewed,reviewedAuthoritative:!!verifiedPublicSource(doc.fileDigest)}),seen=new Set();
  for(const k of new Set([...baseline.keys(),...trusted.terms.keys(),...terms.keys()])){
   if(!relevant(k))continue;
   const value=trusted.terms.get(k);if(trusted.conflicts.has(k)||terms.get(k)!==value)return null;
   if(value===baseline.get(k))continue;
   const spec=specs.get(k);if(!spec||typeof value!=='string'||boundedSourceSHA256(value)!==spec[0]||target.split(spec[1]).length!==2||normalized.split(k).length!==2)return null;
   if(k.startsWith('ht')&&target.toLowerCase().split(k).length!==2)return null;
   seen.add(k);
  }
  return seen.size===specs.size&&current()?{current}:null;
 }catch{return null;}
}
// An already explicit relevant user key is a higher-priority decision,
// even when it resolves to the same visible label. Never invoke accessors
// or trust inherited/exotic Set state. Used only after genuine reviewed
// NOTE/singleton source authority, never as a translation grant.
function captureReviewedSourceUserKeyPolicy(terms,source){
 try{
  if(!(terms instanceof Map)||Object.getPrototypeOf(terms)!==Map.prototype||typeof source!=='string'||!source)return null;
  const descriptor=()=>Object.getOwnPropertyDescriptor(terms,'userKeys'),initial=descriptor();
  const sameDescriptor=d=>initial===undefined?d===undefined&&!('userKeys' in terms):
   !!d&&Object.hasOwn(d,'value')&&d.value===initial.value&&d.writable===initial.writable&&d.enumerable===initial.enumerable&&d.configurable===initial.configurable;
  if(initial!==undefined&&(!Object.hasOwn(initial,'value')||Object.getPrototypeOf(initial.value)!==Set.prototype||Reflect.ownKeys(initial.value).length))return null;
  if(!sameDescriptor(initial))return null;
  const keys=()=>initial===undefined?[]:[...Set.prototype.values.call(initial.value)];
  const sourceFold=source.toLowerCase(),before=keys();
  if(before.some(k=>typeof k!=='string'||!k.length||k.trim()!==k||sourceFold.includes(k.toLowerCase())))return null;
  let valid=true;const current=()=>{if(!valid)return false;try{
   return valid=sameDescriptor(descriptor())&&(initial===undefined||Object.getPrototypeOf(initial.value)===Set.prototype&&Reflect.ownKeys(initial.value).length===0)&&same(before,keys());
  }catch{return valid=false;}};
  return current()?current:null;
 }catch{return null;}
}
export function captureReviewedNoteUserKeyPolicy(terms,source){
 return typeof source==='string'&&boundedSourceSHA256(source)==='eb8f567aa74c10ca53110a6b925e5489d3fed4b345d1353e3c2f1a15a9e0abba'?captureReviewedSourceUserKeyPolicy(terms,source):null;
}
// Exact relevant lexical inputs from the actual approved relation, not a
// caller's replacement Map. A regenerated current terms Map may match only
// by the same literal relevant keys and values, with no user override.
function captureApprovedWholeTerms(terms,source){
 try{
  const lower=source.toLowerCase(),relevant=k=>lower.includes(k.toLowerCase());
  const read=map=>{
   if(Object.getPrototypeOf(map)!==Map.prototype)return null;
   const d=Object.getOwnPropertyDescriptor(map,'userKeys');
   if(d&&(!Object.hasOwn(d,'value')||Object.getPrototypeOf(d.value)!==Set.prototype)||!d&&'userKeys' in map)return null;
   if(d&&[...Set.prototype.values.call(d.value)].some(k=>typeof k!=='string'||!k.trim()||relevant(k)))return null;
   const rows=[...Map.prototype.entries.call(map)];if(rows.some(([k,v])=>typeof k!=='string'||!k.trim()||typeof v!=='string'))return null;
   return JSON.stringify(rows.filter(([k])=>relevant(k)).sort((a,b)=>a[0].localeCompare(b[0])));
  };
  const before=read(terms);if(before===null)return null;let valid=true;
  return other=>{if(!valid)return false;try{valid=read(terms)===before;return valid&&read(other)===before&&read(terms)===before;}catch{return false;}};
 }catch{return null;}
}
const reviewedCompleteAssociationScopes=new WeakMap();
export function prepareReviewedCompleteNativeAssociations(doc,index,{profile,scope,terms,current,blocked}={}){
 try{
  const section=doc?.sections?.[index],proof=doc?.publicReconstructedBodyReadingAt?.(index+1);
  if(!proof||typeof current!=='function'||typeof blocked!=='function'||!(terms instanceof Map)||current()!==true)return null;
  const known=reviewedCompleteNativeAssociationCandidates(proof);if(!known.length)return null;
  const stamp=JSON.stringify([...terms]);
  const sourceRelations=readReviewedCompleteNativeAssociations(proof,{doc,page:index+1,profile,scope}),held=[];
  const active=known.flatMap(reading=>{
   const prior=sourceRelations.find(r=>r.reading===reading),hold=reason=>{held.push(Object.freeze({reading,reason}));return [];};
   if(!prior)return hold('source-context-held');
   const members=prior.ordinals.map(i=>section.units[i]),source=prior.source;
   const noteRole=reading.sourceSHA==='eb8f567aa74c10ca53110a6b925e5489d3fed4b345d1353e3c2f1a15a9e0abba',noteUserCurrent=noteRole?captureReviewedNoteUserKeyPolicy(terms,source):null;
   if(noteRole&&!noteUserCurrent)return hold('current-term-conflict');
   const userKeys=terms.userKeys,relevant=k=>typeof k==='string'&&k.length&&source.toLowerCase().includes(k.toLowerCase());
   const legacyUserCurrent=()=>!prior.legacyCompleteRole&&!prior.atomicSemanticComplete||terms.userKeys===userKeys&&(userKeys===undefined||![...Set.prototype.values.call(userKeys)].some(relevant));
   if(!legacyUserCurrent())return hold('current-term-conflict');
   const closedCatalogue=prior.closedFragmentRole==='raised-degree-procedure-v1';
   const glossary=closedCatalogue?closedFragmentCatalogueCurrent(prior,doc,profile,terms):prior.sourceGlossary?reviewedSingletonSourceGlossary(doc,profile,source,prior.text,terms,prior.sourceGlossary,{strictAssociation:prior,page:index+1}):null;
   if(closedCatalogue||prior.sourceGlossary?!glossary:!compatibleReviewedParagraphTerms(terms,profile,source))return hold('current-term-conflict');
   if(!clean(prior.closedFragmentRole?prior.qaSource:source,prior.text,true))return hold('whole-quality-held');
   let valid=true;const live=()=>{if(!valid)return false;try{return valid=current()===true&&JSON.stringify([...terms])===stamp&&legacyUserCurrent()&&(!noteUserCurrent||noteUserCurrent())&&prior.current()&&(!glossary||glossary.current())&&blocked(source)===false&&members.every(u=>blocked(u.text)===false);}catch{return valid=false;}};
   const approvedTermsCurrent=captureApprovedWholeTerms(terms,source);
   return live()?[Object.freeze({...prior,current:live,approvedTermsCurrent})]:hold('current-context-held');
  });
  const result=Object.freeze({known,active:Object.freeze(active),held:Object.freeze(held),supersessions:reviewedCompleteNativeAssociationSupersessions(proof),sourceOnly:true,automaticStore:false,paintAuthority:false});
  reviewedCompleteAssociationScopes.set(result,{doc,index});return result;
 }catch{return null;}
}
// This reader accepts only a private, already-current association lookup.
// No caller-supplied source/target pair or serialized history may mint it.
export function currentApprovedCompleteAssociationReadings(associations,doc,page){
 try{
  const r=reviewedCompleteAssociationScopes.get(associations);
  if(!r||r.doc!==doc||r.index!==page-1)return [];
  return associations.active.filter(a=>a.current()===true);
 }catch{return [];}
}
// Existing independently approved complete native groups can include a
// printed hierarchical procedure number or a numbered step. Verify the
// untouched original prefix and exact current target prefix, then apply
// the ordinary closed paragraph grammar to the remainder only. This is
// never a model plan, a singleton role, or a physical/store permission.
export function reviewedNumberedParagraphPrefix(source,target){
 try{
  if(typeof source!=='string'||typeof target!=='string')return null;
  const prefix=source.match(/^(?:[1-9]\d{0,2}(?:\.\d{1,3}){1,4}|[1-9]\d{0,2}\.) /u)?.[0];
  return prefix&&target.startsWith(prefix)&&/^\p{Script=Han}/u.test(target.slice(prefix.length))&&
    completeParagraphParts(source.slice(prefix.length))?prefix:null;
 }catch{return null;}
}
// A printed alphabetic substep may use a literal a.) style without final
// punctuation. The virtual period proves grammar only, never enters source,
// QA, inference, target or storage. Exact adjacent next-step geometry and
// owner proof are additionally required by the private group selector.
export function reviewedLetterParagraphPrefix(source,target){
 try{
  if(typeof source!=='string'||typeof target!=='string')return null;
  const prefix=source.match(/^[a-y](?:\.\)|\.) /u)?.[0];if(!prefix||!target.startsWith(prefix)||!/^\p{Script=Han}/u.test(target.slice(prefix.length)))return null;
  const rest=source.slice(prefix.length);
  if(completeParagraphParts(rest))return prefix;
  if(!prefix.endsWith('.) ')||/[.!?;:,]$/u.test(rest)||/\b(?:and|or|but|because|that|which|who|then|so|except|including|such|where|the|a|an|to|of|in|on|with|from|for|by|as|if|while|when|before|after|until|without|into|onto)$/iu.test(rest)||!/[。！？]$/u.test(target))return null;
  return completeParagraphParts(rest+'.')?prefix:null;
 }catch{return null;}
}
// Only an explicitly opted-in reviewed single member may use these
// standalone roles. The existing multi-member numbered grammar stays
// unchanged, and no role grants ordinary row/paint/memory authority.
export function screenReviewedSingleMemberMainRole(source,target,role){
 try{
  if(typeof source!=='string'||typeof target!=='string'||!clean(source,target,true)||source===target)return false;
  if(role==='closed-paragraph-v1'){
   if(screenClosedSourceOnlyDraft(source,target,{maintenance:true}))return true;
   // An independently reviewed entire native owner is not an inference
   // request. Its exact authored sentence boundary, not a 550-character
   // provider partition, decides whether this is a complete paragraph.
   // All whole-source QA above and the private current owner below remain.
   if(source!==source.trim()||!/^[A-Z]/u.test(source)||startsPdfIndependentRow(source)||isPdfContentsRow(source)||!closedProse(source))return false;
   const authored=completeAuthoredSourceSentences(source);
   return !!authored&&authored.length>1&&authored.join('')===source&&authored.every(closedProse);
  }
  if(role==='closed-standalone-v1')return screenReviewedStandaloneSourceOnlyDraft(source,target,{maintenance:true});
  // Typed label is an explicit independently reviewed native owner role,
  // never inferred from a short source or offered as a provider fallback.
  // Keep the ordinary whole QA gate and exclude real complete authored
  // paragraphs/procedures from this separate native reading type.
  if(role==='reviewed-typed-label-v1'){
   if(source!==source.trim()||screenReviewedSingleMemberMainRole(source,target,'closed-paragraph-v1')||
      screenReviewedStandaloneSourceOnlyDraft(source,target,{maintenance:true}))return false;
   const ordinal=source.match(/^(?:[1-9]\d{0,2}(?:\.\d{1,3}){1,4}|[1-9]\d{0,2}[.:]|[a-y](?:\.\)|\.)) /u)?.[0];
   if(ordinal&&completeParagraphParts(source.slice(ordinal.length)))return false;
   if(reviewedNumberedParagraphPrefix(source,target)||reviewedLetterParagraphPrefix(source,target))return false;
   return acceptsApprovedBrandText(source,target)&&acceptsApprovedEtchText(source,target);
  }
  if(role==='numbered-complete-v1')return !!reviewedNumberedParagraphPrefix(source,target);
  if(role==='numbered-colon-v1'){
   const prefix=source.match(/^[1-9]\d{0,2}: /u)?.[0];
   return !!prefix&&target.startsWith(prefix)&&/^\p{Script=Han}/u.test(target.slice(prefix.length))&&!!completeParagraphParts(source.slice(prefix.length));
  }
  if(role==='numbered-batch-field-v1'){
   const prefix=source.match(/^[1-9]\d{0,2}(?:\.\d{1,3}){1,4} /u)?.[0];
   if(!prefix||!target.startsWith(prefix+'Batch ID')||source.split('Batch ID').length!==2||target.split('Batch ID').length!==2||!completeParagraphParts(source.slice(prefix.length)))return false;
   return /^(?:[ :：、（）()，,]+)?\p{Script=Han}/u.test(target.slice(prefix.length+'Batch ID'.length));
  }
  return false;
 }catch{return false;}
}
function reviewedSingleMemberMainRole(prior,doc,index){
 try{
  if(!prior?.singleMemberMainRole||!prior.current()||!denseOwnDataArray(prior.ordinals)||prior.ordinals.length!==1||!screenReviewedSingleMemberMainRole(prior.source,prior.text,prior.singleMemberMainRole))return null;
  const ordinal=prior.ordinals[0],unit=doc.sections[index]?.units[ordinal],owner=nativeItemOwnershipForDocument(doc,index+1)?.rows[ordinal];
  return unit&&unit.text===unit.orig&&unit.text===prior.source&&owner?.role==='native-extraction-source-items-only'&&owner.sourceSHA===boundedSourceSHA256(unit.orig)&&denseOwnDataArray(owner.indices)&&owner.indices.length&&owner.indices.every((n,i)=>Number.isSafeInteger(n)&&(!i||n>owner.indices[i-1]))&&prior.current()?prior.singleMemberMainRole:null;
 }catch{return null;}
}
function reviewedNumberedCompleteRole(prior,doc,index){
 try{
  if(!prior?.current()||!denseOwnDataArray(prior.ordinals)||prior.ordinals.length<2)return false;
  const note=doc.fileDigest==='47ebfb3224f0748255fbe6187fd5daa26be55b5535c892d8fcaee0adb8b9abef'&&index===7&&
   same(prior.ordinals,[5,6,7])&&boundedSourceSHA256(prior.source)==='eb8f567aa74c10ca53110a6b925e5489d3fed4b345d1353e3c2f1a15a9e0abba'&&
   boundedSourceSHA256(prior.text)==='931bfa4a1e6435f67b5b4e3d9e194ec14c48d53db16c67ae402f06c795985cf0'&&prior.source.startsWith('NOTE: ')&&prior.text.startsWith('備註：')&&
   completeParagraphParts(prior.source.slice(6)+'.');
  const letter=reviewedLetterParagraphPrefix(prior.source,prior.text),prefix=note?'NOTE:':letter??reviewedNumberedParagraphPrefix(prior.source,prior.text);if(!prefix)return false;
  const section=doc.sections[index],owners=nativeItemOwnershipForDocument(doc,index+1),indices=[];
  const rows=prior.ordinals.map((ordinal,i)=>{
   const u=section?.units[ordinal],owner=owners?.rows?.[ordinal];
   if(!Number.isSafeInteger(ordinal)||i&&ordinal!==prior.ordinals[i-1]+1||!u||u.text!==u.orig||!owner||
      owner.role!=='native-extraction-source-items-only'||owner.sourceSHA!==boundedSourceSHA256(u.text)||
      !denseOwnDataArray(owner.indices)||!owner.indices.length)return null;
   indices.push(...owner.indices);return u.text;
  });
  if(!rows.every(x=>typeof x==='string')||rows.join(' ')!==prior.source||!rows[0].startsWith(prefix)||
     !indices.every((n,i)=>Number.isSafeInteger(n)&&(!i||n>indices[i-1])))return false;
  if(note){
   const label=section.units[prior.ordinals[0]],body=section.units[prior.ordinals[1]],tail=section.units[prior.ordinals[2]],
    a=label.boxes?.[0],b=body.boxes?.[0],c=tail.boxes?.[0],end=body.boxes?.at(-1);
   if(label.text!=='NOTE:'||label.boxes.length!==1||!a||!b||!c||!end||![a.x,a.y,a.w,b.x,b.y,c.x,c.y,end.y].every(finite)||
      a.x+a.w>=b.x||Math.abs(a.y-b.y)>1||Math.abs(b.x-c.x)>.1||end.y<=c.y)return false;
  }
  if(letter){
   const first=section.units[prior.ordinals[0]],last=section.units[prior.ordinals.at(-1)],nextOrdinal=prior.ordinals.at(-1)+1,next=section.units[nextOrdinal],nextOwner=owners?.rows?.[nextOrdinal];
   const expected=String.fromCharCode(letter.charCodeAt(0)+1)+letter.slice(1),
    firstBox=first.boxes?.[0],lastBox=last.boxes?.at(-1),nextBox=next?.boxes?.[0];
   if(!next||next.text!==next.orig||!next.text.startsWith(expected)||nextOwner?.role!=='native-extraction-source-items-only'||nextOwner.sourceSHA!==boundedSourceSHA256(next.text)||
      !denseOwnDataArray(nextOwner.indices)||!nextOwner.indices.length||!nextOwner.indices.every((n,i)=>Number.isSafeInteger(n)&&n>indices.at(-1)&&(!i||n>nextOwner.indices[i-1]))||
      !firstBox||!lastBox||!nextBox||![firstBox.x,firstBox.y,lastBox.y,nextBox.x,nextBox.y].every(finite)||Math.abs(firstBox.x-nextBox.x)>.1||firstBox.y<=lastBox.y||lastBox.y<=nextBox.y)return false;
  }
  return prior.current();
 }catch{return false;}
}
export function reviewedNativeCompleteGroupsForPage(doc,index,associations){
 try{
 const r=reviewedCompleteAssociationScopes.get(associations);if(r?.doc!==doc||r.index!==index)return [];
 return associations.active.flatMap(prior=>{
  // Independently approved source-only groups can bypass redundant model
  // calls only when the exact whole source passes the existing complete
  // paragraph grammar. Established individual routes still win in app.
  if(!prior.current())return [];
  const paragraphPlan=prior.legacyCompleteRole||prior.atomicSemanticComplete?null:completeParagraphParts(prior.source),numberedComplete=!prior.legacyCompleteRole&&!prior.atomicSemanticComplete&&!paragraphPlan&&reviewedNumberedCompleteRole(prior,doc,index),singleMemberMain=prior.singleMemberMainRole?reviewedSingleMemberMainRole(prior,doc,index):null;
  if(prior.singleMemberMainRole&&!singleMemberMain||!prior.legacyCompleteRole&&!prior.atomicSemanticComplete&&!paragraphPlan&&!numberedComplete&&!singleMemberMain)return [];
  const page=index+1,members=Object.freeze(prior.ordinals.map(ordinal=>Object.freeze({page,ordinal}))),token=Object.freeze({}),source=prior.source,role='native-reviewed-complete-reading',group=Object.freeze({token,source,members,role,sourceProvenance:'native-item-bound'});
  receipts.set(token,{group,doc,edition:doc.fileDigest,source,members,role,prior,numberedComplete,singleMemberMain});
  return [group];
 });}catch{return [];}
}
// An independently reviewed complete reading may displace one generic
// continued-paragraph exact same source/owner or strict ordered subset, never a sibling, singleton,
// conflicting reviewed owner, foreign source, or already established member.
// This changes only which whole reading is attempted, not physical ownership.
export async function preferReviewedNativeCompleteOverlap(doc,index,selected,associations,canDisplace){
 try{
  const validSelection=()=>Array.isArray(selected)&&Object.getPrototypeOf(selected)===Array.prototype&&selected.length<=4096&&Reflect.ownKeys(selected).length===selected.length+1&&denseOwnDataArray(selected)&&selected.every(g=>{const r=receipts.get(own(g,'token'));return r?.group===g&&r.doc===doc;});
  if(!validSelection()||typeof canDisplace!=='function')return;
  const approved=reviewedNativeCompleteGroupsForPage(doc,index,associations),page=index+1;
  const overlaps=(a,b)=>a.members.some(m=>b.members.some(n=>n.page===m.page&&n.ordinal===m.ordinal));
  const exact=(g)=>{
   if(g.sourceProvenance!=='native-item-bound'||!nativeSemanticGroupCurrent(g,doc)||!denseOwnDataArray(g.members)||!g.members.length)return false;
   const units=doc.sections[index].units,owner=nativeItemOwnershipForDocument(doc,page),indices=[];
   const rows=g.members.map((m,i)=>{
    if(m.page!==page||!Number.isSafeInteger(m.ordinal)||i&&m.ordinal!==g.members[i-1].ordinal+1)return null;
    const u=units[m.ordinal],r=owner?.rows[m.ordinal];if(!u||u.text!==u.orig||r?.role!=='native-extraction-source-items-only'||r.sourceSHA!==boundedSourceSHA256(u.text)||!denseOwnDataArray(r.indices)||!r.indices.length)return null;
    indices.push(...r.indices);return u.text;
   });
   return rows.every(x=>typeof x==='string')&&rows.join(' ')===g.source&&indices.every((n,i)=>!i||n>indices[i-1]);
  };
  for(const g of approved){
   if(selected.some(x=>x.role==='native-reviewed-complete-reading'&&x.source===g.source&&x.members.length===g.members.length&&x.members.every((m,i)=>m.page===g.members[i].page&&m.ordinal===g.members[i].ordinal)))continue;
   const overlap=selected.filter(x=>overlaps(x,g));if(overlap.length!==1||approved.some(x=>x!==g&&overlaps(x,g)))continue;
   const old=overlap[0];if(old.role!=='native-continued-paragraph'||old.members.length>g.members.length||old.members.length===g.members.length&&old.source!==g.source)continue;
   const proper=()=>{const prior=reviewedNativeCompleteGroupTarget(g,doc),offset=g.members.findIndex(m=>m.page===old.members[0]?.page&&m.ordinal===old.members[0]?.ordinal);return prior?.reading?.sourceSHA===boundedSourceSHA256(g.source)&&exact(g)&&exact(old)&&offset>=0&&old.members.every((m,i)=>m.page===g.members[offset+i]?.page&&m.ordinal===g.members[offset+i]?.ordinal);};
   if(!proper())continue;
   const before=selected.slice(),where=before.indexOf(old);
   if(await canDisplace(g)!==true||!validSelection()||!same(selected,before)||!proper())continue;
   selected.splice(where,1,g);
  }
 }catch{/* keep the existing generic group on every refused proof */}
}
export function reviewedNativeCompleteGroupTarget(group,doc){
 try{const r=receipts.get(group?.token);return r?.role==='native-reviewed-complete-reading'&&r.group===group&&r.doc===doc&&r.prior.current()?r.prior:null;}catch{return null;}
}
// A stored singleton target must still be the independently approved native
// role selected by the current source graph, never a generic singleton draft.
export async function reproveReviewedNativeSingletonContext(group,doc,{profile,terms,context,current,blocked}={}){
 try{
  const r=receipts.get(group?.token),page=group?.members?.[0]?.page,ordinal=group?.members?.[0]?.ordinal;
  if(r?.role!=='native-reviewed-singleton'||r.group!==group||r.doc!==doc||group.members.length!==1||r.profile!==profile||
     r.scope!==context?.automaticMemoryScope||typeof current!=='function'||typeof blocked!=='function'||!nativeSemanticGroupCurrent(group,doc))return null;
  let valid=true;const live=()=>{if(!valid)return false;try{return valid=nativeSemanticGroupCurrent(group,doc)&&current()===true&&nativeSemanticGroupCurrent(group,doc)&&blocked()===false&&nativeSemanticGroupCurrent(group,doc);}catch{return valid=false;}};
  if(!live())return null;
  const prior=await reviewedNativeSingletonReading({proof:r.proof,doc,page,ordinal,unit:r.unit,profile,scope:r.scope,terms,context,current:live,blocked:()=>!live()});
  if(!prior||!live()||!prior.current()||!screenNativeSemanticGroup(group,doc,{text:prior.text},{maintenance:context?.maintenanceContext===true||context?.documentMaintenanceContext===true,current:()=>live()&&prior.current()})||!live()||!prior.current())return null;
  const exact=()=>live()&&prior.current()&&live();
  return exact()?Object.freeze({text:prior.text,current:exact}):null;
 }catch{return null;}
}
export function nativeSemanticGroupCurrent(group,doc){
 const r=receipts.get(group?.token);
 try{
  if(!r||r.group!==group||r.doc!==doc||r.edition!==own(doc,'fileDigest')||group.source!==r.source||group.members!==r.members||group.role!==r.role)return false;
  if(r.role==='native-reviewed-complete-reading'){
   if(r.numberedComplete){if(r.numberedRevoked)return false;if(!reviewedNumberedCompleteRole(r.prior,doc,r.members[0].page-1)){r.numberedRevoked=true;return false;}}
   return r.prior.current();
  }
  if(r.role==='native-reviewed-singleton')return r.prior.current()&&doc.sections[r.members[0].page-1]?.units[r.members[0].ordinal]===r.unit&&r.unit.text===r.source;
  // One synchronous exact graph and owner proof per physical page per
  // invocation. Never retain these mutable-source observations across calls,
  // awaits, or revisions; all original row, font and owner gates remain.
  const pages=new Map(),owners=new Map();
  for(const [index,before] of r.pages){
   const now=snapshot(doc,index);if(!currentSnapshot(before,now))return false;
   pages.set(index,now);
  }
  const itemProof=r.members.map(m=>{
   if(!owners.has(m.page))owners.set(m.page,nativeItemOwnershipForDocument(doc,m.page));
   return owners.get(m.page)?.rows[m.ordinal]??null;
  });
  return JSON.stringify(itemProof)===r.itemGraph&&
   (!['native-continued-paragraph','native-reviewed-short-step'].includes(r.role)||paragraphFonts(r.members.map(m=>pages.get(m.page-1)?.rows[m.ordinal]).filter(Boolean))===r.fontStamp);
 }catch{return false;}
}
// New groups are scoped read proposals, never replacement of two native units
// with a synthetic row. Cross-page proposals require a simple one-column page
// frame, the actual terminal/initial native units, and near-boundary geometry.
export function nativeSemanticGroupsForPage(doc,index,{includeReviewedShortSteps=false}={}){
 try{
  const edition=own(doc,'fileDigest');
  if(typeof edition!=='string'||!/^[a-f0-9]{64}$/u.test(edition)||!Number.isSafeInteger(index)||index<0||!own(doc,'renderComparison'))return [];
  const s=snapshot(doc,index);if(!s)return [];
  const groups=[],seen=new Set(),pages=new Map([[index,s]]);
  const add=(role,locs,scope)=>{if(locs.some(([p,o])=>seen.has(p+':'+o)))return;for(const [p,o] of locs)seen.add(p+':'+o);groups.push(make(doc,edition,role,scope,locs));};
  const crosses=(left,right)=>{
   if(!left||!right||left.width!==right.width||left.height!==right.height)return false;
   const l=left.rows.at(-1),r=right.rows[0],a=l.members.at(-1),b=r.members[0];
   return openCondition(l.text)&&closedContinuation(r.text)&&aligned(a,b)&&singleColumn(left,a)&&singleColumn(right,b)&&exclusive(left,[left.rows.length-1])&&exclusive(right,[0])&&a[2]<=left.height*.18&&b[2]>=right.height*.82;
  };
  const prev=index>0?snapshot(doc,index-1):null;
  if(crosses(prev,s))add('cross-page-native-clause',[[index-1,prev.rows.length-1],[index,0]],new Map([[index-1,prev],[index,s]]));
  const next=snapshot(doc,index+1);
  if(crosses(s,next))add('cross-page-native-clause',[[index,s.rows.length-1],[index+1,0]],new Map([[index,s],[index+1,next]]));
  for(let i=0;i+1<s.rows.length;i++){
   const a=s.rows[i],b=s.rows[i+1];
   if(openCondition(a.text)&&closedContinuation(b.text)&&adjacent(a.members.at(-1),b.members[0])&&exclusive(s,[i,i+1]))
    add('adjacent-native-clause',[[index,i],[index,i+1]],pages);
  }
  if(includeReviewedShortSteps===true)for(const members of shortOrderedSteps(doc,index,s))add('native-reviewed-short-step',members.map(n=>[index,n]),pages);
  for(const members of continuedParagraphs(doc,index,s))add('native-continued-paragraph',members.map(n=>[index,n]),pages);
  for(let i=0;i<s.rows.length;i++)if(s.rows[i].members.length>1&&exclusive(s,[i]))add('native-multiline-unit',[[index,i]],pages);
  return groups;
 }catch{return [];}
}

const han=/\p{Script=Han}/u;
const clean=(s,t,maintenance)=>typeof t==='string'&&!!t.trim()&&
 (s===t?printedLiteralPolicy(s,{maintenanceContext:maintenance}).approved:
  han.test(t)&&printedNumericInvariant(s,t).exact&&!translationIssues(s,t,maintenance).length&&admitsDomainSentence(s,t)&&conditionScreen(s,t)&&exactBrandOrder(s,t));
// Standalone reconstructed logical source uses the same complete-reading
// quality screen without claiming a physical native group or placement.
export function screenClosedSourceOnlyDraft(source,target,{maintenance=false}={}){
 try{const parts=completeParagraphParts(source);return parts?.length===1&&parts[0]===source&&clean(source,target,maintenance)&&source!==target;}catch{return false;}
}
// Reviewed native standalone instructions can omit printed final punctuation
// or use an original open-circle 'o' bullet. Only a separately approved
// singleton role may use this structural screen; never append punctuation
// to source identity, target text, native transcript or provider input.
function closedReviewedStandaloneLexicalBoundary(source){
 if(typeof source!=='string'||source.trim()!==source||/[\r\n]/u.test(source))return false;
 const lexical=/^o [A-Z]/u.test(source)?source.slice(2):source;
 if(!lexical||/(?:\b(?:and|or|but|because|that|which|who|then|so|except|including|such|where|the|a|an|to|of|in|on|with|from|for|by|as|if|while|when|before|after|until|without|into|onto)|[,;:])$/iu.test(lexical.replace(/[.!?]$/u,'')))return false;
 const virtual=/[.!?]$/u.test(lexical)?lexical:lexical+'.';
 const sentences=completeParagraphSentences(virtual);if(!sentences)return false;
 const verb='(?:place|remove|replace|clean|maintain|follow|return|use|inspect|verify|ensure|run|perform|install|rinse|wipe|scrub|PM)';
 const command=new RegExp('^(?:(?:properly|effectively|carefully|thoroughly)\\s+)?'+verb+'\\b\\s+\\S','iu');
 const conditional=new RegExp('^(?:if|using)\\b[^,]{3,180},\\s*'+verb+'\\b\\s+\\S','iu');
 const declarative=/^(?:(?:the|this|these|initial)\b.{2,180}\b(?:helps?|requires?|may require|reduces?|improves?|prevents?|is|are|will|can)\b\s+\S|it is recommended to\s+\S|important to use\s+.+\bas\b.+\bwill\s+\S|[A-Z]{2}\d{2,}[A-Z0-9-]*\s+.+\bshould be used\s+\S)/iu;
 // An independently reviewed complete equipment wipe may print the
 // ordered compound command 'proceed to reach into ... and wipe out ...'.
 // Require both actions and the same explicit valve role; the ordinary
 // dangling-terminal guard above and all complete QA still apply.
 const reachWipe=/^Using\b[^,]{3,180},\s*proceed to reach into\s+the\s+(VAT valve|isolation valve)\s+and wipe out\s+as much of\s+the\s+\1\s+as possible[.]$/iu;
 return sentences.every(s=>{const t=s.trim();return command.test(t)||conditional.test(t)||declarative.test(t)||reachWipe.test(t);});
}
export function screenReviewedStandaloneSourceOnlyDraft(source,target,{maintenance=false}={}){
 try{return source!==target&&closedReviewedStandaloneLexicalBoundary(source)&&clean(source,target,maintenance);}catch{return false;}
}
// A reviewed printed problem observation may combine an exact elapsed
// quantity/material heading with a complete inability clause. The label is
// not an invented sentence; all original tokens still enter the same QA.
function screenReviewedPrintedObservation(source,target,maintenance){
 const label=/^(?:[<>≤≥]\s*)?\d+(?:\.\d+)?\s+(?:hours?|minutes?|seconds?)\s+with\s+[^:]{3,180}\s+PROBLEMS?:\s+Not able to\s+[^:]{8,280}$/iu;
 return label.test(source)&&!/\b(?:and|or|with|to|of|the|a|an|because)$/iu.test(source)&&source!==target&&clean(source,target,maintenance);
}
// Only an exact, fully specified deterministic reading may use the
// existing whole-role checks without paragraph-boundary heuristics. This
// is separate from the general model/source-only path, and grants no paint.
export function screenRecoveredStructuredSourceOnlyDraft(source,target,{maintenance=false}={}){
 try{
  const expected=recoveredMaintenanceReading(source);
  return !!expected&&expected.text===target&&source!==target&&clean(source,target,maintenance);
 }catch{return false;}
}
const boundary=(left,right)=>/[.!?][ \t\r\n]*$/u.test(left)&&/^[ \t\r\n]*[A-Z\d]/u.test(right)&&
 (/\s$/u.test(left)||/^\s/u.test(right))&&!/\b(?:Fig|No|Dr|Mr|Mrs|Ms|vs|e\.g|i\.e|approx|min|sec)\.[ \t\r\n]*$/iu.test(left);
// A closed whole-source paragraph has an exact ordered sentence plan.
// Preserve all naturally closed sentences. Only the actual model token
// contract can request smaller input; source admission has no char budget.
export function completeParagraphSentences(source){
 try{
  if(typeof source!=='string'||source.length<2||
     !paragraphStart(source)||!closedProse(source)||typeof Intl.Segmenter!=='function')return null;
  const sentences=Array.from(new Intl.Segmenter('en',{granularity:'sentence'}).segment(source),x=>x.segment);
  if(!sentences.length||sentences.join('')!==source||sentences.some((s,i)=>!closedProse(s)||
     (i>0&&!boundary(sentences[i-1],s))))return null;
  return Object.freeze(sentences);
 }catch{return null;}
}
// Real tokenizer input exhaustion, not a character or row threshold,
// authorizes this sentence-only fallback for an exact native owner.
// An authored final line need not have a printed period.
export function completeAuthoredSourceSentences(source){
 try{
  if(typeof source!=='string'||!source.trim()||typeof Intl.Segmenter!=='function')return null;
  const sentences=Array.from(new Intl.Segmenter('en',{granularity:'sentence'}).segment(source),x=>x.segment);
  if(sentences.length<2||sentences.join('')!==source||sentences.some((part,i)=>!part.trim()||
    i+1<sentences.length&&(!closedProse(part)||!boundary(part,sentences[i+1]))))return null;
  const tail=sentences.at(-1).trim();
  if(!closedProse(tail)&&/\b(?:and|or|but|because|that|which|who|then|except|only|including|the|a|an|to|of|in|on|with|from|for|by|as|if|while|when|before|after|until|unless|without|into|onto)$/iu.test(tail))return null;
  return Object.freeze(sentences);
 }catch{return null;}
}
// Only the actual previously empty complete owner may use different, exact
// independently separated sentences. The caller retains genuine native
// ownership/currentness; this helper does not grant paint, learning or QA.
export async function recoverDistinctEmptyCompleteSource(source,draft,{current,translate}={}){
 if(draft?.untranslated!==true||draft.issue!=='mozilla-empty-target'||draft.text!==source||typeof current!=='function'||typeof translate!=='function'||!current())return null;
 const parts=completeAuthoredSourceSentences(source);
 if(!parts||parts.some(part=>part.trim()===source.trim())||!current())return null;
 const drafts=[],bySource=new Map();
 for(const part of parts){
  if(!current())return null;
  // Only identical complete sentence content (separator whitespace aside)
  // in this one owner/term generation can share a result. No cross-owner cache.
  const key=part.trim();
  let r=bySource.get(key);
  if(!r){
   const read=await translate(part,parts.length);if(!current()||!read)return null;
   const own=k=>Object.getOwnPropertyDescriptor(read,k),text=own('text'),issue=own('issue'),untranslated=own('untranslated'),caution=own('caution');
   if(!text||!Object.hasOwn(text,'value')||typeof text.value!=='string'||[issue,untranslated,caution].some(d=>d&&!Object.hasOwn(d,'value')))return null;
   // Detached primitive draft only; any prior issue is still unresolved.
   r=Object.freeze({text:text.value,untranslated:untranslated?.value===true||Boolean(issue?.value),caution:caution?.value===true,review:true,verifiedProcedure:false,
    ...(typeof issue?.value==='string'?{issue:issue.value}:{})});
   if(!current())return null;bySource.set(key,r);
  }
  if(!current())return null;
  // A failed repeated sentence remains explicitly unresolved.
  drafts.push(r.untranslated?Object.freeze({...r,text:part}):r);
 }
 return current()?{parts,drafts}:null;
}

// A genuine already selected source unit is submitted as one complete
// string to an engine that performs its own token segmentation. This is
// not a new grouping/ownership proof and cannot join independent rows.
export function modelInputForOwnedSource(source,legacyPlan,whole=false){
 return whole===true&&typeof source==='string'&&source.trim()?Object.freeze([source]):legacyPlan();
}
export function completeParagraphParts(source){
 // The whole original is the first real model request. A closed sentence
 // plan establishes source grammar, not an estimated tokenizer budget.
 return completeParagraphSentences(source)?Object.freeze([source]):null;
}

// Never infer a complete reading from independent chunks inside an open
// sentence. A multi-piece return remains a review draft even when all closed
// sentence chunks and the complete ordered result pass the existing screens.
// Capture the exact caller-owned graph before invoking any live predicate.
// Reject accessors/exotic objects, sparse arrays, cycles and changed values
// or references. A single-piece result keeps the original object only if its
// entire observed data graph is still identical after the predicate.
function captureDataGraph(value,limit=2048){
 const records=[],active=new Set(),seen=new Set();
 const visit=v=>{
  if(v===null||typeof v!=='object')return ['string','boolean','number','undefined'].includes(typeof v)||v===null;
  if(active.has(v))return false;if(seen.has(v))return true;
  if(records.length>=limit||!([Object.prototype,null,Array.prototype].includes(Object.getPrototypeOf(v)))||
     Array.isArray(v)&&!denseOwnDataArray(v))return false;
  const keys=Reflect.ownKeys(v),ds=keys.map(k=>Object.getOwnPropertyDescriptor(v,k));
  if(keys.some(k=>typeof k!=='string')||ds.some(d=>!Object.hasOwn(d,'value'))||keys.length>limit)return false;
  const proto=Object.getPrototypeOf(v);records.push({v,keys,ds,proto});active.add(v);seen.add(v);
  if(ds.some(d=>!visit(d.value)))return false;active.delete(v);return true;
 };
 if(!visit(value))return null;
 return ()=>records.every(({v,keys,ds,proto})=>Object.getPrototypeOf(v)===proto&&same(keys,Reflect.ownKeys(v))&&keys.every((k,i)=>{
  const d=Object.getOwnPropertyDescriptor(v,k),before=ds[i];return !!d&&Object.hasOwn(d,'value')&&Object.is(d.value,before.value)&&
   d.enumerable===before.enumerable&&d.configurable===before.configurable&&d.writable===before.writable;
 }));
}
export function composeSemanticChunkDraft(source,parts,drafts,{maintenance=false,current=()=>true}={}){
 const rejected=()=>({text:typeof source==='string'?source:'',review:true,caution:true,verifiedProcedure:false,untranslated:true,issue:'whole-source-group-unproved',sourceGroupReading:'whole-reading-not-proved'});
 try{
  if(typeof source!=='string'||!denseOwnDataArray(parts)||!denseOwnDataArray(drafts)||!parts.length||parts.length!==drafts.length||
   parts.some(p=>typeof p!=='string'||!p.trim())||parts.join('')!==source)return rejected();
  const stable=captureDataGraph([parts,drafts]);if(!stable||!current()||!stable())return rejected();
  if(parts.length===1)return drafts[0]??rejected();
  if(parts.some((p,i)=>i+1<parts.length&&!boundary(p,parts[i+1]))||
    drafts.some((d,i)=>!d||d.untranslated||!clean(parts[i],d.text,maintenance)))return rejected();
  const text=drafts.map(d=>d.text).join(' ');
  if(!clean(source,text,maintenance)||!current()||!stable())return rejected();
  return {text,review:true,caution:drafts.some(d=>d.caution),verifiedProcedure:false,untranslated:false,sourceGroupReading:'whole-reading-screened'};
 }catch{return rejected();}
}
// After a grouped model failure, retry only the failed *complete* sentence
// groups at a finer sentence boundary. A successful neighboring group is
// neither discarded nor sent through the model twice. No new acceptance rule:
// both the individual sentence and final ordered whole source still pass the
// original semantic, protected-value, and live-source checks.
export async function repairSemanticChunkDraft(source,parts,drafts,{maintenance=false,current=()=>true,translate}={}){
 const initial=composeSemanticChunkDraft(source,parts,drafts,{maintenance,current});
 if(!initial.untranslated||typeof translate!=='function')return initial;
 try{
  if(typeof source!=='string'||!denseOwnDataArray(parts)||!denseOwnDataArray(drafts)||parts.length<=1||parts.length!==drafts.length||
     parts.join('')!==source||parts.some((p,i)=>typeof p!=='string'||!p.trim()||!closedProse(p)||i+1<parts.length&&!boundary(p,parts[i+1])))return initial;
  const stable=captureDataGraph([parts,drafts]);const live=()=>stable&&current()&&stable();if(!live())return initial;
  const refined=[],readings=[];let requests=0;
  for(const [i,part] of parts.entries()){
   if(!live())return initial;
   const draft=drafts[i];
   if(draft&&!draft.untranslated&&clean(part,draft.text,maintenance)){refined.push(part);readings.push(draft);continue;}
   // Distinct, complete sentences only; never retry the identical paragraph
   // or manufacture an operation from a cut clause. Keep the overall budget
   // bounded; larger unresolved groups stay explicit review work.
   if(typeof Intl.Segmenter!=='function')return initial;
   const sentences=Array.from(new Intl.Segmenter('en',{granularity:'sentence'}).segment(part),x=>x.segment);
   if(sentences.length<2||sentences.length>8||sentences.join('')!==part||sentences.some((s,j)=>!s.trim()||!closedProse(s)||s.length>550||j+1<sentences.length&&!boundary(s,sentences[j+1]))||requests+sentences.length>12)return initial;
   for(const sentence of sentences){
    if(!live())return initial;requests++;
    const d=await translate(sentence);
    if(!live()||!d||d.untranslated||!clean(sentence,d.text,maintenance))return initial;
    refined.push(sentence);readings.push(d);
   }
  }
  if(!requests||!live())return initial;
  return composeSemanticChunkDraft(source,refined,readings,{maintenance,current:live});
 }catch{return initial;}
}

// The whole candidate must be from the exact live group. Never attribute a
// whole translation to its individual members, learn it, or paint it.
export function screenNativeSemanticGroup(group,doc,draft,{maintenance=false,current=()=>true}={}){
 try{const stable=captureDataGraph(draft);
 const prior=reviewedNativeCompleteGroupTarget(group,doc),qaSource=prior?.closedFragmentRole&&prior.text===draft?.text?prior.qaSource:group.source;
 if(!stable||!nativeSemanticGroupCurrent(group,doc)||!current()||!stable()||!nativeSemanticGroupCurrent(group,doc)||draft?.untranslated||!clean(qaSource,draft?.text,maintenance)||!current()||!stable()||!nativeSemanticGroupCurrent(group,doc))return null;
 return Object.freeze({role:group.role,members:group.members,sourceProvenance:group.sourceProvenance,reading:'whole-reading-screened',semanticAcceptance:'unknown',placementAcceptance:'unknown',automaticMemory:false});
 }catch{return null;}
}

// One whole native paragraph gets one sequence of complete source requests.
// The returned text belongs to the group, never any one physical row.
const wholeParagraphReadings=new WeakMap();
export function continuedParagraphReadingCurrent(reading,doc){
 const r=wholeParagraphReadings.get(reading);
 if(!r||r.doc!==doc||!r.valid)return false;
 try{r.valid=Boolean(r.current()&&nativeSemanticGroupCurrent(r.group,doc)&&(!r.reviewProofCurrent||r.reviewProofCurrent())&&reading.text===r.text);return r.valid;}
 catch{r.valid=false;return false;}
}
// A grouped preview draft is not a durable source capability until the
// existing live page commit has succeeded. This is still reading-only.
export function committedContinuedParagraphReadingCurrent(reading,doc){
 const r=wholeParagraphReadings.get(reading);return !!r?.committed&&continuedParagraphReadingCurrent(reading,doc);
}
// Current committed native whole reading is only a candidate for independent
// semantic reproof. No approval, placement or store authority is minted here.
// A completed genuine whole reading can be offered to the same independent
// semantic reproof before the page publishes. No physical member is changed.
export function currentImmediateNativeWholeCandidate(reading,doc,page){
 try{
  const r=wholeParagraphReadings.get(reading),g=r?.group;
  const approved=typeof r?.reviewProofCurrent==='function'&&reading?.reviewedWholeParagraph===true;
  if(r?.doc!==doc||g?.sourceProvenance!=='native-item-bound'||!g.members.length||g.members.length===1&&!approved||
     g.members.some((m,i)=>m.page!==page||i&&m.ordinal!==g.members[i-1].ordinal+1)||!continuedParagraphReadingCurrent(reading,doc))return null;
  return Object.freeze({source:g.source,target:r.text,ordinals:Object.freeze(g.members.map(m=>m.ordinal)),group:g,approved,approvedTermsCurrent:approved?r.approvedTermsCurrent:null,current:()=>continuedParagraphReadingCurrent(reading,doc)});
 }catch{return null;}
}
export function currentCommittedNativeWholeCandidate(reading,doc,page){
 try{
  const r=wholeParagraphReadings.get(reading),g=r?.group;
  if(!r?.committed||r.doc!==doc||g?.sourceProvenance!=='native-item-bound'||g.members.length<2||g.members.some((m,i)=>m.page!==page||i&&m.ordinal!==g.members[i-1].ordinal+1)||!committedContinuedParagraphReadingCurrent(reading,doc))return null;
  const ordinals=Object.freeze(g.members.map(m=>m.ordinal)),source=g.source,target=r.text;
  return Object.freeze({source,target,ordinals,group:g,current:()=>committedContinuedParagraphReadingCurrent(reading,doc)});
 }catch{return null;}
}
// A whole reading from model inference is not independently approved.
// Only the genuine reviewed target selected above and committed by the
// existing page transaction may be observed as an approved association.
export function currentApprovedCommittedParagraphReading(reading,doc,page){
 try{
  const r=wholeParagraphReadings.get(reading);
  if(!r?.committed||r.doc!==doc||typeof r.reviewProofCurrent!=='function'||reading.reviewedWholeParagraph!==true||
    reading.members.some(m=>m.page!==page)||!committedContinuedParagraphReadingCurrent(reading,doc))return null;
  const prior=reviewedNativeCompleteGroupTarget(r.group,doc),singleMemberMain=prior?.singleMemberMainRole?reviewedSingleMemberMainRole(prior,doc,page-1):null;
  let nativeSingletonMain=null,nativeSingletonOwnerCurrent=null;
  if(r.group.role==='native-reviewed-singleton'){
   const receipt=receipts.get(r.group.token),ordinal=r.group.members[0]?.ordinal,unit=doc.sections[page-1]?.units[ordinal],owner=nativeItemOwnershipForDocument(doc,page)?.rows[ordinal];
   if(r.group.members.length!==1||receipt?.group!==r.group||receipt.unit!==unit||receipt.prior?.text!==r.text||!receipt.prior.current()||
      unit?.orig!==r.group.source||owner?.role!=='native-extraction-source-items-only'||owner.sourceSHA!==boundedSourceSHA256(r.group.source)||!denseOwnDataArray(owner.indices)||!owner.indices.length||owner.indices.some((n,i)=>!Number.isSafeInteger(n)||i&&n<=owner.indices[i-1]))return null;
   const ownerStamp=JSON.stringify(owner),sourceReader=doc.nativeSourceItemAt;let valid=true;
   nativeSingletonOwnerCurrent=()=>{if(!valid)return false;try{return valid=doc.nativeSourceItemAt===sourceReader&&doc.sections[page-1]?.units[ordinal]===unit&&JSON.stringify(nativeItemOwnershipForDocument(doc,page)?.rows[ordinal])===ownerStamp;}catch{return valid=false;}};
   if(!nativeSingletonOwnerCurrent())return null;
   nativeSingletonMain='reviewed-native-singleton-v1';
  }
  const priorReviewedParagraphRole=r.priorReviewedParagraph===true&&reading.reviewedPinnedParagraph===true&&r.group.role==='native-continued-paragraph'?'reviewed-native-paragraph-v1':null;
  if(prior?.singleMemberMainRole&&(!singleMemberMain||receipts.get(r.group.token)?.singleMemberMain!==singleMemberMain))return null;
  return Object.freeze({source:r.group.source,text:r.text,ordinals:Object.freeze(r.group.members.map(m=>m.ordinal)),...(prior?.closedFragmentRole?{closedFragmentRole:prior.closedFragmentRole}:{}),...(singleMemberMain||nativeSingletonMain?{singleMemberMainRole:singleMemberMain??nativeSingletonMain}:{}),...(priorReviewedParagraphRole?{priorReviewedParagraphRole}:{}),
    approvedTermsCurrent:r.approvedTermsCurrent,current:()=>committedContinuedParagraphReadingCurrent(reading,doc)&&(!nativeSingletonOwnerCurrent||nativeSingletonOwnerCurrent())});
 }catch{return null;}
}
// Only a still-current pending reading can cross the page commit boundary.
// This merely retains its review reading; no native paint or TM grant.
export function commitContinuedParagraphReading(reading,doc,readCurrent){
 const r=wholeParagraphReadings.get(reading);
 if(!r||r.committed||typeof readCurrent!=='function'||!continuedParagraphReadingCurrent(reading,doc))return false;
 try{if(!readCurrent())return false;r.current=readCurrent;r.committed=true;return continuedParagraphReadingCurrent(reading,doc);}catch{return false;}
}
const reviewedParagraphByEdition=new Map();
for(const pin of reviewedNativeParagraphPins){const group=reviewedParagraphByEdition.get(pin.edition)??[];group.push(pin);reviewedParagraphByEdition.set(pin.edition,group);}
// Metadata only: select candidates from the exact edition/page/member hashes.
 // The actual reviewedParagraphTarget still verifies all current raw ownership,
 // neighbor/page digests and terms before any prior target can be used.
export function reviewedPinnedParagraphCandidatesForPage(doc,index){
 try{
  const pins=reviewedParagraphByEdition.get(doc?.fileDigest)?.filter(p=>p.page===index+1);
  if(!pins?.length)return [];
  return nativeSemanticGroupsForPage(doc,index).filter(g=>g.role==='native-continued-paragraph'&&pins.some(p=>p.sourceSHA===boundedSourceSHA256(g.source)&&p.members.length===g.members.length&&p.members.every((m,i)=>m.ordinal===g.members[i].ordinal+1)));
 }catch{return [];}
}
const paragraphDigest=async text=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))),v=>v.toString(16).padStart(2,'0')).join('');
export function compatibleReviewedParagraphTerms(terms,profile,source){
 if(!(terms instanceof Map)||!['fab','litho'].includes(profile))return false;
 const baseline=domainCandidateIndex(parseGlossary(defaultTerms(profile))),normalized=source.toLowerCase();
 // A changed relevant glossary term must not be bypassed by old reviewed
 // wording. Unrelated vocabulary does not revoke this exact paragraph.
 return [...new Set([...baseline.keys(),...terms.keys()])].every(k=>baseline.get(k)===terms.get(k)||typeof k==='string'&&k.length>0&&!normalized.includes(k.toLowerCase()));
}
// Compare against the exact document-authoritative default resolution,
// never a caller-selected glossary baseline. Only independently pinned
// relevant term additions may differ from global defaults. The current
// term value, trusted source value and exact approved Chinese target term
// must all agree. Literal SKU/brand/numeric guards continue separately.
// Lexical identity check only; the authenticated source and target pins,
// approved glossary, current terms and semantic QA remain separate gates.
export function catalogueIdentityTokensPreserved(value,core,k,source,target){
    const suffix=value.slice(core.length),parts=[...suffix.matchAll(/（([A-Za-z0-9][A-Za-z0-9®™-]*)）/gu)].map(m=>m[1]);
    if(!parts.length||suffix!==parts.map(x=>'（'+x+'）').join('')||!parts.some(x=>x.toLowerCase()===k.toLowerCase()))return false;
    const occurrences=(text,t)=>[...text.matchAll(new RegExp('(?<![A-Za-z0-9-])'+t.replace(/[.*+?^${}()|[\]\\]/gu,'\\$&')+'(?![A-Za-z0-9-])','giu'))].map(m=>m[0].toLowerCase());
    return parts.every(t=>{const a=occurrences(source,t),b=occurrences(target,t);return a.length>0&&JSON.stringify(a)===JSON.stringify(b);});
}
function reviewedSingletonSourceGlossary(doc,profile,source,target,terms,pins,{strictAssociation=false,page=null}={}){
 try{
  // A whole association already comes from an exact native proof, whose
  // edition need not be in the separate network-query allowlist. It never
  // grants that permission. The singleton route keeps its original gate.
  if((strictAssociation?strictAssociation.source!==source||strictAssociation.text!==target||strictAssociation.sourceGlossary!==pins||!strictAssociation.current():!verifiedPublicSource(doc.fileDigest))||!(terms instanceof Map)||!Array.isArray(pins)||!pins.length)return null;
  const plain=a=>Array.isArray(a)&&Object.getPrototypeOf(a)===Array.prototype&&denseOwnDataArray(a);
  const sections=own(doc,'sections');if(!plain(sections))return null;
  const rows=[];for(const section of sections){const units=own(section,'units');if(!plain(units))return null;const members=[];for(const unit of units){const text=own(unit,'text');if(typeof text!=='string')return null;members.push({unit,text});}rows.push({section,units,members});}
  const userKeys=terms.userKeys,userStamp=strictAssociation&&userKeys!==undefined?JSON.stringify([...Set.prototype.values.call(userKeys)]):null;
  const userCurrent=()=>!strictAssociation||terms.userKeys===userKeys&&(userKeys===undefined||JSON.stringify([...Set.prototype.values.call(userKeys)])===userStamp);
  let valid=true;const current=()=>{if(!valid)return false;try{valid=userCurrent()&&(!strictAssociation||strictAssociation.current())&&own(doc,'sections')===sections&&plain(sections)&&sections.length===rows.length&&rows.every(({section,units,members},i)=>sections[i]===section&&own(section,'units')===units&&plain(units)&&units.length===members.length&&members.every(({unit,text},j)=>units[j]===unit&&own(unit,'text')===text));}catch{valid=false;}return valid;};
  const defaults=parseGlossary(defaultTerms(profile)),baseline=domainCandidateIndex(defaults),catalogue=applyCatalogFacts(deriveConsumableTerms(sections),sections,[]),reviewed=reviewedCorpusTerms(sections,doc.fileDigest),trusted=resolveScopedLexicalTerms({defaults,current:defaults,catalogue,reviewed,reviewedAuthoritative:strictAssociation?!!verifiedPublicSource(doc.fileDigest):true});
  if(!current())return null;
  const normalized=source.toLowerCase(),relevant=k=>typeof k==='string'&&k.length&&normalized.includes(k.toLowerCase()),seen=new Set();
  const keys=new Set([...baseline.keys(),...trusted.terms.keys(),...terms.keys()]);
  for(const k of keys){
   if(!relevant(k))continue;
   if(terms.get(k)!==trusted.terms.get(k)||strictAssociation&&(trusted.conflicts.has(k)||userKeys?.has(k)))return null;
   if(trusted.terms.get(k)===baseline.get(k))continue;
   const value=trusted.terms.get(k),pin=pins.find(q=>q.keySHA===boundedSourceSHA256(k));
   if(typeof value!=='string'||!pin||pin.valueSHA!==boundedSourceSHA256(value))return null;
   const core=value.split('（',1)[0].trim();
   if(!core||!/[\p{Script=Han}]/u.test(core)||pin.targetTermSHA!==boundedSourceSHA256(core)||!target.includes(core)||seen.has(pin))return null;
   // Keep the existing catalogue identity rule unchanged. A separate
   // explicitly typed pin can prove a plain independently reviewed corpus
   // lexical term, but only at its exact documented edition/page/scope and
   // complete original/target occurrence. Never infer a new glossary sense.
   if(strictAssociation&&pin.kind==='reviewed-scoped-source-lexical'){
    const scopeID=verifiedReviewedCorpusLexicalOccurrence(sections,doc.fileDigest,page,k,value);
    const literal=k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
    if(!verifiedPublicSource(doc.fileDigest)||!scopeID||boundedSourceSHA256(scopeID)!==pin.scopeSHA||
       reviewed.get(k)!==value||catalogue.has(k)||catalogue.conflicts?.has(k)||value!==core||
       [...source.matchAll(new RegExp('(?<![A-Za-z0-9])'+literal+'(?![A-Za-z0-9])','giu'))].length!==1||target.split(core).length!==2)return null;
   }else if(strictAssociation&&!catalogueIdentityTokensPreserved(value,core,k,source,target))return null;
   seen.add(pin);
  }
  return seen.size===pins.length&&current()?{current}:null;
 }catch{return null;}
}
// Source-only pre-provider reading. Existing established member routes and
// explicit owner/correction holds take precedence. Never a row draft or paint.
export async function reviewedNativeSingletonReading({proof,doc,page,ordinal,unit,profile,scope,terms,context,current,blocked}={}){
 try{
  if(typeof current!=='function'||typeof blocked!=='function'||!(terms instanceof Map))return null;
  if(scope===profile+':edition-local-'+doc?.fileDigest&&(!denseOwnDataArray(own(doc,'scannedPages'))||own(doc,'scannedPages').length))return null;
  const source=unit?.text,stamp=JSON.stringify([...terms]),prior=readReviewedCompleteNativeSingleton(proof,{doc,page,ordinal,unit,profile,scope});
  if(!prior||typeof source!=='string')return null;
  const userCurrent=captureReviewedSourceUserKeyPolicy(terms,source);if(!userCurrent)return null;
  const glossary=prior.sourceGlossary?reviewedSingletonSourceGlossary(doc,profile,source,prior.text,terms,prior.sourceGlossary):null;
  if(prior.sourceGlossary?!glossary:!compatibleReviewedParagraphTerms(terms,profile,source))return null;
  let valid=true;const sourceProofCurrent=()=>{if(!valid)return false;try{valid=blocked()===false&&prior.current()&&(!glossary||glossary.current())&&JSON.stringify([...terms])===stamp&&userCurrent();}catch{valid=false;}return valid;};
  const live=()=>{if(!valid)return false;try{return current()===true?sourceProofCurrent():(valid=false);}catch{return valid=false;}};
  const maintenance=context?.maintenanceContext===true||context?.documentMaintenanceContext===true;
  const passes=prior.structure==='closed-printed-observation'?screenReviewedPrintedObservation(source,prior.text,maintenance):(prior.structure==='closed-standalone'?screenReviewedStandaloneSourceOnlyDraft:screenClosedSourceOnlyDraft)(source,prior.text,{maintenance});
  if(!live()||!passes)return null;
  const established=await nativeParagraphMemberEstablished(source,terms,{...context,sourceOrdinal:ordinal,sourcePage:page,documentDigest:doc.fileDigest,documentScope:scope,reviewedSingletonTarget:prior.text});
  if(!live()||established)return null;
  return Object.freeze({source,text:prior.text,current:live,sourceProofCurrent,sourceOnly:true,review:true,paintAuthority:false,automaticMemory:false});
 }catch{return null;}
}
async function reviewedParagraphTarget(group,doc,{profile,terms,live}){
 try{
  const pins=reviewedParagraphByEdition.get(doc.fileDigest);if(!pins||!live()||group.members.length<2||group.members.some(m=>m.page!==group.members[0].page))return null;
  const page=group.members[0].page,sections=doc.sections,section=sections[page-1],units=section.units;
  const firstIndex=group.members[0].ordinal,lastIndex=group.members.at(-1).ordinal;
  const before=()=>units[firstIndex-1]??sections[page-2]?.units?.at(-1)??null;
  const after=()=>units[lastIndex+1]??sections[page]?.units?.[0]??null;
  const prev=before(),next=after(),prevText=prev?.text,nextText=next?.text;
  if(!(terms instanceof Map))return null;
  const termStamp=JSON.stringify([...terms]),userDescriptor=Object.getOwnPropertyDescriptor(terms,'userKeys'),userKeys=userDescriptor?.value;
  if(userDescriptor&&!Object.hasOwn(userDescriptor,'value')||userKeys!==undefined&&(!(userKeys instanceof Set)||Object.getPrototypeOf(userKeys)!==Set.prototype))return null;
  const userValues=userKeys===undefined?null:[...Set.prototype.values.call(userKeys)],userStamp=userValues===null?null:JSON.stringify(userValues);
  if(userValues?.some(k=>typeof k!=='string'||!k.trim()||group.source.toLowerCase().includes(k.toLowerCase())))return null;
  const userCurrent=()=>{const now=Object.getOwnPropertyDescriptor(terms,'userKeys');return !!now===!!userDescriptor&&(!now||Object.hasOwn(now,'value')&&now.value===userKeys)&&(userKeys===undefined||JSON.stringify([...Set.prototype.values.call(userKeys)])===userStamp);};
  let stable=true;const reviewProofCurrent=()=>{if(!stable)return false;try{stable=doc.sections===sections&&sections[page-1]===section&&section.units===units&&before()===prev&&after()===next&&prev?.text===prevText&&next?.text===nextText&&JSON.stringify([...terms])===termStamp&&userCurrent();}catch{stable=false;}return stable;};
  const valid=()=>live()&&reviewProofCurrent();
  const sourceSHA=await paragraphDigest(group.source);if(!valid())return null;
  const candidates=pins.filter(p=>p.page===page&&p.profile===profile&&p.sourceSHA===sourceSHA&&p.members.length===group.members.length&&p.members.every((m,i)=>m.ordinal===group.members[i].ordinal+1));
  if(candidates.length!==1||!compatibleReviewedParagraphTerms(terms,profile,group.source))return null;
  const pin=candidates[0],owner=nativeItemOwnershipForDocument(doc,page);if(!owner||!valid())return null;
  for(const [i,m] of pin.members.entries()){
   const ordinal=group.members[i].ordinal,u=section.units[ordinal];
   if(u.orig!==u.text||owner.rows[ordinal]?.sourceSHA!==m.sourceSHA||owner.rows[ordinal]?.role!=='native-extraction-source-items-only'||await paragraphDigest(u.text)!==m.sourceSHA||!valid()||
      await paragraphDigest(JSON.stringify(u.boxes.map(({x,y,w,h})=>[x,y,w,h])))!==m.boxSHA||!valid())return null;
  }
  if(await contextualSemanticPageDigest(section)!==pin.pageSHA||!valid())return null;
  const first=await contextualUnitNeighbors(doc,section,group.members[0].ordinal);if(!first||first[0]!==pin.previousSHA||!valid())return null;
  const last=await contextualUnitNeighbors(doc,section,group.members.at(-1).ordinal);if(!last||last[1]!==pin.nextSHA||!valid()||await paragraphDigest(pin.target)!==pin.targetSHA||!valid()||!compatibleReviewedParagraphTerms(terms,profile,group.source))return null;
  return Object.freeze({text:pin.target,current:reviewProofCurrent,priorPinnedParagraph:true});
 }catch{return null;}
}
export function reviewedShortStepTarget(group,doc,{profile,scope}={}){
 try{if(group?.role!=='native-reviewed-short-step'||group.members.length!==2||receipts.get(group.token)?.group!==group)return null;
  const page=group.members[0].page;if(group.members.some(m=>m.page!==page))return null;
  const prior=readReviewedCompleteNativeGroup(doc.publicReconstructedBodyReadingAt?.(page),{doc,page,ordinals:group.members.map(m=>m.ordinal),source:group.source,profile,scope});
  return prior&&nativeSemanticGroupCurrent(group,doc)&&prior.current()?prior:null;
 }catch{return null;}
}
// Closed diagnostic vocabulary. This is an observation of the live renderer
// and whole-source QA, never an inference or authority to accept a target.
const paragraphFailureIssues=new Set(['draft-empty','draft-source-echo','draft-no-target-script','protected-anchor-unmatched','english-clause-left','changed-trademark','printed-numeric-order-screen','number-mismatch','number-unit-binding','printed-measurement-changed','printed-abrasive-grade-changed','missing-condition','missing-prohibition','printed-model-prose-echo','data-intent-unverified','whole-source-instruction-unverified','whole-source-group-unproved','marian-input-token-limit','marian-output-token-limit','mozilla-empty-target','source-context-conflict','inconsistent-procedure-source','mirawipe-material-role','native-continued-paragraph-reading-only']);
export async function translateNativeContinuedParagraph(group,doc,{current,translate,maintenance=false,accept=()=>true,reviewedTerms,reviewedProfile,reviewedScope,reviewedContext,observeFailure,reviewedPinnedOnly=false,wholeReading=null,observeCapacityPart}={}){
 const singleton=group?.role==='native-reviewed-singleton',completeReview=group?.role==='native-reviewed-complete-reading',short=group?.role==='native-reviewed-short-step';
 if(!short&&!singleton&&!completeReview&&group?.role!=='native-continued-paragraph'||group.sourceProvenance!=='native-item-bound'||typeof current!=='function'||typeof translate!=='function'||typeof accept!=='function')return null;
 const legacyComplete=completeReview&&reviewedNativeCompleteGroupTarget(group,doc)?.legacyCompleteRole===true;
 const atomicComplete=completeReview&&reviewedNativeCompleteGroupTarget(group,doc)?.atomicSemanticComplete===true;
 const numberedComplete=completeReview&&receipts.get(group.token)?.numberedComplete===true&&reviewedNumberedCompleteRole(reviewedNativeCompleteGroupTarget(group,doc),doc,group.members[0].page-1);
 const singleMemberMain=completeReview&&receipts.get(group.token)?.singleMemberMain&&reviewedSingleMemberMainRole(reviewedNativeCompleteGroupTarget(group,doc),doc,group.members[0].page-1);
 const legacyParts=short||singleton||legacyComplete||atomicComplete||numberedComplete||singleMemberMain?[group.source]:completeParagraphParts(group.source),wholeEngine=typeof __MOZILLA_ENGINE__!=='undefined'&&__MOZILLA_ENGINE__,live=()=>current()===true&&nativeSemanticGroupCurrent(group,doc);let parts=legacyParts?modelInputForOwnedSource(group.source,()=>legacyParts,wholeEngine):null;
 const fail=(stage,issue='other')=>{
  if(typeof observeFailure==='function'&&live())try{observeFailure(Object.freeze({stage,issue:paragraphFailureIssues.has(issue)?issue:'other'}));}catch{}
  return null;
 };
 if(!live())return null;
 if(!parts)return fail('source-plan');
 const receipt=singleton?receipts.get(group.token):null;
 let shortPrior=null;
 if(short){
  const sourcePrior=reviewedShortStepTarget(group,doc,{profile:reviewedProfile,scope:reviewedScope});
  if(sourcePrior?.sourceGlossary&&reviewedTerms instanceof Map){
   const stamp=JSON.stringify([...reviewedTerms]),glossary=reviewedSingletonSourceGlossary(doc,reviewedProfile,group.source,sourcePrior.text,reviewedTerms,sourcePrior.sourceGlossary,{strictAssociation:sourcePrior,page:group.members[0].page});let valid=true;
   const current=()=>{if(!valid)return false;try{return valid=sourcePrior.current()&&!!glossary?.current()&&JSON.stringify([...reviewedTerms])===stamp;}catch{return valid=false;}};
   if(current())shortPrior=Object.freeze({...sourcePrior,current});
  }else if(sourcePrior&&!sourcePrior.sourceGlossary&&compatibleReviewedParagraphTerms(reviewedTerms,reviewedProfile,group.source))shortPrior=sourcePrior;
 }
 const prior=completeReview?reviewedNativeCompleteGroupTarget(group,doc):singleton?await reviewedNativeSingletonReading({proof:receipt?.proof,doc,page:group.members[0].page,ordinal:group.members[0].ordinal,unit:receipt?.unit,profile:reviewedProfile,scope:reviewedScope,terms:reviewedTerms,context:reviewedContext,current:live,blocked:()=>false}):short?shortPrior:await reviewedParagraphTarget(group,doc,{profile:reviewedProfile,terms:reviewedTerms,live});
 if(!live())return null;
 if(prior&&accept(prior.text)&&live()&&prior.current()&&screenNativeSemanticGroup(group,doc,{text:prior.text},{maintenance,current:()=>live()&&prior.current()})){
  const priorReviewedParagraph=group.role==='native-continued-paragraph'&&prior.priorPinnedParagraph===true;
  const reading=Object.freeze({group,text:prior.text,source:group.source,members:group.members,sourceOnly:true,review:true,paintAuthority:false,automaticMemory:false,reviewedWholeParagraph:true,...(priorReviewedParagraph?{reviewedPinnedParagraph:true}:{})});
  wholeParagraphReadings.set(reading,{doc,group,text:prior.text,current,reviewProofCurrent:singleton?prior.sourceProofCurrent:prior.current,approvedTermsCurrent:captureApprovedWholeTerms(reviewedTerms,group.source),priorReviewedParagraph,valid:true});
  return continuedParagraphReadingCurrent(reading,doc)?reading:null;
 }
 // Unreviewed or stale short steps must use the existing independent row
 // pipeline. Never generate a new grouped draft or mark the rows translated.
 if(short||singleton||completeReview||reviewedPinnedOnly===true)return null;
 // A current contextual whole hit was independently proved by the caller's
 // contextual reader. Keep it as a reading (not reviewed or paint authority).
 // Refused/stale hits must not fall through to another inference.
 if(wholeReading){
  const text=wholeReading.text,readCurrent=()=>live()&&wholeReading.current()===true&&live();
  if(!readCurrent()||!accept(text)||!screenNativeSemanticGroup(group,doc,{text},{maintenance,current:readCurrent})||!readCurrent())return null;
  const reading=Object.freeze({group,text,source:group.source,members:group.members,sourceOnly:true,review:true,paintAuthority:false,automaticMemory:false});
  wholeParagraphReadings.set(reading,{doc,group,text,current:readCurrent,valid:true});
  return continuedParagraphReadingCurrent(reading,doc)?reading:null;
 }
 const drafts=[];
 for(const part of parts){
  if(!live())return null;
  const draft=await translate(part);
  if(!live())return null;
  if(!draft||typeof draft.text!=='string')return fail('local-renderer');
  drafts.push(draft.issue?{...draft,untranslated:true}:draft);
 }
 if(wholeEngine&&parts.length===1&&drafts[0]?.issue==='mozilla-empty-target'){
  const recovered=await recoverDistinctEmptyCompleteSource(group.source,drafts[0],{current:live,translate});
  if(!live())return null;
  if(recovered){parts=recovered.parts;drafts.splice(0,drafts.length,...recovered.drafts);}
 }
 let capacityDraft=null;
 if(!wholeEngine&&parts.length===1&&actualMarianCapacityHold(drafts[0])){
  capacityDraft=await recoverActualModelCapacity(group.source,drafts[0],{current:live,translate,accept:(en,zh)=>clean(en,zh,maintenance),onPart:observeCapacityPart});
  if(!live())return null;
 }
 let merged=capacityDraft??composeSemanticChunkDraft(group.source,parts,drafts,{maintenance,current:live});
 if(!wholeEngine&&merged.untranslated&&!drafts.some(d=>d.untranslated===true&&(d.issue==="marian-input-token-limit"||d.issue==="marian-output-token-limit")))merged=await repairSemanticChunkDraft(group.source,parts,drafts,{maintenance,current:live,translate:async part=>{
   const draft=await translate(part);return draft?.issue?{...draft,untranslated:true}:draft;
 }});
 if(!live())return null;
 if(merged.untranslated){
  const first=drafts.find(d=>d.untranslated);
  return first?fail('local-renderer',first.issue):fail('whole-source-qa',merged.issue);
 }
 if(!accept(merged.text)||!live()||!screenNativeSemanticGroup(group,doc,merged,{maintenance,current:live}))return fail('whole-source-qa');

 const reading=Object.freeze({group,text:merged.text,source:group.source,members:group.members,sourceOnly:true,review:true,paintAuthority:false,automaticMemory:false});
 wholeParagraphReadings.set(reading,{doc,group,text:merged.text,current,valid:true});
 return continuedParagraphReadingCurrent(reading,doc)?reading:null;
}
