import {measurementOcrLabel} from './control-settings.mjs';
const area = r => r.w * r.h;
const overlap = (a,b) => Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)) * Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));
const valid = r => r && [r.x,r.y,r.w,r.h].every(Number.isFinite) && r.w>0 && r.h>0;
const normalize = s => s.normalize('NFKC').toUpperCase().replace(/[^A-Z0-9]+/gu,'');
// Keep compact drawing IDs as-is. A date stamp or OCR fragment is not an instruction.
function labelKind(text){
 if(/\b(?:19|20)\d\d[-/.]\d{1,2}[-/.]\d{1,2}\s+\d{1,2}:\d{2}/u.test(text)
    &&!/[a-z]{3,}/iu.test(text))return null;
 if(/^(?:[A-Z]{1,4}[- ]?\d{1,5}[A-Z]?|FIG(?:URE)?\.?\s+\d+[A-Z]?)$/iu.test(text))return 'reference';
 if(/[A-Z]{3,}/iu.test(text)||/\b(?:RF|DC|AC|PM|DI|O2|N2|He|Cu|Ar)\b/iu.test(text))return 'label';
 return null;
}
const rowRect=b=>b&&{x:b.x0,y:b.y0,w:b.x1-b.x0,h:b.y1-b.y0};

// Sparse OCR can combine independent labels printed side-by-side within one
// screenshot. Split only when the recognizer provides complete, confident,
// ordered words, one large gutter, and two independent-looking text runs.
// Never segment measured values, IDs, or multiply ambiguous rows.
function splitOcrCaptionColumns(line,figures,minConfidence){
 const source=typeof line?.text==='string'?line.text.replace(/\s+/gu,' ').trim():'';
 const raw=rowRect(line?.bbox),words=line?.words;
 if(!valid(raw)||!Number.isFinite(line.confidence)||line.confidence<Math.max(85,minConfidence)||
    /[\d±°¼½¾]/u.test(source)||!Array.isArray(words)||words.length<6||words.length>30)return [line];
 const items=words.map(w=>({text:typeof w?.text==='string'?w.text.trim():'',r:rowRect(w?.bbox),c:w?.confidence}));
 if(items.some(({text,r,c})=>!text||!valid(r)||!Number.isFinite(c)||c<Math.max(85,minConfidence)||
    r.x<raw.x-1||r.y<raw.y-1||r.x+r.w>raw.x+raw.w+1||r.y+r.h>raw.y+raw.h+1)||
    items.map(w=>w.text).join(' ')!==source)return [line];
 const gaps=items.slice(1).map(({r},i)=>r.x-items[i].r.x-items[i].r.w);
 if(gaps.some(g=>g< -1))return [line];
 const median=a=>[...a].sort((x,y)=>x-y)[Math.floor(a.length/2)];
 const localGap=median(gaps.filter(x=>x>0)), height=median(items.map(x=>x.r.h));
 if(!Number.isFinite(localGap)||localGap<=0||height<=0)return [line];
 const breaks=gaps.flatMap((g,i)=>g>=Math.max(3.5*height,6*localGap)?[i+1]:[]);
 if(breaks.length!==1||breaks[0]<3||items.length-breaks[0]<3)return [line];
 const group=(a,b)=>{
  const keep=items.slice(a,b), x0=Math.min(...keep.map(w=>w.r.x)),x1=Math.max(...keep.map(w=>w.r.x+w.r.w)),
    y0=Math.min(...keep.map(w=>w.r.y)),y1=Math.max(...keep.map(w=>w.r.y+w.r.h));
  if(keep.some(w=>Math.min(w.r.y+w.r.h,raw.y+raw.h)-Math.max(w.r.y,raw.y)<.80*w.r.h))return null;
  const text=keep.map(w=>w.text).join(' ');
  if(!/^[A-Z][a-z]{2,} /u.test(text))return null;
  return {...line,text,confidence:Math.min(line.confidence,...keep.map(w=>w.c)),bbox:{x0,y0,x1,y1},words:words.slice(a,b)};
 };
 const left=group(0,breaks[0]),right=group(breaks[0],words.length);
 if(!left||!right)return [line];
 const a=rowRect(left.bbox),b=rowRect(right.bbox);
 if(Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)<Math.min(a.h,b.h)*.72||
    !figures.some(f=>overlap(a,f)>=.90*area(a)&&overlap(b,f)>=.90*area(b)))return [line];
 return [left,right];
}

