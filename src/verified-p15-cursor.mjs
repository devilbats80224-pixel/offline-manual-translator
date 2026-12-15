export const p15Edition='762f9b40602d95fa60be69bd7094c1480b1be0c69bebaa07485eb61db71a16d3';
export const p15CursorChinese='線游標';
export function p15CursorMatches(digest,page,source){
 return digest===p15Edition&&page===7&&source==='Line Cursors';
}
export function p15CursorReading(digest,page,source,{image=false}={}){
 const text=image&&source==='— Line Cursors'?'Line Cursors':source;
 return p15CursorMatches(digest,page,text)?p15CursorChinese:null;
}
export function p15CursorPatchSafe(original,withoutText){
 if(original?.length!==withoutText?.length||!original?.length)return false;
 let changed=0;
 for(let i=0;i<original.length;i+=4){
  const [r,g,b,a]=[original[i],original[i+1],original[i+2],original[i+3]];
  if(a!==255||withoutText[i+3]!==255||Math.min(withoutText[i],withoutText[i+1],withoutText[i+2])<247||Math.max(r,g,b)-Math.min(r,g,b)>12)return false;
  if(Math.max(r,g,b)<175)changed++;
 }
 return changed>=8;
}
