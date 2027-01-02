// Preserve the actual user correction control across a redraw of the very
// same live body section. This does not certify or store a translation.
export function createMemoryReviewCardCustody(){
 const sections=new WeakMap(),tickets=new WeakMap();
 const same=(a,b)=>Array.isArray(a)&&a.length===b.length&&b.every((x,i)=>Object.is(a[i],x));
 function current(ticket,job,section,scope){
  const r=tickets.get(ticket);if(!r?.live)return false;
  try{return r.live=r.job===job&&r.doc===job.doc&&r.section===section&&sections.get(section)===r&&job.sections.includes(section)&&r.scope===scope&&r.lineRef===section.lines&&r.targetRef===section.result&&same(section.lines,r.lines)&&same(section.result,r.targets);}catch{return r.live=false;}
 }
 function read(job,section,scope){const r=sections.get(section);return r&&current(r.ticket,job,section,scope)?{node:r.node,ticket:r.ticket}:null;}
 function retain(job,section,scope,node){
  try{if(!job?.doc||!job.sections.includes(section)||!Array.isArray(section.lines)||!Array.isArray(section.result)||section.lines.length!==section.result.length||typeof scope!=='string'||!node)return null;
   const prior=sections.get(section);if(prior)prior.live=false;
   const ticket=Object.freeze({}),r={ticket,live:true,job,doc:job.doc,section,scope,node,lineRef:section.lines,targetRef:section.result,lines:section.lines.slice(),targets:section.result.slice()};
   sections.set(section,r);tickets.set(ticket,r);return current(ticket,job,section,scope)?ticket:null;
  }catch{return null;}
 }
 return Object.freeze({read,retain,current});
}
