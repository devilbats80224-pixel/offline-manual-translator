import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
const normal=s=>s.normalize('NFC').replace(/\s/gu,'');
// Exact authored native member/visible glyph order; independent of target placement.
export function composeInterleavedOwnedCellRows(rows,raw,spec){
 try{
  if(!Array.isArray(rows)||!Array.isArray(raw)||!Array.isArray(spec?.members)||!Array.isArray(spec.fragmentSHA)||spec.members.length!==spec.fragmentSHA.length||spec.members.length<2)return null;
  const hits=rows.flatMap((q,i)=>spec.members.every((n,j)=>rows[i+j]?.ordinal===n&&sha(rows[i+j].b.text)===spec.fragmentSHA[j])?[i]:[]);
  if(hits.length!==1)return null;
  const start=hits[0],pieces=rows.slice(start,start+spec.members.length),indices=pieces.flatMap(q=>q.indices);
  if(!indices.length||indices.some((n,i)=>!Number.isSafeInteger(n)||i&&n<=indices[i-1])||new Set(indices).size!==indices.length)return null;
  const selected=new Set(indices),records=indices.map(i=>raw[i]),y=pieces[0].b.y,h=pieces[0].b.h;
  if(pieces.some(q=>q.b.y!==y||q.b.h!==h||normal(q.indices.map(i=>raw[i]?.str??'').join(''))!==normal(q.b.text)))return null;
  const geom=r=>{const t=r?.transform;return typeof r?.str==='string'&&normal(r.str)&&Array.isArray(t)&&t.length===6&&t.every(Number.isFinite)&&t[0]>0&&t[3]>0&&t[1]===0&&t[2]===0&&Number.isFinite(r.width)&&r.width>0&&Number.isFinite(r.height)&&r.height>0?[t[4],t[5],t[4]+r.width,r.height]:null;};
  if(records.some(r=>!geom(r)||r.transform[5]!==y||r.height!==h))return null;
  const visual=records.slice().sort((a,b)=>a.transform[4]-b.transform[4]),rects=visual.map(geom);
  if(rects.some((q,i)=>i&&rects[i-1][2]>q[0]))return null;
  if(sha(normal(records.map(r=>r.str).join('')))!==spec.operatorRawSHA||sha(normal(visual.map(r=>r.str).join('')))!==spec.visibleRawSHA)return null;
  const l=rects[0][0],r=rects.at(-1)[2];
  if(raw.some((q,i)=>{const g=geom(q);return !selected.has(i)&&g&&g[1]===y&&g[0]<r&&l<g[2];}))return null;
  const operatorText=pieces.map(q=>q.b.text).join(' '),b={...pieces[0].b,text:operatorText,orig:operatorText,x:l,w:r-l,h,y};
  return [...rows.slice(0,start),{b,indices,ordinal:pieces[0].ordinal,joined:true},...rows.slice(start+pieces.length)];
 }catch{return null;}
}
