// Ordinary visual preview only: independently bound native source slots in
// actual display orientation. No native Save, source approval or learning.
import {nativeLineSourceProjection,nativeItemOwnershipForPage} from './native-item-ownership.mjs';
import {readCurrentRetainedOrdinaryGroups} from './retained-reading-alignment.mjs';
import {captureRotatedOrdinaryLogicalSourceTranscript,reviewedSingletonSelectedRawSHAs} from './pdf-native-scoped-omission.mjs';
import {adjacentOperatorSnapshot,captureAdjacentOperatorCurrent} from './rotated-native-frame.mjs';
import {bindOrdinaryPreviewDisplayShows,recoveredNativeDisplayTaskFinished} from './native-recovered-display-binding.mjs';
import {bindAdaptiveGroupedAlphaPaintFilter,bindAdaptiveAlphaPaintFilter} from './pdf-native-display-replacement.mjs';
import {rasterBounds} from './pdf-image-bounds.mjs';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),compact=t=>t.normalize('NFC').replace(/\s/gu,''),valid=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3];
const box=q=>[Math.min(...q.map(x=>x[0])),Math.min(...q.map(x=>x[1])),Math.max(...q.map(x=>x[0])),Math.max(...q.map(x=>x[1]))];
const project=(q,v)=>box([[q[0],q[1]],[q[0],q[3]],[q[2],q[1]],[q[2],q[3]]].map(p=>v.convertToViewportPoint(...p)));
const round=q=>[Math.floor(q[0]),Math.floor(q[1]),Math.ceil(q[2]),Math.ceil(q[3])];
const overlap=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3],contains=(q,x,y)=>q[0]<=x&&x<q[2]&&q[1]<=y&&y<q[3];
const inside=(a,b,e=0)=>a[0]>=b[0]-e&&a[1]>=b[1]-e&&a[2]<=b[2]+e&&a[3]<=b[3]+e;
const union=qs=>[Math.min(...qs.map(q=>q[0])),Math.min(...qs.map(q=>q[1])),Math.max(...qs.map(q=>q[2])),Math.max(...qs.map(q=>q[3]))];
const sealedSourcePlans=new WeakMap();
const fields=b=>['text','orig','x','y','w','h','noOverlay'].map(k=>b[k]);
export function rotatedOrdinaryRawDisplayRect(item,v){
 try{const [a,b,c,d,e,f]=item.transform,[A,B,C,D]=v.transform,origin=v.convertToViewportPoint(e,f),u=[A*a+C*b,B*a+D*b],w=[A*c+C*d,B*c+D*d],scale=v.scale,n=Math.hypot(a,b),h=Math.hypot(c,d);
  if(item.dir!=='ltr'||!Number.isFinite(item.width)||item.width<=0||u[0]<=0||w[1]>=0||Math.abs(u[1])>.01||Math.abs(w[0])>.01||!h||!n)return null;
  return [origin[0],origin[1]-h*.88*scale,origin[0]+item.width*scale,origin[1]+h*.22*scale];
 }catch{return null;}
}
function rawIndicesFor(unit,row,items){
 if(!unit||unit.boxes?.length!==1||unit.boxes[0].noOverlay!==true||unit.orig!==unit.text)return null;
 const b=unit.boxes[0],exact=ids=>ids.length&&same(fields({...nativeLineSourceProjection(ids.map(i=>items[i])),noOverlay:true}),fields(b));
 if(row?.role==='native-oriented-extraction-source-items-only')return exact(row.indices)?row.indices.slice():null;
 // Extraction marks overlapping multiple-run source as unowned. Recover
 // only a unique exact contiguous original row projection, never guessed
 // concatenation or geometric proximity.
 const hits=[];for(let i=0;i<items.length;i++)for(let n=2;n<=Math.min(8,items.length-i);n++){const ids=Array.from({length:n},(_,j)=>i+j);if(items.slice(i,i+n).some(x=>typeof x.str!=='string'||!x.str.trim()))continue;if(exact(ids))hits.push(ids);}
 return hits.length===1?hits[0]:null;
}
function sourceShowsFor(items,ids,trace,v){
 const rows=trace.out,options=ids.map(i=>{
  const item=items[i],text=compact(item.str),q=rotatedOrdinaryRawDisplayRect(item,v),out=[];if(!q||!text)return out;
  for(let a=0;a<rows.length;a++){
   let t='';const picked=[];
   for(let b=a;b<Math.min(a+12,rows.length);b++){
    const r=rows[b],scope=valid(r.bounds)&&project(r.bounds,v);
    if(!scope||!r.ordinaryVisualEligible||!inside(scope,q,.16*v.scale))break;
    t+=compact(r.text);picked.push(r);
    if(!text.startsWith(t))break;
    if(t===text){out.push(picked.slice());break;}
   }
  }
  return out;
 });
 const matches=[];
 function walk(i,picked,last){if(matches.length>1)return;if(i===options.length){matches.push(picked);return;}for(const q of options[i])if(q[0].i>last)walk(i+1,[...picked,...q],q.at(-1).i);}
 walk(0,[],-1);return matches.length===1?matches[0]:null;
}
export function prepareRotatedOrdinarySourcePlan({doc,section,body,page,raw,list,OPS,viewport,current,blocked=()=>false,onStage}={}){
 const note=x=>{try{onStage?.(x);}catch{}};
 try{
  if(typeof current!=='function'||!current()||doc?.sections?.[section?.p-1]!==section||page?.pageNumber!==section.p||![90,180,270].includes(page.rotate)||section.view.rotation!==page.rotate||!same(page.getViewport({scale:viewport.scale}).transform,viewport.transform)||!Array.isArray(raw?.items)||raw.items.length>1500)return null;
  const owners=nativeItemOwnershipForPage(section),seal=adjacentOperatorSnapshot(list,{retainCurrent:true}),liveList=seal&&captureAdjacentOperatorCurrent(list,seal),rawGraph=JSON.stringify(raw.items),trace=captureRotatedOrdinaryLogicalSourceTranscript(page,list,OPS);
  if(!owners||!liveList||!trace||trace.modes.length)return null;
  const row=body?.[section.p-1];if(!row||!Array.isArray(row.lines)||!Array.isArray(row.result)||row.lines.length!==section.units.length||!row.lines.every((s,i)=>s===section.units[i].orig))return null;
  const retained=readCurrentRetainedOrdinaryGroups({doc,page:section.p,body,current,blocked}),occupied=new Set(retained.flatMap(r=>r.indices)),groups=retained.filter(r=>r.disposition==='reading-complete').map(g=>({ordinals:g.indices,source:g.source,target:g.target,current:g.current}));
  for(let i=0;i<section.units.length;i++){const u=section.units[i],target=row.result[i];if(occupied.has(i)||blocked(section.p,i)||row.unresolved?.[i]!==false||typeof target!=='string'||target!==u.tr||target===u.orig||!/\p{Script=Han}/u.test(target))continue;groups.push({ordinals:[i],source:u.orig,target,current:()=>section.units[i]===u&&u.tr===target&&row.result[i]===target&&row.unresolved[i]===false});}
  const selected=[],held=[];
  for(const g of groups){
   const ids=g.ordinals.flatMap(n=>rawIndicesFor(section.units[n],owners.rows[n],raw.items)??[null]);
   if(ids.some(i=>i===null)||ids.some((n,i)=>i&&n<=ids[i-1])||owners.rows.some((r,n)=>r&&!g.ordinals.includes(n)&&r.indices.some(i=>ids.includes(i)))){held.push({ordinals:g.ordinals,stage:'raw-owner'});continue;}
   const shows=sourceShowsFor(raw.items,ids,trace,viewport);
   if(!shows?.length||shows.length>24||shows.some(r=>!r.style||r.style.ink!=='#000000')){held.push({ordinals:g.ordinals,stage:'show-owner'});continue;}
   const supports=shows.map(r=>round(project(r.bounds,viewport))),scope=union(supports);
   if(!valid(scope)||selected.some(r=>overlap(r.scope,scope)||r.ids.some(i=>ids.includes(i))||r.shows.some(j=>shows.some(x=>x.i===j)))){held.push({ordinals:g.ordinals,stage:'overlap'});continue;}
   selected.push({...g,ids,shows:shows.map(r=>r.i),scope,supports});
  }
  selected.sort((a,b)=>a.shows[0]-b.shows[0]);const groupsOfShows=selected.map(r=>r.shows),hashes=reviewedSingletonSelectedRawSHAs(list,OPS,groupsOfShows);
  if(!selected.length||!hashes||groupsOfShows.flat().some((n,i,a)=>i&&n<=a[i-1]))return null;
  const selectedRaw=new Set(selected.flatMap(r=>r.ids)),foreign=[];
  for(const [i,r]of raw.items.entries()){if(selectedRaw.has(i)||!r.str?.trim())continue;const q=rotatedOrdinaryRawDisplayRect(r,viewport);if(!q)return null;foreign.push(round(q));}
  const rasters=rasterBounds(list,OPS);if(!Array.isArray(rasters)||rasters.some(q=>!valid(q)))return null;
  const protectedPixels=[...foreign,...rasters.map(q=>round(project(q,viewport)))];
  let stable=true;const live=()=>{try{return stable=stable&&current()&&doc.sections[section.p-1]===section&&page.rotate===section.view.rotation&&same(page.getViewport({scale:viewport.scale}).transform,viewport.transform)&&JSON.stringify(raw.items)===rawGraph&&liveList()&&selected.every(r=>r.current());}catch{return stable=false;}};
  if(!live())return null;
  const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
  const plan=freeze({selected,held,groupsOfShows,hashes,protectedPixels,current:live,sourceOnly:true,paintAuthority:false,saveAuthority:false});
  sealedSourcePlans.set(plan,{page,list,OPS,viewport});return plan;
 }catch{note('source-held');return null;}
}

