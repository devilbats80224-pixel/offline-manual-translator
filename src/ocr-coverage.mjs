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
 for(const line of rows){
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

// Bound CPU and memory in the second pass; only images without a usable caption are retried.
export function planImageCrops(regions,labels,width,height){
 const out=[];
 for(const r of regions.filter(valid).sort((a,b)=>area(b)-area(a))){
  if(r.w<28||r.h<20||area(r)>width*height*.92||labels.some(x=>overlap(x.rect,r)>=area(x.rect)*.75))continue;
  const x=Math.max(0,Math.floor(r.x-4)),y=Math.max(0,Math.floor(r.y-4));
  const w=Math.min(width,Math.ceil(r.x+r.w+4))-x,h=Math.min(height,Math.ceil(r.y+r.h+4))-y;
  if(w<28||h<20)continue;
  const zoom=Math.min(3,1440/Math.max(w,h));
  if(zoom<1.18)continue;
  const item={x,y,w,h,zoom};
  if(out.some(p=>overlap(p,item)/Math.max(area(p),area(item))>.89))continue;
  out.push(item);
  if(out.length===12)break;
 }
 return out;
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
