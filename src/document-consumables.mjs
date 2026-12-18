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
// A printed kit heading may establish that the space-separated ID in its
// instructions is one identifier, never a standalone SKU for each component.
const kitHeading=/^Products[ \t]+([A-Z]{2,8}\d[A-Z0-9]{0,12})-([A-Z]{2,8}\d[A-Z0-9]{0,12}):$/iu;
const reverseGrit=/^(?:[•*▪][ \t]*)?([A-Z]{2,8}\d[A-Z0-9-]{0,20}):[ \t]+(Diamond Scrub(?:PAD|BELT)[®™]?)[ \t]+(\d{2,4})[ \t]+Grit$/iu;
function partOfPrintedKit(source,index,token,kits){
 const starts=kits?.get(token.toLowerCase());
 if(!starts)return false;
 const prefix=source.slice(0,index).match(/(?<![A-Za-z0-9-])([A-Z]{2,8}\d[A-Z0-9]{0,12})[ \t]+$/iu)?.[1];
 return prefix!==undefined&&starts.has(prefix.toLowerCase());
}
export function deriveConsumableTerms(sections){
 const known=new Map(),conflicts=new Set(),seen=new Set(),kits=new Map(),reverseSpecs=new Map();
 for(const section of sections)for(const {text} of section.units){
  const kit=kitHeading.exec(text.trim());
  if(kit){const k=kit[2].toLowerCase(); if(!kits.has(k))kits.set(k,new Set());kits.get(k).add(kit[1].toLowerCase());}
  const spec=reverseGrit.exec(text.trim());
  if(spec){const k=spec[1].toLowerCase();if(!reverseSpecs.has(k))reverseSpecs.set(k,[]);
   reverseSpecs.get(k).push({family:canonical(spec[2]),grit:spec[3]});}
 }
 const publisher=sections.slice(0,3).some(page=>page.units.some(x=>/\b(?:foamtecintlwcc\.com|foamtec international)\b/iu.test(x.text)));
 for(const section of sections){
  for(const item of section.units){
   if(publisher)for(const id of item.text.matchAll(ids))seen.add(id[0].toLowerCase());
   for(const entry of item.text.matchAll(pair)){
    if(partOfPrintedKit(item.text,entry.index,entry[1],kits))continue;
    const [,sku0,product]=entry;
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
 // Supply a checkable explicit spec to the resolver without rewriting a
 // label to insert grit into prose where the source did not print it.
 for(const [key,specs] of reverseSpecs){
  const first=specs[0], previous=known.get(key);
  if(conflicts.has(key))continue;
  if(specs.some(s=>s.family!==first.family||s.grit!==first.grit)||
    previous&&(previous.family!==first.family||previous.grit&&previous.grit!==first.grit)){
   conflicts.add(key);known.delete(key);continue;
  }
  if(previous)known.set(key,{...previous,grit:first.grit});
 }
 const terms=new Map([...known].map(([key,v])=>[key,v.display]));
 Object.defineProperty(terms,'conflicts',{value:conflicts});
 Object.defineProperty(terms,'printedKitPrefixes',{value:kits});
 Object.defineProperty(terms,'identityBySku',{value:new Map(known)});
 return terms;
}

export function catalogConflict(source,terms){
 const hit=[...source.matchAll(ids)].find(m=>terms?.conflicts?.has(m[0].toLowerCase())&&!partOfPrintedKit(source,m.index,m[0],terms.printedKitPrefixes));
 return hit?.[0].toUpperCase()??null;
}
