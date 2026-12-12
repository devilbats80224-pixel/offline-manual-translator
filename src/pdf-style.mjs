// Derive the foreground from pixels actually erased by suppressing glyph
// painting, not from a white-background assumption. Vector highlights,
// rules, fills and images remain in the text-free render.
export function pdfInk(normal,textFree){
 if(normal.length!==textFree.length)return null;
 const palette=new Map();
 for(let i=0;i<normal.length;i+=4){
   const rgb=[normal[i],normal[i+1],normal[i+2]];
   const delta=Math.max(...rgb.map((x,j)=>Math.abs(x-textFree[i+j])));
   if(delta<44)continue;
   const key=rgb.map(x=>Math.round(x/13)).join(',');
   const e=palette.get(key)??{count:0,rgb,energy:delta};
   e.count++;
   if(delta>e.energy){e.rgb=rgb;e.energy=delta;}
   palette.set(key,e);
 }
 const ranked=[...palette.values()].sort((a,b)=>b.count-a.count||b.energy-a.energy);
 const leader=ranked[0];
 if(!leader||leader.count<2)return null;
 const hue=([r,g,b])=>{const max=Math.max(r,g,b),min=Math.min(r,g,b);if(max-min<42)return 'neutral';return max===b?'blue':max===r?'red':'green';};
 if(ranked.some((x,i)=>i>0&&x.count>=Math.max(2,leader.count*.44)&&x.energy>=leader.energy*.65&&hue(x.rgb)!==hue(leader.rgb)))return null;
 return 'rgb('+leader.rgb.join(', ')+')';
}
export function pdfFontTraits(font){
 const name=font?.name??'';
 return {bold:!!font?.bold||font?.black||/(?:bold|semibold|demi|heavy|black)/iu.test(name),italic:!!font?.italic||/(?:italic|oblique)/iu.test(name)};
}
