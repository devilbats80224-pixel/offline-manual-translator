import {publisherPrintedWarningBrandSource,publisherPrintedWarningBrandTarget} from './publisher-liquid-warning-relations.mjs';
import {repeatedPrintedConsumablePackConflict,readMeasuredLargeWiperPack} from './measured-consumable-pack.mjs';
// Reviewed consumable aliases, not a list of forbidden Chinese words.
// Preserve the brand's identity and the printed trademark mark.
const approved = [
 {alias:'Scotch[-‑– ]?Brite[®™]?', name:'Scotch-Brite'},
];

function scan(text) {
 return approved.flatMap(({alias,name})=>[...text.matchAll(new RegExp(
  '(?<![A-Za-z0-9-])(?:'+alias+')(?![A-Za-z0-9-])','giu'
 ))].map(hit=>({spelling:hit[0],canonical:name+(hit[0].match(/[®™]$/u)?.[0]??'')})));
}

export function approvedBrandTerm(source) {
 const [only,...rest]=scan(source);
 return only&&!rest.length&&only.spelling===source?only.canonical:null;
}

export function withApprovedBrandTerms(source, terms) {
 const matches=scan(source);
 if(!matches.length)return terms;
 const bound=new Map(terms);
 for(const {spelling,canonical} of matches) bound.set(spelling.toLowerCase(),canonical);
 return bound;
}

export function acceptsApprovedBrandText(source,candidate,context=null) {
 if(repeatedPrintedConsumablePackConflict(source,candidate)||miraWipeMaterialRoleConflict(source,candidate))return false;
 const list=verifiedConsumableMaterialList(source);
 if(list)return candidate===list.full;
 const printedWarning=publisherPrintedWarningBrandTarget(source,context);if(printedWarning!==null)return candidate===printedWarning;
 const expected=scan(source);
 if(!expected.length)return true;
 if(typeof candidate!=='string')return false;
 const actual=scan(candidate).map(x=>x.spelling);
 // A reviewed brand alias may itself be the exact trademark spelling as
 // printed by this publisher. Preserve it without requiring a different
 // hyphen or separator. This separate path requires the complete ordered
 // literal list, including the trademark marks; the old canonical path
 // remains unchanged for existing approved general terminology.
 if(!publisherPrintedWarningBrandSource(source)&&actual.length===expected.length&&expected.every((r,i)=>actual[i]===r.spelling))return true;
 for(const {canonical} of expected){
  const i=actual.indexOf(canonical);
  if(i===-1)return false;
  actual.splice(i,1);
 }
 return true;
}

export function readApprovedBrandText(source) {
 const list=verifiedConsumableMaterialList(source);
 if(list)return list.full;
 const t=source.trim(), standalone=approvedBrandTerm(t);
 if(standalone!==null)return standalone;
 const footer=t.match(/^(\*\s*)?(Scotch[-‑– ]?Brite[®™]?)\s+is a trademark of 3M[.]?$/iu);
 return footer?(footer[1]?'* ':'')+approvedBrandTerm(footer[2])+' 是 3M 的商標。':null;
}


// This specific list carries four independently recognized material roles.
// Printed consumable marks stay literal; the explicit supplier-product role
// uses the owner-approved company name, not a trademark/model rewrite.
export function verifiedConsumableMaterialList(source){
 const match=source?.trim().match(/^(Scotch[-‑– ]?Brite[®™]?),\s*DI water,\s*wipers(?:,)?\s+and\s+IPA$/iu);
 if(match){
  const brand=match[1];
  return {full:brand+' 清潔用品、去離子水、擦拭布、異丙醇（IPA）',
          compact:brand+'、去離子水、擦拭布、IPA'};
 }
 const branded=source?.trim().match(/^(Foamtec) products,\s*DI water,\s*(MiraWIPES?[®™]?)\s*,?\s+and\s+IPA$/iu);
 if(!branded)return null;
 const material='豐美國際產品、去離子水、'+branded[2]+' 高纖無塵布、';
 return {full:material+'異丙醇（IPA）',compact:material+'IPA'};
}

