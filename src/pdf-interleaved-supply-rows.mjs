import {recoverNativeInterleavedBomRows} from './pdf-interleaved-bom.mjs';
// Reading-only proof for interleaved counted supplies. No paint permission.
// Existing graded abrasive proof is not modified by this additional role.
const flat=r=>r?.transform?.length===6&&r.transform[0]>0&&r.transform[3]>0&&!r.transform[1]&&!r.transform[2]&&[...r.transform,r.width,r.height].every(Number.isFinite)&&r.width>0&&r.height>0;
const same=(a,b,tol=.15)=>Math.abs(a-b)<=tol;
const supply=/^• \([1-9]\d*\) (?:HT\d{4,}[A-Z0-9-]* (?:UltraSOLV® (?:Sponge|Foam Swab|Foam Wipers)|MiraWIPES®)|FT\d+ ErgoSCRUB® w\/hook)$/u;
const raised=/^[®™]$/u;
// Closed counted supply role; source identifiers and count remain literal.
export function readInterleavedSupplyRole(text){
 const m=typeof text==='string'&&text.match(/^• \(([1-9]\d*)\) (HT\d{4,}[A-Z0-9-]*) (UltraSOLV®) (Sponge|Foam Swab|Foam Wipers)$/u);
 if(m){const role={Sponge:'無塵清潔海綿','Foam Swab':'無塵泡棉棉棒','Foam Wipers':'無塵泡棉擦拭布'}[m[4]];return '• ('+m[1]+') '+m[2]+' '+m[3]+' '+role;}
 const wipe=typeof text==='string'&&text.match(/^• \(([1-9]\d*)\) (HT\d{4,}[A-Z0-9-]*) (MiraWIPES®)$/u);
 if(wipe)return '• ('+wipe[1]+') '+wipe[2]+' '+wipe[3]+' 高纖無塵布';
 return null;
}

