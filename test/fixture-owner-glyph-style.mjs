// Probe actual raster owners, with bounds derived from the fixture's source roles.
// This function is deliberately self-contained for Playwright page.evaluate.
export function ownerGlyphStyle({rgba,width,height,rect,ink,underline=false,highlight=false}){
 const [l,t,r,b]=rect.map((n,i)=>i<2?Math.floor(n):Math.ceil(n));
 const pixel=(x,y)=>{const i=(y*width+x)*4;return rgba.slice(i,i+4);};
 const matches=([red,green,blue,alpha],color=ink)=>alpha>0&&(color==='black'?Math.max(red,green,blue)<128:color==='blue'?blue>red&&blue>green:color==='yellow'?red>blue&&green>blue:red>green&&red>blue);
 const runs=values=>{const out=[];for(let i=0;i<values.length;i++){if(!values[i])continue;if(i&&values[i-1])out.at(-1)[1]=i+1;else out.push([i,i+1]);}return out;};
 const rows=[];
 for(let y=Math.max(0,t);y<Math.min(height,b);y++){
  const row=[];for(let x=Math.max(0,l);x<Math.min(width,r);x++)row.push(matches(pixel(x,y)));
  rows.push(row);
 }
 const ox=Math.max(0,l),oy=Math.max(0,t);
 const horizontal=rows.flatMap((row,y)=>runs(row).map(([a,z])=>({left:a,right:z,y,width:z-a}))).sort((a,b)=>b.width-a.width||b.y-a.y);
 const bar=underline?horizontal[0]:null;
 let barTop=bar?.y;
 if(bar)while(barTop>0&&runs(rows[barTop-1]).some(([a,z])=>a===bar.left&&z===bar.right))barTop--;
 const glyphRows=bar?rows.slice(0,barTop):rows;
 const occupied=rows[0]?.map((_,x)=>glyphRows.some(row=>row[x]))??[];
 const glyphs=runs(occupied);
 const glyph=glyphs.length?[ox+glyphs[0][0],ox+glyphs.at(-1)[1]]:null;
 const groups=glyphs.map(([a,z])=>[ox+a,ox+z]);
 const line=bar?[ox+bar.left,oy+bar.y,ox+bar.right]:null;
 // The printed colon may be intentionally not underlined. The terminal glyph
 // or preceding glyph's own observed extent bounds that difference; no pixel
 // or point tolerance is fixed across different render scales or text lengths.
 const first=groups[0],last=groups.at(-1),penultimate=groups.at(-2);
 const gap=penultimate&&last?last[0]-penultimate[1]:0;
 const startGap=groups[1]&&first?groups[1][0]-first[1]:0;
 const attached=Boolean(line&&first&&last&&
  line[0]<=first[1]&&line[0]>=first[0]-(first[1]-first[0])-startGap&&
  line[2]>= (penultimate?.[1]??last[0])&&line[2]<=last[1]+(last[1]-last[0])+gap);
 const highlights=highlight?runs(rows.map((_,y)=>Array.from({length:rows[y].length},(_,x)=>matches(pixel(ox+x,oy+y),'yellow')).some(Boolean))).map(([a,z])=>{
  const back=runs(rows[0].map((_,x)=>Array.from({length:z-a},(_,y)=>matches(pixel(ox+x,oy+a+y),'yellow')).some(Boolean)));
  const text=runs(rows[0].map((_,x)=>rows.slice(a,z).some(row=>row[x])));
  const first=text[0],last=text.at(-1),start=back[0],end=back.at(-1);
  const gap=last&&text.at(-2)?last[0]-text.at(-2)[1]:0;
  return {band:[oy+a,oy+z],back:back.map(([u,v])=>[ox+u,ox+v]),text:text.map(([u,v])=>[ox+u,ox+v]),attached:Boolean(first&&last&&start&&end&&end[1]>=first[0]&&start[0]<last[1]&&end[1]<=last[1]+last[1]-last[0]+gap)};
 }):[];
 return {glyph,groups,line,attached,highlights,inkRows:runs(glyphRows.map(row=>row.some(Boolean))).map(([a,z])=>[oy+a,oy+z])};
}

export function assertSameSourcePixels(assert,before,after,label){
 assert.deepEqual(after,before,label);
}

// Embed the independent pure probe in the function sent to the browser. No
// page-side eval or CSP relaxation is needed.
export function withOwnerGlyphStyle(read){
 return new Function('params','const owner=('+ownerGlyphStyle.toString()+');return ('+read.toString()+')({...params,owner});');
}
