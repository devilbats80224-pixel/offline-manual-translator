const clamp=n=>Math.max(0,Math.min(1,n));
export function boxFromPoints(r,a,b){
 if(!r||r.width<1||r.height<1||![...a,...b].every(Number.isFinite))return null;
 const x1=clamp((a[0]-r.left)/r.width),x2=clamp((b[0]-r.left)/r.width);
 const y1=clamp((a[1]-r.top)/r.height),y2=clamp((b[1]-r.top)/r.height);
 const x=Math.min(x1,x2),y=Math.min(y1,y2),w=Math.abs(x1-x2),h=Math.abs(y1-y2);
 return w*r.width>=7&&h*r.height>=7?{x,y,w,h}:null;
}
export function repairNotes(rows,maxPage=400){
 if(!Array.isArray(rows)||rows.length>200)throw Error('補譯最多存 200 處。');
 return rows.map(({page,box,source,translation})=>{
   if(!Number.isInteger(page)||page<1||page>maxPage)throw Error('補譯頁碼不在文件內。');
   const {x,y,w,h}=box??{};
   if(![x,y,w,h].every(Number.isFinite)||x<0||y<0||w<=0||h<=0||x+w>1.000001||y+h>1.000001)
     throw Error('補譯框選範圍不在頁面內。');
   if(typeof source!=='string'||typeof translation!=='string'||!source.trim()||!translation.trim()||source.length>1400||translation.length>2200)
     throw Error('補譯原文或譯文空白或太長。');
   return {page,box:{x,y,w,h},source,translation};
 });
}
export const repairCard=note=>({label:'PDF 第 '+note.page+' 頁 · 框選補譯',lines:[note.source],result:[note.translation],review:true,caution:false});
