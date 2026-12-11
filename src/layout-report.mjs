// The PDF exporter passes the actual glyph-width measurement from its canvas.
export function estimatedLines(glyphs, width, measure){
  if(!glyphs.length)return 0;
  if(width<=0)return null;
  let count=1,line='';
  for(const glyph of glyphs){
    if(!line&&!glyph.trim())continue;
    if(measure(line+glyph)<=width){line+=glyph;continue;}
    if(measure(glyph)>width)return null;
    count++;line=glyph.trimStart();
  }
  return count;
}
const spans=x=>x.split(/\r\n|\r|\n/u);
const columnUnits=x=>Array.from(x).reduce((n,ch)=>n+(/[^\x00-\xff]/u.test(ch)?2:1),0);
export function officeReflowRisk(source,translation){
  const a=spans(source),b=spans(translation);
  const longest=lines=>lines.reduce((width,line)=>Math.max(width,columnUnits(line)),0);
  const from=longest(a),to=longest(b);
  if(b.length>a.length || (to-from>=4 && to>=from*1.15)){
    // This is only a risk indicator. Microsoft Office chooses fonts, kerning and actual line breaks.
    return {sourceLines:a.length,translatedExplicitLines:b.length,sourceWidthUnits:from,translatedWidthUnits:to};
  }
  return null;
}
