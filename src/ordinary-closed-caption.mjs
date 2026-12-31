// Source-owned visual-only fallback for conventional red outlined figure
// captions. Use real original/current canvases, no OCR, PDF replay or target
// line-count/width-match requirement. All original artwork stays untouched.
const valid=b=>Array.isArray(b)&&b.length===4&&b.every(Number.isFinite)&&b[0]<b[2]&&b[1]<b[3];
const overlaps=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
export function closedWhiteCaptionRegion({original,host,width:W,height:H,boxes,foreign=[]}={}){
 if(!Number.isSafeInteger(W)||!Number.isSafeInteger(H)||W<1||H<1||original?.length!==W*H*4||host?.length!==W*H*4||!Array.isArray(boxes)||!boxes.length||!boxes.every(valid)||!foreign.every(valid))return null;
 const [a,b,c,d]=[Math.floor(Math.min(...boxes.map(x=>x[0]))),Math.floor(Math.min(...boxes.map(x=>x[1]))),Math.ceil(Math.max(...boxes.map(x=>x[2]))),Math.ceil(Math.max(...boxes.map(x=>x[3])))];
 if(a<2||b<2||c>=W-2||d>=H-2)return null;
 const red=(x,y)=>{let i=(y*W+x)*4;return original[i]>120&&original[i]>original[i+1]+55&&original[i]>original[i+2]+55};
 const horizontal=y=>{let n=0;for(let x=a;x<c;x++)if(red(x,y))n++;return n/(c-a)>.82};
 // Search the nearest actual enclosing outline. No target width cap.
 let top=-1,bottom=-1,left=-1,right=-1;
 for(let y=b-1;y>=0;y--)if(horizontal(y)){top=y;break;}
 for(let y=d;y<H;y++)if(horizontal(y)){bottom=y;break;}
 if(top<0||bottom<0)return null;
 const vertical=x=>{let n=0;for(let y=top;y<=bottom;y++)if(red(x,y))n++;return n/(bottom-top+1)>.80};
 for(let x=a-1;x>=0;x--)if(vertical(x)){left=x;break;}
 for(let x=c;x<W;x++)if(vertical(x)){right=x;break;}
 if(left<0||right<0)return null;
 const region=[left+2,top+2,right-1,bottom-1];
 if(!valid(region)||boxes.some(q=>q[0]<region[0]||q[1]<region[1]||q[2]>region[2]||q[3]>region[3])||foreign.some(q=>overlaps(q,region)))return null;
 // White/grayscale text backing only. Compare the current original owner
 // before deletion, not the expected translated pixels. Reject any photo,
 // separate label, arrow, already-painted target, or foreign ink.
 let ink=0;
 for(let y=region[1];y<region[3];y++)for(let x=region[0];x<region[2];x++){
  let i=(y*W+x)*4,r=original[i],g=original[i+1],bl=original[i+2];
  if(original[i+3]!==255||Math.max(r,g,bl)-Math.min(r,g,bl)>12||[0,1,2,3].some(j=>original[i+j]!==host[i+j]))return null;
  if(Math.min(r,g,bl)<240){ink++;if(!boxes.some(q=>x>=q[0]-3&&x<q[2]+3&&y>=q[1]-3&&y<q[3]+3))return null;}
 }
 return ink?region:null;
}
// The same source-owner transaction for ordinary unboxed paragraphs.
 // Only actual unchanged original white backing with disjoint native source
 // membership. A verified blue printed part number may keep its ink colour.
