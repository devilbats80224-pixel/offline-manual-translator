import {measurementOcrLabel} from './control-settings.mjs';
const area = r => r.w * r.h;
const overlap = (a,b) => Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)) * Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));
const valid = r => r && [r.x,r.y,r.w,r.h].every(Number.isFinite) && r.w>0 && r.h>0;
const normalize = s => s.normalize('NFKC').toUpperCase().replace(/[^A-Z0-9]+/gu,'');
// Keep compact drawing IDs as-is. A date stamp or OCR fragment is not an instruction.
function labelKind(text){
 if(/\b(?:19|20)\d\d[-/.]\d{1,2}[-/.]\d{1,2}\s+\d{1,2}:\d{2}/u.test(text)
    &&!/[a-z]{3,}/iu.test(text))return null;
 if(/^(?:[A-Z]{1,4}[- ]?\d{1,5}[A-Z]?|FIG(?:URE)?\.?\s+\d+[A-Z]?)$/iu.test(text))return 'reference';
 if(/[A-Z]{3,}/iu.test(text)||/\b(?:RF|DC|AC|PM|DI|O2|N2|He|Cu|Ar)\b/iu.test(text))return 'label';
 return null;
}
const rowRect=b=>b&&{x:b.x0,y:b.y0,w:b.x1-b.x0,h:b.y1-b.y0};

// Sparse OCR can combine independent labels printed side-by-side within one
// screenshot. Split only when the recognizer provides complete, confident,
// ordered words, one large gutter, and two independent-looking text runs.
// Never segment measured values, IDs, or multiply ambiguous rows.
function splitOcrCaptionColumns(line,figures,minConfidence){
 const source=typeof line?.text==='string'?line.text.replace(/\s+/gu,' ').trim():'';
 const raw=rowRect(line?.bbox),words=line?.words;
 if(!valid(raw)||!Number.isFinite(line.confidence)||line.confidence<Math.max(85,minConfidence)||
    /[\d±°¼½¾]/u.test(source)||!Array.isArray(words)||words.length<6)return [line];
 const items=words.map(w=>({text:typeof w?.text==='string'?w.text.trim():'',r:rowRect(w?.bbox),c:w?.confidence}));
 if(items.some(({text,r,c})=>!text||!valid(r)||!Number.isFinite(c)||c<Math.max(85,minConfidence)||
    r.x<raw.x-1||r.y<raw.y-1||r.x+r.w>raw.x+raw.w+1||r.y+r.h>raw.y+raw.h+1)||
    items.map(w=>w.text).join(' ')!==source)return [line];
 const gaps=items.slice(1).map(({r},i)=>r.x-items[i].r.x-items[i].r.w);
 if(gaps.some(g=>g< -1))return [line];
 const median=a=>[...a].sort((x,y)=>x-y)[Math.floor(a.length/2)];
 const localGap=median(gaps.filter(x=>x>0)), height=median(items.map(x=>x.r.h));
 if(!Number.isFinite(localGap)||localGap<=0||height<=0)return [line];
 const breaks=gaps.flatMap((g,i)=>g>=Math.max(3.5*height,6*localGap)?[i+1]:[]);
 if(breaks.length!==1||breaks[0]<3||items.length-breaks[0]<3)return [line];
 const group=(a,b)=>{
  const keep=items.slice(a,b), x0=Math.min(...keep.map(w=>w.r.x)),x1=Math.max(...keep.map(w=>w.r.x+w.r.w)),
    y0=Math.min(...keep.map(w=>w.r.y)),y1=Math.max(...keep.map(w=>w.r.y+w.r.h));
  if(keep.some(w=>Math.min(w.r.y+w.r.h,raw.y+raw.h)-Math.max(w.r.y,raw.y)<.80*w.r.h))return null;
  const text=keep.map(w=>w.text).join(' ');
  if(!/^[A-Z][a-z]{2,} /u.test(text))return null;
  return {...line,text,confidence:Math.min(line.confidence,...keep.map(w=>w.c)),bbox:{x0,y0,x1,y1},words:words.slice(a,b)};
 };
 const left=group(0,breaks[0]),right=group(breaks[0],words.length);
 if(!left||!right)return [line];
 const a=rowRect(left.bbox),b=rowRect(right.bbox);
 if(Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)<Math.min(a.h,b.h)*.72||
    !figures.some(f=>overlap(a,f)>=.90*area(a)&&overlap(b,f)>=.90*area(b)))return [line];
 return [left,right];
}

// A translated OCR label may cover only its own verified word geometry,
// never the published instrument value (even when OCR is confident).
function measurementLabelGeometry(line,text,rect){
 const measurement=measurementOcrLabel(text);
 if(!measurement)return {text,rect};
 const reading={text:measurement.label,rect,readingOnly:true};
 const words=line.words;
 if(!Array.isArray(words)||words.length<2||words.at(-1)?.text!==measurement.value)return reading;
 const labelWords=words.slice(0,-1);
 const tokenKey=t=>t.normalize('NFKC').replace(/\s/gu,'');
 if(labelWords.some(w=>typeof w?.text!=='string')||
    tokenKey(labelWords.map(w=>w.text).join(''))!==tokenKey(measurement.label))return reading;
 const parts=labelWords.map(w=>rowRect(w?.bbox)),value=rowRect(words.at(-1)?.bbox);
 if(!valid(value)||parts.some(r=>!valid(r))||
    parts.some((r,i)=>i>0&&r.x<parts[i-1].x+parts[i-1].w-1))return reading;
 const x=Math.min(...parts.map(r=>r.x)), y=Math.min(...parts.map(r=>r.y));
 const right=Math.max(...parts.map(r=>r.x+r.w)), bottom=Math.max(...parts.map(r=>r.y+r.h));
 if(x<rect.x-1||y<rect.y-1||right>rect.x+rect.w+1||bottom>rect.y+rect.h+1||
    value.x+value.w>rect.x+rect.w+1||value.x-right<Math.max(3,rect.h*.20)||
    Math.min(bottom,value.y+value.h)-Math.max(y,value.y)<Math.min(bottom-y,value.h)*.65)return reading;
 return {text:measurement.label,rect:{x,y,w:right-x,h:bottom-y}};
}
const nativeOverlapResults=new WeakMap(),nativeOverlapProjections=new WeakMap(),nativeOverlapRecords=new WeakSet();
function nativeOverlapViewStamp(view){
 const values=['width','height','rotation','transform','viewBox','scale'].map(k=>stripData(view,k));
 if(!Number.isFinite(values[0])||values[0]<=0||!Number.isFinite(values[1])||values[1]<=0||values[2]!==0||
    !stripDense(values[3])||values[3].length!==6||!values[3].every(Number.isFinite)||!stripDense(values[4])||values[4].length!==4||!values[4].every(Number.isFinite))return null;
 return JSON.stringify(values);
}
function currentNativeOverlapFrame(r){
 try{
  const now=stripSourceSeal(r.context,r.reviewedGroups);
  return !!now&&now.graph===r.seal.graph&&now.refs.length===r.seal.refs.length&&now.refs.every((x,i)=>x===r.seal.refs[i])&&
    r.viewStamp===nativeOverlapViewStamp(r.view)&&r.convert===r.view.convertToPdfPoint&&
    r.nativeContext.section===r.nativeContext.binding?.section&&r.nativeContext.inventory===r.nativeContext.binding?.inventory;
 }catch{return false;}
}
export function imageTextCandidates(rows,{imageRegions,textRegions,minConfidence=65,observeNativeOverlap=false,preserveUncertain=false,wideSuspectRetry=false}){
 const nativeOverlap=[];let unknownNativeOverlap=false;
 const labels=[], suspects=[], uncertain=[], rejected={invalid:0,lowConfidence:0,outsideImage:0,textLayer:0,noEnglish:0,duplicate:0,unverified:0};
 const figures=imageRegions.filter(valid), prior=textRegions.filter(valid);
 for(const line of rows.flatMap(row=>splitOcrCaptionColumns(row,figures,minConfidence))){
  const rawRect=rowRect(line?.bbox);
  const raw=typeof line?.text==='string'?line.text.replace(/\s+/gu,' ').trim():'';
  const {text,rect,readingOnly}=valid(rawRect)?measurementLabelGeometry(line,raw,rawRect):{text:raw,rect:rawRect};
  // Capture every observed nonempty line before any existing OCR discard.
  // Missing geometry cannot be attributed to an owner, so it holds the
  // duplicate-reading classification rather than silently shrinking the set.
  let observation=null;
  if(observeNativeOverlap&&raw){
   if(!valid(rawRect)||!Number.isFinite(line.confidence))unknownNativeOverlap=true;
   else{observation={text:raw,confidence:line.confidence,rect:{...rawRect},nativeMatch:false};nativeOverlap.push(observation);}
  }
  if(!valid(rect)||!Number.isFinite(line.confidence)){rejected.invalid++;continue;}
  if(!/[A-Z]/iu.test(text)||normalize(text).length<2){rejected.noEnglish++;continue;}
  if(!figures.some(r=>overlap(rect,r)>=area(rect)*.68)){rejected.outsideImage++;continue;}
  if(prior.some(r=>overlap(rect,r)>=Math.min(area(rect),area(r))*.68&&overlap(rect,r)>=area(rect)*.4)){rejected.textLayer++;if(observation&&text===raw&&!readingOnly&&['x','y','w','h'].every(k=>rect[k]===rawRect[k]))observation.nativeMatch=true;continue;}
  if(line.confidence<minConfidence){
   rejected.lowConfidence++;
   if(preserveUncertain&&line.confidence>=0&&line.confidence<=100&&labelKind(text))uncertain.push({text,confidence:line.confidence,rect:{...rect},kind:labelKind(text),readingOnly:true,lowConfidenceSourceObservation:true});
   if(line.confidence>=(wideSuspectRetry===true?0:22)&&rect.w>=rect.h*1.5&&labelKind(text)==='label')
    suspects.push({rect,confidence:line.confidence});
   continue;
  }
  const kind=labelKind(text);
  if(!kind){rejected.unverified++;continue;}
  const match=labels.findIndex(r=>normalize(r.text)===normalize(text)&&overlap(r.rect,rect)/Math.min(area(r.rect),area(rect))>.65);
  // Retain exact current OCR word geometry only when it reconstructs the
  // same recognized label and every projected word is within that source.
  const words=line.words,wordRects=raw===text&&!readingOnly&&Array.isArray(words)&&words.length>0&&words.map(w=>typeof w?.text==='string'?w.text.trim():'').join(' ')===text?words.map(w=>rowRect(w.bbox)):null;
  const sourceWordRects=wordRects?.every(q=>valid(q)&&q.x>=rect.x&&q.y>=rect.y&&q.x+q.w<=rect.x+rect.w&&q.y+q.h<=rect.y+rect.h)?Object.freeze(wordRects.map(q=>Object.freeze([q.x,q.y,q.x+q.w,q.y+q.h]))):null;
  const label={text,confidence:line.confidence,rect,kind,...(readingOnly?{readingOnly}:{} ),...(sourceWordRects?{sourceWordRects}:{})};
  if(match>=0){
   rejected.duplicate++;
   if((!readingOnly||labels[match].readingOnly)&&(line.confidence>labels[match].confidence||!readingOnly&&labels[match].readingOnly))labels[match]=label;
   continue;
  }
  labels.push(label);
 }
 // After the bounded original-pixel retry, keep actual surviving uncertain
 // English as reading-only evidence. A confident competing observation wins
 // the overlapping area; uncertain alternatives are never inferred as paint
 // ownership, verified source or a learning record.
 if(preserveUncertain)for(const q of uncertain.sort((a,b)=>b.confidence-a.confidence)){
  if(labels.some(r=>overlap(r.rect,q.rect)/Math.min(area(r.rect),area(q.rect))>.65))continue;
  labels.push(q);
 }
 const result={labels,rejected,suspects};
 if(observeNativeOverlap&&!unknownNativeOverlap&&nativeOverlap.some(x=>x.nativeMatch)){
  const revision=observeNativeOverlap.revision;
  const nativeContext=Object.freeze({...observeNativeOverlap,revision:stripDense(revision)?Object.freeze(revision.slice()):null}),view=nativeContext.view,viewStamp=nativeOverlapViewStamp(view);
  const context={regions:imageRegions,paintReceipts:[],uprightNamed:[],textRegions,inventory:nativeContext.inventory},reviewedGroups=[];
  const seal=stripSourceSeal(context,reviewedGroups);
  if(seal&&viewStamp&&nativeContext.revision&&typeof view.convertToPdfPoint==='function'&&typeof nativeContext.edition==='string'&&nativeContext.section?.p>0&&
    nativeContext.binding?.section===nativeContext.section&&nativeContext.binding?.inventory===nativeContext.inventory)
   nativeOverlapResults.set(result,{nativeContext,context,reviewedGroups,seal,view,viewStamp,convert:view.convertToPdfPoint,
    rows:Object.freeze(nativeOverlap.map(x=>Object.freeze({...x,rect:Object.freeze({...x.rect})})))});
 }
 return result;
}

