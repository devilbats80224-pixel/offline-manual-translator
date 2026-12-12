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
 ['interval',['保養週期','除氣腔室每','週期']],
 ['pm kit p/n',['料號']],
 ['lightly dampen',['稍微沾濕']],
 ['upper region',['上半部','上部區域']],
 ['inspection',['檢查']],
 ['missed',['漏掉','遺漏']],
 ['critical step',['重要的步驟','關鍵步驟','關鍵的步驟']],
 ['final wipe procedure',['最後一道擦拭']],
 ['before & after',['前後對照','前後']],
 ['before and after',['前後對照','前後']],

]);
export function pdfEmphasisPlan(runs,translation){
 if(!runs.length||runs.some(x=>!x||typeof x.text!=='string'))return null;
 const clean=runs.filter(x=>/[\p{L}\d]/u.test(x.text));
 if(!clean.length)return null;
 const style=x=>({bold:Boolean(x.bold),italic:Boolean(x.italic),...(x.ink?{ink:x.ink}:{})});
 const same=(a,b)=>a.bold===b.bold&&a.italic===b.italic&&a.ink===b.ink;
 const weight=new Map();
 for(const part of clean){
   const x=style(part),key=String(+x.bold)+String(+x.italic)+(x.ink??'');
   const v=weight.get(key)??{weight:0,style:x};
   v.weight+=(part.text.match(/[\p{L}\d]/gu)??[]).length;weight.set(key,v);
 }
 const choices=[...weight.values()].sort((a,b)=>b.weight-a.weight).map(x=>x.style);
 function options(text){
   const figure=text.match(/^fig(?:ure)?s?\.?\s+(\d+[a-z]?(?:\s*(?:&|and|,|[-–—])\s*\d+[a-z]?)*)(?:\s*[:：.])?$/iu);
   if(figure){
     const label='圖 '+figure[1].replace(/\s*[-–—]\s*/gu,'～').split(/\s*(?:&|and|,)\s*/giu).join('、');
     return [label+'：',label];
   }
   const part=/^[A-Z]{2,8}[-_]?\d[A-Z0-9-]{0,20}$/u.test(text)?text:null;
   return part?[part]:emphasisPhrases.get(text.toLowerCase().replace(/[:：]$/u,''))??[];
 }
 for(const base of choices){
   const spans=[];
   let known=true;
   for(let i=0;i<clean.length;i++){
     const run=clean[i],traits=style(run);
     if(same(traits,base))continue;
     const a=run.text.trim(), b=clean[i+1]?.text.trim();
     const shared=clean[i+1]&&same(style(clean[i+1]),traits);
     const exact=(t)=>{
       if(!/^[A-Z]{2,8}[-_]?\d[A-Z0-9-]{0,20}$/u.test(t))return translation.split(t).length===2;
       const occurrences=[...translation.matchAll(new RegExp('(?<![A-Za-z0-9_-])'+t+'(?![A-Za-z0-9_-])','gu'))];
       return occurrences.length===1&&translation.split(t).length===2;
     };
     const splitId=/^[A-Z]{2,8}(?:[-_]?\d[A-Z0-9]*)?$/u.test(a)&&/^-[A-Z0-9-]+$/u.test(b)&&options(a+b)[0]===a+b;
     let target=splitId&&exact(a+b)?(shared?a+b:translation.split(a).length===2&&same(style(clean[i+1]),base)?a:null):splitId?null:options(a).find(exact);
     if(splitId&&target)i++;
     else if(!splitId&&!target&&shared){
       target=options((a+' '+b).replace(/\s+/gu,' ')).find(exact);
       if(target)i++;
     }
     if(!target||spans.some(s=>s.target===target)){known=false;break;}
     spans.push({target,...traits});
   }
   if(known)return {base,spans};
 }
 return null;
}

// Keep a link and any PDF annotation on its original coordinates. Only the
// translated prefix is eligible to be painted, never the URL glyphs.
export function pdfTrailingLinkPlan(runs,translation){
 if(runs.length!==2||runs.some(x=>!x))return null;
 const [lead,link]=runs,url=link.text.trim();
 if(!/^https?:\/\/[a-z0-9.-]+(?:[:/?#][^\s<>"'，。：；!?]*)?$/iu.test(url)||
    /https?:\/\//iu.test(lead.text)||translation.split(url).length!==2||!translation.endsWith(url))return null;
 const prefix=translation.slice(0,-url.length).trimEnd();
 if(!/[\p{Script=Han}]/u.test(prefix)||/https?:\/\//iu.test(prefix)||
    ![lead.x,lead.w,link.x].every(Number.isFinite)||lead.w<20||link.x-lead.x-lead.w<1.1)return null;
 return {prefix,x:lead.x,w:lead.w};
}