export function whiteBodyOwnerRegion({original,host,width:W,height:H,boxes,foreign=[],source,target}={}){
 if(!Number.isSafeInteger(W)||!Number.isSafeInteger(H)||original?.length!==W*H*4||host?.length!==W*H*4||!Array.isArray(boxes)||!boxes.length||!boxes.every(valid)||!foreign.every(valid)||typeof source!=='string'||typeof target!=='string')return null;
 const region=[Math.floor(Math.min(...boxes.map(q=>q[0])))-2,Math.floor(Math.min(...boxes.map(q=>q[1])))-2,Math.ceil(Math.max(...boxes.map(q=>q[2])))+2,Math.ceil(Math.max(...boxes.map(q=>q[3])))+2];
 if(!valid(region)||region[0]<0||region[1]<0||region[2]>W||region[3]>H||foreign.some(q=>overlaps(q,region)))return null;
 const codes=[...new Set(source.match(/\bHT[0-9][A-Z0-9-]+\b/gu)??[])].filter(q=>target.includes(q));
 let ink=0,blue=0,white=0;
 for(let y=region[1];y<region[3];y++)for(let x=region[0];x<region[2];x++){
  const i=(y*W+x)*4,r=original[i],g=original[i+1],b=original[i+2];
  if(original[i+3]!==255||[0,1,2,3].some(j=>original[i+j]!==host[i+j]))return null;
  if(Math.min(r,g,b)>=246){white++;continue;}
  if(!boxes.some(q=>x>=q[0]-2&&x<q[2]+2&&y>=q[1]-2&&y<q[3]+2))return null;
  if(Math.max(r,g,b)-Math.min(r,g,b)>12){if(!codes.length||b<r+15||g<r+8)return null;blue++;}
  ink++;
 }
 // The backing must really be a white body area, not a photo/coloured band.
 if(!ink||white<=ink)return null;
 return {region,blueCodes:blue?codes:[]};
}
const family='"PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';
function wrap(text,width,measure){
 const parts=text.match(/[A-Za-z0-9®™*–—-]+(?:[./%][A-Za-z0-9]+)*|[^A-Za-z0-9®™*–—-]/gu)??[],tokens=[];
 for(const t of parts){if('。，、；：！？）)]』」》'.includes(t)&&tokens.length)tokens[tokens.length-1]+=t;else tokens.push(t);}
 const rows=[];let line='';
 for(const t of tokens){if(line.trim()&&measure(line+t)>width){rows.push(line.trim());line=t.trimStart();}else line+=t;}
 if(line.trim())rows.push(line.trim());return rows;
}
export function prepareClosedWhiteCaption({before,host,boxes,foreign=[],translation,source,unboxed=false,createCanvas,current}={}){
 try{
  if(typeof translation!=='string'||!/\p{Script=Han}/u.test(translation)||!current?.()||!before||!host)return null;
  const W=before.width,H=before.height;if(host.canvas.width!==W||host.canvas.height!==H)return null;
  const original=before.getContext('2d').getImageData(0,0,W,H),prior=host.getImageData(0,0,W,H),proof=unboxed?whiteBodyOwnerRegion({original:original.data,host:prior.data,width:W,height:H,boxes,foreign,source,target:translation}):null,region=unboxed?proof?.region:closedWhiteCaptionRegion({original:original.data,host:prior.data,width:W,height:H,boxes,foreign});
  if(!region)return null;
  const [x,y,x1,y1]=region,w=x1-x,h=y1-y,canvas=createCanvas(w,h),ctx=canvas.getContext('2d');
  const natural=Math.max(1,Math.floor(Math.min(...boxes.map(q=>q[3]-q[1]))*.86));
  let plan=null;const padding=Math.max(2,Math.round(natural*.18));
  for(let size=natural;size>=1;size--){
   ctx.font=size+'px '+family;const lines=wrap(translation,w-2*padding,s=>ctx.measureText(s).width);
   if(!lines.length||lines.some(s=>ctx.measureText(s).width>w-2*padding))continue;
   const ms=lines.map(s=>ctx.measureText(s)),asc=Math.max(...ms.map(m=>m.actualBoundingBoxAscent||size)),desc=Math.max(...ms.map(m=>m.actualBoundingBoxDescent||0)),step=Math.ceil(asc+desc+Math.max(1,size*.13));
   if(asc+desc+(lines.length-1)*step<=h-2*padding){plan={size,lines,asc,desc,step};break;}
  }
  if(!plan||!current())return null;
  ctx.fillStyle='white';ctx.fillRect(0,0,w,h);ctx.fillStyle='black';ctx.font=plan.size+'px '+family;ctx.textBaseline='alphabetic';
  const placed=[];for(const [i,line]of plan.lines.entries()){const baseline=padding+plan.asc+i*plan.step,metric=ctx.measureText(line);if(proof?.blueCodes?.length){let xx=padding,rest=line;const re=new RegExp('('+proof.blueCodes.join('|')+')','g');for(const seg of rest.split(re)){if(!seg)continue;ctx.fillStyle=proof.blueCodes.includes(seg)?'#0069a7':'black';ctx.fillText(seg,xx,baseline);xx+=ctx.measureText(seg).width;}}else ctx.fillText(line,padding,baseline);placed.push([x+padding,y+baseline-(metric.actualBoundingBoxAscent||plan.asc),x+padding+metric.width,y+baseline+(metric.actualBoundingBoxDescent||plan.desc)]);}
  const data=ctx.getImageData(0,0,w,h),backup=host.getImageData(x,y,w,h);
  // Every change is in the proven caption interior; actual red border and
  // all neighboring source artwork are never written to.
  return {region,boxes:placed,imageData:data,x,y,plan,commit:()=>{if(!current())return false;const check=host.getImageData(x,y,w,h).data;if(check.some((v,i)=>v!==backup.data[i]))return false;host.putImageData(data,x,y);if(!current()){host.putImageData(backup,x,y);return false;}return true;},rollback:()=>host.putImageData(backup,x,y)};
 }catch{return null;}
}
