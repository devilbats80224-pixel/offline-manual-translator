// Preflight only: no network transport. The digest must come from the local
// original reader, never from a provided filename, HTTP form, or UI claim.
const sources=new Map([
 ['1bf30f9d194cda0d8a5fc50c148cb735560b0ff50e4353f53737cfd8c7002b82','https://www.foamtecintlwcc.com/wp-content/uploads/2023/09/lam-2300-electrode.pdf'],
 ['bff1e8332c9d8b8d0adb7d3edeb743a56c362498d70a094d9d7c8c846f9b6b67','https://www.foamtecintlwcc.com/wp-content/uploads/2022/10/amat-degas-3rd-gen.pdf'],
]);
const normalize=(value)=>value.normalize('NFC').replace(/\s+/gu,' ').trim();
const forbidden=/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u202A-\u202E\u2066-\u2069]|\b(?:https?:\/\/|www\.)|[\w+.-]+@[\w.-]+\.[a-z]{2,}/iu;
// This returns only a short passage actually present in the proved public source.
// It does not publish the passage, authorize other editions, or infer ownership.
export function prepareVerifiedPublicExcerpt({documentDigest,sections,page,text}={}){
 const publicSource=sources.get(documentDigest);
 if(!publicSource||!Number.isInteger(page)||page<1||!Array.isArray(sections)||page>sections.length||typeof text!=='string'||text.length>720||forbidden.test(text))return null;
 const query=normalize(text);
 const words=query.match(/[\p{L}\p{N}]+(?:[-’'][\p{L}\p{N}]+)*/gu)??[];
 if(query.length<12||query.length>360||words.length<2||words.length>45)return null;
 const exact=(sections[page-1]?.units??[]).some(unit=>typeof unit?.text==='string'&&normalize(unit.text).includes(query));
 if(!exact)return null;
 return {query,publicSource,page};
}
