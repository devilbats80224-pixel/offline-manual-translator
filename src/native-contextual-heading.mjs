// Only closed section/UI label roles known from native page reading order.
// These are not translation suggestions from a nearby operation: every
// predicate classifies this *whole* label and never touches the following row.
export function verifiedNativeHeading(source,lines){
 if(!Array.isArray(lines)||lines.length<2||lines.length>260||typeof source!=='string')return null;
 const clean=s=>typeof s==='string'?s.trim().replace(/\s+/gu,' '):'';
 const row=clean(source);
 const m=row.match(/^(SCOPE|IMPORTANT|Parameters|Speed|Startup)(\s*:)?$/u);
 if(!m)return null;
 const all=lines.map(clean);
 const key=s=>s.replace(/\s*:$/u,'').toLowerCase();
 if(all.filter(s=>key(s)===key(row)).length!==1)return null;
 const i=all.indexOf(row);
 if(i<0)return null;
 const [previous,next,after]=[all[i-1]??'',all[i+1]??'',all[i+2]??''];
 let target=null;
 if(m[1]==='SCOPE'&&
    /^(?:the purpose of this document is to|this document (?:describes|covers|details))\b/iu.test(next)&&
    /^reference(?: documents| material|s):?$/iu.test(after))target='範圍';
 if(m[1]==='IMPORTANT'&&
    /^(?:do not|never|must|this step)\b/iu.test(next)&&next.length>=20)target='重要';
 if(m[1]==='Parameters'&&/^recipe:?$/iu.test(previous)&&
    /^fig(?:ure)?\.?\s*\d+[a-z]?[,.:\s]+recipe editor\b/iu.test(next))target='參數';
 if(m[1]==='Speed'&&/^movement:?$/iu.test(previous)&&/^start button:?$/iu.test(next))target='速度';
 if(m[1]==='Startup'&&/^1[.)]\s+sign in(?:to| to) (?:the )?logbook\b/iu.test(next)&&
    /^2[.)]\s+log (?:on|in)(?:to| to) (?:the )?computer\b/iu.test(after))target='啟動';
 return target===null?null:target+(m[2]?'：':'');
}
