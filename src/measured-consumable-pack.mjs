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
