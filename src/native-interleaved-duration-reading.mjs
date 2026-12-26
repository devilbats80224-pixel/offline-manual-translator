// Source-only reconstruction for interleaved native comparison-table rows.
// A duplicated glyph is removed only with the existing visible operator
// witness; this does not replace any native unit or grant physical paint.
const close=(a,b,t=.15)=>Math.abs(a-b)<=t;
const flat=r=>r?.dir==='ltr'&&typeof r.str==='string'&&r.str.trim()&&typeof r.fontName==='string'&&Array.isArray(r.transform)&&r.transform.length===6&&r.transform[0]>0&&r.transform[3]>0&&!r.transform[1]&&!r.transform[2]&&[...r.transform,r.width,r.height].every(Number.isFinite)&&r.width>0&&r.height>0;
// Native advance envelopes are source geometry, not target-paint
// permission. Nonhorizontal, RTL and shifted-baseline foreign runs cannot
// disappear through the candidate filter. Conservatively stop on malformed
// nonblank geometry or any intersecting foreign advance envelope.
function advanceEnvelope(r,styles){
 const m=r?.transform;
 if(!Array.isArray(m)||m.length!==6||![...m,r.width,r.height].every(Number.isFinite)||r.width<0||r.height<=0)return null;
 const [a,b,c,d,x,y]=m,u=Math.hypot(a,b),v=Math.hypot(c,d);
 if(u<=0||v<=0||!['ltr','rtl','ttb'].includes(r.dir))return null;
 const style=styles&&Object.hasOwn(styles,r.fontName)?styles[r.fontName]:null;
 // Use only the actual PDF.js horizontal source font metrics, if known;
 // otherwise retain the wider conservative envelope. This is not an ink
 // erase box. Metrics separate adjacent baseline rows only in this proof.
 const metric=style?.vertical===false&&Number.isFinite(style.ascent)&&style.ascent>=.5&&style.ascent<=2&&Number.isFinite(style.descent)&&style.descent<=0&&style.descent>=-1;
 const normalRange=metric?[r.height*style.descent,r.height*style.ascent]:[-r.height*.25,r.height];
 const points=[];
 for(const along of (r.dir==='ltr'?[0,r.width]:[-r.width,r.width]))for(const normal of normalRange){
  points.push([x+along*a/u+normal*c/v,y+along*b/u+normal*d/v]);
 }
 if(points.some(q=>!q.every(Number.isFinite)))return null;
 return [Math.min(...points.map(q=>q[0])),Math.min(...points.map(q=>q[1])),Math.max(...points.map(q=>q[0])),Math.max(...points.map(q=>q[1]))];
}
const intersects=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
function clearForeignAdvances(raw,groups,styles){
 const taken=new Set(groups.flat()),regions=[];
 for(const group of groups){
  const boxes=group.map(i=>advanceEnvelope(raw[i],styles));if(boxes.some(b=>!b))return false;
  regions.push([Math.min(...boxes.map(b=>b[0])),Math.min(...boxes.map(b=>b[1])),Math.max(...boxes.map(b=>b[2])),Math.max(...boxes.map(b=>b[3]))]);
 }
 return raw.every((r,i)=>{
  if(taken.has(i)||typeof r?.str!=='string'||!r.str.trim())return true;
  const box=advanceEnvelope(r,styles);return !!box&&!regions.some(b=>intersects(b,box));
 });
}
function chain(start,candidates,witnesses,finish){
 let text=start.str,last=start;const used=[start.index],duplicates=[];
 for(const row of candidates){
  if(row.index===last.index||row.transform[4]<=last.transform[4]||row.fontName!==start.fontName)return null;
  if(finish(text))break;
  const x=row.transform[4],gap=x-last.transform[4]-last.width;
  if(gap<-.35){
   const char=row.str[0],hits=witnesses.filter(g=>g.char===char&&g.font===row.fontName&&close(g.x,x)&&close(g.y,row.transform[5])&&close(g.size,row.transform[3])&&close(g.width,-gap,.18)&&Array.isArray(g.operatorIndices)&&g.operatorIndices.length>=2&&g.operatorIndices.every(i=>Number.isSafeInteger(i)&&i>=0)&&new Set(g.operatorIndices).size===g.operatorIndices.length);
   if(!/^[A-Za-z]$/u.test(char)||!text.endsWith(char)||row.str.length<2||hits.length!==1||duplicates.some(g=>g.operatorIndices.some(i=>hits[0].operatorIndices.includes(i))))return null;
   text+=row.str.slice(1);duplicates.push(hits[0]);
  }else if(gap>=-.35&&gap<=.25)text+=row.str;
  else return null;
  used.push(row.index);last=row;if(used.length>12)return null;
 }
 return finish(text)&&duplicates.length?{text,used,duplicates,last}:null;
}
const label=text=>/^New Procedure:$/u.test(text);
const procedure=text=>/^(\d{1,4} minutes?) using ([A-Z][A-Za-z]*(?: [A-Z][A-Za-z]*){0,3})[’']s products with$/u.exec(text);
// No file pin, page number or full source string: same typed geometry,
// heading and liquid continuation can recover a new document source.
export function recoverInterleavedDurationReading(raw,witnesses,styles=null){
 if(!Array.isArray(raw)||raw.length>1500||!Array.isArray(witnesses)||!witnesses.length)return null;
 const runs=raw.flatMap((r,index)=>flat(r)?[{...r,index}]:[]),results=[];
 for(const start of runs.filter(r=>/^\d{1,4} minutes?\b/u.test(r.str))){
  const [,,,,x,y]=start.transform,size=start.transform[3];
  const same=r=>r.fontName===start.fontName&&close(r.transform[5],y)&&close(r.transform[3],size)&&close(r.transform[0],start.transform[0]);
  const row=runs.filter(r=>same(r)&&r.transform[4]>x&&r.transform[4]<x+size*36).sort((a,b)=>a.transform[4]-b.transform[4]);
  const main=chain(start,row,witnesses,procedure);if(!main||main.duplicates.length<2)continue;
  const mainRight=main.last.transform[4]+main.last.width;
  if(runs.some(r=>!main.used.includes(r.index)&&close(r.transform[5],y)&&r.transform[4]<mainRight&&r.transform[4]+r.width>x))continue;
  const left=runs.filter(r=>close(r.transform[5],y)&&close(r.transform[3],size)&&r.transform[4]<x-size*2).sort((a,b)=>a.transform[4]-b.transform[4]);
  const headings=left.flatMap((r,i)=>/^Ne/u.test(r.str)?[chain(r,left.slice(i+1).filter(a=>a.fontName===r.fontName&&close(a.transform[0],r.transform[0])),witnesses,label)]:[]).filter(Boolean);
  if(headings.length!==1||headings[0].last.transform[4]+headings[0].last.width>x-size*2)continue;
  const headingStart=left.find(r=>r.index===headings[0].used[0]).transform[4],headingRight=headings[0].last.transform[4]+headings[0].last.width;
  if(left.some(r=>!headings[0].used.includes(r.index)&&r.transform[4]<headingRight&&r.transform[4]+r.width>headingStart))continue;
  const tail=runs.filter(r=>r.str==='DI water'&&r.fontName===start.fontName&&close(r.transform[4],x,.25)&&close(r.transform[3],size)&&close(r.transform[0],start.transform[0])&&y-r.transform[5]>=size*.95&&y-r.transform[5]<=size*1.55);
  if(tail.length!==1)continue;
  const end=tail[0],tailRight=end.transform[4]+end.width;
  if(runs.some(r=>r.index!==end.index&&close(r.transform[5],end.transform[5])&&r.transform[4]<tailRight&&r.transform[4]+r.width>x))continue;
  if(!clearForeignAdvances(raw,[main.used,headings[0].used,[end.index]],styles))continue;
  const allOperators=[...main.duplicates,...headings[0].duplicates].flatMap(g=>g.operatorIndices);if(new Set(allOperators).size!==allOperators.length)continue;
  const m=procedure(main.text),source=main.text+' '+end.str,target='耗時 '+m[1].replace(/ minutes?$/u,' 分鐘')+'，使用 '+m[2]+' 的產品搭配去離子水。';
  results.push({source,target,sourceDuration:m[1],indices:[...main.used,end.index],headingIndices:headings[0].used,duplicateOperators:[...main.duplicates,...headings[0].duplicates].map(g=>g.operatorIndices.slice()),sourceOnly:true,paintAuthority:false,automaticStore:false});
 }
 return results.length===1?results[0]:null;
}
