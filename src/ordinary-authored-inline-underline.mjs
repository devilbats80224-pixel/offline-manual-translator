import {pdfVectorMarks} from './pdf-style.mjs';
import {readAcceptedPageAssociation} from './reviewed-accepted-page-associations.mjs';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),rect=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3],overlap=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
const warningEdition='59d42b5af1b75860e635233d988bef6182cba92b07302a07b9a68f3d7009244a';
const literalSpan=(s,code)=>{if(typeof s!=='string')return null;const hits=[...s.matchAll(/(?<![A-Za-z0-9-])[A-Z][A-Z0-9-]*\d[A-Z0-9-]*(?![A-Za-z0-9-])/gu)].filter(m=>m[0]===code||m[0].startsWith(code+'-'));return hits.length===1?hits[0]:null;};
const warning=(edition,page,source,target)=>edition===warningEdition&&page===10&&source==='!!!! IMPORTANT !!!!'&&readAcceptedPageAssociation({edition,page,kind:'body',source})?.translation===target;
// Routing only: a geometric candidate is never itself authority to erase.
export function ordinaryAuthoredUnderlineCandidate({edition,page,source,target,boxes,marks}={}){
 try{if(/^Fig(?:ure)?\.?\s*\d/iu.test(source))return false;return marks.some(m=>rect(m.box)&&boxes.some(b=>m.box[0]<b.x+b.w&&m.box[2]>b.x&&m.box[1]<b.y&&m.box[3]>b.y-b.h&&
  (m.boundSku&&literalSpan(source,m.boundSku.code)&&literalSpan(source,m.boundSku.code)[0]===literalSpan(target,m.boundSku.code)?.[0]||warning(edition,page,source,target)&&m.ink==='#000000')));}
 catch{return false;}
}
// Exact filled rectangle immediately following selected authored SHOW, with
// an unchanged literal (including source-proven prefix), or an independently
// approved exact semantic warning span. Never claim a native link annotation.
export function bindOrdinaryAuthoredUnderline({edition,page,source,target,list,OPS,trace,selected,roles,annotations=[]}={}){
 try{
  const result=[];
  for(const m of pdfVectorMarks(list,OPS)){
   const show=m.pathIndex-2,r=trace.find(x=>x.i===show),role=roles.find(x=>x.index===show),code=m.boundSku?.code,from=code&&literalSpan(source,code),to=code&&literalSpan(target,code);
   const isWarning=warning(edition,page,source,target)&&m.ink==='#000000'&&r?.text==='!!!! IMPORTANT'&&same(m.box,[260.2799987792969,424.79998779296875,347.2200012207031,426.17999267578125]);
   if(!selected.includes(show)||!(from&&to&&from[0]===to[0]||isWarning))continue;
   const a=list.argsArray[m.pathIndex],glyphs=list.argsArray[show]?.[0],path=a?.[1]?.[0],box=m.box;
   if(!r?.eligible||!role||role.ink!==m.ink||role.text!==r.text||role.italic||!rect(r.bounds)||list.fnArray[show]!==OPS.showText||list.fnArray[show+1]!==OPS.endText||list.fnArray[m.pathIndex]!==OPS.constructPath||a?.[0]!==OPS.fill||!same(Array.from(a[2]??[]),box)||!same(Array.from(path??[]),[0,box[0],box[1],1,box[2],box[1],1,box[2],box[3],1,box[0],box[3],4])||glyphs?.filter(g=>typeof g!=='number').map(g=>g.unicode).join('')!==r.text||!isWarning&&r.text!==code||annotations.some(v=>rect(v.rect)&&overlap(v.rect,box)))return null;
   const height=(r.bounds[3]-r.bounds[1])/1.1,baseline=r.bounds[1]+.22*height,offset=(baseline-box[3])/height,thickness=(box[3]-box[1])/height;
   if(!Number.isFinite(offset)||offset<=0||!Number.isFinite(thickness)||thickness<=0||!isWarning&&Math.abs(m.boundSku.baseY-baseline)>box[3]-box[1])return null;
   const start=isWarning?target.indexOf('重要'):to.index,end=start+(isWarning?'重要'.length:code.length);
   if(start<0||result.some(x=>x.style.start<end&&start<x.style.end))return null;
   result.push(Object.freeze({show,index:m.pathIndex,sourceBox:Object.freeze(box.slice()),sourceArgs:JSON.stringify(a),style:Object.freeze({start,end,bold:role.bold,italic:false,ink:role.ink,underlineOffset:offset,underlineThickness:thickness}),sourceOnly:true,paintAuthority:false,saveAuthority:false}));
  }
  return Object.freeze(result);
 }catch{return null;}
}
export function bindOrdinaryAuthoredUnderlineDisplay(marks,sourceGroups,displayBinding,actual,OPS){
 try{const mapped=new Map(sourceGroups.flatMap((g,n)=>g.map((i,j)=>[i,displayBinding.groups[n][j]]))),out=new Set();
 for(const m of marks){const i=mapped.get(m.show)+2;if(!Number.isSafeInteger(i)||out.has(i)||actual.fnArray[i-1]!==OPS.endText||actual.fnArray[i]!==OPS.constructPath||JSON.stringify(actual.argsArray[i])!==m.sourceArgs)return null;out.add(i);}return out;
 }catch{return null;}
}
export function ordinaryUnderlineTargetStyles(baseStyle,styles,marks,target){
 const edges=[...new Set([0,target.length,...styles.flatMap(s=>[s.start,s.end]),...marks.flatMap(m=>[m.style.start,m.style.end])])].sort((a,b)=>a-b),out=[];
 for(let i=1;i<edges.length;i++){const start=edges[i-1],end=edges[i],s=styles.find(v=>v.start<=start&&v.end>=end),m=marks.find(v=>v.style.start<=start&&v.style.end>=end);if(!s&&!m)continue;out.push(Object.freeze({...baseStyle,...s,...m?.style,start,end}));}
 return Object.freeze(out);
}
