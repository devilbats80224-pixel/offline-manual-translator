// Exact independently hosted native reading of the public AMAT implant
// decel column comparison. Only the target role is resolved; the truncated
// neighboring fragment and combined DI-water comparison remain unadmitted.
const edition='e0d1ddd1ce70631d6b9eec37859238098472c962a8028444de849a10c5d07acf';
const whole=['Residue:','ents:','2+ hours Recovery','45 minute DI water','Recovery'];
const raw=['Residue:','ents:','2+ hours','Recovery','45 minute','DI water','Recovery'];
const norm=s=>s.trim().replace(/\s+/gu,' ');
export function readFo10RecoveryContext(source,lines,context={}){
 if(typeof source!=='string'||norm(source)!=='2+ hours Recovery'||context.documentDigest!==edition||context.sourcePage!==1||!Array.isArray(lines)||lines.some(x=>typeof x!=='string'))return null;
 const rows=lines.map(norm).filter(Boolean),matches=[];
 const occurrences=rows.filter(x=>x===norm(source)).length+rows.filter((x,i)=>x==='2+ hours'&&rows[i+1]==='Recovery').length;
 if(occurrences!==1)return null;
 for(const group of [whole,raw])for(let i=0;i<=rows.length-group.length;i++)if(group.every((s,j)=>rows[i+j]===s))matches.push(i);
 return matches.length===1?'復機需 2 小時以上':null;
}
