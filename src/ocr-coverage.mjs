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
export function imageTextCandidates(rows,{imageRegions,textRegions,minConfidence=65}){
 const labels=[], rejected={invalid:0,lowConfidence:0,outsideImage:0,textLayer:0,noEnglish:0,duplicate:0,unverified:0};
 const figures=imageRegions.filter(valid), prior=textRegions.filter(valid);
 for(const line of rows){
  const b=line?.bbox, rect=b&&{x:b.x0,y:b.y0,w:b.x1-b.x0,h:b.y1-b.y0};
  const text=typeof line?.text==='string'?line.text.replace(/\s+/gu,' ').trim():'';
  if(!valid(rect)||!Number.isFinite(line.confidence)){rejected.invalid++;continue;}
  if(!/[A-Z]/iu.test(text)||normalize(text).length<2){rejected.noEnglish++;continue;}
  if(!figures.some(r=>overlap(rect,r)>=area(rect)*.68)){rejected.outsideImage++;continue;}
  if(prior.some(r=>overlap(rect,r)>=Math.min(area(rect),area(r))*.68&&overlap(rect,r)>=area(rect)*.4)){rejected.textLayer++;continue;}
  if(line.confidence<minConfidence){rejected.lowConfidence++;continue;}
  const kind=labelKind(text);
  if(!kind){rejected.unverified++;continue;}
  const match=labels.findIndex(r=>normalize(r.text)===normalize(text)&&overlap(r.rect,rect)/Math.min(area(r.rect),area(rect))>.65);
  if(match>=0){
   rejected.duplicate++;
   if(line.confidence>labels[match].confidence)labels[match]={text,confidence:line.confidence,rect,kind};
   continue;
  }
  labels.push({text,confidence:line.confidence,rect,kind});
 }
 return {labels,rejected};
}
