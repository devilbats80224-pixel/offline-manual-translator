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
 ['safety',['安全']],
 ['dry',['乾燥']],
 ['safety precautions',['安全注意事項','安全防護措施']],
 ['recovery time',['機台恢復時間','機台恢復需','復機時間：','復機時間','恢復時間']],
 ['improved recovery time',['有助縮短復機時間']],
 ['with particle reduction',['微粒減少']],
 ['using diamond scrubpads & di water',['用鑽石研磨墊和去離子水清潔']],
 ['interval',['保養週期','除氣腔室每','週期']],
 ['pm kit p/n',['料號']],
 ['lightly dampen',['稍微沾濕']],
 ['upper region',['內壁上方','上半部','上部區域']],
 ['inspection',['檢查']],
 ['missed',['漏掉','遺漏']],
 ['critical step',['重要的步驟','關鍵步驟','關鍵的步驟','關鍵的一步']],
 ['final wipe procedure',['最後一道擦拭']],
 ['before & after',['前後對照','前後']],
 ['before and after',['前後對照','前後']],

]);
// Both ends of an in-place tab translation must identify the same single
// quoted UI label. Only this special form requires segmented ink verification.
export function pdfTabInkPair(runs,translation,source){
 if(!runs.length||runs.some(r=>!r||typeof r.text!=='string'))return null;
 const input=(source??runs.map(r=>r.text).join(' ')).replace(/\s+/gu,' ').trim();
 const command=input.match(/^(?:(\d{1,3}[.)])\s+)?(?:click(?: on)?|select) (?:the )?[“"]\s*([A-Za-z][A-Za-z0-9 /&-]{1,53}?)\s*[”"]\s*tab[.]?$/iu);
 const output=translation.match(/^(?:(\d{1,3}[.)])\s+)?點選「([\p{Script=Han}][\p{Script=Han}0-9 ／/、-]{0,27}（([A-Za-z0-9 /&-]{2,54})）)」頁籤。$/u);
 return command&&output&&command[1]===output[1]&&command[2]===output[3]?{name:command[2],target:output[2]}:null;
}
// Painting evidence only; authorization/meaning is checked before layout.
export function pdfFeedControlInkPair(source,translation){
 const command=source?.trim().match(/^the (STOP|FEED HOLD) command only prevents?\b/iu);
 if(!command)return null;
 const label=command[1].toUpperCase();
 return translation.startsWith(label+' 指令只會阻止')&&translation.split(label).length===2?label:null;
}
export function pdfEmphasisPlan(runs,translation,{singleLine=false,source}={}){
 if(!runs.length||runs.some(x=>!x||typeof x.text!=='string'))return null;
 const clean=runs.filter(x=>/[\p{L}\d]/u.test(x.text));
 if(!clean.length)return null;
 const style=x=>({bold:Boolean(x.bold),italic:Boolean(x.italic),...(x.ink?{ink:x.ink}:{})});
 const same=(a,b)=>a.bold===b.bold&&a.italic===b.italic&&a.ink===b.ink;
 const tab=singleLine?pdfTabInkPair(runs,translation,source):null;
 const feedControl=pdfFeedControlInkPair(source,translation);
 if(tab){
   const exact=clean.filter(r=>r.text.trim()===tab.name);
   const neighbors=clean.filter(r=>r.text.trim()!==tab.name);
   if(exact.length===1&&neighbors.length>=2&&neighbors.every(r=>same(style(r),style(neighbors[0])))
      &&!same(style(exact[0]),style(neighbors[0]))){
    return {base:style(neighbors[0]),spans:[{target:tab.target,...style(exact[0])}]};
   }
 }
 const weight=new Map();
 for(const part of clean){
   const x=style(part),key=String(+x.bold)+String(+x.italic)+(x.ink??'');
   const v=weight.get(key)??{weight:0,style:x};
   v.weight+=(part.text.match(/[\p{L}\d]/gu)??[]).length;weight.set(key,v);
 }
 const choices=[...weight.values()].sort((a,b)=>b.weight-a.weight).map(x=>x.style);
 function options(text){
   if(feedControl&&text===feedControl)return [feedControl];
   const limit=text.match(/^do not use more than\s+([1-9]\d{0,2})\s+UltraSOLV®?\s+Foam Wipers?$/iu);
   const keptLimit=translation.match(/^(無塵泡棉擦拭片（UltraSOLV®?\s+Foam Wipers?）不得超過\s+(\d{1,3})\s+片)(?=（見圖|\s*。?$)/iu);
   if(limit)return keptLimit&&keptLimit[2]===limit[1]?[keptLimit[1]]:[];
   const under=text.match(/^<\s*(\d{1,3})\s+minutes$/iu);
   if(under){const kept=translation.match(/耗時少於\s+(\d{1,3})\s+分鐘/u);return kept&&kept[1]===under[1]?[kept[0]]:[];}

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
     const splitSuffix=b?.match(/^(-[A-Z0-9-]+)(?:\s|$)/u)?.[1];
     const shared=clean[i+1]&&same(style(clean[i+1]),traits);
     const exact=(t)=>{
       if(!/^[A-Z]{2,8}[-_]?\d[A-Z0-9-]{0,20}$/u.test(t))return translation.split(t).length===2;
       const occurrences=[...translation.matchAll(new RegExp('(?<![A-Za-z0-9_-])'+t+'(?![A-Za-z0-9_-])','gu'))];
       return occurrences.length===1&&translation.split(t).length===2;
     };
     const splitId=/^[A-Z]{2,8}(?:[-_]?\d[A-Z0-9]*)?$/u.test(a)&&splitSuffix&&options(a+splitSuffix)[0]===a+splitSuffix;
     const full=a+splitSuffix;
     let target=splitId&&exact(full)?(shared&&splitSuffix===b?full:!shared&&translation.split(a).length===2&&same(style(clean[i+1]),base)?a:null):splitId?null:options(a).find(exact);
     if(splitId&&target&&splitSuffix===b)i++;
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

// Keep a narrow allowance around the translated glyphs and a nearby
// confirmed graphic. Only a separately proved suffix of the old mark may
// be cleared; do not re-create or flatten the surrounding graphic.
export function pdfClearHighlightTail(mark,newEnd,prove){
 const [left,bottom,right,top]=mark.box;
 if(!Number.isFinite(newEnd)||newEnd<=left||right-newEnd<8)return null;
 for(const gap of [.7,1.7,2.7,4.7,6.7]){
   const start=newEnd+gap;
   if(right-start<8)break;
   const tail={...mark,box:[start,bottom,right,top]};
   if(prove(tail))return tail;
 }
 return null;
}

export function attachedVectorMarks(marks,{x,y,w,h},allowHighlight){
 const underlines=[],highlights=[],blackUnderlines=[];
 for(const mark of marks){
  const [l,b,r,t]=mark.box, height=t-b, top=y+h*.97, bottom=y-h*.31;
  const m=mark.ink?.match(/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/iu);
  if(!m)continue;
  const [red,green,blue]=m.slice(1).map(v=>parseInt(v,16));
  const blueInk=blue>red+48&&blue>green+20;
  if(blueInk&&height<=h*.22&&b>=bottom-.20&&t<=y-.22&&
     (Math.abs(l-x)<=4&&Math.abs(r-x-w)<=4 ||
      Math.abs((l+r)/2-x-w/2)<4&&Math.abs(r-l-w)<=Math.min(85,w*.39)))underlines.push(mark);
  // Black rules are common. Require a single narrow, baseline-aligned
  // path whose endpoints match the text (allowing for final punctuation).
  if(red===green&&green===blue&&red<30&&height<=h*.14&&
     Math.abs(l-x)<1&&r-x>=8&&r<=x+w+1&&x+w-r<=h*.46&&
     b>=y-h*.31&&t<=y-h*.06)blackUnderlines.push(mark);
  if(allowHighlight&&red>222&&green>222&&blue<100&&height>=h*.61&&height<=h*1.35&&
     b>=bottom-.65&&t<=top+.65&&b<y&&t>y+h*.59&&
     l>=x-1&&l<x+w*.63&&Math.abs(r-x-w)<=3)highlights.push(mark);
 }
 return {underlines:underlines.length===0&&blackUnderlines.length===1?blackUnderlines:underlines,highlights};
}

export function pdfVectorMarks({fnArray,argsArray},ops){
 const identity=[1,0,0,1,0,0],stack=[],marks=[];
 let m=identity,fill='',stroke='',width=1;
 for(let i=0;i<fnArray.length;i++){
  const k=fnArray[i],a=argsArray[i];
  if(k===ops.save){stack.push({m,fill,stroke,width});continue;}
  if(k===ops.restore){({m,fill,stroke,width}=stack.pop()??{m:identity,fill:'',stroke:'',width:1});continue;}
  if(k===ops.transform){
    const [s,b,c,d,e,f]=m,[g,h,j,l,x,y]=a;
    m=[s*g+c*h,b*g+d*h,s*j+c*l,b*j+d*l,s*x+c*y+e,b*x+d*y+f];continue;
  }
  if(k===ops.setFillRGBColor||k===ops.setFillGray){fill=a?.[0];continue;}
  if(k===ops.setStrokeRGBColor||k===ops.setStrokeGray){stroke=a?.[0];continue;}
  if(k===ops.setLineWidth){width=a?.[0];continue;}
  if(k!==ops.constructPath||m[1]!==0||m[2]!==0||m[0]<=0||m[3]<=0)continue;
  const [draw,paths,raw]=a,path=paths?.[0];
  if(!path||!raw||paths.length!==1)continue;
  let [l,b,r,t]=raw,ink;
  if(draw===ops.fill&&path.length===13&&path[0]===0&&path[3]===1&&path[6]===1&&path[9]===1&&path[12]===4&&
     ((path[2]===path[5]&&path[4]===path[7]&&path[8]===path[11]&&path[1]===path[10])||
      (path[1]===path[4]&&path[5]===path[8]&&path[7]===path[10]&&path[11]===path[2])))ink=fill;
  else if(draw===ops.stroke&&path[0]===0&&((path.length===6&&path[3]===1)||(path.length===9&&path[3]===0&&path[6]===1&&path[1]===path[4]&&path[2]===path[5]))&&b===t&&width>0&&width<3){
     ink=stroke;b-=width/2;t+=width/2;
  }else continue;
  if(!/^#[\da-f]{6}$/iu.test(ink??'')||r-l<8||t-b<=0)continue;
  const mark={box:[l*m[0]+m[4],b*m[3]+m[5],r*m[0]+m[4],t*m[3]+m[5]],ink};
  // PDF.js may coalesce differently colored glyphs in getTextContent. A
  // separate exact SKU showText immediately followed by its same-color thin
  // rule and a restart at the rule's right edge supplies a geometric anchor.
  // A producer can explicitly restore black and zero character spacing
  // before moving to the next text run. Neither op paints or moves pixels.
  const neutralRestart=fnArray[i+2]===ops.setFillRGBColor&&argsArray[i+2]?.[0]==='#000000'
    &&fnArray[i+3]===ops.setCharSpacing&&argsArray[i+3]?.[0]===0;
  const restart=i+(neutralRestart?4:2);
  const matrix=argsArray[restart]?.[0],glyphs=argsArray[i-2]?.[0];
  const [red,green,blue]=ink.match(/[a-f0-9]{2}/giu).map(x=>parseInt(x,16));
  if(draw===ops.fill&&blue>red+48&&blue>green+20&&t-b<=2
     &&fnArray[i-2]===ops.showText&&fnArray[i-1]===ops.endText
     &&fnArray[i+1]===ops.beginText&&fnArray[restart]===ops.setTextMatrix
     &&matrix?.length===6&&matrix[1]===0&&matrix[2]===0&&matrix[3]>0
     &&Math.abs(matrix[4]-r)<=.6&&matrix[5]-t>=.15&&matrix[5]-b<=matrix[3]*.32
     &&Array.isArray(glyphs)&&glyphs.every(g=>typeof g==='number'||/^[A-Z0-9-]$/u.test(g?.unicode??''))){
    const code=glyphs.map(g=>g?.unicode??'').join('');
    if(/^[A-Z]{2,8}[-_]?\d[A-Z0-9-]{0,20}$/u.test(code))
      mark.boundSku={code,...(neutralRestart?{pathIndex:i}:{}),baseY:matrix[5]*m[3]+m[5]};
  }
  marks.push(mark);
 }
 return marks;
}

// Exact kit IDs do not need typesetting. When the last token already has
// its own verified rule, repaint only the separate label at its source row.
export function pdfKitSkuPlan(marks,box,source,translation){
 const match=source.match(/^PM Kit P\/N:\s+((?:[A-Z]{2,8})\d[A-Z0-9-]{2,22}(?:\s+[–-]\s+[A-Z][A-Z0-9-]{2,18})?)$/iu);
 if(!match||translation!=='料號：'+match[1])return null;
 const {x,y,w,h}=box;
 const candidates=marks.filter(({box:[l,b,r,t],ink})=>{
  if(!/^#[0-9a-f]{6}$/iu.test(ink??''))return false;
  const [red,green,blue]=ink.slice(1).match(/../gu).map(v=>parseInt(v,16));
  return blue>red+48&&blue>green+20&&t-b<=h*.22&&b>=y-h*.31&&t<=y-h*.06&&
   l>x+h*1.9&&Math.abs(r-x-w)<2&&r-l>match[1].length*h*.3&&r-l<match[1].length*h*.86;
 });
 if(candidates.length!==1)return null;
 return {prefix:'料號：',x,w:candidates[0].box[0]-x-.75,code:match[1]};
}
export function pdfSupplyAnchor(runs,source,translation){
 const line=t=>t.match(/^([•●]\s*\(\d+\)\s+)([A-Z][A-Z0-9-]*\d[A-Z0-9-]*)\s+(.+)$/u);
 const s=line(source),v=line(translation);
 if(!s||!v||s[1]!==v[1]||s[2]!==v[2]||!/\p{Script=Han}/u.test(v[3]))return null;
 const code=s[2],prefix=s[1]+code;
 const combined=runs.findIndex(r=>r?.text.trim().startsWith(code+' '));
 if(combined>=0)return {code,prefix,description:v[3],wholeRun:false,run:combined,suffix:code};
 const at=runs.findIndex(r=>r?.text.trim()===code);
 if(at>=0&&runs[at+1]?.x>runs[at].x+runs[at].w+.3)
   return {code,prefix,description:v[3],wholeRun:true,run:at+1};
 for(const [i,r] of runs.entries()){
  const p=r?.text.trim(),tail=runs[i+1],suffix=p&&code.startsWith(p)?code.slice(p.length):'';
  if(/^-[A-Z0-9-]+$/u.test(suffix)&&tail?.text.trim().startsWith(suffix+' '))
   return {code,prefix,description:v[3],wholeRun:false,run:i+1,suffix};
 }
 return null;
}

export function pdfInlineSkuMarks(marks,runs,line,translation){
 const found=[];
 for(const r of runs){
  const code=r?.text?.trim();
  if(!/^[A-Z]{2,8}[-_]?\d[A-Z0-9-]{0,20}$/u.test(code??'')||
     translation.split(code).length!==2||
     !new RegExp('(?<![A-Za-z0-9_-])'+code+'(?![A-Za-z0-9_-])','u').test(translation))continue;
  const matches=attachedVectorMarks(marks,{x:r.x,w:r.w,h:line.h,y:line.y},false).underlines.filter(m=>
    Math.abs(m.box[0]-r.x)<1.2&&Math.abs(m.box[2]-(r.x+r.w))<1.2);
  if(matches.length===1)found.push({code,mark:matches[0],baseY:line.y});
 }
 for(const mark of marks){
  const bound=mark.boundSku;
  if(!bound||Math.abs(bound.baseY-line.y)>.65||found.some(f=>f.code===bound.code))continue;
  const code=bound.code, token=()=>new RegExp('(?<![A-Za-z0-9_-])'+code+'(?![A-Za-z0-9_-])','gu');
  if([...translation.matchAll(token())].length!==1||translation.split(code).length!==2)continue;
  const pieces=runs.flatMap(run=>[...(run?.text??'').matchAll(token())].map(()=>run));
  if(pieces.length!==1)continue;
  const combined=pieces[0],w=combined.w;
  if(!Number.isFinite(combined.x)||!Number.isFinite(w)||combined.text.trim()===code||
     mark.box[0]<combined.x-.65||mark.box[2]>combined.x+w+.65||
     marks.filter(m=>m.boundSku?.code===code&&Math.abs(m.boundSku.baseY-line.y)<=.65).length!==1)continue;
  found.push({code,mark,baseY:line.y,provenCombined:true});
 }
 return found;
}

// A clickable annotation can sit above the underline, covering only glyphs.
// Never detach that underline from the original link rectangle.
export function pdfSkuMarkOverlapsAnnotation({mark,provenCombined,baseY},rect,height){
 return Math.min(rect[2],mark.box[2])>Math.max(rect[0],mark.box[0])&&
   Math.min(rect[3],provenCombined?baseY+height:mark.box[3])>Math.max(rect[1],mark.box[1]);
}

// Only use a larger knockout on unambiguously opaque paper.
export function isOpaqueWhiteMarkKnockout(painted,clean){
 if(!painted?.length||painted.length!==clean?.length||painted.length%4!==0)return false;
 let changed=false;
 for(let i=0;i<clean.length;i++){
  if(clean[i]!==255||i%4===3&&painted[i]!==255)return false;
  changed ||= painted[i]!==clean[i];
 }
 return changed;
}
