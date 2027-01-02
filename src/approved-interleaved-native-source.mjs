// Exact already-approved semantic owner whose PDF raw item order interleaves
// fragments. The existing actual native extraction and visual-order source
// witness recover only this exact canonical source, not guessed fragments.
import catalogue from './public-local-native-group-reading.json' with {type:'json'};
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {readAcceptedPageAssociation,readPositiveApprovedSense} from './reviewed-accepted-page-associations.mjs';
import {captureCurrentScopedNativeRaw,captureNativeOwnedOrdinaryLineMemberships,readNativeOwnedMultilineLineIndicesAndOwner} from './native-item-ownership.mjs';
import {composeInterleavedOwnedCellRows} from './native-interleaved-cell-source.mjs';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),normal=s=>s.normalize('NFC').replace(/\s/gu,'');
const recipes=catalogue.groups.filter(g=>g.interleavedCell?.approvedWholeSource);
export const hasCurrentApprovedInterleavedNativeRecipe=(doc,page)=>recipes.some(g=>g.edition===doc?.fileDigest&&g.page===page);
export function readCurrentApprovedInterleavedNativeWholeGroups(doc,page){
 try{
  if(typeof doc?.renderComparison!=='function'||doc.scannedPages?.includes(page)||!hasCurrentApprovedInterleavedNativeRecipe(doc,page))return [];
  const edition=doc.fileDigest,section=doc.sections[page-1],units=section?.units;if(section?.p!==page||!Array.isArray(units))return [];
  const out=[];
  for(const g of recipes.filter(q=>q.edition===edition&&q.page===page)){
   const ids=g.ordinals,refs=ids.map(i=>units[i]),sources=refs.map(u=>u?.orig),spec=g.interleavedCell,pin=spec.approvedWholeSource;
   if(!same(ids,spec.members)||!same(sources,g.source)||!same(sources.map(sha),g.sourceSHA)||refs.some((u,i)=>u.text!==sources[i]))continue;
   const raw=captureCurrentScopedNativeRaw(doc,page,ids),memberships=captureNativeOwnedOrdinaryLineMemberships(doc,page,ids);if(!raw?.current()||!memberships)continue;
   const physical=ids.flatMap((n,i)=>{const receipt=memberships.get(n),owner=receipt&&readNativeOwnedMultilineLineIndicesAndOwner(receipt,{doc,page,ordinal:n})?.owner;if(!owner||owner.sourceSHA!==g.sourceSHA[i]||receipt.lines.length!==refs[i].boxes.length)return [];return refs[i].boxes.map((b,j)=>({ordinal:n,b,indices:receipt.lines[j].indices}));});
   if(physical.length!==refs.reduce((n,u)=>n+u.boxes.length,0))continue;
   const resolved=composeInterleavedOwnedCellRows(physical,raw.items,spec);if(!resolved)continue;
   const visible=resolved.map(r=>r.joined?r.indices.map(i=>raw.items[i]).sort((a,b)=>a.transform[4]-b.transform[4]).map(q=>q.str).join(''):r.b.text).join(' ');
   if(normal(visible)!==normal(pin.source)||sha(pin.source)!==pin.sourceSHA)continue;
   const scope={edition,page,kind:'body-group'},approved=()=>{const a=readAcceptedPageAssociation({...scope,source:pin.source}),p=readPositiveApprovedSense(pin.source,scope);return a?.sourceSHA===pin.sourceSHA&&a.targetSHA===pin.targetSHA&&a.evidenceSHA===pin.evidenceSHA&&p?.scope==='exact-source-origin'&&p.targetSHA===pin.targetSHA&&same(a.translation.split('；'),g.targetLines)?a:null;};
   const a=approved();if(!a)continue;let valid=true;const current=()=>{try{return valid=valid&&doc.fileDigest===edition&&doc.sections[page-1]===section&&section.units===units&&refs.every((u,i)=>units[ids[i]]===u&&u.orig===sources[i]&&u.text===sources[i]&&memberships.get(ids[i]).current())&&raw.current()&&approved()?.targetSHA===a.targetSHA;}catch{return valid=false;}};
   if(current())out.push(Object.freeze({ordinals:Object.freeze(ids.slice()),source:sources.join(' '),sourceSHA:sha(sources.join(' ')),logicalSource:pin.source,logicalSourceSHA:pin.sourceSHA,expectedTarget:a.translation,approvedCurrentGroup:true,approvedInterleavedSource:true,sourceOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false,current}));
  }
  return Object.freeze(out);
 }catch{return [];}
}
