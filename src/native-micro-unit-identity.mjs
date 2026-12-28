// Actual PDF native searchable text may encode the numeric micrometre
// unit with Greek mu while its independently recorded raw show uses the
// micro sign. Only these exact reference offsets may compare equivalent;
// all source bytes, raw glyph data and target strings remain unmodified.
const compact=s=>s.normalize('NFC').replace(/\s/gu,'');
export function compileNativeMicroUnitIdentity(source){
 try{
  if(typeof source!=='string'||source.length>16000)return null;
  const normalized=source.normalize('NFC'),needle=compact(normalized),positions=new Set();
  for(const m of normalized.matchAll(/\d\s*μm(?=$|[\s,.;:)[\]）])/gu)){
   const pos=compact(normalized.slice(0,m.index+m[0].indexOf('μ'))).length;
   if(needle[pos]==='μ'&&needle[pos+1]==='m')positions.add(pos);
  }
  const compare=(value,full)=>{
   if(typeof value!=='string')return null;
   const raw=compact(value);if(raw.length>needle.length||full&&raw.length!==needle.length)return null;
   let differences=0;for(let i=0;i<raw.length;i++){
    if(raw[i]===needle[i])continue;
    if(raw[i]!=='µ'||!positions.has(i)||i+1<raw.length&&raw[i+1]!=='m')return null;
    differences++;
   }
   return differences;
  };
  return Object.freeze({needle,unitCount:positions.size,prefix:value=>compare(value,false)!==null,exact:value=>compare(value,true)!==null,differences:value=>compare(value,true)});
 }catch{return null;}
}
