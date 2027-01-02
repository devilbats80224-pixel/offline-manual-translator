import {hasCurrentApprovedInterleavedNativeRecipe} from './approved-interleaved-native-source.mjs';
// Current approved whole-source group, independent of any prior page image
// or unapproved draft. The stored roster contains only source extent/hash;
// actual text, geometry and every owner are read from the user's local input.
import roster from './approved-native-group-source-extent.json' with {type:'json'};
import compact from './approved-native-compact-group-source-extent.json' with {type:'json'};
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {readAcceptedPageAssociation,readPositiveApprovedSense} from './reviewed-accepted-page-associations.mjs';
import {nativeItemOwnershipForDocument,captureNativeOwnedOrdinaryLineMemberships,readNativeOwnedMultilineLineIndicesAndOwner,captureNativeExtractionOnlyGroup} from './native-item-ownership.mjs';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),byPage=new Map();
for(const r of roster.rows) {const k=r.edition+':'+r.page,rows=byPage.get(k)??[];rows.push(Object.freeze(r));byPage.set(k,rows);}
const compactByPage=new Map();
if(compact.schema==='exact-approved-reconstructed-group-extent-v1'&&compact.sourceOnly===true&&compact.paintAuthority===false&&compact.saveAuthority===false)
 for(const r of compact.rows){const k=r.edition+':'+r.page,rows=compactByPage.get(k)??[];rows.push(r);compactByPage.set(k,rows);}