// Fresh recognizer result only, never a serialized/caller-provided line set.
export function projectNativeOverlap(result,view){
 try{
  const r=nativeOverlapResults.get(result);nativeOverlapResults.delete(result);if(!r||r.view!==view||!currentNativeOverlapFrame(r))return null;
  const token=Object.freeze({});
  const projected=r.rows.map(x=>{
   const a=view.convertToPdfPoint(x.rect.x,x.rect.y+x.rect.h),b=view.convertToPdfPoint(x.rect.x+x.rect.w,x.rect.y);
   if(![...a,...b].every(Number.isFinite))throw Error('source geometry unavailable');
   return Object.freeze({...x,box:Object.freeze([Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])])});
  });
  const record=Object.freeze({...r,rows:Object.freeze(projected)});nativeOverlapRecords.add(record);nativeOverlapProjections.set(token,record);return token;
 }catch{return null;}
}
export function takeNativeOverlapProjection(token,inventory,regions){
 const r=nativeOverlapProjections.get(token);nativeOverlapProjections.delete(token);
 return r&&r.nativeContext.inventory===inventory&&r.context.regions===regions&&currentNativeOverlapFrame(r)?r:null;
}
export function currentNativeOverlapProjection(record){
 return nativeOverlapRecords.has(record)&&currentNativeOverlapFrame(record)?record.rows:null;
}

