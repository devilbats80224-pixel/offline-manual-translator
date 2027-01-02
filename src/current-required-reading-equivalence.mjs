import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {conditionScreen} from './whole-source-operational-screen.mjs';
import {normalizeOptionalCurrentPrintedVariants} from './required-chamber-terminology.mjs';
const visualNorm=x=>String(x??'').normalize('NFC').replace(/\s+/gu,'');
// Current wording is allowed to retain the original standard chemical
// abbreviation IPA in otherwise complete Traditional Chinese. A preferred
// expansion for new translations is not proof that an accepted frame is
// wrong. Only the exact abbreviation/expansion may be equivalent; all other
// differences still require their own source evidence.
const ipaSource=s=>typeof s==='string'&&/\bIPA\b/u.test(s)&&!/\bIPA\s+(?:SE|series)\b/iu.test(s)&&/\b(?:wip(?:e|es|er|ers|ing|ed)|dampen(?:ed|ing)?|moisten(?:ed|ing)?|saturat(?:e|ed|ing)|scrub(?:bing)?|solvent|rinse|clean(?:ing|ed)?|alcohol|DI water)\b|\b100\s*%\s*IPA\b/iu.test(s);
const diIpaMix=s=>typeof s==='string'&&/(?<![A-Za-z0-9_./-])DI\s*\/\s*IPA(?![A-Za-z0-9_./-])/u.test(s);
const ipaTarget=(s,source)=>typeof s==='string'&&(/(?:異丙醇|異丙基醇|2-丙醇|(?<![A-Za-z0-9_./-])IPA(?![A-Za-z0-9_./-]))/u.test(s)||diIpaMix(source)&&diIpaMix(s));
export function currentRequiredReadingEquivalent(source,target,projected,terms=null){
 if(typeof source!=='string'||typeof target!=='string'||typeof projected!=='string')return false;
 const ipa=ipaSource(source);if(ipa&&!ipaTarget(target,source))return false;
 if(visualNorm(target)===visualNorm(projected))return true;
 const optional=normalizeOptionalCurrentPrintedVariants(source,target,terms);
 if(visualNorm(optional)===visualNorm(projected)&&printedNumericInvariant(source,target).exact&&conditionScreen(source,target))return true;
 if(!ipa||[terms?.userKeys,terms?.conflicts].some(set=>set instanceof Set&&[...set].some(k=>typeof k==='string'&&/\bIPA\b|isopropyl alcohol/iu.test(k))))return false;
 return /\p{Script=Han}/u.test(target)&&/異丙醇（IPA）/u.test(projected)&&visualNorm(projected.replace(/異丙醇（IPA）/gu,'IPA'))===visualNorm(optional)&&printedNumericInvariant(source,target).exact&&conditionScreen(source,target);
}
