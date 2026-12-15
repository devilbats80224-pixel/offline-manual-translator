// Fail-closed acceptance helper. Inputs are independent observations from the
// original and rendered page, not layout claims emitted by the translator.
// Boxes are normalized [left, top, right, bottom] in one page's coordinate system.
const normalize=text=>String(text??'').normalize('NFC').replace(/\s+/gu,' ').trim();
const legalBox=box=>Array.isArray(box)&&box.length===4&&box.every(n=>Number.isFinite(n)&&n>=0&&n<=1)&&box[0]<box[2]&&box[1]<box[3];
const span=(n,a,b)=>Math.max(0,Math.min(n[b],a[b])-Math.max(n[b-2],a[b-2]));
function overlaps(a,b){
 const horizontal=span(a,b,2),vertical=span(a,b,3);
 return horizontal>=.55*Math.min(a[2]-a[0],b[2]-b[0])&&vertical>=.55*Math.min(a[3]-a[1],b[3]-b[1]);
}
const anchorLiteral=value=>value.replace(/[.*+?^$${}()|[\]\\]/gu,'\\$&');
const protectedAnchor=(text,anchor)=>new RegExp('(?<![A-Za-z0-9_.-])'+anchorLiteral(anchor)+'(?![A-Za-z0-9_.-])','u').test(text);
export function auditSourcePaint(sourceRegions,translatedUnits,renderedRegions){
 const unique=(rows,title)=>{
  const map=new Map();
  for(const row of rows){
   if(typeof row.id!=='string'||!row.id||map.has(row.id))throw Error('Duplicate '+title+' region ID or missing ID');
   map.set(row.id,row);
  }
  return map;
 };
 unique(sourceRegions,'source');
 const units=unique(translatedUnits,'translated');
 if([...sourceRegions,...renderedRegions].some(r=>!legalBox(r.box)))throw Error('Invalid normalized region geometry');
 return sourceRegions.map(region=>{
  const {id,box,text:source,anchors=[]}=region;
  const unit=units.get(id);
  const draft=unit?.draft??null;
  const nearby=renderedRegions.filter(r=>overlaps(box,r.box));
  const covers=(a,b)=>Boolean(b)&&normalize(a).includes(normalize(b));
  const matched=nearby.find(r=>covers(r.text,draft));
  const remaining=nearby.find(r=>covers(r.text,source));
  const observed=(remaining??matched??nearby[0])?.text??null;
  const result=state=>({id,state,box:[...box],source,draft,observed,anchors:[...anchors]});
  if(!unit)return result('not-extracted');
  if(!draft||normalize(draft)===normalize(source)||!/[\p{Script=Han}]/u.test(draft))return result('not-translated');
  if(unit.protected)return result('protected-original');
  if(remaining)return result('source-still-visible');
  if(nearby.some(r=>/[\p{Script=Han}]/u.test(r.text)&&anchors.some(a=>protectedAnchor(r.text,a))&&anchors.some(a=>!protectedAnchor(r.text,a)))||
      anchors.some(a=>!protectedAnchor(draft,a)))return result('anchor-drift');
  if(matched)return result('painted');
  if(renderedRegions.some(r=>covers(r.text,draft)))return result('wrong-location');
  return result('unconfirmed-output');
 });
}
