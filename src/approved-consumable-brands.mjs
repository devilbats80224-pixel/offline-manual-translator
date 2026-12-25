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

export function acceptsApprovedBrandText(source,candidate) {
 const list=verifiedConsumableMaterialList(source);
 if(list)return candidate===list.full;
 const expected=scan(source);
 if(!expected.length)return true;
 if(typeof candidate!=='string')return false;
 const actual=scan(candidate).map(x=>x.spelling);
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
// The name here is a printed literal, not a catalog spelling to normalize.
export function verifiedConsumableMaterialList(source){
 const match=source?.trim().match(/^(Scotch[-‑– ]?Brite[®™]?),\s*DI water,\s*wipers(?:,)?\s+and\s+IPA$/iu);
 if(match){
  const brand=match[1];
  return {full:brand+' 清潔用品、去離子水、擦拭布、異丙醇（IPA）',
          compact:brand+'、去離子水、擦拭布、IPA'};
 }
 const branded=source?.trim().match(/^(Foamtec) products,\s*DI water,\s*(MiraWIPES?[®™]?)\s*,?\s+and\s+IPA$/iu);
 if(!branded)return null;
 const material=branded[1]+' 產品、去離子水、'+branded[2]+' 高纖無塵布、';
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
 return (figure?'圖 '+figure+' 顯示':'下圖顯示')+'，相較於廠內標準擦拭布，'+maker+' '+(sku?sku+' ':'')+first+'能從'+(equipment?' '+equipment+' 製程 Chamber ':'關鍵表面')+'去除更多沉積物。因此，使用 '+second+(ipa?' 搭配 '+ipa.trim():'')+' 進行最終擦拭，是保養中最關鍵的步驟。';
}
const figureIds=String.raw`\d+[a-z]?(?:\s*(?:,\s*(?:&|and)|&|and|,|[-–])\s*\d+[a-z]?)*`;
const follow=new RegExp('^(.+?)\\s+\\(\\s*(?:see|refer to)\\s+fig(?:ure)?s?\\.?\\s+('+figureIds+')\\s*\\)[.!]?$','iu');
const caption=new RegExp('^Fig(?:ure)?s?\\.?\\s+('+figureIds+')\\s*:\\s*(.+)$','iu');
const formatFigures=ids=>ids.replace(/\s*(?:,\s*(?:&|and)|&|and|,)\s*/giu,'、').replace(/\s*[-–]\s*/gu,'～');
// Only known complete source-role grammars participate in this predicate.
// Nested count labels, trademark/legal/URL rows, standalone model IDs and
// ordinary unrelated sponge text must not inherit a cloth role.
export function miraWipeMaterialRoleConflict(source,candidate){
 if(typeof source!=='string'||typeof candidate!=='string')return false;
 const raw=source.trim(),address=raw.match(follow);
 const compare=miraWipeComparison(address?address[1]:raw);
 if(compare){
  const assemble=text=>address?text.replace(/[。.]$/u,'')+'（見圖 '+formatFigures(address[2])+'）。':text;
  return !clothReadings(compare.wipe).some(first=>clothReadings(compare.finalWipe).some(second=>
   candidate===assemble(miraWipeComparisonText(compare,first,second))));
 }
 const entry=raw.match(caption),body=entry?entry[2]:raw;
 const mixed=body.match(/^(MiraWIPE[®™]?) w\/string cleaning\. Same technique using (Linear) (MiraWIPE[®™]?) sponge\.?$/iu);
 if(!mixed)return false;
 const prefix=entry?'圖 '+formatFigures(entry[1])+'：':'';
 return !clothReadings(mixed[1]).some(first=>candidate===prefix+'使用帶繩的 '+first+'清潔，技術與使用 '+mixed[2]+' '+mixed[3]+' 條形清潔海綿相同。');
}
