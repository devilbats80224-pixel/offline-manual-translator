// Existing independently reviewed public source readings only. No original
// manual text is bundled: the exact source is reconstructed from live native
// glyph members under a full-edition, raw-page and native-geometry digest.
// This proof is reading-only; never an owner, placement or learning grant.
import catalog from './public-reconstructed-body-catalog.json' with {type:'json'};
const freeze=x=>{if(x&&typeof x==='object'){for(const v of Object.values(x))freeze(v);Object.freeze(x);}return x;};
freeze(catalog);
const byPage=new Map(catalog.map(g=>[g.edition+':'+g.page,g]));
const digest=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
const shaText=text=>digest(new TextEncoder().encode(text));
const own=(x,k)=>{const d=Object.getOwnPropertyDescriptor(x,k);return !!d&&Object.hasOwn(d,'value');};
const finite=n=>typeof n==='number'&&Number.isFinite(n);
function dense(a,max){if(!Array.isArray(a)||a.length>max||Reflect.ownKeys(a).length!==a.length+1)return false;for(let i=0;i<a.length;i++)if(!own(a,String(i)))return false;return true;}
export const publicReconstructedBodyPages=Object.freeze(catalog.map(({edition,page,pageCount,rotation,rawCount})=>Object.freeze({edition,page,pageCount,rotation,rawCount})));
function snapshot(raw,section){
 if(!raw||!own(raw,'items')||!dense(raw.items,1500)||!section||!['p','view','units'].every(k=>own(section,k))||!own(section.view,'rotation')||!dense(section.units,1500))return null;
 const items=raw.items,units=section.units,rawRows=[],nativeRows=[],transforms=[],boxes=[];
 for(const u of items){
  if(!u||!['str','dir','transform','width','height','hasEOL'].every(k=>own(u,k))||typeof u.str!=='string'||typeof u.dir!=='string'||!dense(u.transform,6)||u.transform.length!==6||!u.transform.every(finite)||!finite(u.width)||!finite(u.height)||typeof u.hasEOL!=='boolean')return null;
  transforms.push(u.transform);rawRows.push([u.str,u.dir,u.transform.slice(),u.width,u.height,u.hasEOL]);
 }
 for(const u of units){
  if(!u||!['text','orig','boxes'].every(k=>own(u,k))||typeof u.text!=='string'||u.orig!==u.text||!dense(u.boxes,20)||!u.boxes.length)return null;
  const row=[];boxes.push(u.boxes);
  for(const b of u.boxes){
   if(!b||!['x','y','w','h'].every(k=>own(b,k)&&finite(b[k]))||Object.hasOwn(b,'noOverlay')&&(!own(b,'noOverlay')||typeof b.noOverlay!=='boolean'))return null;
   row.push([b.x,b.y,b.w,b.h,b.noOverlay===true]);
  }
  nativeRows.push([u.text,u.orig,row]);
 }
 return {raw,section,items,units,view:section.view,p:section.p,rotation:section.view.rotation,itemRefs:items.slice(),unitRefs:units.slice(),transforms,boxes,boxRefs:boxes.map(b=>b.slice()),rawRows,nativeRows,rawShape:JSON.stringify(rawRows),nativeShape:JSON.stringify([section.p,section.view.rotation,nativeRows])};
}
const equalRefs=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
function live(s){
 try{const n=snapshot(s.raw,s.section);return !!n&&n.items===s.items&&n.units===s.units&&n.view===s.view&&n.p===s.p&&n.rotation===s.rotation&&n.rawShape===s.rawShape&&n.nativeShape===s.nativeShape&&equalRefs(n.itemRefs,s.itemRefs)&&equalRefs(n.unitRefs,s.unitRefs)&&equalRefs(n.transforms,s.transforms)&&equalRefs(n.boxes,s.boxes)&&n.boxRefs.every((b,i)=>equalRefs(b,s.boxRefs[i]));}catch{return false;}
}
// Explicit multi-member, source-reading-only page format. Each complete
// joined clause must own its distinct consecutive native members; the exact
// union of changed members is the affected list. Retained singleton readings
// may keep the existing exact old target hash, but never grant authority to
// another group or to an overlapping row. Legacy primary/raw formats keep
// their original validator unchanged.
function nativeReadingPartition(g,rows){
 if(g.nativeGroups!==true||Object.hasOwn(g,'primaryGroups')||!dense(g.members,20)||!g.members.length||!dense(g.affected,100)||!g.affected.length)return false;
 const affected=g.affected.map(x=>x?.index);
 if(affected.some((i,k)=>!Number.isSafeInteger(i)||!rows[i]||k>0&&i<=affected[k-1]))return false;
 const owned=[];let last=-1;
 for(const m of g.members){
  if(!m||Object.hasOwn(m,'indices')||Object.hasOwn(m,'slices'))return false;
  const joined=Object.hasOwn(m,'nativeIndices'),single=Number.isInteger(m.index);
  if(joined===single||Object.hasOwn(m,'index')!==single)return false;
  const indices=joined?m.nativeIndices:[m.index];
  if(!dense(indices,20)||indices.length<(joined?2:1)||indices.some((i,k)=>!Number.isSafeInteger(i)||!rows[i]||i<=last||k>0&&i!==indices[k-1]+1))return false;
  last=indices.at(-1);
  if(m.targetSHA===null){
   if(joined||typeof m.retainTargetSHA!=='string'||Object.hasOwn(m,'target')||affected.includes(indices[0]))return false;
  }else{
   if(typeof m.target!=='string'||typeof m.targetSHA!=='string'||Object.hasOwn(m,'retainTargetSHA')||indices.some(i=>!affected.includes(i)))return false;
   owned.push(...indices);
  }
 }
 return equalRefs(owned,affected);
}
const tokens=new WeakMap(),proofs=new WeakMap();
export async function preparePublicReconstructedBodyReading({source,edition,pageCount,raw,section,sections=null}={}){
 try{
  if(typeof edition!=='string'||!section||!own(section,'p')||!Number.isSafeInteger(section.p)||!(source instanceof Uint8Array)||Object.getPrototypeOf(source)!==Uint8Array.prototype||source.length>24*1024*1024||!source.length)return null;
  const g=byPage.get(edition+':'+section.p);if(!g||pageCount!==g.pageCount)return null;
  const s=snapshot(raw,section);if(!s||s.rotation!==g.rotation||s.items.length!==g.rawCount||Object.hasOwn(g,'nativeGroups')&&!nativeReadingPartition(g,s.nativeRows))return null;
  const bytes=Uint8Array.from(source),sameBytes=()=>source.length===bytes.length&&bytes.every((b,i)=>b===source[i]);
  const current=()=>live(s)&&sameBytes();
  if(await digest(bytes)!==g.edition||!current()||await shaText(s.rawShape)!==g.rawSHA||!current()||await shaText(s.nativeShape)!==g.nativeSHA||!current())return null;
  for(const r of g.affected)if(!s.nativeRows[r.index]||await shaText(s.nativeRows[r.index][0])!==r.sourceSHA||!current())return null;
  const readings=[];
  for(const m of g.members){
   let text;
   if(Number.isInteger(m.index)){text=s.nativeRows[m.index]?.[0];}
   else if(Object.hasOwn(m,'nativeIndices')){
    // One reviewed joined native clause, never independently authorizing any
    // member or accepting arbitrary merged text. Each original physical row
    // is already pinned as affected under the same immutable page proof.
    if(g.nativeGroups!==true&&(!dense(m.nativeIndices,20)||m.nativeIndices.length<2||m.nativeIndices.length!==g.affected.length||
       m.nativeIndices.some((i,k)=>!Number.isSafeInteger(i)||i!==g.affected[k].index||(k>0&&i!==m.nativeIndices[k-1]+1)||!s.nativeRows[i])))return null;
    text=m.nativeIndices.map(i=>s.nativeRows[i][0]).join(' ');
   }
   else{
    if(!dense(m.indices,1500)||new Set(m.indices).size!==m.indices.length||!dense(m.slices,1500))return null;
    const allowed=new Set(m.indices),parts=[];
    for(const [i,k,n] of m.slices){
     const a=s.rawRows[i]?.[0];
     if(!allowed.has(i)||!Number.isSafeInteger(k)||k<0||!Number.isSafeInteger(n)||n<1||typeof a!=='string'||k+n>a.length)return null;
     parts.push(a.slice(k,k+n));
    }
    text=parts.join('');
   }
   if(typeof text!=='string'||await shaText(text)!==m.sourceSHA||!current()||m.targetSHA!==null&&(typeof m.target!=='string'||await shaText(m.target)!==m.targetSHA||!current()))return null;
   readings.push(Object.freeze({source:text,sourceSHA:m.sourceSHA,target:m.target??null,targetSHA:m.targetSHA,retainTargetSHA:m.retainTargetSHA??null,index:m.index??null,sourceOnly:true,review:true,paintAuthority:false,ownerApproved:false,automaticStore:false}));
  }
  const primaryGroups=[];
  if(Object.hasOwn(g,'primaryGroups')){
   if(!dense(g.primaryGroups,20)||g.primaryGroups.length!==readings.length)return null;
   const seen=new Set();
   for(const [i,group] of g.primaryGroups.entries()){
    if(group.member!==i||!dense(group.rows,20)||!group.rows.length||!dense(group.joiners,20)||group.joiners.length!==group.rows.length-1||group.joiners.some(j=>j!==' '&&j!=='：'))return null;
    const pieces=[],sources=[];
    for(const [k,r] of group.rows.entries()){
     const row=s.nativeRows[r.index];
     if(!row||seen.has(r.index)||k&&r.index!==group.rows[k-1].index+1||!g.affected.some(a=>a.index===r.index&&a.sourceSHA===r.sourceSHA)||row[2].some(b=>b[4])||typeof r.target!=='string'||typeof r.literal!=='boolean'||r.literal!==(r.target===row[0])||r.literal&&!/^[A-Z][A-Z0-9-]+$/.test(r.target)||!r.literal&&!/\p{Script=Han}/u.test(r.target)||await shaText(r.target)!==r.targetSHA||!current())return null;
     seen.add(r.index);pieces.push(r.target);sources.push(row[0]);
    }
    if(sources.join(' ').replace(/\s+/g,' ').trim()!==readings[i].source.replace(/\s+/g,' ').trim()||pieces.reduce((v,t,k)=>v+(k?group.joiners[k-1]:'')+t,'')!==readings[i].target)return null;
    primaryGroups.push(Object.freeze({member:i,group:'public-primary-'+g.edition+':'+g.page+':'+i,rows:group.rows}));
   }
   if(seen.size!==g.affected.length)return null;
  }
  if(!current())return null;
  const token=Object.freeze({});tokens.set(token,{current,edition,section,sections,pageCount,graph:null,primaryGroups:Object.freeze(primaryGroups),readings:Object.freeze(readings),affected:g.affected.length,affectedRows:Object.freeze(g.affected.map(r=>Object.freeze({...r})))});return token;
 }catch{return null;}
}
export function readPublicReconstructedBodyReading(token){
 try{const proof=tokens.get(token);if(!proof?.current())return null;const result=Object.freeze({readings:proof.readings,affected:proof.affected,affectedRows:proof.affectedRows,sourceOnly:true,paintAuthority:false,ownerApproved:false,automaticStore:false});proofs.set(result,proof);return result;}catch{return null;}
}

function primaryDocumentCurrent(p,sections){
 return !!p&&p.sections===sections&&dense(sections,400)&&sections.length===p.pageCount&&sections[p.section.p-1]===p.section&&sections.every((s,i)=>s&&own(s,'p')&&s.p===i+1)&&(!p.graph||equalRefs(sections,p.graph));
}
// Native layout supplies the same originally allocated document array before
// it is exposed, then seals its complete page references once extraction ends.
export function sealPublicReconstructedBodyDocument(token,sections){
 try{const p=tokens.get(token);if(!p?.primaryGroups.length||!p.current()||!primaryDocumentCurrent(p,sections))return false;
  p.graph??=Object.freeze(sections.slice());return true;
 }catch{return false;}
}
export function readPublicReconstructedPrimaryGroups(proof,{edition,section,sections}={}){
 try{const p=proofs.get(proof);return p?.edition===edition&&p.section===section&&p.graph&&primaryDocumentCurrent(p,sections)&&p.current()?p.primaryGroups:null;}catch{return null;}
}