// Bounded physical area analysis for continuous one-pixel image strips.
// These are crop/reading candidates only, never a verified text or paint owner.
// Native operator order, exact anchors and all original members are retained.
const stripAreaProofs=new WeakMap();
const stripDense=a=>Array.isArray(a)&&Object.getPrototypeOf(a)===Array.prototype&&Reflect.ownKeys(a).length===a.length+1&&Array.from({length:a.length},(_,i)=>Object.getOwnPropertyDescriptor(a,String(i))).every(d=>d&&Object.hasOwn(d,'value'));
const stripData=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
// Snapshot every physical input, including named dimensions/operator IDs,
// receipt cardinality, annotation flags and original nested member objects.
// No JSON coercion or accessor executes before this closed own-data walk.
function stripSourceSeal(context,reviewedGroups){
 try{
  const roots=['regions','paintReceipts','uprightNamed','textRegions','inventory'].map(k=>stripData(context,k));
  if(!roots.slice(0,4).every(stripDense)||!roots[4]||!stripDense(reviewedGroups))return null;
  const refs=[],seen=new Set();
  const read=(value,depth)=>{
   if(depth>12)throw Error('invalid nested source shape');
   if(value===null||typeof value==='boolean'||typeof value==='string'||typeof value==='number'&&Number.isFinite(value))return value;
   if(!value||typeof value!=='object'||seen.has(value))throw Error('invalid source shape');
   const keys=Reflect.ownKeys(value);refs.push(value);seen.add(value);
   let result;
   if(Array.isArray(value)){
    if(!stripDense(value))throw Error('invalid source array');
    result=Array.from({length:value.length},(_,i)=>read(stripData(value,String(i)),depth+1));
   }else{
    if(Object.getPrototypeOf(value)!==Object.prototype||keys.length>64||keys.some(k=>typeof k!=='string'||!Object.hasOwn(Object.getOwnPropertyDescriptor(value,k),'value')))throw Error('invalid source record');
    result=keys.sort().map(k=>[k,read(stripData(value,k),depth+1)]);
   }
   seen.delete(value);return result;
  };
  return {refs,graph:JSON.stringify([...roots,reviewedGroups].map(v=>read(v,0)))};
 }catch{return null;}
}
function currentStripSource(proof,context){
 const now=proof&&stripSourceSeal(context,proof.reviewedGroups);
 return !!now&&(!proof.fragment||proof.context===context&&stripData(context,'width')===proof.width&&stripData(context,'height')===proof.height&&stripData(context,'rotation')===proof.rotation&&stripData(context,'reviewedGroups')===proof.reviewedRef)&&now.graph===proof.seal.graph&&now.refs.length===proof.seal.refs.length&&now.refs.every((v,i)=>v===proof.seal.refs[i]);
}
export function continuousGraphicStripAreas(context={}){
 const keys=['regions','paintReceipts','uprightNamed','textRegions','width','height','rotation','inventory','reviewedGroups'];
 if(!context||typeof context!=='object'||keys.some(k=>Object.hasOwn(context,k)&&!Object.hasOwn(Object.getOwnPropertyDescriptor(context,k),'value')))return [];
 const [regions,paintReceipts,uprightNamed,textRegions,width,height,rawRotation,inventory,rawReviewed]=keys.map(k=>stripData(context,k));
 const rotation=rawRotation??0,reviewedGroups=rawReviewed??[];
 const dense=stripDense;
 const same=(a,b)=>dense(a)&&dense(b)&&a.length===b.length&&a.every((v,i)=>v===b[i]);
 const seal=stripSourceSeal({regions,paintReceipts,uprightNamed,textRegions,inventory},reviewedGroups);
 if(!seal||rotation!==0||inventory?.annotationUnknown!==false||inventory.annotation!==false||inventory.unboundRaster!==false||
    ![regions,paintReceipts,uprightNamed,textRegions,reviewedGroups].every(dense)||!regions.every(valid)||!textRegions.every(valid)||
    !Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1)return [];
 const mapped=[];let index=0,lastOperator=-1;
 const names=new Map();for(const q of uprightNamed){if(!Number.isSafeInteger(q?.operatorIndex)||names.has(q.operatorIndex))return [];names.set(q.operatorIndex,q);}
 for(const row of paintReceipts){
  if(!Number.isSafeInteger(row?.operatorIndex)||row.operatorIndex<=lastOperator||row.malformed!==false||!Number.isSafeInteger(row.expected)||row.expected<1||row.bound!==row.expected||index+row.bound>regions.length)return [];
  lastOperator=row.operatorIndex;
  for(let ordinal=0;ordinal<row.bound;ordinal++){
   const r=regions[index],q=names.get(row.operatorIndex),axis=q?.height===1?'y':q?.width===1?'x':null,eligible=row.bound===1&&q&&axis&&Number.isSafeInteger(q.width)&&q.width>0&&Number.isSafeInteger(q.height)&&q.height>0&&
    same(r.ownerFigure,q.anchor)&&r.x>=0&&r.y>=0&&r.x+r.w<=width&&r.y+r.h<=height;
   mapped.push({r,index,operatorIndex:row.operatorIndex,ordinal,eligible:!!eligible,axis,nativeWidth:q?.width,nativeHeight:q?.height});index++;
  }
 }
 if(index!==regions.length)return [];
 const near=(a,b)=>Math.abs(a-b)<=1e-5;
 const relation=(a,b)=>a?.eligible&&b?.eligible&&a.axis===b.axis&&a.nativeWidth===b.nativeWidth&&a.nativeHeight===b.nativeHeight&&near(a.r.w,b.r.w)&&near(a.r.h,b.r.h)&&
  (a.axis==='y'&&near(a.r.x,b.r.x)?(near(a.r.y+a.r.h,b.r.y)?1:near(b.r.y+b.r.h,a.r.y)?-1:0):a.axis==='x'&&near(a.r.y,b.r.y)?(near(a.r.x+a.r.w,b.r.x)?1:near(b.r.x+b.r.w,a.r.x)?-1:0):0);
 const groups=[];let run=[],direction=0;const occupied=new Set();
 const interiorOverlap=(a,b)=>Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)>1e-5&&Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)>1e-5;
 const addGroup=(run,reviewed=false)=>{
  if(run.length>=2&&!run.some(q=>occupied.has(q.index))){
   const members=run.map(q=>q.index),x=run.reduce((v,q)=>Math.min(v,q.r.x),Infinity),y=run.reduce((v,q)=>Math.min(v,q.r.y),Infinity),right=run.reduce((v,q)=>Math.max(v,q.r.x+q.r.w),-Infinity),bottom=run.reduce((v,q)=>Math.max(v,q.r.y+q.r.h),-Infinity),box={x,y,w:right-x,h:bottom-y};
   const memberSet=new Set(members);
   // Do not merge across native text, another physical graphic owner or a
   // role boundary. Even a tiny unowned gap remains an unknown source.
   if(valid(box)&&!textRegions.some(r=>interiorOverlap(r,box))&&!regions.some((r,i)=>!memberSet.has(i)&&interiorOverlap(r,box))){
    const l=Math.floor(x),t=Math.floor(y),r=Math.ceil(right),b=Math.ceil(bottom),zoom=Math.max(1,Math.min(3,1440/Math.max(r-l,b-t)));
    if(Number.isSafeInteger(Math.ceil((r-l)*zoom)*Math.ceil((b-t)*zoom)*4)){const plan=Object.freeze({x:l,y:t,w:r-l,h:b-t,zoom,mode:6,groupBox:Object.freeze(box),members:Object.freeze(run.map(q=>Object.freeze({index:q.index,operatorIndex:q.operatorIndex,ordinal:q.ordinal,anchor:Object.freeze(q.r.ownerFigure.slice())}))),readingOnly:true,reviewedGeometry:reviewed});
      stripAreaProofs.set(plan,{seal,reviewedGroups,scanContext:context,scanWidth:width,scanHeight:height,scanRotation:rotation});groups.push(plan);for(const m of members)occupied.add(m);}
   }
  }
 };
 // A current exact reviewed composited source group may select a bounded
 // contiguous subset of a larger strip run; it is not a reason to OCR
 // already verified source again. Actual pixel proof remains separate.
 for(const group of reviewedGroups){
  if(!dense(group?.owners)||group.owners.length<2)continue;
  const found=group.owners.map(owner=>mapped.filter(q=>q.eligible&&q.operatorIndex===owner.operatorIndex&&q.ordinal===0&&same(q.r.ownerFigure,owner.anchor)&&owner.dimensions?.[0]===q.nativeWidth&&owner.dimensions?.[1]===q.nativeHeight));
  if(found.some(a=>a.length!==1))continue;
  const rows=found.map(a=>a[0]),d=relation(rows[0],rows[1]);
  if(!d||rows.some((q,i)=>q.index!==rows[0].index+i||i&&relation(rows[i-1],q)!==d))continue;
  addGroup(rows,true);
 }
 const finish=()=>{addGroup(run);run=[];direction=0;};
 for(const q of mapped){if(!q.eligible){finish();continue;}if(!run.length){run=[q];continue;}
  const d=relation(run.at(-1),q);if(!d||direction&&direction!==d){finish();run=[q];continue;}direction=d;run.push(q);}
 finish();return groups;
}
// General fragmented raster paint (small masks, assembled strips and icons)
// is a page-local scan planning problem, not evidence of a single image owner.
// Candidate groups use exact original operator+ordinal membership. No member
// disappears merely because it is tiny or coincident with another member.
export function graphicFragmentContextAreas(context={},existing=[]){
 const roots=['regions','paintReceipts','uprightNamed','textRegions','width','height','rotation','inventory','reviewedGroups'];
 if(!context||typeof context!=='object'||roots.some(k=>Object.hasOwn(context,k)&&!Object.hasOwn(Object.getOwnPropertyDescriptor(context,k),'value'))||!stripDense(existing))return [];
 const [regions,paintReceipts,uprightNamed,textRegions,width,height,rotation,inventory,reviewedGroups]=roots.map(k=>stripData(context,k));
 const reviewed=reviewedGroups??[],seal=stripSourceSeal({regions,paintReceipts,uprightNamed,textRegions,inventory},reviewed);
 if(!seal||rotation!==0||inventory?.annotationUnknown!==false||inventory.annotation!==false||inventory.unboundRaster!==false||
    !regions.every(valid)||!textRegions.every(valid)||!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1)return [];
 const occupied=new Set();
 for(const plan of existing){
  const proof=stripAreaProofs.get(plan);if(!currentStripSource(proof,context))return [];
  for(const m of plan.members)occupied.add(m.index);
 }
 const mapped=[];let index=0,last=-1;
 for(const receipt of paintReceipts){
  if(!Number.isSafeInteger(receipt.operatorIndex)||receipt.operatorIndex<=last||receipt.malformed!==false||!Number.isSafeInteger(receipt.bound)||receipt.bound<1||receipt.expected!==receipt.bound||index+receipt.bound>regions.length)return [];
  last=receipt.operatorIndex;
  for(let ordinal=0;ordinal<receipt.bound;ordinal++,index++){
   const r=regions[index];if(!sameAnchor(r.ownerFigure,r.ownerFigure)||!r.ownerFigure.every(Number.isFinite))return [];
   const l=Math.floor(r.x),t=Math.floor(r.y),right=Math.ceil(r.x+r.w),b=Math.ceil(r.y+r.h);
   if(occupied.has(index)||Math.min(right-l,b-t)>=12||l<0||t<0||right>width||b>height||right<=l||b<=t)continue;
   mapped.push({index,operatorIndex:receipt.operatorIndex,ordinal,r,l,t,right,b});
  }
 }
 if(index!==regions.length)return [];
 const parent=mapped.map((_,i)=>i),find=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i];}return i;};
 for(let i=0;i<mapped.length;i++)for(let j=0;j<i;j++){
  const a=mapped[i],b=mapped[j];if(Math.max(a.l-b.right,b.l-a.right,0)<=2&&Math.max(a.t-b.b,b.t-a.b,0)<=2)parent[find(j)]=find(i);
 }
 const groups=new Map();for(let i=0;i<mapped.length;i++){const k=find(i),a=groups.get(k)??[];a.push(mapped[i]);groups.set(k,a);}
 const out=[];
 for(const rows of groups.values()){
  if(rows.length<2)continue;
  const x=Math.min(...rows.map(q=>q.l)),y=Math.min(...rows.map(q=>q.t)),r=Math.max(...rows.map(q=>q.right)),b=Math.max(...rows.map(q=>q.b)),w=r-x,h=b-y;
  const box={x,y,w,h};
  // Small disconnected marks remain unknown. Large compound images are
  // never stretched into a giant page crop; native text and other graphic
  // paint in the surrounding crop cannot become owner/paint authority.
  if(!valid(box)||existing.some(p=>overlap(p.groupBox,box)>0))continue;
  const zoom=Math.max(1,Math.min(3.5,1440/Math.max(w,h)));if(!Number.isSafeInteger(Math.ceil(w*zoom)*Math.ceil(h*zoom)*4))continue;
  const plan=Object.freeze({x,y,w,h,zoom,mode:6,groupBox:Object.freeze(box),members:Object.freeze(rows.map(q=>Object.freeze({index:q.index,operatorIndex:q.operatorIndex,ordinal:q.ordinal,anchor:Object.freeze(q.r.ownerFigure.slice())}))),readingOnly:true,fragmentGeometry:true});
  stripAreaProofs.set(plan,{seal,reviewedGroups:reviewed,fragment:true,context,width,height,rotation,reviewedRef:reviewedGroups,scanContext:context,scanWidth:width,scanHeight:height,scanRotation:rotation});out.push(plan);
 }
 // Highest physical source coverage first, without discarding later groups.
 return out.sort((a,b)=>b.members.length-a.members.length||a.y-b.y||a.x-b.x);
}
// Every genuine geometry group enters the same scan API. Geometry alone
// remains no evidence of a completed crop or an absent source label.
export function graphicFragmentAreas(context={},existing=[]){
 return graphicFragmentContextAreas(context,existing);
}
// An actual completed group crop samples source context for each contained
// member. It grants no text/no-text/owner/paint authority. Validate the
// exact live planner brand once per crop, never once per member.
export function currentGraphicContextCropMembers(plans,context,regions,inventory){
 const covered=new Set();
 if(!stripDense(plans)||stripData(context,'regions')!==regions||stripData(context,'inventory')!==inventory)return covered;
 for(const plan of plans){
  const proof=stripAreaProofs.get(plan);
  if(!proof||proof.scanContext!==context||proof.scanWidth!==stripData(context,'width')||proof.scanHeight!==stripData(context,'height')||
    proof.scanRotation!==stripData(context,'rotation')||!plan.readingOnly||plan.reviewedGeometry||!currentStripSource(proof,context))continue;
  const members=plan.members,box=plan.groupBox;
  if(!members.every(m=>{const r=regions[m.index];return valid(r)&&sameAnchor(r.ownerFigure,m.anchor)&&r.x>=box.x&&r.y>=box.y&&r.x+r.w<=box.x+box.w&&r.y+r.h<=box.y+box.h;}))continue;
  for(const m of members)covered.add(m.index);
 }
 return covered;
}
// Accept a grouped OCR observation only from its own actual completed crop,
// within the full contiguous area and crossing distinct original members.
// Keep it reading-only/unverified: no synthetic single figure/box owner.
export function heldGraphicStripSpan(label,plan,context={}){
 try{
  const proof=stripAreaProofs.get(plan),regions=stripData(context,'regions'),textRegions=stripData(context,'textRegions');
  const kind=stripData(label,'kind'),text=stripData(label,'text'),confidence=stripData(label,'confidence'),readingOnly=stripData(label,'readingOnly'),r=stripData(label,'rect');
  if(proof?.fragment&&(!r||!['x','y','w','h'].every(k=>Number.isFinite(stripData(r,k)))||stripData(r,'x')<plan.groupBox.x||stripData(r,'y')<plan.groupBox.y||stripData(r,'x')+stripData(r,'w')>plan.groupBox.x+plan.groupBox.w||stripData(r,'y')+stripData(r,'h')>plan.groupBox.y+plan.groupBox.h))return null;
  if(!currentStripSource(proof,context)||!plan?.readingOnly||!label||Object.getPrototypeOf(label)!==Object.prototype||
     Object.hasOwn(label,'readingOnly')&&!Object.hasOwn(Object.getOwnPropertyDescriptor(label,'readingOnly'),'value')||kind!=='label'||readingOnly!==undefined&&readingOnly!==false||
     typeof text!=='string'||!text.trim()||!/[A-Z]/iu.test(text)||normalize(text).length<2||labelKind(text)!=='label'||
     !Number.isFinite(confidence)||confidence<65||confidence>100||!r||Object.getPrototypeOf(r)!==Object.prototype||
     !['x','y','w','h'].every(k=>Number.isFinite(stripData(r,k)))||!valid(r)||!Array.isArray(plan.members)||plan.members.length<2||plan.members.some(m=>!sameAnchor(regions[m.index]?.ownerFigure,m.anchor)))return null;
  const b=plan.groupBox;
  if(r.x<b.x||r.y<b.y||r.x+r.w>b.x+b.w||r.y+r.h>b.y+b.h||textRegions.some(q=>overlap(q,r)>0))return null;
  const members=plan.members.filter(m=>overlap(r,regions[m.index])>1e-5);if(members.length<2)return null;
  // Coincident paint instances retain separate IDs but do not prove a label
  // crossing physically distinct source fragments.
  if(proof.fragment&&(!members.some((a,i)=>members.slice(i+1).some(b=>{const qa=regions[a.index],qb=regions[b.index];return overlap(qa,qb)<Math.min(area(qa),area(qb));}))))return null;
  return {text,kind,confidence,rect:{x:r.x,y:r.y,w:r.w,h:r.h},readingOnly:true,sourceGroupedObservation:true,graphicMemberIDs:members.map(m=>[m.operatorIndex,m.ordinal])};
 }catch{return null;}
}
export function groupedGraphicOcrObservations(rows,plan,context={},exclusive=false){
 const proof=stripAreaProofs.get(plan),textRegions=stripData(context,'textRegions');
 if(!currentStripSource(proof,context)||plan.reviewedGeometry)return [];
 const found=imageTextCandidates(rows,{imageRegions:[plan.groupBox],textRegions,minConfidence:85});
 return found.labels.filter(q=>q.kind==='label'&&!q.readingOnly).map(q=>heldGraphicStripSpan(q,plan,context)).filter(q=>q&&(!exclusive||!foreignFragmentOverlap(q.rect,plan,context)));
}
// The normal whole-page classifier requires ONE individual raster to
// cover most of a line. Fragmented text can fail that check even when the
// recognizer actually observed it. Reuse those same returned OCR rows
// against a unique exact physical group; never reclassify an existing
// individual owner, and never infer a source label from geometry alone.
const wholeFragmentObservations=new WeakMap();
const contains=(a,b)=>b.x>=a.x&&b.y>=a.y&&b.x+b.w<=a.x+a.w&&b.y+b.h<=a.y+a.h;
function foreignFragmentOverlap(rect,plan,context){
 const members=new Set(plan.members.map(m=>m.index));
 return stripData(context,'regions').some((r,i)=>!members.has(i)&&overlap(rect,r)>1e-5);
}
const existingHit=(rect,labels)=>labels.some(q=>{
 const r=stripData(q,'rect');if(!r)return false;
 const detached=Object.fromEntries(['x','y','w','h'].map(k=>[k,stripData(r,k)]));
 return valid(detached)&&overlap(rect,detached)>1e-5;
});
export function wholePageGraphicFragmentPlan(rows,areas,context,existingLabels=[]){
 const empty=()=>({crops:[],priorityCrops:[],observations:[],candidateGroups:0,candidateMembers:0,scheduledMembers:0,heldGeometryMembers:0});
 let fallback=null,proof=null;
 try{
  if(!stripDense(areas))return empty();
  if(!areas.length)return empty();
  proof=stripAreaProofs.get(areas[0]);
  if(!proof?.fragment||!currentStripSource(proof,context)||new Set(areas).size!==areas.length||areas.some(p=>{const q=stripAreaProofs.get(p);return !q?.fragment||q.seal!==proof.seal||q.context!==context;}))return empty();
  const memberCount=plans=>plans.reduce((n,p)=>n+p.members.length,0),candidateMembers=memberCount(areas),prior=areas;
  fallback={crops:prior,priorityCrops:[],observations:[],candidateGroups:areas.length,candidateMembers,scheduledMembers:memberCount(prior),heldGeometryMembers:candidateMembers-memberCount(prior)};
  if(!stripDense(rows)||!stripDense(existingLabels))return fallback;
  const candidates=[];
  for(const row of rows){
   const text=stripData(row,'text'),confidence=stripData(row,'confidence'),box=stripData(row,'bbox');
   const coords=['x0','y0','x1','y1'].map(k=>stripData(box,k));
   if(typeof text!=='string'||!Number.isFinite(confidence)||confidence<85||confidence>100||!coords.every(Number.isFinite))continue;
   const clean={text,confidence,bbox:{x0:coords[0],y0:coords[1],x1:coords[2],y1:coords[3]}},r=rowRect(clean.bbox);
   if(!valid(r)||existingHit(r,existingLabels))continue;
   const owners=areas.filter(p=>contains(p.groupBox,r));
   if(owners.length!==1||foreignFragmentOverlap(r,owners[0],context))continue;
   const plan=owners[0],found=groupedGraphicOcrObservations([clean],plan,context);
   for(const label of found){
    if(existingHit(label.rect,existingLabels)||foreignFragmentOverlap(label.rect,plan,context))continue;
    if(candidates.some(q=>q.plan===plan&&q.label.text===label.text&&['x','y','w','h'].every(k=>q.label.rect[k]===label.rect[k])))continue;
    candidates.push({plan,label});
   }
  }
  // Overlapping incompatible recognizer lines are not unique observations.
  const unique=candidates.filter((q,i)=>!candidates.some((p,j)=>i!==j&&overlap(p.label.rect,q.label.rect)>1e-5));
  const observations=unique.map(({plan,label})=>{
   const token=Object.freeze({});
   wholeFragmentObservations.set(token,{plan,context,label:Object.freeze({...label,rect:Object.freeze({...label.rect}),graphicMemberIDs:Object.freeze(label.graphicMemberIDs.map(x=>Object.freeze(x.slice())))})});
   return token;
  });
  // Independently observed groups take priority; every proved group remains
  // scheduled, with the caller reusing one crop canvas serially.
  const observed=new Set(unique.map(q=>q.plan)),remaining=areas.filter(p=>observed.has(p));
  const crops=remaining.concat(prior.filter(p=>!observed.has(p)));
  const scheduledMembers=memberCount(crops);
  return {crops,priorityCrops:remaining,observations,candidateGroups:areas.length,candidateMembers,scheduledMembers,heldGeometryMembers:candidateMembers-scheduledMembers};
 }catch{return fallback&&currentStripSource(proof,context)?fallback:empty();}
}
export function takeWholePageGraphicFragmentObservation(token,context,existingLabels=[]){
 try{
  const q=wholeFragmentObservations.get(token);
  if(!q||q.context!==context||!stripDense(existingLabels)||existingHit(q.label.rect,existingLabels))return null;
  const {text,confidence,kind,rect}=q.label;
  const result=heldGraphicStripSpan({text,confidence,kind,rect},q.plan,context);
  return result&&!foreignFragmentOverlap(result.rect,q.plan,context)&&JSON.stringify(result.graphicMemberIDs)===JSON.stringify(q.label.graphicMemberIDs)?result:null;
 }catch{return null;}
}
const sameAnchor=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===4&&b.length===4&&a.every((v,i)=>v===b[i]);