function markBetween(runs,last,next,y,size){
 if(!/[A-Za-z]$/u.test(last.str.trim()))return null;
 const end=last.transform[4]+last.width;
 const matches=runs.filter(r=>raised.test(r.str.trim())&&r.fontName===last.fontName&&r.transform[3]>=size*.45&&r.transform[3]<=size*.85&&r.transform[5]-y>size*.15&&r.transform[5]-y<size*.67&&r.transform[4]-end>=-1.5&&r.transform[4]-end<=size*.2&&(!next||r.transform[4]+r.width<=next.transform[4]+.25));
 if(!matches.length)return null;
 // Coincident marks can include one extra trailing-space advance. Only
 // accept exactly the same glyph, same font, and same physical origin.
 const mark=matches.slice().sort((a,b)=>a.width-b.width)[0];
 if(matches.some(v=>v.str.trim()!==mark.str.trim()||v.fontName!==mark.fontName||!same(v.transform[4],mark.transform[4],.08)||!same(v.transform[5],mark.transform[5],.08)||!same(v.transform[3],mark.transform[3],.08)))return false;
 const right=mark.transform[4]+mark.width;
 if(next){const gap=next.transform[4]-right;if(gap<-.25||gap>size*.8||(!matches.some(v=>/\s$/u.test(v.str))&&gap<size*.18))return false;}
 return {text:mark.str.trim(),indices:matches.map(v=>v.index)};
}
function readSupplyRow(bullet,runs,witnesses){
 const [,,,,x,y]=bullet.transform,size=bullet.transform[3];
 const candidates=runs.filter(r=>r!==bullet&&r.transform[4]>x&&r.transform[4]<x+size*34&&same(r.transform[5],y)&&same(r.transform[3],size));
 candidates.sort((a,b)=>a.transform[4]-b.transform[4]);
 if(candidates.length<3||candidates.length>16)return null;
 let text='•',last=bullet,hits=0;const indices=[bullet.index],duplicates=[];
 for(const r of candidates){
  const src=r.str.trim(),start=r.transform[4],gap=start-(last.transform[4]+last.width);
  if(!src)return null;
  if(last===bullet){if(gap>size*1.4||gap<0||!/^\(/u.test(src))return null;text+=' '+src;}
  else{
   const mark=markBetween(runs,last,r,y,size);
   if(mark===false)return null;
   if(mark){text+=mark.text+' '+src;indices.push(...mark.indices);}
   else if(gap>size*.9)break;
   else if(gap<-.35){
    // Exact repeated original glyph in the independently read native ops.
    // Hyphens are allowed only for this source role, preserving SKUs.
    const char=src[0];if(!/^[A-Z0-9-]$/iu.test(char))return null;
    const evidence=witnesses.filter(g=>g.font===r.fontName&&g.char===char&&same(g.x,start)&&same(g.y,y)&&same(g.size,size)&&same(g.width,-gap,.18));
    if(evidence.length!==1||last.fontName!==r.fontName||!text.endsWith(char)||src.length<2||evidence[0].operatorIndices?.length<2)return null;
    text+=src.slice(1);hits++;duplicates.push(evidence[0]);
   }else text+=(gap>=size*.23?' ':'')+src;
  }
  indices.push(r.index);last=r;
 }
 const tail=markBetween(runs,last,null,y,size);if(tail===false)return null;
 if(tail){text+=tail.text;indices.push(...tail.indices);}
 if(!hits||!supply.test(text)||new Set(indices).size!==indices.length)return null;
 return {text,indices,duplicates,x,y,size,kind:'source-only-supply'};
}
// Cheap source-only prefilter: two separate native bullet baselines with
// a recognized printed supply label. No proof or translation at this stage.
export function mayHaveInterleavedSupplyReads(stream){
 if(!Array.isArray(stream))return false;
 const bullets=stream.filter(r=>flat(r)&&r.str?.trim()==='•');
 const labels=stream.filter(r=>flat(r)&&/\b(?:UltraSOLV|MiraWIPES|ErgoSCRUB)\b/u.test(r.str??''));
 return bullets.filter(b=>labels.some(r=>same(b.transform[5],r.transform[5])&&same(b.transform[3],r.transform[3])&&r.transform[4]>b.transform[4]&&r.transform[4]<b.transform[4]+b.transform[3]*34)).length>=2;
}
export function candidateInterleavedSupplyReads(stream,witnesses){
 if(!Array.isArray(stream)||!Array.isArray(witnesses)||!witnesses.length)return [];
 const runs=stream.flatMap((r,index)=>flat(r)&&r.str?.trim()?[{...r,index}]:[]);
 return runs.filter(r=>r.str.trim()==='•').map(r=>readSupplyRow(r,runs,witnesses)).filter(Boolean);
}
export function recoverInterleavedSupplyReads(stream,witnesses){
 const rows=candidateInterleavedSupplyReads(stream,witnesses);
 const siblings=[...rows,...recoverNativeInterleavedBomRows(stream,witnesses.filter(w=>w.char!=='-'))];
 const proved=rows.filter(a=>siblings.some(b=>{
  if(a===b||!same(a.x,b.x,1)||!same(a.size,b.size,.25)||Math.abs(a.y-b.y)<a.size*.85||Math.abs(a.y-b.y)>a.size*1.5)return false;
  if(a.indices.some(i=>b.indices.includes(i)))return false;
  const ordering=[...a.indices.map(i=>[i,'A']),...b.indices.map(i=>[i,'B'])].sort((x,y)=>x[0]-y[0]).map(x=>x[1]).filter((v,i,all)=>i===0||v!==all[i-1]).join('');
  // Real alternating native stream A/B/A/B, including nested min/max
  // when an additional duplicate trademark is emitted late in the stream.
  return /ABAB|BABA/u.test(ordering);
 }));
 if(proved.some((r,i)=>proved.slice(i+1).some(s=>s.indices.some(x=>r.indices.includes(x)))))return [];
 return proved.sort((a,b)=>b.y-a.y);
}
