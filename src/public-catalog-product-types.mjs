import {boundedSourceSHA256} from './bounded-source-sha.mjs';
const material={'diamond':'鑽石','silicon carbide':'碳化矽','aluminum oxide':'氧化鋁'};
const chamberScope='vacuum-chamber-cleaning';
// Accept only the public manufacturer product row's complete, bounded,
// literal description. No SKU suffix inference or generic HTML scraping.
export function readTypedCatalogueProduct(description){
 if(typeof description!=='string'||description.length>4096)return null;
 const raw=description.trim(), sourceSHA=boundedSourceSHA256(raw);
 if(!sourceSHA)return null;
 // Wordpress may emit entity/paragraph formatting. Do not execute HTML or
 // allow arbitrary tags, URL, instruction, or hidden content.
 const h=raw.replace(/&reg;|&#174;|&#xAE;/giu,'®').replace(/&trade;|&#8482;|&#x2122;/giu,'™').replace(/\r?\n/gu,' ');
 if(/<(?!\/?p\s*>|br\s*\/?\s*>)/iu.test(h))return null;
 const lines=h.replace(/<br\s*\/?\s*>|<\/p\s*>/giu,'\n').replace(/<p\s*>/giu,'').split('\n').map(x=>x.trim().replace(/\s+/gu,' ')).filter(Boolean);
 if(lines.length===1){
  const disc=lines[0].match(/^(\d{2,4}) (Diamond|Silicon Carbide|Aluminum Oxide) Grit ScrubDISK[®™]?$/iu);
  if(disc){const grit=Number(disc[1]),m=disc[2].toLowerCase();if(grit<10||grit>9999)return null;return {kind:'DISK',scope:'abrasive-disc',grit,material:m,zh:grit+' Grit '+material[m]+'研磨盤',sourceSHA,sourceEvidence:raw};}
 }
 const kit=lines[0]?.match(/^Scrub(DISK|PAD)[®™]? Maintenance Kit$/iu);
 if(!kit||lines.length<3||lines.length>24)return null;
 const family=kit[1].toUpperCase(),kitZh=family==='DISK'?'研磨盤保養套組':'研磨墊保養套組';
 const chamber=lines.at(-1)==='Material: Vacuum Chamber Cleaning Kit';
 let disks=0;const ids=new Set();
 for(const line of lines.slice(1,chamber?-1:undefined)){
  const part=line.match(/^\(([1-9]\d{0,2})\) ([A-Z]{1,5}\d[A-Z0-9]*(?:-[A-Z0-9]+)*)\s*\|\s*(.+)$/u);
  if(!part||ids.has(part[2]))return null;ids.add(part[2]);
  const value=part[3];
  const abrasive=value.match(/^\d{2,4} (?:Diamond|Silicon Carbide|Aluminum Oxide) Grit Scrub(DISK|PAD)[®™]?$/iu);
  if(abrasive){if(abrasive[1].toUpperCase()!==family)return null;disks++;}
  else if(!/^(?:Firm Handle ErgoSCRUB[®™]?|UltraSOLV[®™]? Sponge|MiraWIPE[®™]? Wiper(?: \([1-9]\d{0,3} Wipers\))?)$/iu.test(value))return null;
 }
 return disks>=2?{kind:'KIT',family,scope:chamber?chamberScope:'scrub'+family.toLowerCase()+'-maintenance',zh:chamber?'真空腔室清潔'+kitZh:kitZh,sourceSHA,sourceEvidence:raw}:null;
}
export function typedCatalogueProductCurrent(record){
 if(!record||!['KIT','DISK'].includes(record.kind)||!Number.isSafeInteger(record.productId)||record.productId<1||record.sourceRecordSHA!==boundedSourceSHA256(JSON.stringify([record.sku,record.source,record.productId,record.sourceSHA])))return null;
 const parsed=readTypedCatalogueProduct(record.sourceEvidence);
 if(!parsed||Object.keys(parsed).some(k=>parsed[k]!==record[k]&&!(k==='zh'&&parsed.kind==='DISK'&&record.zh===parsed.grit+' 號'+material[parsed.material]+'研磨盤'))||record.kind==='KIT'&&(record.grit!==undefined||record.material!==undefined))return null;
 return {...parsed,productId:record.productId,sourceRecordSHA:record.sourceRecordSHA};
}
