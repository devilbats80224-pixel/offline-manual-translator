// Private same-original ordinary-phase continuation. It does not approve a
// translation or a native/Save carrier. Only an already accepted base result
// can supply the exact previous ordinary paint delta to a new current Preview.
// The optional ordinary-base carry must not transplant its old proof
// callbacks into a transaction which still has an independently proved
// ordinary adaptive owner to compose. In that case run the existing normal
// paint again, not a weaker carrier. Missing or stale evidence grants no
// paint authority; it merely leaves the ordinary carry's own checks intact.
export function ordinaryCarryNeedsIndependentAdaptivePaint({prior,cover,page}={}){
 try{
  const region=prior?.result?.nativeRegion,placements=region?.placements;
  if(prior?.result?.direct!==true||region.page!==page||!Array.isArray(placements)||cover?.page!==page||!Array.isArray(cover.rows)||typeof prior.current!=='function'||typeof cover.current!=='function'||prior.current()!==true||cover.current()!==true)return false;
  const pending=cover.rows.some(row=>{
   // Use exactly the reviewed-group loop's competing-placement rule. The
   // approved group token and cover remain independently validated later;
   // opting out of a carry itself never authorizes a source or paint.
   if(row?.group&&row.token&&Array.isArray(row.group.ordinals)&&row.group.ordinals.length>=2&&row.group.ordinals.every(i=>Number.isSafeInteger(i)&&i>=0))return !placements.some(p=>row.group.ordinals.includes(p.rowId));
   return row?.ordinaryDraftOwner&&Number.isSafeInteger(row.ordinal)&&row.ordinal>=0&&typeof row.source==='string'&&typeof row.target==='string'&&row.target!==row.source&&placements.filter(p=>p.rowId===row.ordinal&&p.source===row.source&&p.translation===row.target&&Array.isArray(p.boxes)&&p.boxes.length>0).length!==1;
  });
  return pending&&prior.current()===true&&cover.current()===true;
 }catch{return false;}
}
import {equalReviewedFixedBytes} from './native-reviewed-fixed-bytes.mjs';
export function createOrdinaryPhaseCarryKernel(){
 const pending=new WeakMap(),bound=new WeakMap();
 const equal=(a,b)=>equalReviewedFixedBytes(a,b,true);
 const json=x=>JSON.stringify(x);
 const snap=x=>structuredClone(x);
 const pixels=c=>{const w=c.width,h=c.height,g=c.getContext('2d',{willReadFrequently:true}),a=g.getImageData(0,0,w,h).data;if(!(a instanceof Uint8ClampedArray)||a.length!==w*h*4||!Number.isSafeInteger(w*h*4)||w<1||h<1)throw Error('ordinary-frame');return a;};
 const bounds=(q,w,h)=>Array.isArray(q)&&q.length===4&&q.every(Number.isSafeInteger)&&q[0]>=0&&q[1]>=0&&q[2]<=w&&q[3]<=h&&q[0]<q[2]&&q[1]<q[3];
 const prefix=c=>({rows:snap(c.region.rows),placements:snap(c.region.placements),protectedPaint:snap(c.region.protectedPaint),stamps:snap(c.stamps),layout:snap(c.layout),overflow:snap(c.overflow)});
 const inputs=c=>json(c.section.units.map(u=>[u.orig,u.tr]));
 const current=c=>c.sourceCurrent()===true&&c.current()===true&&c.sourceCurrent()===true;
 const note=(c,phase)=>{try{c.observe?.(phase);}catch{}};
 const hold=(c,phase)=>{note(c,phase);return null;};
 const matches=(c,r)=>c.doc===r.doc&&c.section===r.section&&c.sourceDoc===r.sourceDoc&&c.originalPage===r.originalPage&&c.edition===r.edition&&c.page===r.page&&c.notes===r.notes&&c.repairs===r.repairs&&inputs(c)===r.inputs&&c.before.width===r.w&&c.before.height===r.h&&c.after.width===r.w&&c.after.height===r.h&&current(c);
 const arrays=c=>[c.region.placements,c.region.protectedPaint,c.stamps,c.layout,c.overflow,c.guards];
 const lengths=c=>arrays(c).map(a=>a.length);
 const prefixSame=(c,p)=>json(c.region.rows)===json(p.rows)&&json(c.region.placements.slice(0,p.placements.length))===json(p.placements)&&json(c.region.protectedPaint.slice(0,p.protectedPaint.length))===json(p.protectedPaint)&&json(c.stamps.slice(0,p.stamps.length))===json(p.stamps)&&json(c.layout.slice(0,p.layout.length))===json(p.layout)&&json(c.overflow.slice(0,p.overflow.length))===json(p.overflow);
 function begin(c){
  try{
   if(!current(c)||c.before===c.after||c.region.page!==c.page||c.region.width!==c.before.width||c.region.height!==c.before.height)return hold(c,'begin-context-held');
   const w=c.before.width,h=c.before.height,original=pixels(c.before),pre=pixels(c.after),p=prefix(c),refs=arrays(c),sizes=lengths(c),token=Object.freeze({});
   if(!current(c)||c.before.width!==w||c.after.width!==w||c.before.height!==h||c.after.height!==h)return hold(c,'begin-frame-held');
   const record={c,doc:c.doc,section:c.section,sourceDoc:c.sourceDoc,originalPage:c.originalPage,edition:c.edition,page:c.page,notes:c.notes,repairs:c.repairs,inputs:inputs(c),w,h,original,pre,p,refs,sizes,guardRefs:c.guards.slice()};
   const exact=()=>matches(c,record)&&arrays(c).every((a,i)=>a===refs[i])&&json(lengths(c))===json(sizes)&&record.guardRefs.every((f,i)=>c.guards[i]===f)&&json(prefix(c))===json(p)&&equal(pixels(c.before),original)&&equal(pixels(c.after),pre);
   note(c,'begin-current');if(!exact())return null;pending.set(token,record);return token;
  }catch{return hold(c,'begin-exception-held');}
 }
 function seal(token,c){
  try{
   const r=pending.get(token);pending.delete(token);
   if(!r||r.c!==c||!matches(c,r)||!arrays(c).every((a,i)=>a===r.refs[i])||!r.guardRefs.every((f,i)=>c.guards[i]===f))return hold(c,'seal-context-held');
   if(!prefixSame(c,r.p))return hold(c,'seal-prefix-held');
   if(!equal(pixels(c.before),r.original))return hold(c,'seal-source-pixels-held');
   const [n,b,s,l,o,g]=r.sizes,placements=c.region.placements.slice(n),protectedPaint=c.region.protectedPaint.slice(b),stamps=c.stamps.slice(s),layout=c.layout.slice(l),overflow=c.overflow.slice(o),guards=c.guards.slice(g);
   // The base deliberately leaves some advanced-only native rows pending.
   // Do not skip their ordinary processing on a later full request.
   if([...layout,...overflow].some(x=>x.kind==='native-preview-proof-deferred'))return hold(c,'seal-deferred-held');
   if(guards.some(f=>typeof f!=='function'||f()!==true))return hold(c,'seal-guard-held');
   const boxes=[...placements.flatMap(x=>x.boxes??[]),...protectedPaint,...stamps.map(q=>c.project(q))];
   if(boxes.some(q=>!bounds(q,r.w,r.h)))return hold(c,'seal-footprint-held');
   const mask=new Uint8Array(r.w*r.h);for(const [x,y,x1,y1] of boxes)for(let yy=y;yy<y1;yy++)mask.fill(1,yy*r.w+x,yy*r.w+x1);
   const post=pixels(c.after),changed=new Uint8Array(mask.length);let count=0;
   for(let i=0;i<mask.length;i++){const at=i*4;if(post[at]===r.pre[at]&&post[at+1]===r.pre[at+1]&&post[at+2]===r.pre[at+2]&&post[at+3]===r.pre[at+3])continue;if(!mask[i])return hold(c,'seal-exterior-held');changed[i]=1;count++;}
   if(!count||!current(c))return hold(c,'seal-empty-current-held');
   // Preserve the real stamp->native placement array relationship, not a
   // fabricated row index. Unclassified stamps remain guarded hard regions.
   const evidence=stamps.map(q=>{const receipt=c.receipts.get(q);return {stamp:q,receipt,painted:receipt?.painted,box:receipt?.box};});
   const stampLinks=evidence.map(a=>{if(!a.receipt)return null;const index=placements.findIndex(p=>p.boxes===a.painted);if(index<0||!bounds(a.box,r.w,r.h)||!placements[index].boxes.some(b=>json(b)===json(a.box)))throw Error('ordinary-stamp-owner');return {index,box:snap(a.box)};});
   const candidate={r,post,changed,placements:snap(placements),protectedPaint:snap(protectedPaint),stamps:snap(stamps),layout:snap(layout),overflow:snap(overflow),guards,stampLinks,evidence,guardRefs:c.guards.slice(),endRegion:json(c.region),endStamps:json(c.stamps),endLayout:snap(c.layout),endOverflow:snap(c.overflow),endSizes:lengths(c),c};
   note(c,'seal-current');return candidateExact(candidate,true)?candidate:null;
  }catch{return hold(c,'seal-exception-held');}
 }
 // Observers may run user-side code. Freeze the completed evidence before
 // emitting any terminal phase, and re-read every mutable part afterwards.
 function candidateExact(q,exactLengths=false){
  const c=q.c,r=q.r;
  const structural=()=>arrays(c).every((a,i)=>a===r.refs[i])&&json(c.region)===q.endRegion&&json(c.stamps)===q.endStamps&&prefixSame(c,r.p)&&
   json(c.layout.slice(0,q.endLayout.length))===json(q.endLayout)&&json(c.overflow.slice(0,q.endOverflow.length))===json(q.endOverflow)&&
   (!exactLengths||json(lengths(c))===json(q.endSizes))&&q.guardRefs.every((f,i)=>c.guards[i]===f)&&q.evidence.every((a,i)=>c.stamps[r.sizes[2]+i]===a.stamp&&c.receipts.get(a.stamp)===a.receipt&&(!a.receipt||a.receipt.painted===a.painted&&a.receipt.box===a.box))&&
   equal(pixels(c.before),r.original)&&equal(pixels(c.after),q.post);
  return matches(c,r)&&structural()&&c.guards.every(f=>typeof f==='function'&&f()===true)&&matches(c,r)&&structural();
 }
 function bind(result,candidate){
  try{
   if(!result||!candidate||result.direct!==true||result.nativeRegion!==candidate.c.region)return false;
   const c=candidate.c;
   if(!candidateExact(candidate))return !!hold(c,'bind-final-frame-held');
   const final={layout:snap(c.layout),overflow:snap(c.overflow),guards:c.guards.slice(),sizes:lengths(c)};
   note(c,'bind-current');
   if(result.direct!==true||result.nativeRegion!==c.region||!candidateExact(candidate)||json(c.layout)!==json(final.layout)||json(c.overflow)!==json(final.overflow)||json(lengths(c))!==json(final.sizes)||!final.guards.every((f,i)=>c.guards[i]===f))return false;
   candidate.boundState=final;bound.set(result,candidate);return true;
  }catch{note(candidate?.c??{},'bind-exception-held');return false;}
 }
 function carry(result,c,priorCurrent){
  const refuse=phase=>{note(c,phase);return {state:'held'};};
  const q=bound.get(result);if(!q)return refuse('carry-base-unbound');bound.delete(result);
  const r=q.r;let wrote=false,rollback=null,sizes=null;
  // The old direct parser lease has expired by design. Its actual stored
  // accepted base pixels and final ledger must nevertheless remain exact
  // until the new current original and the new host transaction both finish.
  const priorExact=()=>{try{const old=q.c,f=q.boundState;return !!f&&result.direct===true&&result.nativeRegion===old.region&&arrays(old).every((a,i)=>a===r.refs[i])&&json(old.region)===q.endRegion&&json(old.stamps)===q.endStamps&&json(old.layout)===json(f.layout)&&json(old.overflow)===json(f.overflow)&&json(lengths(old))===json(f.sizes)&&f.guards.every((v,i)=>old.guards[i]===v)&&q.evidence.every((a,i)=>old.stamps[r.sizes[2]+i]===a.stamp&&old.receipts.get(a.stamp)===a.receipt&&(!a.receipt||a.receipt.painted===a.painted&&a.receipt.box===a.box))&&equal(pixels(old.before),r.original)&&equal(pixels(old.after),q.post);}catch{return false;}};
  const restore=()=>{
   try{if(!wrote)return true;const g=c.after.getContext('2d',{willReadFrequently:true}),im=g.createImageData(r.w,r.h);im.data.set(rollback);g.putImageData(im,0,0);if(sizes)arrays(c).forEach((a,i)=>a.length=sizes[i]);return equal(pixels(c.after),rollback)&&json(prefix(c))===json(r.p);}catch{return false;}
  };
  try{
   if(typeof priorCurrent!=='function'||priorCurrent()!==true||!matches(c,r))return refuse('carry-context-held');
   if(json(prefix(c))!==json(r.p))return refuse('carry-pre-ledger-held');
   if(!equal(pixels(c.before),r.original))return refuse('carry-source-pixels-held');
   if(!equal(pixels(c.after),r.pre))return refuse('carry-pre-pixels-held');
   if(!priorExact())return refuse('carry-prior-pixels-held');
   const preExact=()=>matches(c,r)&&json(prefix(c))===json(r.p)&&equal(pixels(c.before),r.original)&&equal(pixels(c.after),r.pre)&&priorExact();
   if(q.guards.some(f=>f()!==true)||priorCurrent()!==true||!preExact())return refuse('carry-guard-held');
   sizes=lengths(c);rollback=pixels(c.after);const g=c.after.getContext('2d',{willReadFrequently:true}),im=g.createImageData(r.w,r.h);im.data.set(q.post);wrote=true;g.putImageData(im,0,0);
   if(!equal(pixels(c.after),q.post)||!current(c)||priorCurrent()!==true){note(c,'carry-commit-held');return {state:restore()?'held':'invalid'};}
   const placements=snap(q.placements),stamps=snap(q.stamps);
   c.region.placements.push(...placements);c.region.protectedPaint.push(...snap(q.protectedPaint));c.stamps.push(...stamps);c.layout.push(...snap(q.layout));c.overflow.push(...snap(q.overflow));
   q.stampLinks.forEach((a,i)=>{if(a)c.receipts.set(stamps[i],{painted:placements[a.index].boxes,box:placements[a.index].boxes.find(b=>json(b)===json(a.box))});});
   c.guards.push(...q.guards);
   // The following independently composed native owners may change only
   // other pixels. Keep the already reused ordinary delta fixed to the end.
   let live=true;const check=()=>{try{
    if(!live||!matches(c,r)||!equal(pixels(c.before),r.original))return live=false;
    const now=pixels(c.after);for(let i=0;i<q.changed.length;i++)if(q.changed[i]){const at=i*4;for(let k=0;k<4;k++)if(now[at+k]!==q.post[at+k])return live=false;}
    return live=current(c);
   }catch{return live=false;}};
   c.guards.push(check);
   const committed={region:json(c.region),stamps:json(c.stamps),layout:json(c.layout),overflow:json(c.overflow),guards:c.guards.slice(),sizes:lengths(c),receipts:stamps.map(q=>c.receipts.get(q))};
   const exactCommit=()=>check()&&priorCurrent()===true&&check()&&priorExact()&&equal(pixels(c.after),q.post)&&json(c.region)===committed.region&&json(c.stamps)===committed.stamps&&json(c.layout)===committed.layout&&json(c.overflow)===committed.overflow&&json(lengths(c))===json(committed.sizes)&&committed.guards.every((f,i)=>c.guards[i]===f)&&stamps.every((stamp,i)=>c.stamps[sizes[2]+i]===stamp&&c.receipts.get(stamp)===committed.receipts[i]&&(!q.stampLinks[i]||committed.receipts[i].painted===placements[q.stampLinks[i].index].boxes&&placements[q.stampLinks[i].index].boxes.includes(committed.receipts[i].box)));
   if(!exactCommit()){note(c,'carry-commit-held');return {state:restore()?'held':'invalid'};}
   note(c,'carry-current');if(!exactCommit())return {state:restore()?'held':'invalid'};
   return {state:'current',priorPaintOnly:true,saveVerified:false};
  }catch{note(c,'carry-exception-held');return {state:restore()?'held':'invalid'};}
 }
 return Object.freeze({begin,seal,bind,carry});
}
