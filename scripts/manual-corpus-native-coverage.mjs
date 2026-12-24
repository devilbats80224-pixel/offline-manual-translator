// Text is used only to distinguish whitespace. No source words leave the
// source extractor, and a geometric pass never certifies text or OCR quality.
const maxItems=20_000,maxRows=5_000,maxWork=2_000_000,slop=0.2;
const finiteQuad=a=>Array.isArray(a)&&a.length===4&&a.every(Number.isFinite);
const box=a=>finiteQuad(a)&&a[0]<a[2]&&a[1]<a[3];
const contains=(a,b)=>a[0]<=b[0]&&a[1]<=b[1]&&a[2]>=b[2]&&a[3]>=b[3];
const overlap=(a,b)=>[Math.max(a[0],b[0]),Math.max(a[1],b[1]),Math.min(a[2],b[2]),Math.min(a[3],b[3])];

function runBounds(item,style){
 // PDF.js gives the run transform in source user coordinates, before any
 // page /Rotate or display zoom. Font ascender/descender bound the cross axis.
 const t=item.transform;
 if(!Array.isArray(t)||t.length!==6||!t.every(Number.isFinite)||
    !(Number.isFinite(item.width)&&item.width>0)||!(Number.isFinite(item.height)&&item.height>0)||
    !style||style.vertical||item.dir==='ttb'||!(Number.isFinite(style.ascent)&&Number.isFinite(style.descent))||
    style.ascent<=style.descent||style.ascent>4||style.descent< -4)return null;
 const [a,b,c,d,x,y]=t,scale=Math.hypot(a,b);
 if(!scale||!Number.isFinite(scale)||Math.abs(a*d-b*c)<=1e-8)return null;
 const dx=item.width*a/scale,dy=item.width*b/scale;
 const points=[];
 for(const advance of [0,1])for(const offset of [style.descent,style.ascent])
  points.push([x+dx*advance+c*offset,y+dy*advance+d*offset]);
 const result=[Math.min(...points.map(p=>p[0])),Math.min(...points.map(p=>p[1])),
  Math.max(...points.map(p=>p[0])),Math.max(...points.map(p=>p[1]))];
 return box(result)?result:null;
}

// A run may legitimately be split into several adjacent inventory regions
// (for example, two cells emitted as a source run). Require their union to
// cover it, not merely the run's center or any overlap with a rectangle.
function covered(run,owners,tick){
 const cut=[];
 for(const owner of owners){
  tick();
  if(contains(owner,run))return true;
  const hit=overlap(owner,run);
  if(box(hit))cut.push(hit);
 }
 if(!cut.length)return false;
 const xs=[...new Set([run[0],run[2],...cut.flatMap(r=>[r[0],r[2]])])].sort((a,b)=>a-b);
 for(let i=1;i<xs.length;i++){
  const left=xs[i-1],right=xs[i],spans=[];
  for(const r of cut){tick();if(r[0]<=left&&r[2]>=right)spans.push([r[1],r[3]]);}
  spans.sort((a,b)=>a[0]-b[0]);
  let frontier=run[1];
  for(const [start,end] of spans){
   if(start>frontier)return false;
   frontier=Math.max(frontier,end);
   if(frontier>=run[3])break;
  }
  if(frontier<run[3])return false;
 }
 return true;
}
export function nativeCorpusCoverage(textContent,view,rects){
 if(!box(view)||!Array.isArray(rects)||rects.length>maxRows||
    !Array.isArray(textContent?.items)||textContent.items.length>maxItems)return 'source-native-geometry-unverified';
 const owners=rects.filter(r=>box(r)&&contains(view,r)).map(r=>[r[0]-slop,r[1]-slop,r[2]+slop,r[3]+slop]);
 let work=0;
 const tick=()=>{if(++work>maxWork)throw Error('coverage-budget');};
 try{
  for(const item of textContent.items){
   if(typeof item?.str!=='string'||!item.str.trim())continue;
   const bounds=runBounds(item,textContent.styles?.[item.fontName]);
   if(!bounds)return 'source-native-geometry-unverified';
   const visible=overlap(bounds,view);
   // The source crop box limits the visible portion, including rotated pages.
   if(box(visible)&&!covered(visible,owners,tick))return 'source-native-text-unowned';
  }
  return null;
 }catch{return 'source-native-geometry-unverified';}
}