export const hasCurrentApprovedNativeWholeRecipe=(doc,page)=>byPage.has(doc?.fileDigest+':'+page)||compactByPage.has(doc?.fileDigest+':'+page)||hasCurrentApprovedInterleavedNativeRecipe(doc,page);
// These exact source projections come from independently established whole
// semantics, not a general substring/duplicate-letter heuristic. No original
// text, raster or replacement target is stored in this compact inventory.
export function matchApprovedCompactGroupExtents(sources,rows){
 if(!Array.isArray(sources)||sources.some(s=>typeof s!=='string')||!Array.isArray(rows))return [];
 const rosterSHA=sha(JSON.stringify(sources)),found=[];
 for(const ref of rows){
  const ordinals=ref.ordinals;
  if(ref.rosterSHA!==rosterSHA||!Array.isArray(ordinals)||ordinals.length<2||ordinals.some((n,i)=>!Number.isSafeInteger(n)||n<0||n>=sources.length||i&&n!==ordinals[i-1]+1)||!Array.isArray(ref.memberSourceSHAs)||ref.memberSourceSHAs.length!==ordinals.length||ordinals.some((n,i)=>sha(sources[n])!==ref.memberSourceSHAs[i])||!Array.isArray(ref.slices))continue;
  const raw=ordinals.map(n=>sources[n]).join(' ');let end=0,source='',valid=true;
  for(const part of ref.slices){if(!Array.isArray(part)||part.length!==2){valid=false;break;}const [start,length]=part;
   if(start===-1&&length===1){source+=' ';continue;}
   if(!Number.isSafeInteger(start)||!Number.isSafeInteger(length)||start<end||length<=0||start+length>raw.length){valid=false;break;}
   source+=raw.slice(start,start+length);end=start+length;
  }
  if(valid&&sha(source)===ref.sourceSHA)found.push({source,ref,ordinals,compact:true});
 }
 return found.filter((r,i)=>!found.some((q,j)=>i!==j&&(q.ref.sourceSHA===r.ref.sourceSHA||q.ordinals.some(n=>r.ordinals.includes(n)))));
}
// Candidate matching is linear in the local owner list times the distinct
// current source lengths for this exact edition/page, not all combinations.
// No per-group member, pixel, scale, or arbitrary line-count cap.
export function matchApprovedGroupExtents(sources,rows){
 if(!Array.isArray(sources)||sources.some(s=>typeof s!=='string')||!Array.isArray(rows))return [];
 const start=[0];for(const s of sources)start.push(start.at(-1)+s.length+1);
 const ends=new Map(start.map((n,i)=>[n,i])),byLength=new Map();for(const r of rows){const a=byLength.get(r.characters)??new Map();if(a.has(r.sourceSHA))return [];a.set(r.sourceSHA,r);byLength.set(r.characters,a);}
 const found=[];for(let i=0;i<sources.length;i++)for(const [characters,refs]of byLength){const end=ends.get(start[i]+characters+1);if(end===undefined||end<=i+1)continue;const source=sources.slice(i,end).join(' '),h=sha(source),ref=refs.get(h);if(ref)found.push({source,ref,ordinals:Array.from({length:end-i},(_,k)=>i+k)});}
 return found.filter((r,i)=>!found.some((q,j)=>i!==j&&(q.ref.sourceSHA===r.ref.sourceSHA||q.ordinals.some(n=>r.ordinals.includes(n)))));
}
export function readCurrentApprovedNativeWholeGroups(doc,page){
 try{
  if(typeof doc?.renderComparison!=='function'||doc.scannedPages?.includes(page)||!hasCurrentApprovedNativeWholeRecipe(doc,page))return [];
  const section=doc.sections[page-1],sections=doc.sections,units=section?.units,edition=doc.fileDigest;if(!Array.isArray(units))return [];
  const sources=units.map(u=>u.orig);if(units.some((u,i)=>u.text!==sources[i]))return [];
  const key=edition+':'+page,projected=matchApprovedCompactGroupExtents(sources,compactByPage.get(key)??[]),exact=matchApprovedGroupExtents(sources,byPage.get(key)??[]);
  const all=[...projected,...exact.filter(g=>!projected.some(q=>q.ref.sourceSHA===g.ref.sourceSHA&&same(q.ordinals,g.ordinals)))];
  const matches=all.filter((r,i)=>!all.some((q,j)=>i!==j&&q.ordinals.some(n=>r.ordinals.includes(n))));if(!matches.length)return [];
  const census=nativeItemOwnershipForDocument(doc,page);if(!census)return [];
  const ids=[...new Set(matches.flatMap(m=>m.ordinals))],memberships=captureNativeOwnedOrdinaryLineMemberships(doc,page,ids);if(!memberships)return [];
  const out=[];
  for(const m of matches){const {ref,source}=m,ordinals=Object.freeze(m.ordinals.slice()),members=ordinals.map(n=>units[n]),sourceOnly=m.compact?captureNativeExtractionOnlyGroup(doc,page,ordinals):null,
    owners=sourceOnly?.owners??ordinals.map(n=>readNativeOwnedMultilineLineIndicesAndOwner(memberships.get(n),{doc,page,ordinal:n})?.owner),raw=owners.flatMap(o=>o?.indices??[]);
   const readApproved=()=>{const a=readAcceptedPageAssociation({edition,page,kind:'body-group',source}),p=readPositiveApprovedSense(source,{edition,page,kind:'body-group'});return a&&p?.scope==='exact-source-origin'&&a.sourceSHA===ref.sourceSHA&&a.targetSHA===ref.targetSHA&&a.evidenceSHA===ref.evidenceSHA&&p.targetSHA===ref.targetSHA?a:null;};
   const a=readApproved();if(!a||owners.some((o,i)=>!o||o.sourceSHA!==sha(sources[ordinals[i]])||(!sourceOnly&&!same(o,census.rows[ordinals[i]])))||!raw.length||new Set(raw).size!==raw.length||(!m.compact&&raw.some((n,i)=>i&&n<=raw[i-1]))||census.rows.some((o,i)=>!ordinals.includes(i)&&o?.indices?.some(n=>raw.includes(n))))continue;
   let valid=true;const current=()=>{try{return valid=valid&&doc.fileDigest===edition&&doc.sections===sections&&sections[page-1]===section&&section.units===units&&ordinals.every((n,i)=>units[n]===members[i]&&units[n].orig===sources[n]&&units[n].text===sources[n]&&(sourceOnly||memberships.get(n).current()))&&(!sourceOnly||sourceOnly.current())&&readApproved()?.targetSHA===a.targetSHA&&(m.compact?sha(JSON.stringify(units.map(u=>u.orig)))===ref.rosterSHA&&units.every(u=>u.text===u.orig):ordinals.map(n=>units[n].orig).join(' ')===source);}catch{return valid=false;}};
   if(current())out.push(Object.freeze({prior:null,ordinals,source,sourceSHA:ref.sourceSHA,sourceOnly:true,paintAuthority:false,automaticStore:false,contiguous:true,exactSupplementalWhole:true,currentClosedSemantic:true,approvedCurrentGroup:true,expectedTarget:a.translation,approvedEvidenceSHA:a.evidenceSHA,requestOwner:Object.freeze({orig:source,text:source}),current}));
  }return Object.freeze(out);
 }catch{return [];}
}
