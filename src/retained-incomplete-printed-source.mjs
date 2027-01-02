// An independently reviewed original can itself have an incomplete printed
// source. Translate what is visibly present; explicitly identify the missing
// original, never reconstruct words from a historical guessed reading.
import {nativeItemOwnershipForPage} from './native-item-ownership.mjs';
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
const edition='2c5cfee880bb2c691e77d03e55d062bce1391722c6c12be2965cd72047dc94d8';
const roles=new Map([
 [9,{source:'ER ON ESC AND OXIDE RESIDUES ON CHAMBER WALL',prev:'Vacuum Chamber Process Residue:',next:'Vacuum Chamber Components:',geometrySHA:'66e776a3e2509c36d9e699235009fa784138f1f33ee69e1c12189b07c4735657',indices:[18,19],target:'ESC 上的 ER（原文開頭缺漏）及腔室壁的氧化物殘留物。'}],
 [25,{source:'RECOMMEND: PERFORM A ROUND OF 2-3 PM’S ON SAME TOOL TO',prev:'NOTE: INITIAL CLEAN MAY REQUIRE THE USE OF ADDITIONAL PRODUCTS TO EFFECTIVLY CLEAN CHAMBER BACK TO BARE METAL',next:'*Scotch-Brite™ is a trademark of 3M',geometrySHA:'dd429ce1564e4f733298a03d0abdaef7795251c175288054d4104b982a209c40',indices:[98],target:'建議在同一台機台進行一輪 2-3 次預防保養（原文後續缺漏）。'}]
]);
export function readRetainedIncompletePrintedSource(source,lines,context={}){
 try{
  if(!Array.from(roles.values()).some(r=>r.source===source))return null;
  const section=context.nativeSectionRef,doc=context.nativeDocumentRef,units=section?.units;
  if(context.documentDigest!==edition||doc?.fileDigest!==edition||doc.sections?.[0]!==section||context.sourcePage!==1||section?.p!==1||!Array.isArray(lines)||lines.length!==27||units?.length!==27||units.some((u,i)=>u.orig!==lines[i]||u.text!==lines[i]))return null;
  const ordinal=Number.isSafeInteger(context.sourceOrdinal)?context.sourceOrdinal:lines.indexOf(source),role=roles.get(ordinal);
  if(!role||source!==role.source||lines[ordinal]!==source||lines[ordinal-1]!==role.prev||lines[ordinal+1]!==role.next||lines.filter(t=>t===source).length!==1)return null;
  const owner=nativeItemOwnershipForPage(section)?.rows[ordinal];
  if(owner?.sourceSHA!==sha(source)||owner.role!=='native-extraction-source-items-only'||owner.geometrySHA!==role.geometrySHA||JSON.stringify(owner.indices)!==JSON.stringify(role.indices))return null;
  return role.target;
 }catch{return null;}
}