// A selected-only, renderer-authenticated omission may have one pixel of
// raster fringe outside its logical SHOW bounds. Index owner/protection once;
// only unique, opaque grayscale source ink removed to exact white qualifies.
// A foreign pixel with no unique owner remains an unproved global failure.
export function classifyRotatedOrdinarySourceDelta({width:W,height:H,selected,hard,old,cleaned}={}){
 if(!Number.isSafeInteger(W)||!Number.isSafeInteger(H)||W<1||H<1||W*H>2000000||old?.length!==W*H*4||cleaned?.length!==old.length||!selected?.length||!Array.isArray(hard))return null;
 const count=W*H,core=new Int16Array(count),fringe=new Int16Array(count),blocked=new Uint8Array(count),changed=selected.map(()=>[]),fringePixels=selected.map(()=>[]),invalid=new Set(),acceptedFringe=new Int16Array(count),outer=[];
 const fill=(mask,q,id,pad=0)=>{for(let y=Math.max(0,q[1]-pad);y<Math.min(H,q[3]+pad);y++)for(let x=Math.max(0,q[0]-pad);x<Math.min(W,q[2]+pad);x++){const j=y*W+x,v=mask[j];mask[j]=v===0||v===id?id:-1;}};
 for(const [i,r]of selected.entries())for(const q of r.supports){fill(core,q,i+1);fill(fringe,q,i+1,1);}
 for(const q of hard)for(let y=Math.max(0,q[1]);y<Math.min(H,q[3]);y++)for(let x=Math.max(0,q[0]);x<Math.min(W,q[2]);x++)blocked[y*W+x]=1;
 for(let j=0;j<count;j++){const k=j*4;if(old[k]===cleaned[k]&&old[k+1]===cleaned[k+1]&&old[k+2]===cleaned[k+2]&&old[k+3]===cleaned[k+3])continue;
  const c=core[j],f=fringe[j],id=c||f;
  if(id===0){outer.push(j);continue;}
  if(id<0)return null;
  const i=id-1;
  if(blocked[j]||cleaned[k+3]!==255){invalid.add(i);continue;}
  if(!c){
   if(old[k+3]!==255||old[k]>=255||old[k]!==old[k+1]||old[k]!==old[k+2]||cleaned[k]!==255||cleaned[k+1]!==255||cleaned[k+2]!==255){invalid.add(i);continue;}
   fringePixels[i].push(j);acceptedFringe[j]=id;
  }
  changed[i].push(k);
 }
 // A second physical AA boundary is never a geometric padding: an
 // opaque, dark→white delta must touch an already independently accepted
 // first fringe pixel of exactly one owner. This pass is non-recursive;
 // newly admitted pixels cannot authorize any other pixel.
 for(const j of outer){
  const k=j*4,x=j%W,y=Math.floor(j/W),ids=new Set();
  for(let yy=Math.max(0,y-1);yy<=Math.min(H-1,y+1);yy++)for(let xx=Math.max(0,x-1);xx<=Math.min(W-1,x+1);xx++){
   const id=acceptedFringe[yy*W+xx];if(id>0)ids.add(id);
  }
  if(ids.size!==1)return null;
  const i=ids.values().next().value-1;
  if(blocked[j]||old[k+3]!==255||old[k]>=255||old[k]!==old[k+1]||old[k]!==old[k+2]||cleaned[k]!==255||cleaned[k+1]!==255||cleaned[k+2]!==255||cleaned[k+3]!==255){invalid.add(i);continue;}
  fringePixels[i].push(j);changed[i].push(k);
 }
 return {changed,fringePixels,invalid};
}