// Maximize one disjoint, still-unread part of an already partly read
// owner. Exclude the conservative envelope of all first-pass accepted
// labels; none of the other rectangles or margins is considered scanned.
function residualOwnerCrop(owner,hit){
 const left=Math.ceil(owner.x),top=Math.ceil(owner.y),right=Math.floor(owner.x+owner.w),bottom=Math.floor(owner.y+owner.h);
 if(right<=left||bottom<=top||!hit.length)return null;
 // OCR rectangles can undershoot ascenders, descenders and edge ink at
 // the first-pass resolution. Reserve a half-line height around each
 // observation (also account for width on long printed runs). This is a
 // conservative scheduling exclusion, NOT a proof of covered glyphs.
 const expanded=hit.map(({rect:r})=>{const pad=Math.max(4,Math.ceil(r.h/2),Math.ceil(r.w*.06));return {l:r.x-pad,t:r.y-pad,r:r.x+r.w+pad,b:r.y+r.h+pad};});
 const known={x:Math.max(left,Math.floor(Math.min(...expanded.map(q=>q.l)))),y:Math.max(top,Math.floor(Math.min(...expanded.map(q=>q.t)))),w:0,h:0};
 known.w=Math.min(right,Math.ceil(Math.max(...expanded.map(q=>q.r))))-known.x;
 known.h=Math.min(bottom,Math.ceil(Math.max(...expanded.map(q=>q.b))))-known.y;
 if(!valid(known))return null;
 const sides=[
  {x:left,y:top,w:right-left,h:known.y-top},
  {x:left,y:known.y+known.h,w:right-left,h:bottom-known.y-known.h},
  {x:left,y:known.y,w:known.x-left,h:known.h},
  {x:known.x+known.w,y:known.y,w:right-known.x-known.w,h:known.h}
 ].filter(valid);
 const eligible=[...sides].sort((a,b)=>area(b)-area(a));
 if(!eligible.length)return null;
 const scan=eligible[0],zoom=Math.max(1,Math.min(3,1440/Math.max(scan.w,scan.h)));
 return {...scan,zoom,partialOwner:true,ownerBounds:{x:owner.x,y:owner.y,w:owner.w,h:owner.h},residualBounds:{...scan},excludedKnownBounds:known,
  unscannedResidualBounds:sides.filter(q=>q!==scan)};
}
function imageOwnerCrop(r,width,height){
 const x=Math.max(0,Math.floor(r.x-4)),y=Math.max(0,Math.floor(r.y-4));
 const w=Math.min(width,Math.ceil(r.x+r.w+4))-x,h=Math.min(height,Math.ceil(r.y+r.h+4))-y;
 if(w<=0||h<=0)return null;
 const zoom=Math.max(1,Math.min(3,1440/Math.max(w,h)));
 return {x,y,w,h,zoom};
}
// Unknown and partially read independent source owners all retain their
// own crop plan. The executor reuses one allocated crop canvas.
export function planImageCrops(regions,labels,width,height,{groupedPlans=[],groupContext=null}={}){
 const out=[],partial=[],grouped=new Set();
 // The actual grouped crop already owns these exact source members. Do not
 // recognize its component fragments independently, regardless of pixel size.
 for(const p of groupedPlans){const proof=stripAreaProofs.get(p);if(currentStripSource(proof,groupContext)&&stripData(groupContext,'regions')===regions)for(const m of p.members)grouped.add(regions[m.index]);}
 const ordered=regions.filter(valid).sort((a,b)=>area(b)-area(a));

 const duplicate=item=>out.some(p=>overlap(p,item)/Math.max(area(p),area(item))>.89);
 for(const r of ordered){
  if(grouped.has(r)||overlap(r,{x:0,y:0,w:width,h:height})<=0)continue;
  // A nested raster is a composited source context, not a separately
  // cropped independent image. The full-page/group read retains its pixels.
  if(ordered.some(q=>q!==r&&area(q)>area(r)&&contains(q,r)))continue;
  const hit=labels.filter(x=>valid(x.rect)&&overlap(x.rect,r)>=area(x.rect)*.75);
  if(hit.length){
   // A recognized label covers its own ink, not the surrounding image.
   // Only prioritize substantial, isolated partially read source regions;
   // this is a scheduling heuristic, never evidence that other images
   // are complete or that empty OCR proves absence. Preserve prior scans.
   if(r.x>=0&&r.y>=0&&r.x+r.w<=width&&r.y+r.h<=height&&!ordered.some(q=>q!==r&&overlap(q,r)>0))partial.push({r,hit});
   continue;
  }
  const item=imageOwnerCrop(r,width,height);
  if(item&&!duplicate(item))out.push(item);
 }
 // Previously scheduled unknown regions are never displaced by partially
 // read ones. Every separate eligible residual remains queued.
 for(const {r,hit} of partial){
  const item=residualOwnerCrop(r,hit);
  if(item&&!duplicate(item)){out.push(item);}
 }
 return out;
}
// Continue distinct isolated source owners still uncovered by prior actual
// crops. Yield one immutable plan for each serial crop-canvas lease; total
// work is limited by actual source ownership and current cancellation.
export function prepareUncoveredImageContinuation(context,{initialImagePlans,completedPlans,labels,current,sourceCurrent:sourceGate=current,now=()=>performance.now()}={}){
 try{
  if(typeof current!=='function'||typeof sourceGate!=='function'||current()!==true||sourceGate()!==true||!stripDense(initialImagePlans)||
    !stripDense(completedPlans)||!initialImagePlans.every(p=>completedPlans.includes(p))||!stripDense(labels))return null;
  const [regions,receipts,textRegions,width,height,rotation,inventory,reviewed]=['regions','paintReceipts','textRegions','width','height','rotation','inventory','reviewedGroups'].map(k=>stripData(context,k));
  const seal=stripSourceSeal(context,reviewed??[]);
  if(!seal||rotation!==0||inventory?.vector!==false||inventory.annotation!==false||inventory.annotationUnknown!==false||inventory.annotationCount!==0||inventory.unboundRaster!==false||
    inventory.rasterCount!==regions.length||!regions.every(valid)||!textRegions.every(valid)||
    !Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||!completedPlans.every(valid))return null;
  let index=0,last=-1;
  for(const receipt of receipts){
   if(!Number.isSafeInteger(receipt.operatorIndex)||receipt.operatorIndex<=last||receipt.malformed!==false||
      !Number.isSafeInteger(receipt.bound)||receipt.bound<1||receipt.bound!==receipt.expected||index+receipt.bound>regions.length)return null;
   last=receipt.operatorIndex;index+=receipt.bound;
  }
  if(index!==regions.length||regions.some(r=>!sameAnchor(r.ownerFigure,r.ownerFigure)||!r.ownerFigure.every(Number.isFinite)))return null;
  const groupCovered=currentGraphicContextCropMembers(completedPlans,context,regions,inventory);
  const candidate=[];
  const ordered=regions.map((r,i)=>({r,i})).sort((a,b)=>area(b.r)-area(a.r)||a.i-b.i);
  for(const {r,i} of ordered){
   if(groupCovered.has(i)||r.x<0||r.y<0||r.x+r.w>width||r.y+r.h>height||
     labels.some(x=>valid(x.rect)&&overlap(x.rect,r)>0)||completedPlans.some(p=>overlap(p,r)>0))continue;
   const p=imageOwnerCrop(r,width,height);
   if(!p||labels.some(x=>valid(x.rect)&&overlap(x.rect,p)>0)||completedPlans.some(q=>overlap(q,p)>0)||textRegions.some(q=>overlap(q,p)>0)||regions.some((q,j)=>j!==i&&overlap(q,p)>0)||
     candidate.some(q=>overlap(q,p)>0))continue;
   candidate.push(Object.freeze({...p,sourceOwnerIndex:i,sourceOwnerContinuation:true}));
  }
  if(!candidate.length)return null;
  let live=true,reason='pending',offset=0,done=0,scheduled=0,heldObserved=0,heldFailures=0,batch=[];
  const retire=why=>{live=false;reason=why;return false;};
  const sourceCurrent=stickyHeldConfirmationCurrent(()=>{
   const fresh=stripSourceSeal(context,reviewed??[]);
   return sourceGate()===true&&stripData(context,'width')===width&&stripData(context,'height')===height&&stripData(context,'rotation')===rotation&&
    stripData(context,'reviewedGroups')===reviewed&&!!fresh&&fresh.graph===seal.graph&&fresh.refs.length===seal.refs.length&&fresh.refs.every((v,i)=>v===seal.refs[i]);
  });
  const check=()=>{
   if(!sourceCurrent())return retire('stale');
   if(!live)return false;
   try{
    if(current()!==true)return retire('stale');
    // The live exact source, not a wall-clock deadline, determines validity.
    return true;
   }catch{return retire('stale');}
  };
  return Object.freeze({
   current:check,sourceCurrent,
   takeBatch(latestLabels){
    if(!check()||batch.length)return [];
    if(offset===candidate.length){reason=heldFailures?'ocr-held':heldObserved?'observed-owner-held':'complete';return [];}
    if(!stripDense(latestLabels))return retire('stale'),[];
    while(offset<candidate.length&&!batch.length){
     const p=candidate[offset++];
     if(latestLabels.some(x=>valid(x.rect)&&overlap(x.rect,p)>0)){heldObserved++;continue;}
     batch.push(p);
    }
    if(!batch.length){reason=heldFailures?'ocr-held':'observed-owner-held';return [];}
    scheduled+=batch.length;return batch.slice();
   },
   ready(p,latestLabels){
    if(!check()||batch[0]!==p||!stripDense(latestLabels))return retire(reason==='pending'?'stale':reason);
    if(latestLabels.some(x=>valid(x.rect)&&overlap(x.rect,p)>0)){batch.shift();heldObserved++;reason='observed-owner-held';return false;}
    return true;
   },
   complete(p){
    if(!check()||batch[0]!==p)return retire(reason==='pending'?'stale':reason);
    batch.shift();done++;return true;
   },
   reject(p){if(!check()||batch[0]!==p)return retire('stale');batch.shift();heldFailures++;reason='ocr-held';return true;},
   hold(){if(live)retire('ocr-held');},
   status(){return {candidates:candidate.length,scheduled,completed:done,remaining:candidate.length-done,reason};}
  });
 }catch{return null;}
}
// Additional OCR replies may not escape the exact scheduled crop, even
// if the ordinary projected row would later happen to find another owner.
export function currentOwnerContinuationRows(rows,plan){
 if(plan?.sourceOwnerContinuation!==true||!stripDense(rows)||!valid(plan))return null;
 const inside=b=>{const [x,y,r,t]=['x0','y0','x1','y1'].map(k=>stripData(b,k));return [x,y,r,t].every(Number.isFinite)&&x>=plan.x&&y>=plan.y&&r<=plan.x+plan.w&&t<=plan.y+plan.h&&r>x&&t>y;};
 return rows.every(r=>inside(stripData(r,'bbox'))&&(!Object.hasOwn(r,'words')||stripDense(stripData(r,'words'))&&r.words.every(w=>inside(stripData(w,'bbox')))))?rows:null;
}
// Keep accepted continuation source custody nonserializable and one-use
// across the consumer's exact source/revision checks and awaited reading.
const ownerContinuationRecords=new WeakMap(),usedOwnerContinuationRecords=new WeakSet();
export function bindOwnerContinuationRecord(record,current,gapResult){
 if(!record||!(record.sourceCoverage?.ownerContinuation?.completed||record.sourceCoverage?.maskedOwnerGap?.completed>0)||ownerContinuationRecords.has(record)||usedOwnerContinuationRecords.has(record)||typeof current!=='function')return false;
 const results=record.sourceCoverage.maskedOwnerGap?(Array.isArray(gapResult)?gapResult:[gapResult]):[],gaps=results.map(r=>maskedGapResults.get(r));
 if(record.sourceCoverage.maskedOwnerGap&&(results.length!==record.sourceCoverage.maskedOwnerGap.completed||new Set(results).size!==results.length||gaps.some((g,i)=>!g?.projection||usedMaskedGapResults.has(results[i])||g.projection.labels!==record.labels||!g.projection.current())||!Array.isArray(gapResult)&&current!==gapResult.sourceCurrent))return false;
 const labels=record.labels,stamp=JSON.stringify([labels,record.sourceCoverage.ownerContinuation,record.sourceCoverage.maskedOwnerGap]);
 const live=stickyHeldConfirmationCurrent(()=>current()&&gaps.every(g=>g.projection.current())&&record.labels===labels&&JSON.stringify([record.labels,record.sourceCoverage.ownerContinuation,record.sourceCoverage.maskedOwnerGap])===stamp);
 if(!live())return false;
 for(const r of results)usedMaskedGapResults.add(r);ownerContinuationRecords.set(record,live);return true;
}
export function takeOwnerContinuationRecord(record){
 if(!record||typeof record!=='object')return null;
 const live=ownerContinuationRecords.get(record);
 if(live){ownerContinuationRecords.delete(record);usedOwnerContinuationRecords.add(record);return stickyHeldConfirmationCurrent(live);}
 return usedOwnerContinuationRecords.has(record)||record.sourceCoverage?.ownerContinuation?.completed||record.sourceCoverage?.maskedOwnerGap?()=>false:null;
}
// Ordinary and suspect source crops have the same page coordinate projection
// as their old resampled bitmap, but must be rendered from the actual PDF
// page at the requested scale. This is OCR input, not a placement proof.
export function originalImageSourceCropFrame(plan,view){
 if(!plan||!view||![plan.x,plan.y,plan.w,plan.h].every(Number.isSafeInteger)||
    plan.x<0||plan.y<0||plan.w<1||plan.h<1||!Number.isFinite(view.scale)||view.scale<=0||
    !Number.isFinite(view.width)||!Number.isFinite(view.height)||view.width<=0||view.height<=0||
    plan.x+plan.w>Math.ceil(view.width)||plan.y+plan.h>Math.ceil(view.height)||
    !Number.isFinite(plan.zoom)||plan.zoom<=0)return null;
 const width=Math.ceil(plan.w*plan.zoom),height=Math.ceil(plan.h*plan.zoom);
 if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||!Number.isSafeInteger(width*height*4)||!Number.isFinite(view.scale*plan.zoom))return null;
 return {width,height,scale:view.scale*plan.zoom,transform:[1,0,0,1,-plan.x*plan.zoom,-plan.y*plan.zoom]};
}
// Re-render only the already scheduled partial-owner crop from immutable
// source PDF pixels. The first-page raster is a lower-resolution observation,
// not the source of a fresh high-resolution crop.
export function partialOwnerSourceCropFrame(plan,view){
 if(plan?.partialOwner!==true||!view||!Number.isFinite(view.scale)||view.scale<=0||
    !Number.isFinite(view.width)||!Number.isFinite(view.height)||view.width<=0||view.height<=0||
    ![plan.x,plan.y,plan.w,plan.h].every(Number.isSafeInteger)||plan.x<0||plan.y<0||plan.w<1||plan.h<1||
    plan.x+plan.w>Math.ceil(view.width)||plan.y+plan.h>Math.ceil(view.height)||
    !Number.isFinite(plan.zoom)||plan.zoom<=0||!valid(plan.ownerBounds)||!valid(plan.residualBounds)||!valid(plan.excludedKnownBounds)||
    !contains(plan.ownerBounds,plan.residualBounds)||!contains(plan.ownerBounds,plan.excludedKnownBounds)||
    ![plan.x,plan.y,plan.w,plan.h].every((v,i)=>v===[plan.residualBounds.x,plan.residualBounds.y,plan.residualBounds.w,plan.residualBounds.h][i])||
    overlap(plan.residualBounds,plan.excludedKnownBounds)>0||!Array.isArray(plan.unscannedResidualBounds)||plan.unscannedResidualBounds.length>3||
    plan.unscannedResidualBounds.some(r=>!valid(r)||!contains(plan.ownerBounds,r)||overlap(r,plan.residualBounds)>0||overlap(r,plan.excludedKnownBounds)>0)||
    plan.unscannedResidualBounds.some((r,i)=>plan.unscannedResidualBounds.slice(0,i).some(q=>overlap(r,q)>0)))return null;
 const left=Math.ceil(plan.ownerBounds.x),top=Math.ceil(plan.ownerBounds.y),right=Math.floor(plan.ownerBounds.x+plan.ownerBounds.w),bottom=Math.floor(plan.ownerBounds.y+plan.ownerBounds.h);
 const rasterizedOwner={x:left,y:top,w:right-left,h:bottom-top};
 const partition=[plan.residualBounds,plan.excludedKnownBounds,...plan.unscannedResidualBounds];
 if(!valid(rasterizedOwner)||partition.some(r=>![r.x,r.y,r.w,r.h].every(Number.isSafeInteger)||!contains(rasterizedOwner,r))||
    partition.reduce((sum,r)=>sum+area(r),0)!==area(rasterizedOwner))return null;
 const width=Math.ceil(plan.w*plan.zoom),height=Math.ceil(plan.h*plan.zoom);
 if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||!Number.isSafeInteger(width*height*4)||!Number.isFinite(view.scale*plan.zoom))return null;
 return {width,height,scale:view.scale*plan.zoom,transform:[1,0,0,1,-plan.x*plan.zoom,-plan.y*plan.zoom]};
}
// One extra source-only request may use a spare *existing* partial-owner
// slot. The previous enclosing rectangle was a scheduling exclusion, not
// coverage: gaps between individually observed labels remain unknown.
// The masked raster is OCR input only, never a clean/PDF/paint candidate.
const maskedGapPlans=new WeakMap(),usedMaskedGapPlans=new WeakSet(),maskedGapResults=new WeakMap(),usedMaskedGapResults=new WeakSet();
const gapLabelStamp=labels=>{
 if(!stripDense(labels))return null;
 const out=[];for(const r of labels){const box=stripData(r,'rect'),text=stripData(r,'text'),confidence=stripData(r,'confidence'),kind=stripData(r,'kind');
  const v=['x','y','w','h'].map(k=>stripData(box,k));if(typeof text!=='string'||!Number.isFinite(confidence)||typeof kind!=='string'||!v.every(Number.isFinite)||v[2]<=0||v[3]<=0)return null;
  out.push([text,confidence,kind,v,stripData(r,'readingOnly')===true]);
 }return JSON.stringify(out);
};
export function prepareMaskedOwnerGap(context,{initialImagePlans,completedPlans,labels,view,current,sourceCurrent:sourceGate=current,ownerPlan=null}={}){
 try{
  if(typeof current!=='function'||typeof sourceGate!=='function'||current()!==true||sourceGate()!==true||!stripDense(initialImagePlans)||!stripDense(completedPlans)||!initialImagePlans.every(p=>completedPlans.includes(p)))return null;
  const prior=initialImagePlans.filter(p=>p.partialOwner===true);if(ownerPlan?!prior.includes(ownerPlan):prior.length!==1)return null;
  const old=ownerPlan??prior[0],stamp=gapLabelStamp(labels),reviewed=stripData(context,'reviewedGroups'),seal=stripSourceSeal(context,reviewed),regions=stripData(context,'regions'),receipts=stripData(context,'paintReceipts'),inventory=stripData(context,'inventory'),textRegions=stripData(context,'textRegions'),width=stripData(context,'width'),height=stripData(context,'height');
  const viewStamp=nativeOverlapViewStamp(view),affine=stripData(view,'transform');if(!stamp||!seal||!viewStamp||affine[0]<=0||affine[1]!==0||affine[2]!==0||affine[3]>=0||Math.ceil(view.width)!==width||Math.ceil(view.height)!==height||stripData(context,'rotation')!==0||inventory?.annotationUnknown!==false||inventory.annotation!==false||inventory.annotationCount!==0||inventory.unboundRaster!==false||inventory.rasterCount!==regions.length||!regions.every(valid)||!textRegions.every(valid)||!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||!partialOwnerSourceCropFrame(old,{scale:1,width,height}))return null;
  const matches=regions.filter(r=>['x','y','w','h'].every(k=>r[k]===old.ownerBounds[k]));if(matches.length!==1)return null;const owner=matches[0],ownerIndex=regions.indexOf(owner);
  if(!Array.isArray(owner.ownerFigure)||owner.ownerFigure.length!==4||!owner.ownerFigure.every(Number.isFinite)||regions.some(r=>r!==owner&&overlap(r,owner)>0))return null;
  let bound=0,last=-1,ownerBound=false;for(const r of receipts){if(!Number.isSafeInteger(r.operatorIndex)||r.operatorIndex<=last||r.malformed!==false||!Number.isSafeInteger(r.bound)||r.bound<1||r.bound!==r.expected)return null;last=r.operatorIndex;if(ownerIndex>=bound&&ownerIndex<bound+r.bound)ownerBound=true;bound+=r.bound;}
  if(!ownerBound||bound!==regions.length)return null;
  const known=labels.filter(r=>overlap(r.rect,owner)>0);if(!known.length)return null;
  const x=Math.ceil(owner.x),y=Math.ceil(owner.y),w=Math.floor(owner.x+owner.w)-x,h=Math.floor(owner.y+owner.h)-y,zoom=Math.max(1,Math.min(3,1440/Math.max(w,h)));
  if(w<=0||h<=0||x<0||y<0||x+w>width||y+h>height)return null;
  const W=Math.ceil(w*zoom),H=Math.ceil(h*zoom);if(!Number.isSafeInteger(W*H*4))return null;
  const maskInput=known.map(({rect:r})=>{const pad=Math.max(4,Math.ceil(r.h/2),Math.ceil(r.w*.06));return {x:r.x-pad,y:r.y-pad,w:r.w+2*pad,h:r.h+2*pad};});
  maskInput.push(...textRegions.filter(r=>overlap(r,owner)>0),old.residualBounds);
  const masks=maskInput.map(r=>{const l=Math.max(0,Math.floor((r.x-x)*zoom)),t=Math.max(0,Math.floor((r.y-y)*zoom)),R=Math.min(W,Math.ceil((r.x+r.w-x)*zoom)),B=Math.min(H,Math.ceil((r.y+r.h-y)*zoom));return {x:l,y:t,w:R-l,h:B-t};}).filter(valid).map(Object.freeze);
  if(!masks.length)return null;
  const edges=[...new Set(masks.flatMap(r=>[r.x,r.x+r.w]))].sort((a,b)=>a-b);let covered=0;
  for(let i=1;i<edges.length;i++){const L=edges[i-1],R=edges[i],spans=masks.filter(r=>r.x<R&&r.x+r.w>L).map(r=>[r.y,r.y+r.h]).sort((a,b)=>a[0]-b[0]);let y=0,b=0;
   for(const [from,to] of spans){if(to<=b)continue;y+=to-Math.max(from,b);b=to;}covered+=(R-L)*y;}
  if(covered>=W*H)return null;
  // Source seal covers physical object identities and values; false is
  // sticky. The observation input is rechecked separately at each await.
  const sourceCurrent=stickyHeldConfirmationCurrent(()=>{const fresh=stripSourceSeal(context,reviewed);return sourceGate()===true&&nativeOverlapViewStamp(view)===viewStamp&&stripData(context,'width')===width&&stripData(context,'height')===height&&stripData(context,'rotation')===0&&stripData(context,'reviewedGroups')===reviewed&&!!fresh&&fresh.graph===seal.graph&&fresh.refs.length===seal.refs.length&&fresh.refs.every((v,i)=>v===seal.refs[i]);});
  const live=stickyHeldConfirmationCurrent(()=>current()===true&&sourceCurrent());let labelsLive=true;const currentLabels=latest=>{if(!labelsLive)return false;return labelsLive=live()&&gapLabelStamp(latest)===stamp;};
  if(!currentLabels(labels))return null;
  const plan=Object.freeze({x,y,w,h,zoom,maskedOwnerGap:true,readingOnly:true,sourceOwnerIndex:ownerIndex});
  maskedGapPlans.set(plan,{context,owner,sourceCurrent,live:currentLabels,view,masks:Object.freeze(masks),width:W,height:H});return plan;
 }catch{return null;}
}
export function maskedOwnerGapFrame(plan,view,labels){
 try{const p=maskedGapPlans.get(plan);if(!p||p.view!==view||usedMaskedGapPlans.has(plan)||!p.live(labels)||!Number.isFinite(view?.scale)||view.scale<=0||Math.ceil(view.width)!==stripData(p.context,'width')||Math.ceil(view.height)!==stripData(p.context,'height'))return null;
  return Object.freeze({width:p.width,height:p.height,scale:view.scale*plan.zoom,transform:Object.freeze([1,0,0,1,-plan.x*plan.zoom,-plan.y*plan.zoom]),masks:p.masks});
 }catch{return null;}
}
export function acceptMaskedOwnerGapRows(plan,rows,labels){
 try{
  const p=maskedGapPlans.get(plan);if(!p||usedMaskedGapPlans.has(plan)||!p.live(labels))return null;
  usedMaskedGapPlans.add(plan);if(!stripDense(rows))return null;
  const inside=b=>{const v=['x0','y0','x1','y1'].map(k=>stripData(b,k));if(!v.every(Number.isFinite))return null;const r={x:v[0],y:v[1],w:v[2]-v[0],h:v[3]-v[1]};return valid(r)&&r.x>0&&r.y>0&&r.x+r.w<p.width&&r.y+r.h<p.height&&!p.masks.some(m=>overlap(r,m)>0)?r:null;};
  const accepted=[];let held=0;
  for(const row of rows){const text=stripData(row,'text'),confidence=stripData(row,'confidence'),r=inside(stripData(row,'bbox')),words=stripData(row,'words');
   if(typeof text!=='string'||!text.trim()||!Number.isFinite(confidence)||confidence<0||confidence>100||!r||words!==undefined&&(!stripDense(words)||!words.length||words.some(w=>{const q=inside(stripData(w,'bbox'));return !q||!contains(r,q)||typeof stripData(w,'text')!=='string';})||words.map(w=>stripData(w,'text')).join(' ').replace(/\s+/gu,' ').trim()!==text.replace(/\s+/gu,' ').trim())){held++;continue;}
   accepted.push({text,confidence,bbox:{x0:r.x,y0:r.y,x1:r.x+r.w,y1:r.y+r.h},...(words?{words:words.map(w=>{const q=inside(stripData(w,'bbox'));return {text:stripData(w,'text'),bbox:{x0:q.x,y0:q.y,x1:q.x+q.w,y1:q.y+q.h},confidence:stripData(w,'confidence')};})}:{})});
  }
  const projected=projectOcrRows(accepted,plan),distinct=distinctPartialOwnerRows(projected,labels,p.owner,{x:plan.x,y:plan.y,w:plan.w,h:plan.h});
  if(!p.live(labels))return null;
  const freezeRow=row=>Object.freeze({...row,bbox:Object.freeze({...row.bbox}),...(row.words?{words:Object.freeze(row.words.map(w=>Object.freeze({...w,bbox:Object.freeze({...w.bbox})})))}:{})});
  const result=Object.freeze({rows:Object.freeze(distinct.rows.map(freezeRow)),held:held+distinct.held,sourceCurrent:p.sourceCurrent});
  maskedGapResults.set(result,{plan,proof:p,projection:null});return result;
 }catch{return null;}
}
// Only the branded, immutable accepted rows may enter the final reading
// array. Re-run the existing normal observation classifier against the
// exact original owner/text context; keep overlap held, not guessed. The
// returned scope authenticates new gap rows only, never other OCR output.
export function appendMaskedOwnerGapLabels(result,labels){
 try{
  const results=Array.isArray(result)?result:[result],records=results.map(r=>maskedGapResults.get(r));
  if(!results.length||new Set(results).size!==results.length||records.some((r,i)=>!r||r.projection||usedMaskedGapResults.has(results[i])||!r.proof.sourceCurrent())||!stripDense(labels)||labels.some(x=>stripData(x,'maskedOwnerGapReading')===true))return null;
  // Exactly one completed masked residual per distinct source owner. No
  // second OCR result may replace the same physical source or its labels.
  if(new Set(records.map(r=>r.proof.owner)).size!==records.length||records.some(r=>r.proof.context!==records[0].proof.context))return null;
  const added=[];let held=0;
  for(const [i,rec] of records.entries()){
   const p=rec.proof,classified=imageTextCandidates(results[i].rows,{imageRegions:stripData(p.context,'regions'),textRegions:stripData(p.context,'textRegions')}),[a,_,__,d,e,f]=stripData(p.view,'transform');
   held+=(classified.rejected.lowConfidence??0)+(classified.rejected.unverified??0);
   for(const x of classified.labels){const r=x.rect;
    if(labels.some(y=>valid(stripData(y,'rect'))&&overlap(r,stripData(y,'rect'))>0)||added.some(y=>overlap(r,y.rect)>0)){held++;continue;}
    const l=(r.x-e)/a,right=(r.x+r.w-e)/a,b=(r.y+r.h-f)/d,t=(r.y-f)/d,box=[l,b,right,t];
    if(!box.every(Number.isFinite)||right<=l||t<=b)return null;
    added.push(Object.freeze({...x,rect:Object.freeze({...r}),readingOnly:true,maskedOwnerGapReading:true,box:Object.freeze(box)}));
   }
  }
  if(records.some(r=>!r.proof.sourceCurrent()))return null;
  const length=labels.length;for(const row of added)labels.push(row);
  const sealContext={regions:labels,paintReceipts:[],uprightNamed:[],textRegions:[],inventory:{}},reviewed=[],seal=stripSourceSeal(sealContext,reviewed);
  if(!seal){labels.splice(length);return null;}
  const current=stickyHeldConfirmationCurrent(()=>{const now=stripSourceSeal(sealContext,reviewed);return records.every(r=>r.proof.sourceCurrent())&&!!now&&now.graph===seal.graph&&now.refs.length===seal.refs.length&&now.refs.every((v,i)=>v===seal.refs[i]);});
  if(!current()){labels.splice(length);return null;}
  for(const rec of records)rec.projection={labels,current};
  return Object.freeze({added:added.length,held});
 }catch{return null;}
}

