import {cleaningTool} from './supply-labels.mjs';

// Full manufacturer part numbers verified against catalogues and supplier manuals.
// Entries include the packaging suffix; the value never invents a pack count.
const foamtec=new Map([
 ['ht4536d','360 Grit Diamond ScrubPAD®'],
 ['ht4536d-10-1','360 Grit Diamond ScrubPAD®'],
 ['ht4536dw-1','360 Grit Diamond ScrubBELT®'],
 ['ht4754','UltraSOLV® Sponge'],
 ['ftpen-1','ScrubWRIGHT® Pen'],
 ['ht5790s-25','MiraWIPE®'],
 ['ht5790s-5','MiraWIPE®'],
 ['ht1511fc-5','MiraSWABS®'],
 ['ht9423','CushionPAD®'],
]);
// These functions supplement names, without importing another chamber's procedure.
const catalogRoles=new Map([
 ['ftpen-1','手握的筆身，用來裝研磨帶。'],
 ['ht4536dw-1','套在筆身上的可更換耗材；刷洗時由研磨帶接觸零件。'],
 ['ht4754','用於擦拭、接住研磨墊帶來的沉積物。同一次保養可依原文沖洗後繼續用，不代表可留到下一次。'],
]);
export const bundledConsumableGuide=Object.freeze([...foamtec].map(([sku,product])=>[sku.toUpperCase(),cleaningTool(product)+(catalogRoles.has(sku)?'。'+catalogRoles.get(sku):'')]));
// Find an explicitly printed full SKU immediately followed by a known product
// family. Never infer from a prefix, vendor mention, or neighbouring sentence.
const pair=/(?<![A-Za-z0-9-])([A-Z]{2,8}[-_]?\d[A-Z0-9-]{0,20})[\t ]+((?:\d+ Grit )?Diamond Scrub(?:PAD|BELT)[®™]?|ScrubWRIGHT[®™]?\s+Pen|UltraSOLV[®™]?\s+(?:Sponge|Swabs?|Foam Wipers?|Wipers?)|MiraWIPE(?:S)?[®™]?|MiraSWAB(?:S)?[®™]?|CushionPAD[®™]?)(?![A-Za-z0-9-])/giu;
const ids=/(?<![A-Za-z0-9-])[A-Z]{2,8}[-_]?\d[A-Z0-9-]{0,20}(?![A-Za-z0-9-])/giu;
const canonical=s=>s.toLowerCase().replace(/[®™]/gu,'').replace(/^\d+\s+grit\s+/u,'').replace(/(?:swabs|wipers|wipes)$/u,x=>x.slice(0,-1)).replace(/\s+/gu,' ');
const gritOf=x=>x.match(/^(\d+)\s+grit\b/iu)?.[1];
export function deriveConsumableTerms(sections){
 const known=new Map(),conflicts=new Set(),seen=new Set();
 const publisher=sections.slice(0,3).some(page=>page.units.some(x=>/\b(?:foamtecintlwcc\.com|foamtec international)\b/iu.test(x.text)));
 for(const section of sections){
  for(const item of section.units){
   if(publisher)for(const id of item.text.matchAll(ids))seen.add(id[0].toLowerCase());
   for(const [,sku0,product] of item.text.matchAll(pair)){
    const sku=sku0.toUpperCase(),key=sku.toLowerCase();
    const family=canonical(product),grit=gritOf(product);
    if(conflicts.has(key))continue;
    const last=known.get(key);
    if(last&&(last.family!==family||last.grit&&grit&&last.grit!==grit)){
      known.delete(key);conflicts.add(key);continue;
    }
    const label=cleaningTool(product);
    if(label&&(!last||!last.grit&&grit))known.set(key,{family,grit,display:label+'（'+sku+'）'});
   }
  }
 }
 if(publisher)for(const [key,verified] of foamtec){
  if(!seen.has(key)||conflicts.has(key))continue;
  const present=known.get(key);
  if(present&&(present.family!==canonical(verified)||present.grit&&gritOf(verified)&&present.grit!==gritOf(verified))){
   known.delete(key);conflicts.add(key);continue;
  }
  const label=cleaningTool(verified);if(label)known.set(key,{family:canonical(verified),grit:gritOf(verified),display:label+'（'+key.toUpperCase()+'）'});
 }
 const terms=new Map([...known].map(([key,v])=>[key,v.display]));
 Object.defineProperty(terms,'conflicts',{value:conflicts});
 Object.defineProperty(terms,'identityBySku',{value:new Map(known)});
 return terms;
}

export function catalogConflict(source,terms){
 const hit=[...source.matchAll(ids)].find(m=>terms?.conflicts?.has(m[0].toLowerCase()));
 return hit?.[0].toUpperCase()??null;
}