// Exact source band fallback, ordinary visual only. The caller supplies the
// independently selected-only clean backing and protected/foreign geometry.
// This helper does not confer source or native authority.
export function fitRotatedOrdinarySourceBands({r,q,W,H,hard,other,committed,nominal,min,viewport,font,make,base,forbidden}={}){
 const white=(data,k)=>data[k]===255&&data[k+1]===255&&data[k+2]===255&&data[k+3]===255;let target=null;
    const bands=[];
    for(const b of r.supports.slice().sort((a,b)=>a[1]-b[1]||a[0]-b[0])){
     const last=bands.at(-1);if(last&&b[1]<last[3]){last[0]=Math.min(last[0],b[0]);last[1]=Math.min(last[1],b[1]);last[2]=Math.max(last[2],b[2]);last[3]=Math.max(last[3],b[3]);}else bands.push(b.slice());
    }
    if(bands.length>1&&bands.length<=24){
     const parts=r.target.match(/[^\s\p{Script=Han}]+|\p{Script=Han}|\s+/gu)??[],obstacles=[...hard,...other,...committed],layer=make(W,H),ctx=layer.getContext('2d',{willReadFrequently:true});ctx.fillStyle='#000000';ctx.textBaseline='alphabetic';
     const slots=(right)=>bands.map(b=>{
      let ranges=[[q[0],right]];
      for(const x of obstacles)if(x[1]<b[3]&&b[1]<x[3])ranges=ranges.flatMap(([l,r])=>x[2]<=l||r<=x[0]?[[l,r]]:[...(l<x[0]?[[l,x[0]]]:[]),...(x[2]<r?[[x[2],r]]:[])]);
      const center=(b[0]+b[2])/2;return ranges.filter(([l,r])=>r-l>=4).sort((a,c)=>(Number(c[0]<=center&&center<c[1])-Number(a[0]<=center&&center<a[1]))||(c[1]-c[0])-(a[1]-a[0])).map(([l,r])=>[l,b[1],r,b[3],center]);
     });
     for(const right of [q[2],Math.min(W,q[2]+Math.min(200*viewport.scale,(q[2]-q[0])*2))]){
      const rows=slots(right);
      for(let size=Math.min(nominal,...bands.map(b=>(b[3]-b[1])/1.2));size>=min;size-=viewport.scale){
       ctx.font=size+'px "'+font+'"';ctx.clearRect(0,0,W,H);const boxes=[],texts=[];let at=0;
       for(const choices of rows){
        if(at===parts.length)break;let best=null;
        for(const slot of choices){const [l,t,rr,b,center]=slot;let line='',end=at;
         while(end<parts.length){const candidate=line+parts[end];if(ctx.measureText(candidate.trim()).width>rr-l-2)break;line=candidate;end++;}
         if(end===at||!line.trim())continue;if(!best||end>best.end)best={slot,line:line.trim(),end};
        }
        if(!best)continue;
        const [l,t,rr,b,center]=best.slot,line=best.line,m=ctx.measureText(line),x=Math.max(l+1,Math.min(rr-1-m.width,center-m.width/2)),y=Math.floor((t+b+m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2),bnd=[Math.floor(x-m.actualBoundingBoxLeft),Math.floor(y-m.actualBoundingBoxAscent),Math.ceil(x+m.actualBoundingBoxRight),Math.ceil(y+m.actualBoundingBoxDescent)];
        if(!valid(bnd)||!inside(bnd,[l,t,rr,b]))continue;ctx.fillText(line,x,y);boxes.push(bnd);texts.push(line);at=best.end;
       }
       if(at!==parts.length||parts.join('')!==r.target||!boxes.length)continue;
       const mask=ctx.getImageData(0,0,W,H).data,ink=[];let bad=false;
       for(let k=0;k<mask.length;k+=4){if(!mask[k+3])continue;const x=k/4%W,y=Math.floor(k/4/W);if(forbidden(x,y)||!white(base,k)||!boxes.some(b=>contains(b,x,y))){bad=true;break;}ink.push([k,mask[k+3]]);}
       if(!bad&&ink.length>=30){target={ink,boxes,size,texts};break;}
      }
      if(target)break;
     }
    }
 return target;
}

// One selected-only clean render for the entire disjoint cohort. Never
// mutate the host until every committed owner's physical delta is checked.
export async function prepareRotatedOrdinaryVisualPreview({plan,page,list,OPS,viewport,before,host,createCanvas,font='Noto Sans CJK TC',annotations=[],onStage}={}){
 const note=x=>{try{onStage?.(x);}catch{}},hold=x=>{note(x);return null;};
 const equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]),white=(data,k)=>data[k]===255&&data[k+1]===255&&data[k+2]===255&&data[k+3]===255;
 const made=[];
 try{
  const sealed=sealedSourcePlans.get(plan);if(!sealed||sealed.page!==page||sealed.list!==list||sealed.OPS!==OPS||sealed.viewport!==viewport||!plan.current()||!before||!host||before===host.canvas||before.width!==host.canvas.width||before.height!==host.canvas.height||before.width!==Math.ceil(viewport.width)||before.height!==Math.ceil(viewport.height))return hold('current');
  const W=before.width,H=before.height,old=before.getContext('2d').getImageData(0,0,W,H),prior=host.getImageData(0,0,W,H);
  if(!equal(old.data,prior.data))return hold('host-source-drift');
  const hard=[...plan.protectedPixels];for(const a of annotations){if(!valid(a.rect))return hold('annotation-geometry');hard.push(round(project(a.rect,viewport)));}
  const blocked=(x,y)=>hard.some(q=>contains(q,x,y)),make=(w,h)=>{const c=createCanvas(w,h);if(!c||c===before||c===host.canvas||made.includes(c)||c.width!==w||c.height!==h)throw Error('canvas');made.push(c);return c;};
  const clean=make(W,H),g=clean.getContext('2d',{willReadFrequently:true});let binding,alpha,display,failed=false,task;
  const filter=(i,actual)=>{if(failed)return false;if(!binding){display=actual;binding=bindOrdinaryPreviewDisplayShows({sourceList:list,displayList:actual,ops:OPS,groups:plan.groupsOfShows,hashes:plan.hashes});alpha=binding&&(binding.groups.length===1?bindAdaptiveAlphaPaintFilter(binding.groups[0],binding.count,OPS.showText,g):bindAdaptiveGroupedAlphaPaintFilter(binding.groups,binding.count,OPS.showText,g));}if(!binding?.sameList(actual)||!alpha){failed=true;return false;}return alpha.filter(i,actual);};
  try{task=page.render({canvas:clean,viewport,background:'white',operationsFilter:filter});task.onContinue=resume=>{const deadline=Date.now()+3000;const wait=()=>{if(task._internalRenderTask?.operatorList?.lastChunk===true){resume();return;}if(Date.now()>deadline){failed=true;task.cancel();return;}setTimeout(wait,0);};wait();};await task.promise;}finally{alpha?.restore();}
  if(failed||!binding?.current()||!alpha?.complete()||!recoveredNativeDisplayTaskFinished(task,page,clean,viewport,filter,display)||!plan.current())return hold('renderer');
  const cleaned=g.getImageData(0,0,W,H).data,delta=classifyRotatedOrdinarySourceDelta({width:W,height:H,selected:plan.selected,hard,old:old.data,cleaned});
  if(!delta)return hold('foreign-source-pixel');
  const {changed,invalid,fringePixels}=delta;
  const output=host.createImageData(W,H);output.data.set(prior.data);const placements=[],held=plan.held.slice(),committed=[];
  for(const [i,r]of plan.selected.entries()){
   if(invalid.has(i)||!changed[i].length){held.push({ordinals:r.ordinals,stage:'protected-source'});continue;}
   const base=output.data.slice();for(const k of changed[i])base.set(cleaned.subarray(k,k+4),k);
   const q=r.scope,nominal=Math.min(32*viewport.scale,q[3]-q[1]),min=8*viewport.scale;let target=null;
   const other=plan.selected.filter(x=>x!==r).map(x=>x.scope),forbidden=(x,y)=>blocked(x,y)||other.some(r=>contains(r,x,y))||committed.some(r=>contains(r,x,y));
   // Candidate vacancies widen only into independently observed white
   // backing, within the existing source neighbourhood; no hard crop
   // growth permits overwriting neighbouring native or raster owners.
   const areas=[q,[q[0],q[1],Math.min(W,q[2]+Math.min(200*viewport.scale,(q[2]-q[0])*2)),q[3]]];
   for(const area of areas){if(!valid(area)||area[0]<0||area[1]<0||area[2]>W||area[3]>H)continue;const [L,T,R,B]=area,w=R-L,h=B-T,layer=make(w,h),ctx=layer.getContext('2d',{willReadFrequently:true});ctx.fillStyle='#000000';ctx.textBaseline='alphabetic';
    for(let size=nominal;size>=min;size-=viewport.scale){ctx.font=size+'px "'+font+'"';const lines=[];let line='';for(const ch of Array.from(r.target)){if(line&&ctx.measureText(line+ch).width>w-2){lines.push(line);line=ch;}else line+=ch;}if(line)lines.push(line);const lh=Math.ceil(size*1.2),height=lh*lines.length;if(!lines.length||height>h||lines.join('')!==r.target||lines.some(s=>ctx.measureText(s).width>w-2))continue;
     const boxes=[];ctx.clearRect(0,0,w,h);for(const [n,s]of lines.entries()){const x=1,y=Math.floor((h-height)/2+size+lh*n),m=ctx.measureText(s);ctx.fillText(s,x,y);boxes.push([L+Math.floor(x-m.actualBoundingBoxLeft),T+Math.floor(y-m.actualBoundingBoxAscent),L+Math.ceil(x+m.actualBoundingBoxRight),T+Math.ceil(y+m.actualBoundingBoxDescent)]);}
     const mask=ctx.getImageData(0,0,w,h).data,ink=[];let bad=false;for(let k=0;k<mask.length;k+=4){if(!mask[k+3])continue;const x=L+k/4%w,y=T+Math.floor(k/4/w),j=(y*W+x)*4;if(forbidden(x,y)||!white(base,j)||!boxes.some(b=>contains(b,x,y))){bad=true;break;}ink.push([j,mask[k+3]]);}
     if(!bad&&ink.length>=30&&boxes.every(valid)){target={ink,boxes,size};break;}
    }if(target)break;
   }
   if(!target)target=fitRotatedOrdinarySourceBands({r,q,W,H,hard,other,committed,nominal,min,viewport,font,make,base,forbidden});
   if(!target){held.push({ordinals:r.ordinals,stage:'target-fit'});continue;}
   for(const [k,a]of target.ink){base[k]=base[k+1]=base[k+2]=255-a;}
   output.data.set(base);committed.push(...target.boxes);placements.push({ordinal:r.ordinals[0],ordinals:r.ordinals.slice(),source:r.source,target:r.target,boxes:target.boxes,size:target.size/viewport.scale,sourcePixels:changed[i].length,sourceFringePixels:fringePixels[i],targetPixels:target.ink.length});
  }
  if(!placements.length||!plan.current()||!equal(host.getImageData(0,0,W,H).data,prior.data)||!equal(before.getContext('2d').getImageData(0,0,W,H).data,old.data))return hold('target-current');
  const stamp=output.data.slice(),source=old.data.slice();let committedOnce=false;
  const current=()=>plan.current()&&equal(before.getContext('2d').getImageData(0,0,W,H).data,source)&&equal(host.getImageData(0,0,W,H).data,committedOnce?stamp:prior.data);
  const commit=()=>{if(committedOnce||!current()||!equal(output.data,stamp))return false;host.putImageData(output,0,0);committedOnce=true;if(!current()){host.putImageData(prior,0,0);return false;}return true;};
  return {placements,held,current,commit,visualDraftOnly:true,saveAuthority:false,sourceRenders:0,cleanRenders:1};
 }catch{return hold('exception');}finally{for(const c of made){c.width=0;c.height=0;}}
}