// New partial-owner scans may discover another line but cannot replace an
// independently observed initial label or give an overlapping fragment an
// implied owner. Keep every overlap unresolved for the current source census.
export function distinctPartialOwnerRows(rows,labels,ownerBounds,residualBounds=ownerBounds){
 // Check every candidate for competing observed source, never promote a
 // row before the complete conflict analysis has run.
 const boxes=rows.map(row=>rowRect(row?.bbox));
 const conflicts=new Set();
 for(let i=0;i<boxes.length;i++)if(valid(boxes[i])){
  for(let j=0;j<i;j++)if(valid(boxes[j])&&overlap(boxes[i],boxes[j])>0){
   conflicts.add(i);conflicts.add(j);
  }
 }
 const accepted=[];let held=0;
 for(const [i,row] of rows.entries()){
  const r=boxes[i];
  if(conflicts.has(i)||!valid(r)||!valid(ownerBounds)||!valid(residualBounds)||!contains(ownerBounds,residualBounds)||!contains(residualBounds,r)||labels.some(x=>valid(x.rect)&&overlap(x.rect,r)>0)){held++;continue;}
  accepted.push(row);
 }
 return {rows:accepted,held};
}
// Even a figure with one recognized line can have more text. Revisit all
// distinct uncertain lines without repeating overlapping crops.
export function planSuspectCrops(suspects,labels,width,height){
 const out=[];
 for(const {rect:r} of [...suspects].sort((a,b)=>b.confidence-a.confidence)){
  if(!valid(r)||labels.some(q=>overlap(q.rect,r)>=area(r)*.68))continue;
  const px=Math.max(5,Math.round(r.h*.75)),py=Math.max(4,Math.round(r.h*.5));
  const x=Math.max(0,Math.floor(r.x-px)),y=Math.max(0,Math.floor(r.y-py));
  const w=Math.min(width,Math.ceil(r.x+r.w+px))-x,h=Math.min(height,Math.ceil(r.y+r.h+py))-y;
  if(w<=0||h<=0)continue;
  const crop={x,y,w,h,zoom:Math.max(1,Math.min(3.5,1300/Math.max(w,h))),mode:7,contrast:true};
  if(out.some(p=>overlap(p,crop)>=Math.min(area(p),area(crop))*.78))continue;
  out.push(crop);
 }
 return out;
}
export function projectOcrRows(rows,{x,y,zoom}){
 const project=({x0,y0,x1,y1})=>({x0:x+x0/zoom,y0:y+y0/zoom,x1:x+x1/zoom,y1:y+y1/zoom});
 return rows.filter(r=>r?.bbox).map(r=>({...r,bbox:project(r.bbox),
  ...(Array.isArray(r.words)?{words:r.words.filter(w=>w?.bbox).map(w=>({...w,bbox:project(w.bbox)}))}:{})}));
}