// Complete source grammar with two independently printed material roles.
// A count of retained brand spellings alone does not prove either role.
export function miraWipeComparison(source){
 if(typeof source!=='string')return null;
 const t=source.trim().replace(/\.$/u,'');
 const hit=t.match(/^(Figure below|Fig\.? (\d{1,3}[a-z]?)) shows how much more deposition the (Foamtec International) (?:(HT\d{4,8}[A-Z]{0,3}(?:-\d+)?) )?(MiraWIPE[®™]?) can remove from (a critical surface|the (Quantum(?:[®™]?\s+|[-–—])X[®™]?) process chamber) (?:as )?compared to the standard fab wiper, making the (MiraWIPE[®™]?) FINAL (IPA )?WIPE(?: PROCEDURE)? the most CRITICAL STEP of the PM procedure$/iu);
 if(!hit)return null;
 const [,,,maker,sku,wipe,,equipment,finalWipe,ipa]=hit;
 if(Boolean(equipment)!==Boolean(sku)||Boolean(hit[2])!==Boolean(equipment)||wipe.toLowerCase()!==finalWipe.toLowerCase())return null;
 return {figure:hit[2],maker,sku,wipe,equipment,finalWipe,ipa};
}
// The shared complete relation owns BOTH emitted wording and acceptance.
// The only permitted alternatives are explicit manufacturer-material
// synonyms and equivalent adjacent bilingual notation at the two slots.
// All other clauses, punctuation, identifiers, operation and figure
// addresses must be exactly the independently constructed role reading.
const clothRoles=['高纖無塵布','超細纖維無塵布','超細纖維無塵擦拭布','高纖維無塵布'];
function clothReadings(brand){
 return clothRoles.flatMap(role=>[brand+' '+role,role+'（'+brand+'）']);
}
const canonicalCloth=brand=>brand+' 高纖無塵布';
export function miraWipeComparisonText(relation,first=canonicalCloth(relation.wipe),second=canonicalCloth(relation.finalWipe)){
 const {figure,maker,sku,equipment,ipa}=relation;
 return (figure?'圖 '+figure+' 顯示':'下圖顯示')+'，相較於廠內標準擦拭布，'+maker+' '+(sku?sku+' ':'')+first+'能從'+(equipment?' '+equipment+' 製程 Chamber ':'關鍵表面')+'去除更多沉積物。因此，使用 '+second+(ipa?' 搭配 異丙醇（'+ipa.trim().toUpperCase()+'）':'')+' 進行最終擦拭，是保養中最關鍵的步驟。';
}
const figureIds=String.raw`\d+[a-z]?(?:\s*(?:,\s*(?:&|and)|&|and|,|[-–])\s*\d+[a-z]?)*`;
const follow=new RegExp('^(.+?)\\s+\\(\\s*(?:see|refer to)\\s+fig(?:ure)?s?\\.?\\s+('+figureIds+')\\s*\\)[.!]?$','iu');
const caption=new RegExp('^Fig(?:ure)?s?\\.?\\s+('+figureIds+')\\s*:\\s*(.+)$','iu');
const formatFigures=ids=>ids.replace(/\s*(?:,\s*(?:&|and)|&|and|,)\s*/giu,'、').replace(/\s*[-–]\s*/gu,'～');
// Bind an explicit printed material noun to its own trademark occurrence.
const wipeToken=/(?<![A-Za-z0-9-])MiraWIPES?[®™]?(?![A-Za-z0-9®™-])/giu;
const withoutURLs=s=>s.replace(/(?:https?:\/\/|www\.)\S+/giu,m=>' '.repeat(m.length));
const wipeOccurrences=s=>[...withoutURLs(s).matchAll(wipeToken)];
const attachedCloth=/^\s+(?:cloths?|wipers?)(?![A-Za-z0-9-])/iu;
const attachedSponge=/^\s+sponge(?:s)?(?![A-Za-z0-9-])/iu;
const linearBefore=/\bLinear\s+$/iu;
const anyMaterialBefore='(?:'+[...clothRoles,'條形清潔海綿','清潔海綿','海綿','擦拭布','抹布'].join('|')+')';
function materialAt(s,m){
 const before=s.slice(0,m.index),after=s.slice(m.index+m[0].length);
 const hit=after.match(new RegExp('^\\s*('+anyMaterialBefore+')','u'));
 const right=hit?.[1];
 if(hit&&new RegExp('^\\s*'+anyMaterialBefore,'u').test(after.slice(hit[0].length)))return null;
 const leftHit=before.match(new RegExp('('+anyMaterialBefore+')\\s*[（(]\\s*(?:Linear\\s+)?$','u'));
 const left=leftHit?.[1];
 if(leftHit&&/(?:非|不是|並非|不屬於)\s*$/u.test(before.slice(0,leftHit.index)))return null;
 const closing=/^\s*[）)]/u.test(after);
 if(left&&!closing||left&&right)return null;
 const role=right??(closing?left:undefined);
 // A directly attached negative applicability predicate is not an approved
 // material reading by itself. Hold this unresolved relation rather than
 // claiming the brand/cloth words prove a positive use instruction. A
 // separate later clause (after punctuation) is deliberately not inspected.
 const tail=right?after.slice(hit[0].length):closing?after.replace(/^\s*[）)]/u,''):after;
 if(/^(?:\s*[）)])?\s*(?:不適用|不宜使用|不應使用|不得使用|禁止使用|不可使用|不能使用|停止使用)/u.test(tail))return null;
 return {role,linear:linearBefore.test(before)};
}
// For a complete simple action sentence, prove the whole action and material
// relation rather than search for a role word in an arbitrary Chinese clause.
// This finite grammar does not claim to validate every other sentence meaning.
function simpleMiraWipeAction(source,target){
 const m=source.match(/^(?:(do not|never)\s+)?(use|remove)\s+(?:(?:an?|the)\s+)?(Linear\s+)?(MiraWIPES?[®™]?)\s+(cloths?|wipers?|sponges?)[.!]?$/iu);
 if(!m)return null;
 const [,neg,verb,line,brand,noun]=m;
 const sponge=/^sponges?$/iu.test(noun);
 if(Boolean(line)!==sponge)return false;
 const name=(line??'')+brand;
 const roles=sponge?['條形清潔海綿']:clothRoles;
 const labels=roles.flatMap(r=>[name+' '+r,r+'（'+name+'）']);
 const verbs=verb.toLowerCase()==='use'?['使用','用','採用','取用']:['移除','取下','拆下'];
 const polarity=neg?['請勿','勿','不得','不要','不可','禁止','切勿','絕不可']:['','請'];
 return polarity.some(p=>verbs.some(v=>labels.some(l=>[p+v+l,p+v+' '+l].some(x=>[x,x+'。',x+'！'].includes(target)))));
}
function attachedMiraWipeConflict(source,target){
 const direct=simpleMiraWipeAction(source,target);if(direct!==null)return !direct;
 const src=wipeOccurrences(source),dst=wipeOccurrences(target);
 // Unknown joined model suffixes with an explicit material noun are held,
 // not guessed to be a reviewed consumable.
 if(/(?<![A-Za-z0-9-])MiraWIPES?[®™]?[\p{Pd}_/][A-Za-z0-9_/-]+\s+(?:cloths?|wipers?|sponges?)\b/iu.test(withoutURLs(source)))return true;
 const roles=src.map(m=>{
  const before=source.slice(0,m.index),after=source.slice(m.index+m[0].length);
  if(attachedCloth.test(after))return linearBefore.test(before)?'ambiguous':'cloth';
  if(attachedSponge.test(after))return linearBefore.test(before)?'linear':/^(?:Fig(?:ure)?\.? \d+[a-z]?:\s*)?Linear MiraWIPE® sponge place on the inlet of the RPS, using air gun to blow the MiraWIPE® sponge to another end\.$/u.test(source)?'sponge':'ambiguous';
  return null;
 });
 if(!roles.some(Boolean))return false;
 if(roles.includes('ambiguous')||src.length!==dst.length||src.some((m,i)=>m[0]!==dst[i][0]))return true;
 return roles.some((role,i)=>{
  if(!role)return false;
  const value=materialAt(target,dst[i]);if(!value)return true;
  const srcPrefix=source.slice(0,src[i].index),dstPrefix=target.slice(0,dst[i].index);
  // Unrecognized direct prohibition of a material operation cannot be
  // certified by an unrelated negative word elsewhere in the target.
  if(/\b(?:do not|never)\s+[a-z]+\s+(?:(?:an?|the)\s+)?(?:Linear\s+)?$/iu.test(srcPrefix))return true;
  const enUse=srcPrefix.match(/(?:(do not|never)\s+)?\buse\s+(?:(?:an?|the)\s+)?(?:Linear\s+)?$/iu);
  if(enUse){
   const roleBefore=new RegExp(anyMaterialBefore+'\\s*[（(]\\s*(?:Linear\\s+)?$','u');
   const lead=dstPrefix.replace(roleBefore,'').replace(/Linear\s+$/iu,'');
   const zhNegative=/(?:請勿|勿|不得|不要|不可|禁止|切勿|絕不可)\s*(?:使用|用|採用|取用)\s*$/u.test(lead);
   if(Boolean(enUse[1])!==zhNegative)return true;
  }
  return role==='cloth'?value.linear||!clothRoles.includes(value.role):
   role==='linear'?!value.linear||value.role!=='條形清潔海綿':value.linear||!['清潔海綿','條形清潔海綿'].includes(value.role);
 });
}
// Only complete reviewed or explicit attached source-role grammars participate in this predicate.
// Nested count labels, trademark/legal/URL rows, standalone model IDs and
// ordinary unrelated sponge text must not inherit a cloth role.
export function miraWipeMaterialRoleConflict(source,candidate){
 if(typeof source!=='string'||typeof candidate!=='string')return false;
 const large=readMeasuredLargeWiperPack(source);if(large!==null)return candidate!==large;
 const raw=source.trim(),address=raw.match(follow);
 const compare=miraWipeComparison(address?address[1]:raw);
 if(compare){
  const assemble=text=>address?text.replace(/[。.]$/u,'')+'（見圖 '+formatFigures(address[2])+'）。':text;
  return !clothReadings(compare.wipe).some(first=>clothReadings(compare.finalWipe).some(second=>
   [compare.maker,'豐美國際'].some(maker=>{const reading=assemble(miraWipeComparisonText({...compare,maker},first,second)),chambers=compare.equipment?[reading,reading.replace(' 製程 Chamber ',' 製程腔室')]:[reading];return chambers.some(t=>candidate===t||!!compare.ipa&&(candidate===t.replace(' 搭配 異丙醇（IPA） ',' 搭配異丙醇（IPA） ')||candidate===t.replace(' 搭配 異丙醇（IPA） ',' 搭配 '+compare.ipa.trim()+' ')));})));
 }
 const entry=raw.match(caption),body=entry?entry[2]:raw;
 const mixed=body.match(/^(MiraWIPE[®™]?) w\/string cleaning\. Same technique using (Linear) (MiraWIPE[®™]?) sponge\.?$/iu);
 if(!mixed)return attachedMiraWipeConflict(raw,candidate);
 const prefix=entry?'圖 '+formatFigures(entry[1])+'：':'';
 return !clothReadings(mixed[1]).some(first=>candidate===prefix+'使用帶繩的 '+first+'清潔，技術與使用 '+mixed[2]+' '+mixed[3]+' 條形清潔海綿相同。');
}
