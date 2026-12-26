// Common exact operational polarity, direction, conditions and printed brand-order
// checks for independently scoped whole-source readings. No authority or provider.
import {approvedBrandTerm} from './approved-consumable-brands.mjs';
const conditions=[
 [/\bbefore\b/giu,/(?:之前|以前|前)/gu],
 [/\bafter\b/giu,/(?:之後|以後|後)/gu],
 [/\buntil\b/giu,/(?:直到|直至|為止|待|等到)/gu],
 [/\bunless\b/giu,/除非/gu],
 [/\bnot yet\b/giu,/(?:尚未|還未|仍未|還沒|還沒有)/gu],
 [/\bif\b/giu,/(?:如果|若|假如|倘若)/gu],
 [/\b(?:when|while)\b/giu,/(?:當|之時|時|期間|同時)/gu],
 [/\b(?:do\s+not|never|must\s+not|shall\s+not)\b/giu,/(?:不得|禁止|勿|切勿|不可|不應|不要|必須不)/gu],
];
// Explicit operational negation and direction roles: preserve polarity and
// order without treating ordinary material names (e.g. 不鏽鋼) as negation.
// A physically constrained object cannot fit into/through its aperture.
// This is a separate inability role, not an instruction or prohibition.
const physicalFitInability=/\b(?:stylus|probe|wafer|part|component) will not fit (?:into|in|through|within) (?:the|a|an) (?:feature|opening|aperture|slot|hole|recess|chamber)\b/giu;
const operationalPolarity=(s,zh)=>[...s.matchAll(zh?
 /(?:不得|禁止|切勿|勿|不可|不應|不要|不必|無需|無須|無法|不(?:清潔|擦拭|檢查|移動|轉動|安裝|拆除|使用|沖洗|乾燥))/gu:
 /\b(?:do\s+not|never|must\s+not|shall\s+not|should\s+not|need\s+not|no\s+need\s+to|not\s+able\s+to|cannot|can['’]t)\b/giu)].length;
const directionRoles=(s,zh)=>{
 const re=zh? /逆時針|順時針|向左|往左|向右|往右|向內|往內|向外|往外|向上|往上|向下|往下/gu:
 /\b(?:counter[ -]?clockwise|anti[ -]?clockwise|clockwise|(?:move|turn|slide|push|pull)\s+(?:to\s+the\s+)?(?:left|right)|inwards?|outwards?|upwards?|downwards?)\b/giu;
 return Array.from(s.matchAll(re),m=>{
 const x=m[0].toLowerCase();
 if(/逆時針|counter|anti/u.test(x))return 'ccw';if(/順時針|clockwise/u.test(x))return 'cw';
 if(/左|left/u.test(x))return 'left';if(/右|right/u.test(x))return 'right';
 if(/內|inward/u.test(x))return 'in';if(/外|outward/u.test(x))return 'out';
 if(/上|upward/u.test(x))return 'up';return 'down';
 });
};
export function conditionScreen(source,target){
 // Explicit inability is not a prohibition. Preserve the established
 // polarity count and require the corresponding inability wording only
 // when this exact English role is present; other sources retain old rules.
 const fit=[...source.matchAll(physicalFitInability)].length,inability=[...source.matchAll(/\bnot\s+able\s+to\b/giu)].length,aliases=inability+fit?[...target.matchAll(/未能|不能/gu)].length:0;
 if(fit&&[...target.matchAll(/(?:無法|未能|不能)[ \t]*(?:進入|穿過|放入|置入|裝入|嵌入)/gu)].length<fit)return false;
 if(inability+fit&&[...target.matchAll(/無法|未能|不能/gu)].length<inability+fit)return false;
 return operationalPolarity(source,false)+fit===operationalPolarity(target,true)+aliases&&JSON.stringify(directionRoles(source,false))===JSON.stringify(directionRoles(target,true))&&conditions.every(([en,zh])=>[...source.matchAll(en)].length<=[...target.matchAll(zh)].length)&&
 !(/\bbefore\b/iu.test(source)&&!/\bafter\b/iu.test(source)&&/之後|以後/u.test(target))&&
 !(/\bafter\b/iu.test(source)&&!/\bbefore\b/iu.test(source)&&/之前|以前/u.test(target));
}
export const exactBrandOrder=(source,target)=>{
 const tokens=t=>Array.from(t.matchAll(/(?<![A-Za-z0-9-])[A-Za-z][A-Za-z0-9-]{1,}[®™℠](?![A-Za-z0-9-])/gu),m=>{
  const printed=m[0],canonical=approvedBrandTerm(printed);
  // The independently reviewed alias table is the only authority here.
  // Match ASCII casing alone: marks, separators, unknown spellings, token
  // counts and occurrence order remain exactly as printed.
  return canonical&&canonical.toLowerCase()===printed.toLowerCase()?canonical:printed;
 });
 return JSON.stringify(tokens(source))===JSON.stringify(tokens(target));
};
