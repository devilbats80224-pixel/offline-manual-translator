// Shared exact measured package role for the body/cache and native writer.
// The printed count, complete SKU, inch length and inner pack stay literal.
// Match the whole line, never infer a product from the SKU or a conflicting
// catalogue. Keep the single approved Taiwan role for each named family.
export function readMeasuredConsumablePack(source){
 const m=typeof source==='string'&&source.trim().match(/^([•●]\s*\(\d{1,4}\)\s+)([A-Z]{2,8}\d[A-Z0-9]*(?:-[A-Z0-9]+){1,3})\s+(?:(\d{1,3}(?:\.\d{1,3})?\s*["”″])\s+)?(MiraWIPEs?|MiraSWABs?)([®™]?)(?:\s+(Wipers?|Swabs?))?(\s+\(\d{1,4}pc\))$/iu);
 if(!m)return null;
 const [,prefix,sku,length,brand,mark,role,pack]=m,isWipe=/^mirawipe/iu.test(brand);
 if(role&&isWipe!==/^wiper/iu.test(role)||isWipe&&length)return null;
 return prefix+sku+(length?' '+length:'')+' '+(isWipe?'高纖無塵布':'超細纖維無塵清潔棉棒')+'（'+brand+mark+'）'+pack;
}

// A counted item followed by an explicit second named total is different
// from a generic "(N swabs)" unit. Both names are source literal slots.
// Never multiply the inner printed count by the outer count.
export function readRepeatedPrintedConsumablePack(source){
 const m=typeof source==='string'&&source.trim().match(/^((?:[•●]\s*)?\(\d{1,4}\)\s+)([A-Z][A-Z0-9-]*\d[A-Z0-9-]*)\s+(Mira(?:WIPEs?|SWABs?)[®™]?)\s+\((\d{1,4})\s+(Mira(?:WIPEs?|SWABs?)[®™]?)\)$/iu);
 if(!m||m[3]!==m[5])return null;
 const [,prefix,sku,brand,total]=m,wipe=/^MiraWIPE/iu.test(brand),role=wipe?'高纖無塵布':'超細纖維無塵清潔棉棒',unit=wipe?'片':'支';
 const lead=prefix+sku+' ',tail='（'+total+' '+unit+' '+brand+'）';
 return {brand,full:lead+role+'（'+brand+'）'+tail,tagged:lead+brand+' '+role+tail};
}
export function repeatedPrintedConsumablePackConflict(source,target){
 if(typeof source!=='string'||typeof target!=='string')return false;
 const entries=source.trim().split(/\s+(?=[•●]\s*\()/u),packs=entries.map(readRepeatedPrintedConsumablePack),known=packs.filter(Boolean);
 if(!known.length)return false;
 const pieces=target.trim().split(/\s+(?=[•●]\s*\()/u);
 if(pieces.length!==entries.length||packs.some((p,i)=>p&&pieces[i]!==p.full&&pieces[i]!==p.tagged))return true;
 for(const brand of new Set(known.map(p=>p.brand))){
  const hits=text=>Array.from(text.matchAll(/(?<![A-Za-z0-9-])Mira(?:WIPEs?|SWABs?)[®™]?(?![A-Za-z0-9®™-])/giu)).filter(x=>x[0]===brand).length;
  if(hits(source)!==hits(target))return true;
 }
 return false;
}

// The large measured wiper is a closed complete BOM, not a generic material
// synonym. Both previously recognized printed forms share exact source-owned
// count, SKU, trademark, and dimensions; retain their old rendering order.
export function readMeasuredLargeWiperPack(source){
 if(typeof source!=='string')return null;
 const t=source.trim().replace(/\s+/gu,' ');
 const plain=t.match(/^([1-9]\d{0,3}[x×]) ((?:HT|FT|PT)\d{1,8}[A-Z0-9]{0,8}(?:-[A-Z0-9]{1,8}){1,3}) Large (MiraWIPE[®™]?) Wiper (\([1-9]\d{0,2}[”″"]x[1-9]\d{0,2}[”″"]\))$/iu);
 if(plain)return plain[1]+' '+plain[2]+' 大型 '+plain[3]+' 高纖無塵布 '+plain[4];
 const bullet=t.match(/^• ((?:\(\d+\)|\d+x)) ((?:HT|FT|PT)[0-9]+[A-Z0-9-]*) Large (MiraWIPE[®™]?) Wiper (\(\d+[”″"]x\d+[”″"]\))$/iu);
 return bullet?'• '+bullet[1]+' '+bullet[2]+' '+bullet[3]+' 大尺寸高纖無塵布 '+bullet[4]:null;
}

// A package count is not a physical measured compound unit. Recognize
// "N/pk" only within the complete, measured wiper + solvent BOM; its
// exact Traditional Chinese counterpart uses N/包. An isolated unknown
// abbreviation remains unresolved in the ordinary numerical guard.
export function readMeasuredWipersAndSolvent(t){
 const m=t.match(/^([1-9]\d{0,3}(?:\.\d{1,3})?) packs? of ([1-9]\d{0,2}(?:\.\d{1,3})?[”″"])\s*([x×])\s*([1-9]\d{0,2}(?:\.\d{1,3})?[”″"]) wipers? \(([1-9]\d{0,3})\/pk\),\s*([1-9]\d{0,3}(?:\.\d{1,3})?) (?:liters?|litres?) of solvent$/iu);
 return m?m[1]+' 包 '+m[2]+' '+m[3]+' '+m[4]+' 擦拭布（'+m[5]+'/包）， '+m[6]+' 公升溶劑':null;
}

export function measuredWiperInnerPackCount(text){
 if(typeof text!=='string'||text.length>420)return null;
 const t=text.normalize('NFKC');
 const target=/^[1-9]\d{0,3}(?:\.\d{1,3})? 包 [1-9]\d{0,2}(?:\.\d{1,3})?[”″"]\s*[x×]\s*[1-9]\d{0,2}(?:\.\d{1,3})?[”″"] 擦拭布\s*\([1-9]\d{0,3}\/包\),\s*[1-9]\d{0,3}(?:\.\d{1,3})? 公升溶劑$/u;
 if(readMeasuredWipersAndSolvent(t)===null&&!target.test(t))return null;
 const m=/\(([1-9]\d{0,3})\/(?:pk|包)\)/iu.exec(t);
 return m&&t===text?{index:m.index+1,end:m.index+m[0].length-1}:null;
}