// A translated OCR label may cover only its own verified word geometry,
// never the published instrument value (even when OCR is confident).
function measurementLabelGeometry(line,text,rect){
 const measurement=measurementOcrLabel(text);
 if(!measurement)return {text,rect};
 const reading={text:measurement.label,rect,readingOnly:true};
 const words=line.words;
 if(!Array.isArray(words)||words.length<2||words.at(-1)?.text!==measurement.value)return reading;
 const labelWords=words.slice(0,-1);
 const tokenKey=t=>t.normalize('NFKC').replace(/\s/gu,'');
 if(labelWords.some(w=>typeof w?.text!=='string')||
    tokenKey(labelWords.map(w=>w.text).join(''))!==tokenKey(measurement.label))return reading;
 const parts=labelWords.map(w=>rowRect(w?.bbox)),value=rowRect(words.at(-1)?.bbox);
 if(!valid(value)||parts.some(r=>!valid(r))||
    parts.some((r,i)=>i>0&&r.x<parts[i-1].x+parts[i-1].w-1))return reading;
 const x=Math.min(...parts.map(r=>r.x)), y=Math.min(...parts.map(r=>r.y));
 const right=Math.max(...parts.map(r=>r.x+r.w)), bottom=Math.max(...parts.map(r=>r.y+r.h));
 if(x<rect.x-1||y<rect.y-1||right>rect.x+rect.w+1||bottom>rect.y+rect.h+1||
    value.x+value.w>rect.x+rect.w+1||value.x-right<Math.max(3,rect.h*.20)||
    Math.min(bottom,value.y+value.h)-Math.max(y,value.y)<Math.min(bottom-y,value.h)*.65)return reading;
 return {text:measurement.label,rect:{x,y,w:right-x,h:bottom-y}};
}
export function imageTextCandidates(rows,{imageRegions,textRegions,minConfidence=65}){
 const labels=[], suspects=[], rejected={invalid:0,lowConfidence:0,outsideImage:0,textLayer:0,noEnglish:0,duplicate:0,unverified:0};
 const figures=imageRegions.filter(valid), prior=textRegions.filter(valid);
 for(const line of rows.flatMap(row=>splitOcrCaptionColumns(row,figures,minConfidence))){
  const rawRect=rowRect(line?.bbox);
  const raw=typeof line?.text==='string'?line.text.replace(/\s+/gu,' ').trim():'';
  const {text,rect,readingOnly}=valid(rawRect)?measurementLabelGeometry(line,raw,rawRect):{text:raw,rect:rawRect};
  if(!valid(rect)||!Number.isFinite(line.confidence)){rejected.invalid++;continue;}
  if(!/[A-Z]/iu.test(text)||normalize(text).length<2){rejected.noEnglish++;continue;}
  if(!figures.some(r=>overlap(rect,r)>=area(rect)*.68)){rejected.outsideImage++;continue;}
  if(prior.some(r=>overlap(rect,r)>=Math.min(area(rect),area(r))*.68&&overlap(rect,r)>=area(rect)*.4)){rejected.textLayer++;continue;}
  if(line.confidence<minConfidence){
   rejected.lowConfidence++;
   if(line.confidence>=22&&suspects.length<60&&rect.w>=rect.h*1.5&&labelKind(text)==='label')
    suspects.push({rect,confidence:line.confidence});
   continue;
  }
  const kind=labelKind(text);
  if(!kind){rejected.unverified++;continue;}
  const match=labels.findIndex(r=>normalize(r.text)===normalize(text)&&overlap(r.rect,rect)/Math.min(area(r.rect),area(rect))>.65);
  const label={text,confidence:line.confidence,rect,kind,...(readingOnly?{readingOnly}:{} )};
  if(match>=0){
   rejected.duplicate++;
   if((!readingOnly||labels[match].readingOnly)&&(line.confidence>labels[match].confidence||!readingOnly&&labels[match].readingOnly))labels[match]=label;
   continue;
  }
  labels.push(label);
 }
 return {labels,rejected,suspects};
}

