// Closed source rule independently checked against a result caption.
// This reports a condition after rinsing and never introduces an extra step.
const tidy=s=>s.trim().replace(/\s+/gu,' ');
export function readVerifiedRinseOutcome(source){
 const match=tidy(source).match(/^(?:fig(?:ure)?\.? (\d{1,4}[a-z]?)\s*:\s*)?(UltraSOLV®? Sponge) free of deposition after rinse in DI water\.?$/iu);
 if(!match)return null;
 const prefix=(match[1]?'圖 '+match[1]+'：':'')+'用去離子水沖洗後，無塵清潔海綿（'+match[2]+'）';
 return [prefix+'已無沉積物。',prefix+'的沉積物已去除。'];
}
export function equivalentVerifiedRinseOutcome(source,a,b){
 const pair=readVerifiedRinseOutcome(source);
 return Array.isArray(pair)&&[a,b].every(t=>typeof t==='string'&&pair.includes(tidy(t)));
}