// One independent same-source confirmation may consume a spare existing
// crop slot. It is not a scan-completeness claim or a translation authority.
const heldConfirmationPlans=new WeakMap();
const confirmationDense=a=>Array.isArray(a)&&Array.from({length:a.length},(_,i)=>Object.getOwnPropertyDescriptor(a,String(i))).every(d=>d&&Object.hasOwn(d,'value'));
const confirmationRect=r=>r&&['x','y','w','h'].every(k=>{const d=Object.getOwnPropertyDescriptor(r,k);return d&&Object.hasOwn(d,'value')&&Number.isFinite(d.value);})&&valid(r);
const confirmationSeal=c=>JSON.stringify([c.labels,c.imageRegions,c.textRegions,c.width,c.height,c.completedCrops,c.plannedCrops,c.suspectCrops,c.inventory,c.protectedRegions]);
export function planHeldImageLabelConfirmation(label,context){
 const {labels,imageRegions,textRegions,width,height,completedCrops,plannedCrops,suspectCrops,inventory,protectedRegions}=context??{};
 if(!Array.isArray(labels)||!labels.includes(label)||!Array.isArray(imageRegions)||!Array.isArray(textRegions)||
    !Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<=0||height<=0||
    !inventory||inventory.vector!==false||inventory.unboundRaster!==false||inventory.annotationUnknown!==false||
    !Number.isSafeInteger(inventory.annotationCount)||inventory.annotationCount<0||inventory.rasterCount!==imageRegions.length||
    !confirmationDense(protectedRegions)||protectedRegions.length!==inventory.annotationCount||!protectedRegions.every(confirmationRect)||inventory.annotation!==Boolean(protectedRegions.length)||
    !Number.isSafeInteger(plannedCrops)||plannedCrops<0||completedCrops!==plannedCrops||!Number.isSafeInteger(suspectCrops)||suspectCrops<0||
    label.kind!=='label'||label.readingOnly||!valid(label.rect)||!Number.isFinite(label.confidence)||label.confidence<75||label.confidence>=82||
    !/^[A-Za-z]+(?: [A-Za-z]+)*$/u.test(label.text??''))return null;
 if(!confirmationDense(labels)||!confirmationDense(imageRegions)||!confirmationDense(textRegions)||!imageRegions.every(confirmationRect)||!textRegions.every(confirmationRect)||!labels.every(q=>confirmationRect(q.rect)))return null;
 const r=label.rect,owners=imageRegions.filter(q=>contains(q,r));
 if(owners.length!==1||imageRegions.some(q=>q!==owners[0]&&valid(q)&&overlap(q,r)>0))return null;
 const owner=owners[0],pad=Math.max(7,Math.ceil(r.h*.75));
 const x=Math.floor(r.x-pad),y=Math.floor(r.y-pad),w=Math.ceil(r.x+r.w+pad)-x,h=Math.ceil(r.y+r.h+pad)-y;
 const crop={x,y,w,h};
 if(w<=0||h<=0||x<0||y<0||x+w>width||y+h>height||!contains(owner,crop)||
    imageRegions.some(q=>q!==owner&&valid(q)&&overlap(q,crop)>0)||
    textRegions.some(q=>!valid(q)||overlap(q,crop)>0)||protectedRegions.some(q=>overlap(q,crop)>0)||labels.some(q=>q!==label&&(!valid(q.rect)||overlap(q.rect,crop)>0)))return null;
 const plan=Object.freeze({...crop,zoom:Math.max(1,Math.min(4,1440/Math.max(w,h))),mode:7});
 heldConfirmationPlans.set(plan,{context,seal:confirmationSeal(context),label,owner});
 return plan;
}
export function takeConfirmedImageLabel(plan,rows,context,current){
 const held=heldConfirmationPlans.get(plan);heldConfirmationPlans.delete(plan);
 const deny=state=>({state,row:null});
 if(!held||held.context!==context||!current()||held.seal!==confirmationSeal(context))return deny('stale');
 if(!Array.isArray(rows)||rows.length!==1||typeof rows[0]?.text!=='string'||rows[0].text.replace(/\s+/gu,' ').trim()!==held.label.text)return deny('source-conflict');
 const raw=rows[0],r=rowRect(raw.bbox);
 if(!Number.isFinite(raw.confidence)||raw.confidence<82||raw.confidence>100)return deny('confidence-held');
 if(!valid(r)||r.x<0||r.y<0||r.x+r.w>plan.w*plan.zoom||r.y+r.h>plan.h*plan.zoom)return deny('geometry-held');
 const [row]=projectOcrRows(rows,plan),box=rowRect(row.bbox),old=held.label.rect;
 if(!valid(box)||!contains(held.owner,box)||overlap(old,box)<.8*area(old)||overlap(old,box)<.8*area(box)||
    context.imageRegions.some(q=>q!==held.owner&&overlap(q,box)>0)||context.textRegions.some(q=>overlap(q,box)>0)||context.protectedRegions.some(q=>overlap(q,box)>0)||
    context.labels.some(q=>q!==held.label&&overlap(q.rect,box)>0))return deny('geometry-held');
 const {labels}=imageTextCandidates([row],context);
 if(labels.length!==1||labels[0].kind!=='label'||labels[0].readingOnly||labels[0].text!==held.label.text||labels[0].confidence<82)return deny('source-conflict');
 return current()&&held.seal===confirmationSeal(context)?{state:'confirmed',row}:deny('stale');
}