// Raster coverage is independent of recognized labels: one recognized line
// does not prove the remaining source pixels contain no text. Partition the
// existing bounded page raster into 480px cells, union all image intersections
// within each cell, then include 16px context on every edge. This queues every
// covered source cell exactly once (even repeated image instructions), without
// erasing known words or a silent count cap. The serial caller still projects
// source coordinates and deduplicates recognized lines against native text.
export function planImageCrops(regions,_labels,width,height){
 if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||
    width>2201||height>2201)throw new RangeError('Unbounded source raster');
 const step=480,halo=16,cols=Math.ceil(width/step),rows=Math.ceil(height/step);
 const cells=new Array(cols*rows);
 for(const r of regions.filter(valid)){
  const x0=Math.max(0,Math.floor(r.x)),y0=Math.max(0,Math.floor(r.y));
  const x1=Math.min(width,Math.ceil(r.x+r.w)),y1=Math.min(height,Math.ceil(r.y+r.h));
  if(x1<=x0||y1<=y0)continue;
  for(let cy=Math.floor(y0/step);cy<=Math.floor((y1-1)/step);cy++)
   for(let cx=Math.floor(x0/step);cx<=Math.floor((x1-1)/step);cx++){
    const i=cy*cols+cx,a=Math.max(x0,cx*step),b=Math.max(y0,cy*step),
     c=Math.min(x1,(cx+1)*step),d=Math.min(y1,(cy+1)*step),prev=cells[i];
    cells[i]=prev?[Math.min(a,prev[0]),Math.min(b,prev[1]),Math.max(c,prev[2]),Math.max(d,prev[3])]:[a,b,c,d];
   }
 }
 return cells.filter(Boolean).map(([a,b,c,d])=>{
  const x=Math.max(0,a-halo),y=Math.max(0,b-halo);
  const w=Math.min(width,c+halo)-x,h=Math.min(height,d+halo)-y;
  return {x,y,w,h,zoom:Math.min(3,1439/Math.max(w,h))};
 });
}
// Even a figure with one recognized line can have more text. Revisit only
// uncertain lines in that figure, with a small independent, per-page budget.
export function planSuspectCrops(suspects,labels,width,height){
 const out=[];
 for(const {rect:r} of [...suspects].sort((a,b)=>b.confidence-a.confidence)){
  if(!valid(r)||labels.some(q=>overlap(q.rect,r)>=area(r)*.68))continue;
  const px=Math.max(5,Math.round(r.h*.75)),py=Math.max(4,Math.round(r.h*.5));
  const x=Math.max(0,Math.floor(r.x-px)),y=Math.max(0,Math.floor(r.y-py));
  const w=Math.min(width,Math.ceil(r.x+r.w+px))-x,h=Math.min(height,Math.ceil(r.y+r.h+py))-y;
  if(w<18||h<6||w*h>width*height*.3)continue;
  const crop={x,y,w,h,zoom:Math.min(3.5,1300/Math.max(w,h)),mode:7,contrast:true};
  if(crop.zoom<1.2||out.some(p=>overlap(p,crop)>=Math.min(area(p),area(crop))*.78))continue;
  out.push(crop);
  if(out.length===4)break;
 }
 return out;
}
export function projectOcrRows(rows,{x,y,zoom}){
 const project=({x0,y0,x1,y1})=>({x0:x+x0/zoom,y0:y+y0/zoom,x1:x+x1/zoom,y1:y+y1/zoom});
 return rows.filter(r=>r?.bbox).map(r=>({...r,bbox:project(r.bbox),
  ...(Array.isArray(r.words)?{words:r.words.filter(w=>w?.bbox).map(w=>({...w,bbox:project(w.bbox)}))}:{})}));
}
