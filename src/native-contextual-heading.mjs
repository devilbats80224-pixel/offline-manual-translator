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

// Purpose overrides are narrower than ordinary correction import. Require
// positive, meaningful phrases, not merely Han characters or topic nouns.
function completeObjectiveCorrection(text,modelPattern){
 if(typeof text!=='string'||text.length>250)return false;
 const model=new RegExp('(?<![A-Za-z0-9_-])'+modelPattern+'(?![A-Za-z0-9_-])','gu');
 const hits=[...text.matchAll(model)];
 if(hits.length!==1)return false;
 const body=text.replace(model,'').trim();
 if(/\p{Script=Latin}|\p{N}|[?？]|[未勿無毋]|不得|並非|避免|降低.{0,14}(?:可用率|運轉時間)|縮短.{0,14}正常運轉/u.test(body)||
   /不/u.test(body.replace(/不(?:延誤|拖延)/gu,'')))return false;
 return /預防(?:性)?(?:保養|維護)/u.test(body)
   && /(?:及時|適時|儘速|盡速|迅速|按時|不延誤|不拖延)/u.test(body)
   && /(?:有效|具成效|有成效|確實)/u.test(body)
   && /(?:(?:改善|提升|加強).{0,10}(?:微粒|顆粒)|(?:減少|降低|抑制).{0,10}(?:微粒|顆粒))/u.test(body)
   && /(?:(?:改善|提升|加快|加速).{0,23}(?:復機|恢復運轉|設備復原|機台復原)|縮短.{0,12}(?:復機|恢復運轉).{0,4}時間)/u.test(body)
   && /(?:(?:延長|拉長|增加).{0,12}(?:正常|穩定|持續)?運轉時間|(?:提高|提升|增加).{0,12}(?:可用率|稼動率|妥善率))/u.test(body);
}

// Purpose prose, not a new maintenance step. Classify the complete native
// block and its section boundaries; no model guess or adjacent-row merge.
export function verifiedNativeMaintenanceObjective(source,lines,reviewedCorrection=null){
 if(typeof source!=='string'||!Array.isArray(lines)||lines.length<3||lines.length>260)return null;
 const clean=x=>typeof x==='string'?x.trim().replace(/\s+/gu,' '):'';
 const row=clean(source),all=lines.map(clean);
 const i=all.indexOf(row);
 const objective=/^objective\s*:\s*$/iu;
 if(i<1||i===all.length-1||all.lastIndexOf(row)!==i||!objective.test(all[i-1])||
   all.filter(x=>objective.test(x)).length!==1||!/^[-\p{L} ]{3,45}:$/u.test(all[i+1]))return null;
 const shape=/^to PM the ([A-Z]{2,8} [0-9]{2,5}(?:[A-Z])? METAL ETCH) (?:in an effective and timely manner|promptly and effectively), while improving particle performance, tool recovery,? and maximi[sz](?:e|ing) (?:tool|equipment) uptime\.?$/iu;
 const match=row.match(shape);
 if(!match)return null;
 // Only the caller's checked exact, scoped correction enters this lane;
 // generated suggestions/cache values are never eligible for this override.
 const model=match[1].replace(/[.*+?^${}()|[\]\\]/gu,'\\$&');
 if(completeObjectiveCorrection(reviewedCorrection,model))
   return {text:reviewedCorrection,caution:false,review:false,verifiedContextualHeading:true};
 return {text:`及時且有效地對 ${match[1]} 做預防保養，同時改善微粒控制與機台復機表現，並盡可能延長機台正常運轉時間。`,caution:false,review:false,verifiedContextualHeading:true};
}
