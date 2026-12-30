// Reviewed strict-native group admission may consume the actual complete
// source graph. An ordinary page's source-derived reading/visual archive
// does not require that native graph. This planner never hydrates anything:
// unknown/partial whole-source groups are deferred without blocking other
// page work, and only a genuine explicit all-native request revisits them.
export function planOrdinaryReviewedGroupSource({doc,knownPages,prepared,deferred,explicitNativeAll=false}={}){
 try{
  const sections=doc?.sections;if(!Array.isArray(sections)||!(knownPages instanceof Set)||!(deferred instanceof Set))return null;
  const lazy=doc.lazyNativeGeometry===true,hydrated=p=>!lazy||doc.nativePageHydrated?.(p)===true;
  const wholeReady=sections.every(s=>s?.p&&hydrated(s.p));
  const validPage=p=>Number.isSafeInteger(p)&&p>=1&&p<=sections.length&&sections[p-1]?.p===p&&knownPages.has(p);
  const canPrepareNativeGroup=p=>validPage(p)&&wholeReady&&hydrated(p);
  const deferWholeSource=p=>validPage(p)&&hydrated(p)&&!wholeReady;
  const retry=explicitNativeAll&&wholeReady&&prepared instanceof Set?[...deferred].filter(p=>prepared.has(p)&&canPrepareNativeGroup(p)):[];
  const next=retry.length?new Set([...prepared].filter(p=>!retry.includes(p))):prepared;
  return Object.freeze({wholeReady,canPrepareNativeGroup,deferWholeSource,prepared:next});
 }catch{return null;}
}
