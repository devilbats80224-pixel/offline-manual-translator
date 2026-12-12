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

// Mixed typography may be carried only when each emphasized source phrase
// has an unambiguous counterpart. Unrecognized styling remains untouched.
const emphasisPhrases=new Map([
 ['safety guidelines',['安全規範']],
 ['safety precautions',['安全注意事項','安全防護措施']],
 ['recovery time',['機台恢復時間','機台恢復需','恢復時間']],
 ['interval',['保養週期','除氣腔室每']],
 ['pm kit p/n',['料號']],

]);
export function pdfEmphasisPlan(runs,translation){
 if(!runs.length||runs.some(x=>!x||typeof x.text!=='string'))return null;
 const clean=runs.filter(x=>/[\p{L}\d]/u.test(x.text));
 if(!clean.length)return null;
 const style=x=>({bold:Boolean(x.bold),italic:Boolean(x.italic)});
 const same=(a,b)=>a.bold===b.bold&&a.italic===b.italic;
 const weight=new Map();
 for(const part of clean){
   const x=style(part),key=String(+x.bold)+String(+x.italic);
   const v=weight.get(key)??{weight:0,style:x};
   v.weight+=(part.text.match(/[\p{L}\d]/gu)??[]).length;weight.set(key,v);
 }
 const base=[...weight.values()].sort((a,b)=>b.weight-a.weight)[0].style;
 const spans=[];
 for(const run of clean){
   const traits=style(run);
   if(same(traits,base))continue;
   const text=run.text.trim();
   const figure=text.match(/^fig(?:ure)?s?\.?\s+(\d+[a-z]?(?:\s*(?:&|and|,)\s*\d+[a-z]?)*)(?:\s*[:：.])?$/iu);
   const part=/^[A-Z]{2,8}[-_]?\d[A-Z0-9-]{0,20}$/u.test(text)?text:null;
   const options=figure?['圖 '+figure[1].split(/\s*(?:&|and|,)\s*/giu).join('、')+'：', '圖 '+figure[1].split(/\s*(?:&|and|,)\s*/giu).join('、')]:part?[part]:emphasisPhrases.get(text.toLowerCase().replace(/[:：]$/u,''))??[];
   const target=options.find(t=>translation.split(t).length===2);
   if(!target||spans.some(s=>s.target===target))return null;
   spans.push({target,...traits});
 }
 return {base,spans};
}
