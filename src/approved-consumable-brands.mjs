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
