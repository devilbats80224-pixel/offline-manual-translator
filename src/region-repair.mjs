const clamp=n=>Math.max(0,Math.min(1,n));
export function boxFromPoints(r,a,b){
 if(!r||![r.left,r.top,r.width,r.height,...a,...b].every(Number.isFinite)||r.width<=0||r.height<=0)return null;
 const x1=clamp((a[0]-r.left)/r.width),x2=clamp((b[0]-r.left)/r.width);
 const y1=clamp((a[1]-r.top)/r.height),y2=clamp((b[1]-r.top)/r.height);
 const x=Math.min(x1,x2),y=Math.min(y1,y2),w=Math.abs(x1-x2),h=Math.abs(y1-y2);
 return w>0&&h>0?{x,y,w,h}:null;
}
export function repairNotes(rows,maxPage){
 if(!Array.isArray(rows))throw Error('補譯紀錄格式不符。');
 if(maxPage!==undefined&&(!Number.isSafeInteger(maxPage)||maxPage<0))throw Error('補譯頁碼不在文件內。');
 return rows.map(({page,box,source,translation})=>{
   if(!Number.isSafeInteger(page)||page<1||maxPage!==undefined&&page>maxPage)throw Error('補譯頁碼不在文件內。');
   const {x,y,w,h}=box??{};
   if(![x,y,w,h].every(Number.isFinite)||x<0||y<0||w<=0||h<=0||x+w>1.000001||y+h>1.000001)
     throw Error('補譯框選範圍不在頁面內。');
   if(typeof source!=='string'||typeof translation!=='string'||!source.trim()||!translation.trim())
     throw Error('補譯原文或譯文空白或格式不符。');
   return {page,box:{x,y,w,h},source,translation};
 });
}
export const repairCard=note=>({label:'PDF 第 '+note.page+' 頁 · 框選補譯',lines:[note.source],result:[note.translation],review:true,caution:false});

const xyxy=({x,y,w,h})=>[x,y,x+w,y+h];
const area=([l,b,r,t])=>Math.max(0,r-l)*Math.max(0,t-b);
export const repairIntersection=(a,b)=>Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1]));
export function rememberRepair(rows,note,maxPage){
 const [valid]=repairNotes([note],maxPage),target=xyxy(valid.box);
 const overlap=r=>r.page===valid.page&&repairIntersection(xyxy(r.box),target)/Math.max(area(xyxy(r.box)),area(target))>=.68;
 const same=rows.findIndex(overlap);
 const next=same<0?[...rows,valid]:rows.flatMap((r,i)=>i===same?[valid]:overlap(r)?[]:[r]);
 return repairNotes(next,maxPage);
}

export function pdfRepairRegion(note,viewport,figures){
 const {x,y,w,h}=note.box;
 const a=viewport.convertToPdfPoint(x*viewport.width,y*viewport.height);
 const b=viewport.convertToPdfPoint((x+w)*viewport.width,(y+h)*viewport.height);
 const sourceBox=[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])];
 const total=area(sourceBox);
 if(!Number.isFinite(total)||total<=0)return {sourceBox,figure:null};
 // Match a small hand-selection to a single physical image. Do not guess
 // between adjacent/overlapping figures or treat a whole background as text.
 const matches=figures.filter(f=>repairIntersection(f,sourceBox)>=total*.92);
 const figure=matches.length===1?matches[0]:null;
 return {sourceBox,figure};
}
export function matchingOcrRepair(repair,ocrBox,figure){
 if(!repair.figure||!repair.figure.every((n,i)=>Math.abs(n-figure[i])<.5))return false;
 const areaOcr=area(ocrBox),intersection=repairIntersection(repair.sourceBox,ocrBox);
 return areaOcr>0&&intersection/areaOcr>=.64;
}
