import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
// A complete native printed run-in source group, not a document-specific
// translation or paint rule. Preserve the two original sentences, exact
// raw member geometry and their independently proved Celsius typography.
import {readNativeRaisedCelsiusRawRole} from './native-raised-degree-groups.mjs';
import {isPdfRaisedTrademark} from './pdf-grouping.mjs';
const own=(v,k)=>{const d=v&&Object.getOwnPropertyDescriptor(v,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
const dense=(v,max=20000)=>Array.isArray(v)&&Object.getPrototypeOf(v)===Array.prototype&&v.length<=max&&Reflect.ownKeys(v).length===v.length+1&&Array.from({length:v.length},(_,i)=>Object.getOwnPropertyDescriptor(v,String(i))).every(d=>d&&Object.hasOwn(d,'value'));
const near=(a,b,t=.16)=>Math.abs(a-b)<=t;
const read=item=>{
 try{
  const t=own(item,'str'),font=own(item,'fontName'),dir=own(item,'dir'),m=own(item,'transform'),w=own(item,'width'),h=own(item,'height'),eol=own(item,'hasEOL');
  if(typeof t!=='string'||t.length>8192||typeof font!=='string'||!font||dir!=='ltr'||!dense(m,6)||m.length!==6||!m.every(Number.isFinite)||m[0]<=0||m[3]<=0||m[1]!==0||m[2]!==0||!Number.isFinite(w)||w<0||!Number.isFinite(h)||h<0||typeof eol!=='boolean')return null;
  if(t.trim()&&(!(h>0)||!(w>0)))return null;
  return {item,t,font,m:[...m],x:m[4],y:m[5],w,h,eol};
 }catch{return null;}
};
const blank=r=>!!r&&!r.t.trim(),advance=(a,b)=>near(a.x+a.w,b.x),sameBase=(a,b)=>near(a.y,b.y)&&near(a.h,b.h)&&near(a.m[0],b.m[0])&&near(a.m[3],b.m[3]);
const endsSentence=t=>t.trim().length>=15&&/[.!?]$/u.test(t.trim())&&!/\b(?:fig|no|dr|mr|mrs|etc|vs|e\.g|i\.e)\.$/iu.test(t.trim());
const startsSentence=t=>/^\s*[A-Z](?:[A-Za-z]|[ \t]+[a-z])/u.test(t),startsLower=t=>/^\s*[a-z]/u.test(t);
const startsIndependent=t=>/^\s*(?:\d+[.)]|[A-Za-z][A-Za-z ]{1,24}:)/u.test(t);
const shape=r=>r?JSON.stringify([r.t,r.font,r.m,r.w,r.h,r.eol]):null;
const candidateEvidence=new WeakMap(),sourceEvidence=new WeakMap();
// Consecutive physical blank runs are measured actual printed space,
// not inferred punctuation or an inferred second column.
function spaceBetween(rows,left,right,baseline,font){
 if(right-left<2||right-left>4)return false;
 for(let n=left+1;n<right;n++){const r=rows[n];if(!blank(r)||r.eol||r.font!==font||r.w<=0||!near(r.y,baseline)||!advance(rows[n-1],r))return false;}
 return advance(rows[right-1],rows[right]);
}
function wrappedGroup(rows,start,end,left,raisedAt=-1){
 const first=rows[start],last=rows[end];if(!first||!last||!startsSentence(first.t)||!endsSentence(last.t)||end-start<3||end-start>36||!last.t.trim())return null;
 let baseline=first,prior=first,lines=1,text=first.t;
 for(let i=start+1;i<=end;i++){
  const r=rows[i];if(!r||r.font!==first.font)return null;
  const t=r.t;
  if(prior.eol){
   if(blank(r)||!near(r.x,left)||!near(r.h,first.h)||!near(r.m[0],first.m[0])||!near(r.m[3],first.m[3])||baseline.y-r.y<first.h*.68||baseline.y-r.y>first.h*1.8||startsIndependent(t)||lines===1&&!startsLower(t))return null;
   if(++lines>8||endsSentence(prior.t))return null;
   // A printed trailing hyphen is retained. On a true physical wrap the
   // next lowercase continuation joins it without inventing another space.
   if(!(text.trimEnd().endsWith('-')&&startsLower(t)))text+=' ';
   baseline=r;text+=t;
  }else{
   if(!advance(prior,r))return null;
   if(blank(r)){
    if(r.eol||r.w<=0||!near(r.y,baseline.y)&&!near(r.y,prior.y))return null;
    text+=t;
   }else if(i===raisedAt){
    // The exact adjacent three-run proof was established before this walk.
    if(r.t!=='o'||r.eol)return null;text+='°';
   }else if(isPdfRaisedTrademark(prior.item,r.item)){
    if(r.eol)return null;text+=t;
   }else{
    if(!sameBase(baseline,r))return null;text+=t;
   }
  }
  if(i!==end&&endsSentence(t))return null;
  prior=r;
 }
 if(lines<2)return null;
 const indices=Object.freeze(Array.from({length:end-start+1},(_,i)=>start+i));
 const nonblank=rows.slice(start,end+1).filter(r=>!blank(r));
 return Object.freeze({kind:'source-only-native-run-in-celsius',text:text.trim().replace(/\s+/gu,' '),indices,
  x:Math.min(...nonblank.map(r=>r.x)),y:Math.min(...nonblank.map(r=>r.y)),duplicates:Object.freeze([])});
}
export function recoverNativeRunInCelsiusSourceRows(items,{rotation=0}={}){
 try{
  if(rotation!==0||!dense(items)||!items.some(x=>own(x,'str')==='o'))return [];
  const refs=items.slice(),rows=refs.map(read),stamps=rows.map(shape),counts=new Map();
  for(const stamp of stamps)if(stamp!==null)counts.set(stamp,(counts.get(stamp)??0)+1);
  const candidates=[];
  for(let raised=1;raised+1<rows.length;raised++){
   const base=raised-1,suffix=raised+1,a=rows[base],b=rows[raised],c=rows[suffix];
   if(!a||!b||!c||b.t!=='o'||!startsSentence(a.t)||readNativeRaisedCelsiusRawRole(a.item,b.item,c.item)?.role!=='raised-celsius-unit')continue;
   let previous=base-1;while(previous>=0&&blank(rows[previous])&&base-previous<=3)previous--;
   const prior=rows[previous];if(!prior||!endsSentence(prior.t)||prior.eol||prior.font!==a.font||!sameBase(prior,a)||!spaceBetween(rows,previous,base,a.y,a.font))continue;
   // The first sentence must start after a genuine run-in heading in a
   // distinct font, not after arbitrary previous paragraph text.
   let start=previous;
   while(start>0&&rows[start-1]?.font===a.font&&previous-start<36)start--;
   if(start<=0||!rows[start]||blank(rows[start]))continue;
   let heading=start-1;while(heading>=0&&blank(rows[heading])&&start-heading<=3)heading--;
   const h=rows[heading],first=rows[start];
   if(!h||h.font===a.font||h.eol||!/^\s*[A-Za-z][A-Za-z\d -]{1,40}:\s*$/u.test(h.t)||!sameBase(h,first)||!spaceBetween(rows,heading,start,h.y,h.font))continue;
   let end=suffix;while(end<rows.length&&end-base<=36&&rows[end]?.font===a.font&&!endsSentence(rows[end].t))end++;
   if(end>=rows.length||end-base>36||rows[end]?.font!==a.font||!endsSentence(rows[end].t))continue;
   const firstRow=wrappedGroup(rows,start,previous,h.x),secondRow=wrappedGroup(rows,base,end,h.x,raised);
   if(!firstRow||!secondRow||!secondRow.text.includes('°C'))continue;
   const sourceOrdinals=Array.from({length:end-heading+1},(_,i)=>heading+i);
   if(sourceOrdinals.some(i=>!rows[i]||counts.get(stamps[i])!==1)||new Set(sourceOrdinals.map(i=>refs[i])).size!==sourceOrdinals.length)continue;
   candidates.push({first:firstRow,second:secondRow,sourceOrdinals});
  }
  // Any competing overlapping recognition is held. No other rows are
  // synthesized; the regular extraction path remains the fallback.
  const admitted=candidates.filter((c,i)=>!candidates.some((a,j)=>i!==j&&a.sourceOrdinals.some(k=>c.sourceOrdinals.includes(k))));
  if(!admitted.length)return [];
  const result=Object.freeze(admitted.flatMap(c=>[c.first,c.second]));let valid=true;
  const current=()=>{if(!valid)return false;try{return valid=dense(items)&&items.length===refs.length&&refs.every((item,i)=>own(items,String(i))===item&&shape(read(item))===stamps[i]);}catch{return valid=false;}};
  if(!current())return [];
  candidateEvidence.set(result,{items,current,groups:Object.freeze(admitted.map(c=>Object.freeze([c.first,c.second])))});return result;
 }catch{return [];}
}
// In the private source proof, preserve the same whole native source fields
// as the generic graphic graph, but compare actual own data, not JSON or
// caller-owned iteration/getters. Mutable tr/put is intentionally excluded.
function captureSectionSourceCurrent(section){
 try{
  const checks=[],seen=new Set();let nodes=0;
  const data=(o,k)=>{const d=Object.getOwnPropertyDescriptor(o,k);if(d&&!Object.hasOwn(d,'value'))throw Error('source-accessor');if(!d&&k in o)throw Error('source-inherited');return d;};
  const nested=(value,depth=0)=>{
   if(value===undefined||value===null||typeof value==='string'||typeof value==='boolean'||typeof value==='number'&&Number.isFinite(value))return;
   if(!value||typeof value!=='object'||depth>12||++nodes>65536||seen.has(value))throw Error('source-data');
   const proto=Object.getPrototypeOf(value),array=Array.isArray(value);
   if(proto!==(array?Array.prototype:Object.prototype)&&proto!==null||array&&(!dense(value,65536)))throw Error('source-data');
   const keys=Reflect.ownKeys(value);if(keys.some(k=>typeof k!=='string'||k==='toJSON'))throw Error('source-data');
   seen.add(value);const entries=keys.map(k=>{const d=data(value,k);nested(d.value,depth+1);return [k,d.value];});seen.delete(value);
   checks.push(()=>Object.getPrototypeOf(value)===proto&&Reflect.ownKeys(value).length===entries.length&&entries.every(([k,v])=>{const d=Object.getOwnPropertyDescriptor(value,k);return !!d&&Object.hasOwn(d,'value')&&Object.is(d.value,v);}));
  };
  const fields=(o,keys,walk=true)=>{
   if(!o||typeof o!=='object')throw Error('source-fields');
   const proto=Object.getPrototypeOf(o),entries=keys.map(k=>{const d=data(o,k);if(walk&&d)nested(d.value);return [k,!!d,d?.value];});
   checks.push(()=>Object.getPrototypeOf(o)===proto&&entries.every(([k,present,v])=>{const d=Object.getOwnPropertyDescriptor(o,k);return present?!!d&&Object.hasOwn(d,'value')&&Object.is(d.value,v):!d&&!(k in o);}));
  };
  const arrayRefs=values=>{
   if(!dense(values))throw Error('source-array');const refs=Array.from({length:values.length},(_,i)=>data(values,String(i)).value);
   checks.push(()=>dense(values)&&values.length===refs.length&&refs.every((r,i)=>own(values,String(i))===r));return refs;
  };
  fields(section,['p','label','view','units'],false);const view=own(section,'view');
  if(view)fields(view,['width','height','rotation','transform','viewBox']);
  const units=arrayRefs(own(section,'units'));
  for(const u of units){
   fields(u,['text','orig','x','y','w','h','noOverlay','styleRuns','proof','recoveredBom','recoveredSupply','exactBathPlacement','recoveredRunInCelsiusSource']);
   fields(u,['boxes'],false);for(const box of arrayRefs(own(u,'boxes')))fields(box,['text','orig','x','y','w','h','noOverlay','styleRuns','proof','recoveredRunInCelsiusSource']);
  }
  let valid=true;return ()=>{if(!valid)return false;try{return valid=checks.every(f=>f());}catch{return valid=false;}};
 }catch{return null;}
}
export function recordNativeRunInCelsiusSourceGroups(raw,section,rows){
 try{
  const e=candidateEvidence.get(rows),units=own(section,'units');
  if(sourceEvidence.has(section)||!e||own(raw,'items')!==e.items||own(own(section,'view'),'rotation')!==0||!dense(units)||!e.current())return;
  const groups=[],checks=[];
  for(const pair of e.groups){
   const selected=pair.map(row=>units.flatMap((u,i)=>{
    const boxes=own(u,'boxes'),box=own(boxes,'0'),proof=own(box,'proof');
    const exact=()=>own(section,'units')===units&&own(units,String(i))===u&&own(u,'text')===row.text&&own(u,'orig')===row.text&&own(u,'boxes')===boxes&&dense(boxes,1)&&boxes.length===1&&own(boxes,'0')===box&&own(box,'recoveredRunInCelsiusSource')===true&&own(box,'noOverlay')===true&&own(box,'proof')===proof&&own(proof,'sourceItemIndices')===row.indices;
    return exact()?[{i,exact}]:[];
   }));
   if(selected.some(a=>a.length!==1)||selected[1][0].i!==selected[0][0].i+1)continue;
   checks.push(...selected.map(a=>a[0].exact));
   groups.push(Object.freeze({role:'native-run-in-celsius-complete-source',memberOrdinals:Object.freeze(selected.map(a=>a[0].i)),rawOrdinals:Object.freeze(pair.map(r=>r.indices)),sourceOnly:true,paintAuthority:false}));
  }
  if(!groups.length)return;const sectionCurrent=captureSectionSourceCurrent(section);if(!sectionCurrent||!sectionCurrent()||!e.current()||!checks.every(f=>f()))return;
  sourceEvidence.set(section,{raw,e,sectionCurrent,groups:Object.freeze(groups),checks,valid:true,physicalRows:new Map()});
 }catch{/* No private source association on failure. */}
}
export function nativeRunInCelsiusSourceGroups(section){
 const p=sourceEvidence.get(section);if(!p?.valid)return [];
 try{if(!p.sectionCurrent()||own(p.raw,'items')!==p.e.items||!p.e.current()||!p.checks.every(f=>f())){p.valid=false;return [];}return p.groups;
 }catch{p.valid=false;return [];}
}


// A recovered semantic sentence is not its broad synthetic noOverlay box.
// Derive only its actual physical line members from the same private raw
// group, keeping the printed raised glyph separate from semantic °. This
// receipt carries geometric source data, never a native paint grant.
const compact=t=>t.normalize('NFC').replace(/\s/gu,'');
const physicalReceipts=new WeakSet();
export function readNativeRunInCelsiusPhysicalRows(section,ordinal){return readPhysical(section,ordinal,false);}
export function readNativeRunInCelsiusPhysicalGroup(section,ordinal){return readPhysical(section,ordinal,true);}
function readPhysical(section,ordinal,whole){
 try{
  const groups=nativeRunInCelsiusSourceGroups(section),record=sourceEvidence.get(section);
  const matches=groups.flatMap(g=>g.memberOrdinals.flatMap((o,k)=>o===ordinal?[{g,k}]:[]));if(matches.length!==1||!record?.valid)return null;
  const cacheKey=whole?'group:'+matches[0].g.memberOrdinals[0]:ordinal,retained=record.physicalRows.get(cacheKey);if(retained)return retained.current()?retained:null;
  const {g,k}=matches[0],members=whole?g.memberOrdinals:[ordinal],units=own(section,'units'),selectedUnits=members.map(o=>own(units,String(o))),sources=selectedUnits.map(u=>own(u,'orig')),source=sources.join(' '),items=record.e.items;
  const indices=whole?Object.freeze(Array.from({length:g.rawOrdinals[1].at(-1)-g.rawOrdinals[0][0]+1},(_,i)=>g.rawOrdinals[0][0]+i)):g.rawOrdinals[k];
  if(sources.some((s,i)=>typeof s!=='string'||!s||s!==own(selectedUnits[i],'text'))||!dense(indices,80)||indices.length<4||
     whole&&indices.some(i=>!g.rawOrdinals.some(q=>q.includes(i))&&!blank(read(own(items,String(i))))))return null;
  const selected=indices.map(i=>read(own(items,String(i))));if(selected.some(r=>!r))return null;
  const raised=selected.flatMap((r,i)=>i>0&&i+1<selected.length&&r.t==='o'&&readNativeRaisedCelsiusRawRole(selected[i-1].item,r.item,selected[i+1].item)?.role==='raised-celsius-unit'?[i]:[]);
  if(raised.length!==(whole?1:k))return null;
  const rows=[],nonblankIndices=[];let line=[],rawOffset=0,raisedOffset=null;
  function finish(){
   if(!line.length||!line.some(v=>!blank(v.r)))throw Error('empty recovered physical line');
   const real=line.filter(v=>!blank(v.r)),base=real[0].r,text=line.map(v=>v.r.t).join('');
   const scope=Object.freeze([Math.min(...real.map(v=>v.r.x)),Math.min(...real.map(v=>v.r.y-v.r.h*.22)),Math.max(...real.map(v=>v.r.x+v.r.w)),Math.max(...real.map(v=>v.r.y+v.r.h*.88))]);
   if(!scope.every(Number.isFinite)||scope[2]<=scope[0]||scope[3]<=scope[1])throw Error('invalid recovered scope');
   rows.push(Object.freeze({text,x:scope[0],y:base.y,w:scope[2]-scope[0],h:base.h,scope,indices:Object.freeze(real.map(v=>v.index))}));line=[];
  }
  for(const [i,r] of selected.entries()){
   if(raised.includes(i))raisedOffset=rawOffset;
   rawOffset+=compact(r.t).length;line.push({r,index:indices[i]});if(!blank(r))nonblankIndices.push(indices[i]);if(r.eol)finish();
  }
  if(line.length)finish();
  const rawSource=rows.map(r=>compact(r.text)).join(''),semantic=raisedOffset===null?rawSource:rawSource.slice(0,raisedOffset)+'°'+rawSource.slice(raisedOffset+1);
  // Actual authored line envelopes may overlap at normal leading. Do
  // not crop, split or waive foreign pixels here. This is same-owner
  // source membership only; the joint Preview must independently isolate
  // every original row and prove its complete disjoint changed-pixel union.
  if(rows.length<2||rows.length>(whole?16:8)||raisedOffset!==null&&rawSource[raisedOffset]!=='o'||semantic!==compact(source)||
     new Set(nonblankIndices).size!==nonblankIndices.length)return null;
  const sourceSHA=sha(source),anchorSHA=sha(JSON.stringify(['native-run-in-physical-source-v1',section.p,members,source,indices,selected.map(r=>[r.t,r.m,r.w,r.h,r.eol]),rows,raisedOffset]));
  if(!sourceSHA||!anchorSHA||nativeRunInCelsiusSourceGroups(section)!==groups)return null;
  let valid=true;const current=()=>{if(!valid)return false;try{return valid=nativeRunInCelsiusSourceGroups(section)===groups&&own(section,'units')===units&&members.every((o,i)=>own(units,String(o))===selectedUnits[i]&&own(selectedUnits[i],'orig')===sources[i]&&own(selectedUnits[i],'text')===sources[i]);}catch{return valid=false;}};
  if(!current())return null;const receipt=Object.freeze({role:g.role,source,sourceSHA,anchorSHA,ordinal:members[0],members:Object.freeze(members.slice()),sources:Object.freeze(sources),rows:Object.freeze(rows),indices:Object.freeze(nonblankIndices),rawSource,raisedOffset,nominalSize:Math.min(...rows.map(r=>r.h)),current,sourceOnly:true,paintAuthority:false});physicalReceipts.add(receipt);record.physicalRows.set(cacheKey,receipt);return receipt;
 }catch{return null;}
}
// Only semantic style projection may normalize the independently proved
// exact one raised Celsius glyph. Actual show text/operands remain intact.
export function projectNativeRunInCelsiusStyleRuns(physical,runs){
 try{
  if(!physicalReceipts.has(physical)||!physical.current()||!dense(runs,300)||runs.some(r=>typeof own(r,'text')!=='string')||compact(runs.map(r=>r.text).join(''))!==physical.rawSource)return null;
  if(physical.raisedOffset===null)return physical.current()?runs:null;
  let offset=0,changed=0;const result=runs.map(r=>{
   let text='';for(const c of r.text){if(!/\s/u.test(c)){if(offset===physical.raisedOffset){if(c!=='o')throw Error('foreign raised role');text+='°';changed++;offset++;continue;}offset++;}text+=c;}
   return text===r.text?r:{...r,text};
  });
  return changed===1&&compact(result.map(r=>r.text).join(''))===compact(physical.source)&&physical.current()?result:null;
 }catch{return null;}
}
