// Source-bound native reading for an inline original UI image. Source text
// and original control image remain separate; no paint/Save/learned claim.
import * as imageOwner from './public-embedded-image-draft-reading.mjs';
import {captureNativeItemOwnershipRowsForDocument} from './native-item-ownership.mjs';
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {readApprovedDomainRelation} from './approved-domain-relations.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {conditionScreen} from './whole-source-operational-screen.mjs';
const roles=Object.freeze([
 ['LEVEL','水平校正','a. Press the','button.','after','水平校正按鈕。'],
 ['LEVEL','水平校正','c. Press','again to save the tilt position.','after','水平校正鍵，以儲存傾斜位置。'],
 ['STATS','統計','3. Press','to view any parameters checked in the recipe dialogue.','after','統計功能，查看配方對話框所勾選的任何參數。'],
 ['CALC','計算','a. Press','to update STATS after the cursors have been moved.','after','計算鍵，以在游標移動後更新統計（STATS）。'],
 ['MAN LOAD','手動裝載','3. Press "MAN LOAD (',')" to bring up the stage to the sample loading position then','before','3. 按下手動裝載（MAN LOAD）（']
].map(Object.freeze));
const operators=Object.freeze([773,784,796,808,844]);
export function inlineControlNativeRole({source,target,sourceBefore,sourceAfter}={}){
 const q=roles.find(r=>r[0]===source&&r[1]===target&&r[2]===sourceBefore&&r[3]===sourceAfter);
 return q?Object.freeze({side:q[4],target:q[5]}):null;
}
const owned=new WeakSet(),box=b=>b&&[b.x,b.y,b.w,b.h].every(Number.isFinite)&&b.w>0&&b.h>0;
const linkedGap=(a,b,anchor)=>{
 if(a?.boxes?.length!==1||b?.boxes?.length!==1||!box(a.boxes[0])||!box(b.boxes[0])||!Array.isArray(anchor)||anchor.length!==4||!anchor.every(Number.isFinite)||anchor[0]>=anchor[2]||anchor[1]>=anchor[3])return false;
 const l=a.boxes[0],r=b.boxes[0],cx=(anchor[0]+anchor[2])/2;
 // Exact image anchor is independently authenticated; center lies between
 // adjacent native owners, whose actual baseline intersects the image.
 // Their conservative glyph rectangles may touch the image border.
 return Math.abs(l.y-r.y)<.025&&l.y>=anchor[1]&&l.y<anchor[3]&&r.y>=anchor[1]&&r.y<anchor[3]&&l.x+l.w<cx&&cx<r.x;
};
const noOverride=(terms,texts)=>[terms.userKeys,terms.conflicts].every(s=>!(s instanceof Set)||[...s].every(k=>typeof k==='string'&&k&&texts.every(t=>!t.toLowerCase().includes(k.toLowerCase()))));
export function isCurrentInlineControlBodyReading(r){try{return owned.has(r)&&r.current()===true;}catch{return false;}}
export function readCurrentInlineControlBodyReadings({doc,section,body,terms,bytes,current,blocked=()=>false,readControlOwner=imageOwner.readCurrentInlineControlSourceOwner}={}){
 try{
  // No known inline control scene on other editions/pages; avoid touching
  // their source roster or native ownership graph at all.
  if(doc?.fileDigest!=='74d40a3588a7d5680a89357920155c187bb904dede174113593b8ba2abbe0a7c'||section?.p!==7)return [];
  if(typeof imageOwner.isCurrentInlineControlSourceOwner!=='function'||readControlOwner!==imageOwner.readCurrentInlineControlSourceOwner||typeof current!=='function'||current()!==true||
     typeof blocked!=='function'||!(terms instanceof Map)||doc?.sections?.[section?.p-1]!==section||!Array.isArray(section.units)||!Array.isArray(body?.lines)||!Array.isArray(body.result)||!Array.isArray(body.unresolved)||body.lines.length!==section.units.length||body.result.length!==body.lines.length||body.unresolved.length!==body.lines.length)return [];
  const page=section.p,edition=doc.fileDigest,units=section.units,lines=body.lines,result=body.result,flags=body.unresolved;
  const controls=operators.map(operatorIndex=>readControlOwner({doc,section,page,operatorIndex,bytes,current})).filter(q=>imageOwner.isCurrentInlineControlSourceOwner(q));
  const ordinals=[...new Set(controls.flatMap(q=>[q.beforeOrdinal,q.beforeOrdinal+1]))];
  if(!ordinals.length)return [];
  const receipts=captureNativeItemOwnershipRowsForDocument(doc,page,ordinals);if(!receipts)return [];
  const out=[];
  for(const q of controls){
   const role=inlineControlNativeRole(q),pair=[q.beforeOrdinal,q.beforeOrdinal+1],members=pair.map(i=>units[i]),source=[q.sourceBefore,q.sourceAfter],at=q.bodyOrdinal,expected=role?.side==='before'?pair[0]:pair[1],proofs=pair.map(i=>receipts.get(i));
   if(!role||q.edition!==edition||q.page!==page||at!==expected||!Number.isSafeInteger(pair[0])||pair[0]<0||!members.every((u,i)=>u?.orig===source[i]&&u.text===source[i]&&lines[pair[i]]===source[i]&&proofs[i]?.owner?.sourceSHA===sha(source[i])&&proofs[i].current())||!linkedGap(...members,q.anchor))continue;
   const base=source.map(s=>readApprovedDomainRelation(s,lines)),targets=base.map((t,i)=>pair[i]===at?role.target:t);
   if(base.some(t=>typeof t!=='string'||!t)||targets.some(t=>typeof t!=='string'||!t)||!noOverride(terms,[q.source,...source])||blocked(q.source,null)||source.some((s,i)=>blocked(s,members[i]))||
      pair.some((n,i)=>flags[n]!==false||result[n]!==base[i]&&result[n]!==targets[i]||members[i].tr!=null&&members[i].tr!==result[n]))continue;
   const logicalSource=q.source==='MAN LOAD'?source.join(' '):source.join(' '+q.source+' '),logicalTarget=targets.join('');
   if(!printedNumericInvariant(logicalSource,logicalTarget).exact||!conditionScreen(logicalSource,logicalTarget))continue;
   const old=base[pair.indexOf(at)],target=role.target,stamp=JSON.stringify([[...terms],[...terms.userKeys??[]],[...terms.conflicts??[]]]);
   let valid=true,projected=result[at]===target,unitProjected=members[pair.indexOf(at)].tr===target;
   const live=()=>{try{
    if(!valid)return false;
    const ok=current()===true&&imageOwner.isCurrentInlineControlSourceOwner(q)&&doc.fileDigest===edition&&doc.sections[page-1]===section&&section.units===units&&body.lines===lines&&body.result===result&&body.unresolved===flags&&JSON.stringify([[...terms],[...terms.userKeys??[]],[...terms.conflicts??[]]])===stamp&&noOverride(terms,[q.source,...source])&&!blocked(q.source,null)&&
      pair.every((n,i)=>units[n]===members[i]&&members[i].orig===source[i]&&members[i].text===source[i]&&lines[n]===source[i]&&flags[n]===false&&!blocked(source[i],members[i])&&proofs[i].current()&&
        (n===at?(result[n]===target||!projected&&result[n]===old)&&(members[i].tr===target||!unitProjected&&(members[i].tr==null||members[i].tr===old)):(result[n]===base[i]&&(members[i].tr==null||members[i].tr===base[i]))))&&linkedGap(...members,q.anchor);
    if(!ok)return valid=false;projected||=result[at]===target;unitProjected||=members[pair.indexOf(at)].tr===target;return true;
   }catch{return valid=false;}};
   const readingCurrent=()=>live()&&result[at]===target&&members[pair.indexOf(at)].tr===target;
   const r=Object.freeze({edition,page,operatorIndex:q.operatorIndex,anchor:q.anchor,rgbaSHA:q.rgbaSHA,controlSource:q.source,controlTarget:q.target,memberOrdinals:Object.freeze(pair),bodyOrdinal:at,source:source[pair.indexOf(at)],target,baseTarget:old,logicalSource,logicalTarget,changes:Object.freeze(old===target?[]:[Object.freeze({ordinal:at,source:source[pair.indexOf(at)],target})]),current:live,readingCurrent,sourceOnly:true,paintAuthority:false,saveAuthority:false});
   if(live()){owned.add(r);out.push(r);}
  }
  return Object.freeze(out);
 }catch{return [];}
}

// A projected native source/target must still be the same current body row
// actually staged by the original renderer. A serialised or cloned proof
// never authorizes inline graphic coverage.
const currentInlineBodyRows=new WeakMap();
export function bindCurrentInlineControlBodyReadings(body,readings){
 try{if(!body||!Array.isArray(readings)||!readings.length||new Set(readings.map(r=>r.operatorIndex)).size!==readings.length||!readings.every(r=>isCurrentInlineControlBodyReading(r)&&r.readingCurrent()))return false;currentInlineBodyRows.set(body,Object.freeze(readings.slice()));return true;}catch{return false;}
}
export function readBoundCurrentInlineControlBodyReading(body,operatorIndex){
 try{const p=currentInlineBodyRows.get(body)?.find(r=>r.operatorIndex===operatorIndex);return p&&isCurrentInlineControlBodyReading(p)&&p.readingCurrent()?p:null;}catch{return null;}
}
