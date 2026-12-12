// For explicit multi-control assignments, a matching bag of numbers is not
// enough. Preserve the value and physical unit of each independently named key.
const value=String.raw`([-+−]?\d+(?:\.\d+)?)`;
const units=String.raw`(milliseconds?|ms|seconds?|secs?|s|min(?:utes?)?|h(?:ours?)?|nm|µm|μm|um|mm|cm|°C|°F|mTorr|Torr|kPa|Pa|kW|W|kV|V|mA|A|sccm|rpm|%)`;
const unitNorm=x=>({
 seconds:'s',second:'s',sec:'s',secs:'s','秒':'s',
 milliseconds:'ms',millisecond:'ms','毫秒':'ms',
 minute:'min',minutes:'min','分鐘':'min','分':'min',
 hour:'h',hours:'h','小時':'h',
 '攝氏度':'°c','華氏度':'°f','伏特':'v','瓦':'w','瓦特':'w','安培':'a',
 'µm':'μm',um:'μm','轉/分鐘':'rpm',
}[x.toLowerCase()]??x.toLowerCase());
const numberNorm=x=>Number(x.replace('−','-'));
const escaped=s=>s.replace(/[.*+?^${}()|[\]\\]/gu,'\\$&');
const numeric=String.raw`\s*`+value+String.raw`\s*`+units+String.raw`(?![\p{L}\d])`;
const assignment=new RegExp(String.raw`(?<![A-Za-z0-9_-])([A-Z][A-Z0-9_-]{1,18}(?: [A-Z][A-Z0-9_-]{1,18}){0,2})\s+(?:to\s+|=\s*|:\s*)`+numeric,'gu');
export function checkControlSettings(source,candidate){
 const seen=[...source.normalize('NFKC').matchAll(assignment)];
 if(seen.length<2||new Set(seen.map(m=>m[1])).size!==seen.length)return false;
 const text=candidate.normalize('NFKC');
 const localGap=String.raw`(?:\s|[()（）]){0,4}(?:的(?:時間|壓力|功率|溫度))?\s*(?:設為|設定為|調至|改為|調整為|調整至|為|=|:|：)?`;
 const translatedUnits=String.raw`(毫秒|秒|分鐘|分|小時|攝氏度|華氏度|伏特|瓦特|瓦|安培|轉/分鐘|`+units.slice(1,-1)+String.raw`)(?![A-Za-z\d])`;
 return seen.some(([,key,n,unit])=>{
   const pattern=new RegExp(String.raw`(?<![A-Za-z0-9_-])`+escaped(key)+String.raw`(?![A-Za-z0-9_-])`+localGap+String.raw`\s*`+value+String.raw`\s*`+translatedUnits,'giu');
   const tied=[...text.matchAll(pattern)];
   return tied.length!==1||numberNorm(tied[0][1])!==numberNorm(n)||unitNorm(tied[0][2])!==unitNorm(unit);
 });
}
