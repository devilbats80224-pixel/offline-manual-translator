// Independently verified Taiwan technical term evidence. These are source
// facts, not a manual-specific translation cache or global synonym swap.
export const publicTaiwanTechnicalEvidence=Object.freeze([Object.freeze({
 en:'spin coating',zh:'旋轉塗佈',role:'thin-film-substrate-coating',
 sources:Object.freeze([
  'https://nckur.lib.ncku.edu.tw/handle/987654321/215915',
  'https://www2.nsysu.edu.tw/bems/%E8%AB%96%E6%96%87/%E9%AB%98%E6%B6%88%E5%85%89%E4%BF%82%E6%95%B8%E4%BD%8E%E5%B0%8E%E9%9B%BB%E5%BA%A6%E4%B9%8B%E8%96%84%E5%9E%8B%E5%8C%96%E9%AB%98%E9%81%AE%E5%85%89%E6%9D%90%E6%96%99%E9%96%8B%E7%99%BC.pdf#page=45',
  'https://tdr.lib.ntu.edu.tw/jspui/bitstream/123456789/7284/1/ntu-108-1.pdf#page=27'
 ])
})]);
const normalize=s=>typeof s==='string'?s.trim().replace(/ +/gu,' ').toLowerCase():'';
const currentThinFilmContext=lines=>Array.isArray(lines)&&lines.some(t=>typeof t==='string'&&/\b(?:wafer|substrates?|photoresist|thin films?|film thickness|semiconductor)\b/iu.test(t));
export function verifiedTaiwanTechnicalLabel(source,lines,terms){
 const key=normalize(source),e=publicTaiwanTechnicalEvidence.find(r=>r.en===key);
 if(!e||!Array.isArray(lines)||!lines.some(t=>normalize(t)===key)||!currentThinFilmContext(lines.filter(t=>normalize(t)!==key))||
   terms?.conflicts?.has(key)||terms?.userKeys?.has(key)||terms?.has(key)&&terms.get(key)!==e.zh)return null;
 return e;
}
export function corroboratedTaiwanPublicLabel(query,role,anchors,target){
 const row=publicTaiwanTechnicalEvidence.find(r=>r.en===query);
 return row&&role==='coating'&&anchors.some(a=>['wafer','substrate','substrates','photoresist','film','films','semiconductor'].includes(a))&&['旋轉塗覆','旋轉塗布','旋轉塗佈'].includes(target)?row:null;
}
