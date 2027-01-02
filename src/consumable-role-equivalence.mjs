// Independent positive shapes for already corroborated product families.
// These rules compare identity, not displayed spelling; the chosen source
// row renderer still owns the exact printed brand, quantity and SKU.
const reviewedRoles=new Map([
 ['cushionpad',/^CushionPAD[®™]?\s+(?:緩衝墊|泡棉防護墊)$/iu],
 ['diamond scrubpad',/^(\d+)(?:\s*號|\s+Grit\s+)鑽石研磨墊$/u],
 ['diamond scrubbelt',/^(\d+)(?:\s*號|\s+Grit\s+)鑽石研磨帶$/u],
 ['scrubwright pen',/^ScrubWRIGHT[®™]?\s+(?:研磨筆身|研磨筆)$/iu],
 ['ultrasolv sponge',/^UltraSOLV[®™]?\s+(?:海綿墊|無塵清潔海綿)$/iu],
 ['ultrasolv swab',/^UltraSOLV[®™]?\s+(?:清潔拭子|無塵泡棉清潔棉棒)$/iu],
 ['miraswab',/^MiraSWABS?[®™]?\s+(?:清潔拭子|超細纖維無塵清潔棉棒)$/iu],
 ['mirawipe',/^MiraWIPES?[®™]?\s+(?:無塵擦拭布|高纖無塵布)$/iu],
 ['ultrasolv wiper',/^UltraSOLV[®™]?\s+(?:擦拭布|無塵擦拭布|無塵泡棉擦拭片)$/iu],
]);
export function equivalentVerifiedConsumableRole(key,catalogue,catalogueValue,reviewedValue){
 const source=catalogue?.identityBySku?.get(key);
 if(!source||source.display!==catalogueValue||catalogue.conflicts?.has(key)||typeof reviewedValue!=='string')return false;
 const match=reviewedRoles.get(source.family)?.exec(reviewedValue);
 return Boolean(match&&(!match[1]||source.grit===match[1]));
}