// Source confirmation must survive neither a revoked live fence nor a
// serialized/copied/replayed page receipt. The producer and consumer share
// only this nonserializable, one-use in-memory binding.
const confirmationRecords=new WeakMap(),usedConfirmationRecords=new WeakSet();
export function stickyHeldConfirmationCurrent(check){
 let live=true;
 return ()=>{if(!live)return false;try{return live=check()===true;}catch{return live=false;}};
}
export function bindHeldConfirmationRecord(record,current){
 if(!record||record.labelConfirmation?.state!=='confirmed'||(confirmationRecords.has(record)||usedConfirmationRecords.has(record))||typeof current!=='function')return false;
 const labels=record.labels,seal=JSON.stringify([labels,record.labelConfirmation]);
 const guard=stickyHeldConfirmationCurrent(()=>current()&&record.labels===labels&&JSON.stringify([record.labels,record.labelConfirmation])===seal);
 if(!guard())return false;
 confirmationRecords.set(record,guard);return true;
}
export function takeHeldConfirmationRecord(record){
 if(!record||typeof record!=='object')return null;
 const guard=confirmationRecords.get(record);
 if(guard){confirmationRecords.delete(record);usedConfirmationRecords.add(record);return stickyHeldConfirmationCurrent(()=>guard());}
 return usedConfirmationRecords.has(record)||record.labelConfirmation?.state==='confirmed'?()=>false:null;
}
