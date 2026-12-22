import {compactPdfHeading,readCleaningCaption,readSupplyLabel} from './supply-labels.mjs';

const normalize=s=>typeof s==='string'?s.normalize('NFC').trim().replace(/\s+/gu,' '):'';
const material=/^(?<bullet>[•●])\s*(?<count>\(\d{1,4}\))\s+(?<sku>[A-Z]{2,8}\d[A-Z0-9]*(?:-[A-Z0-9]+){1,3})\s+(?:(?<length>\d{1,3}(?:\.\d{1,3})?\s*["”″])\s+)?(?:MiraWIPEs?|MiraSWABs?)[®™]?(?:\s+(?:Wipers?|Swabs?))?\s+(?<pack>\(\d{1,4}pc\))$/iu;
const foam=/^(?<bullet>[•●])\s*(?<count>\(\d{1,4}\))\s+(?<sku>[A-Z]{2,8}\d[A-Z0-9]*(?:-[A-Z0-9]+){1,3})\s+(?<length>\d{1,3}(?:\.\d{1,3})?\s*["”″])\s+UltraSOLV[®™]? Swabs?(?<angled> with angle)?$/iu;
const figure=/^fig(?:ure)?\.?\s+(?<number>\d{1,3}[a-z]?)\s*:\s*(?<body>.+)$/iu;
const damp=/^(?:lightly )?dampened (?<grit>\d{1,4}) grit diamond ScrubPAD[®™]?\.?$/iu;
const bath=/^(?:(?<grit>\d{1,4}) grit )?diamond ScrubPAD[®™]? (?:&|and) (?:UltraSOLV[®™]? )?sponge in (?<volume>\d{1,4}(?:\.\d{1,3})?)\s*(?:-\s*)?liters? DI water\.?$/iu;

// Closed source grammar only. Validate the complete canonical output, not
// substrings matching a required SKU, part quantity or measurement.
export function readScopedNativePlan({kind,source,localized}={}){
 const original=normalize(source),target=normalize(localized);
 if(!original||original.length>300||!target||target.length>96)return null;
 if(kind==='material'){
  const row=material.exec(original)?.groups??foam.exec(original)?.groups;
  const canonical=row&&readSupplyLabel(original);
  const compact=canonical&&normalize(compactPdfHeading(original,canonical));
  const angleCompact=row?.angled&&canonical?.replace(/（UltraSOLV[®™]? Swabs?，斜角型）$/iu,'（斜角型）');
  if(!canonical||![canonical,compact,angleCompact].includes(target))return null;
  return {kind,original,target,literals:{count:row.count,sku:row.sku,length:row.length??null,
   pack:row.pack??null,angled:Boolean(row.angled)}};
 }
 if(kind!=='caption')return null;
 const cap=figure.exec(original)?.groups;
 if(!cap)return null;
 const exact=damp.exec(cap.body)?.groups??bath.exec(cap.body)?.groups;
 const reading=exact&&readCleaningCaption(cap.body);
 if(!reading||target!=='圖 '+cap.number+'：'+reading)return null;
 return {kind,original,target,literals:{figure:cap.number,grit:exact.grit??null,
  volume:exact.volume??null,unit:exact.volume?'liter':null,liquid:exact.volume?'DI water':null}};
}

export function scopedNativeApprovedReading(source,{compact=false}={}){
 const original=normalize(source);
 const item=material.exec(original)?.groups??foam.exec(original)?.groups;
 if(item){
  const canonical=readSupplyLabel(original);
  if(!canonical)return null;
  const localized=compact?(item.angled?canonical.replace(/（UltraSOLV[®™]? Swabs?，斜角型）$/iu,'（斜角型）')
   :compactPdfHeading(original,canonical)??canonical):canonical;
  return readScopedNativePlan({kind:'material',source:original,localized});
 }
 const cap=figure.exec(original)?.groups,body=cap&&readCleaningCaption(cap.body);
 return body?readScopedNativePlan({kind:'caption',source:original,localized:'圖 '+cap.number+'：'+body}):null;
}

// Old publisher-reviewed readbacks named these two material families with
// shorter bilingual labels. A receipt already verified against its exact
// source may migrate only if every non-label token and role still matches.
export function refreshReviewedScopedMaterial(source,reading){
 const original=normalize(source),row=material.exec(original)?.groups??foam.exec(original)?.groups;
 if(!row)return reading;
 if(readScopedNativePlan({kind:'material',source:original,localized:reading}))return reading;
 const sameFamily=original.match(/\b(MiraWIPEs?|MiraSWABs?)[®™]?(?=\s)/iu)?.[1];
 const label=sameFamily&&(/MiraWIPE/iu.test(sameFamily)?'擦拭布':'擦拭棒');
 const legacy=label&&!row.length&&row.pack&&normalize(reading).match(
  /^([•●])\s*(\(\d{1,4}\)) ([A-Z]{2,8}\d[A-Z0-9]*(?:-[A-Z0-9]+){1,3}) (MiraWIPEs?|MiraSWABs?)[®™]? (擦拭布|擦拭棒) (\(\d{1,4}pc\))$/iu);
 if(!legacy||legacy[1]!==row.bullet||legacy[2]!==row.count||legacy[3]!==row.sku||
    legacy[4].toLowerCase().replace(/s$/u,'')!==sameFamily.toLowerCase().replace(/s$/u,'')||
    legacy[5]!==label||legacy[6]!==row.pack)return null;
 return scopedNativeApprovedReading(original)?.target??null;
}
