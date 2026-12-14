// PDF.js font IDs depend on which page was requested first in this document.
// Re-associate styles with the exact drawn source run instead of its ordinal.
const key=(text,x,y,w)=>typeof text==='string'&&[x,y,w].every(Number.isFinite)
  ?JSON.stringify([text,...[x,y,w].map(v=>Math.round(v*1000))]):null;
export function indexPdfPageFonts(items){
  const fonts=new Map();
  for(const {str,transform,width,fontName} of items){
    const k=key(str,transform?.[4],transform?.[5],width);
    if(k===null||!fontName)continue;
    if(!fonts.has(k))fonts.set(k,fontName);
    else if(fonts.get(k)!==fontName)fonts.set(k,null);
  }
  return ({text,x,y,w})=>fonts.get(key(text,x,y,w))??null;
}
