// Mechanical checks on externally witnessed pixels. This is not an OCR engine.
const sha=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x)&&x!=='0'.repeat(64);
const list=(x,n)=>Array.isArray(x)&&x.length<=n;
const id=x=>typeof x==='string'&&/^[\p{L}\p{N}_.:-]{1,96}$/u.test(x);
const string=(x,n)=>typeof x==='string'&&x.length<=n&&x.trim().length>0;
const norm=x=>x.normalize('NFKC').replace(/\u00ad/gu,'').replace(/\s+/gu,' ').trim();
const actor=x=>string(x,96)?norm(x).toLowerCase():'';
const shape=b=>Array.isArray(b)&&b.length===4&&b.every(Number.isFinite)&&b[2]>b[0]&&b[3]>b[1];
const same=(a,b)=>shape(a)&&shape(b)&&a.every((v,i)=>Math.abs(v-b[i])<.0001);
const within=(a,b)=>shape(a)&&shape(b)&&a[0]>=b[0]-.05&&a[1]>=b[1]-.05&&a[2]<=b[2]+.05&&a[3]<=b[3]+.05;
const overlap=(a,b)=>Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1]));
const ratio=(line,owner)=>overlap(line,owner)/((line[2]-line[0])*(line[3]-line[1]));
const han=/\p{Script=Han}/u;
const chars=x=>norm(x).replace(/[^\p{L}\p{N}]/gu,'').toLowerCase();
const protectedKinds={
 'number':/^[+−-]?(?:\d+(?:\.\d+)?|\.\d+)(?:[eE][+−-]?\d+)?$/u,
 'quantity':/^\(\d+\)$/u,
 'number-unit':/^[+−-]?(?:\d+(?:\.\d+)?|\.\d+)\s*(?:nm|mm|cm|mL|kV|mA|ms|min|s|h|Pa|kPa|mTorr|Torr|rpm|sccm|°[CF]|[µμ]m|%)$/u,
 'part-number':/^(?=[A-Z0-9._/-]*\d)[A-Z][A-Z0-9]*(?:[._/-][A-Z0-9]+)*$/u,
 'model':/^(?=.*\d)[A-Z0-9][A-Z0-9._/-]*$/u,
 'url':/^https?:\/\/[^\s]+$/u,
 'fixed-term':/^(?:Chamber|Cassette|MiraWIPE|Scrub(?:PAD|BELT|TIP|WRIGHT)|UltraSOLV|IPA|DI|PM|RF|OEM)(?:[®™])?$/iu,
};
function literalRx(x){
 const raw=x.replace(/[.*+?^{}()|[\]\\$]/gu,'\\$&');
 return new RegExp('(?<![A-Za-z0-9_-])'+raw+'(?![A-Za-z0-9_-]|[./]\\d)','gu');
}
function literalSet(slot){
 if(!list(slot.protected??[],64)||!list(slot.englishLiterals??[],64)||!string(slot.source,14000))return null;
 const declared=[...(slot.protected??[]),...(slot.englishLiterals??[])];
 const types=slot.typedLiterals??[];
 if(!list(declared,64)||!list(types,64)||declared.some(t=>!string(t,96)))return null;
 const unique=[...new Set(declared.map(norm))], recognized=new Set();
 if(unique.length!==types.length)return null;
 for(const obj of types){
  if(!string(obj?.text,96)||!Object.hasOwn(protectedKinds,obj?.kind))return null;
  const value=norm(obj.text);
  if(!unique.includes(value)||!protectedKinds[obj.kind].test(value)||recognized.has(value)||
     ![...norm(slot.source).matchAll(literalRx(value))].length)return null;
  recognized.add(value);
 }
 return [...recognized].sort((a,b)=>b.length-a.length);
}
function latin(text,literals){
 let s=norm(text);
 for(const x of literals)s=s.replace(literalRx(x),' ');
 return (s.toLowerCase().match(/\p{Script=Latin}[\p{Script=Latin}\d]*/gu)??[]).join(' ');
}
const sequence=(hay,needle)=>!!needle&&(' '+hay+' ').includes(' '+needle+' ');
function lineSet(lines,bounds,{source=false}={}){
 if(!list(lines,1400))return false;
 const ids=new Set();
 return lines.every(l=>{
  if(!l||!within(l.box,bounds))return false;
  if(source){
   if(!id(l.id)||ids.has(l.id)||!['text','uncertain','non-text-reviewed'].includes(l.state))return false;
   ids.add(l.id);
   if(l.state==='uncertain')return l.text===undefined||string(l.text,600);
   if(l.state==='non-text-reviewed')return l.text===undefined&&l.owner===undefined;
  }
  return string(l.text,600)&&Number.isFinite(l.confidence)&&l.confidence>=0&&l.confidence<=1;
 });
}
function fullyReviewedAreas(areas,lines,view){
 if(!list(areas,64)||!areas.length)return false;
 const map=new Map(), pageArea=(view[2]-view[0])*(view[3]-view[1]);
 let covered=0;
 for(const a of areas){
  if(!id(a?.id)||map.has(a.id)||!within(a.box,view)||!['reviewed-text','reviewed-no-text'].includes(a.state)||
     [...map.values()].some(p=>overlap(p.box,a.box)>.005))return false;
  covered+=(a.box[2]-a.box[0])*(a.box[3]-a.box[1]);
  map.set(a.id,{...a,count:0});
 }
 if(Math.abs(covered-pageArea)>.01)return false;
 for(const line of lines){
  const tile=map.get(line.area);
  if(!tile||ratio(line.box,tile.box)<.65)return false;
  if(line.state==='text')tile.count++;
 }
 return [...map.values()].every(a=>(a.state==='reviewed-text')===(a.count>0));
}
const supportedSurface=s=>['translator','sop','export'].includes(s);
const byReading=(a,b)=>b.box[3]-a.box[3]||a.box[0]-b.box[0];
function sameLocusSequence(lines,needle,literals,anchor){
 const near=lines.filter(l=>overlap(l.box,anchor)>0).sort(byReading);
 if(near.some(l=>sequence(latin(l.text,literals),needle)))return true;
 return near.some((l,i)=>{
  let combined=latin(l.text,literals),last=l;
  for(const next of near.slice(i+1,i+4)){
   const h=Math.max(last.box[3]-last.box[1],next.box[3]-next.box[1]);
   const vertical=last.box[1]-next.box[3];
   const horizontal=Math.min(last.box[2],next.box[2])-Math.max(last.box[0],next.box[0]);
   if(vertical>h*.8||horizontal<0&&Math.abs(last.box[3]-next.box[3])>h*.32)break;
   combined=(combined+' '+latin(next.text,literals)).trim();
   if(sequence(combined,needle))return true;
   last=next;
  }
  return false;
 });
}
const expand=(r,p,dx,dy)=>[Math.max(p[0],r[0]-dx),Math.max(p[1],r[1]-dy),Math.min(p[2],r[2]+dx),Math.min(p[3],r[3]+dy)];
export function indexRasterWitness(w,approval){
 const documents=new Map(),author=actor(approval.translator),bySource=actor(approval.inventoryReviewer);
 const readers=new Set(list(approval.readbackReviewers,24)?approval.readbackReviewers.map(actor):[]);
 if(!w||w.schema!==1||w.build!==approval.build||!author||!bySource||author===bySource||
    readers.has(author)||readers.has('')||!readers.size||!string(w.reader?.engine,80)||!sha(w.reader?.configSHA)||
    !list(w.reader.languages,6)||!w.reader.languages.includes('zh-Hant')||!w.reader.languages.includes('en-US')||
    w.reader.languages.some(l=>!string(l,24))||!list(w.documents,256))return null;
 for(const book of w.documents){
  if(!id(book?.id)||documents.has(book.id)||!sha(book.sourceSha)||!list(book.pages,3000))return null;
  const pages=new Map();
  for(const p of book.pages){
   if(!Number.isSafeInteger(p?.page)||p.page<1||pages.has(p.page))return null;
   pages.set(p.page,p);
  }
  documents.set(book.id,{sourceSha:book.sourceSha,pages});
 }
 return {documents,readers,bySource};
}
export function rasterWitnessForPage(index,source,page,calcSourceSHA){
 const doc=index?.documents.get(source.id), p=doc?.pages.get(page.page);
 const expected=page.geometry?.view, slots=page.slots;
 if(!p||doc.sourceSha!==source.sourceSha||p.state!=='reviewed'||!same(p.geometry?.view,expected)||
    p.geometry?.rotation!==page.geometry.rotation||p.geometry?.userUnit!==page.geometry.userUnit||
    !list(slots,420)||p.source?.artifact!==source.sourceSha||!same(p.source.scanBox,expected)||
    actor(p.source.reviewer)!==index.bySource||!sha(p.source.rasterSha)||p.source.rasterSha!==calcSourceSHA(expected)||
    !lineSet(p.source.lines,expected,{source:true})||!p.source.lines.length||p.source.lines.some(l=>l.state==='uncertain')||
    !fullyReviewedAreas(p.source.areas,p.source.lines,expected))
  return {issue:'source-raster-unverified'};
 const owners=new Map(slots.map(s=>[s.id,s])), sourceRows=new Map();
 for(const l of p.source.lines){
  if(l.state==='non-text-reviewed')continue;
  const slot=owners.get(l.owner);
  if(!slot||!shape(slot.rect)||ratio(l.box,slot.rect)<.65)return {issue:'source-raster-unowned'};
  if(l.confidence<.8)return {issue:'source-raster-unverified'};
  const literals=literalSet(slot);
  if(!literals)return {issue:'source-raster-unverified'};
  const text=latin(l.text,literals), origin=latin(slot.source,literals);
  if(text&&!sequence(origin,text))return {issue:'source-raster-unowned'};
  if(!text&&!chars(slot.source).includes(chars(l.text)))return {issue:'source-raster-unowned'};
  const current=sourceRows.get(l.owner)??[];
  current.push(l);sourceRows.set(l.owner,current);
 }
 for(const s of slots){
  const rows=sourceRows.get(s.id);
  if(!rows?.length)return {issue:'source-raster-unverified'};
  const literals=literalSet(s), all=latin(s.source,literals);
  const combined=rows.sort(byReading).map(l=>latin(l.text,literals)).filter(Boolean).join(' ');
  if(all!==combined)return {issue:'source-raster-unverified'};
  const observed=norm(rows.map(l=>l.text).join(' ')), claimed=norm(s.source);
  for(const token of literals)if([...observed.matchAll(literalRx(token))].length!==[...claimed.matchAll(literalRx(token))].length)
   return {issue:'source-raster-unverified'};
 }
 if(!list(p.outputs,1260))return {issue:'source-raster-unverified'};
 const outputs=new Map();
 for(const x of p.outputs){
  const key=x?.surface+':'+x?.slot;
  if(!supportedSurface(x?.surface)||!owners.has(x.slot)||outputs.has(key))return {issue:'source-raster-unverified'};
  outputs.set(key,x);
 }
 return {issue:null,sourceRows,outputs,readers:index.readers,view:expected};
}
export function visualWitnessIssue(page,slot,item,calcSHA,calcOriginalSHA){
 if(page?.issue!==null)return 'visible-readback-unverified';
 const proof=page.outputs.get(item.surface+':'+slot.id),view=page.view,target=slot.rect;
 if(!shape(target)||!proof||proof.state!=='reviewed'||!page.readers.has(actor(proof.reviewer))||
    proof.artifact!==item.artifact||!sha(proof.scanSha)||!within(expand(target,view,8,10),proof.scanBox)||
    !within(proof.scanBox,expand(target,view,32,36))||
    !lineSet(proof.lines,proof.scanBox)||proof.scanSha!==calcSHA(proof.scanBox))
  return 'visible-readback-unverified';
 const literals=literalSet(slot), sourceRows=page.sourceRows.get(slot.id);
 if(!literals||!sourceRows?.length)return 'visible-readback-unverified';
 if(slot.type==='translate'){
  const original=[...new Set([latin(slot.source,literals),...sourceRows.map(l=>latin(l.text,literals))])].filter(Boolean);
  if(original.some(pattern=>sameLocusSequence(proof.lines,pattern,literals,proof.scanBox))||
     sourceRows.some(l=>latin(l.text,literals)&&calcOriginalSHA(l.box)===calcSHA(l.box)))return 'visible-source-residual';
 }
 const inside=proof.lines.filter(l=>ratio(l.box,target)>=.65).sort(byReading);
 if(!inside.length||proof.lines.some(l=>l.confidence<.8))return 'visible-target-unverified';
 if(slot.type==='translate'&&!inside.some(l=>han.test(l.text)))return 'visible-target-unverified';
 const seen=inside.map(l=>norm(l.text)).join(' '), expected=norm(item.text);
 if(slot.type==='preserve'?norm(seen)!==expected:chars(seen)!==chars(expected))return 'visible-target-unverified';
 for(const x of literals)if([...seen.matchAll(literalRx(x))].length!==[...expected.matchAll(literalRx(x))].length)return 'visible-target-unverified';
 return null;
}
