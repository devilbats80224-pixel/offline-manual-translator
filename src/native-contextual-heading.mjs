// Only closed section/UI label roles known from native page reading order.
// These are not translation suggestions from a nearby operation: every
// predicate classifies this *whole* label and never touches the following row.
export function verifiedNativeHeading(source,lines){
 if(!Array.isArray(lines)||lines.length<2||lines.length>260||typeof source!=='string')return null;
 const clean=s=>typeof s==='string'?s.trim().replace(/\s+/gu,' '):'';
 const row=clean(source);
 const all=lines.map(clean);
 // A running procedure title is separate from the verbatim source filename.
 // Admit only an independently corroborating same-model/process native row.
 const procedure=row.match(/^(LAM \d{4} EXELAN FLEX) OXIDE ETCH PM PROCEDURE( \(CONT[’']?D\))?\s*:$/iu);
 if(procedure){
  const i=all.indexOf(row);
  if(i<1||i!==all.lastIndexOf(row)||!/^This Document For Reference Only[.!]?$/iu.test(all[i-1]))return null;
  const printedFile=(all[i+1]??'').match(/^(LAM \d{4} EXELAN FLEX) OXIDE ETCH PM PROCEDURE \d{6,8}\.docx?$/iu);
  if(!printedFile||printedFile[1].toLowerCase()!==procedure[1].toLowerCase())return null;
  return procedure[1]+' 氧化物蝕刻設備預防保養流程'+(procedure[2]?'（續）':'')+'：';
 }
 const m=row.match(/^(SCOPE|IMPORTANT|Parameters|Speed|Startup)(\s*:)?$/u);
 if(!m)return null;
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
function completeObjectiveCorrection(text,modelPattern,downtime){
 if(typeof text!=='string'||text.length>250)return false;
 const model=new RegExp('(?<![A-Za-z0-9_-])'+modelPattern+'(?![A-Za-z0-9_-])','gu');
 const hits=[...text.matchAll(model)];
 if(hits.length!==1)return false;
 const body=text.replace(model,'').trim();
 if(/\p{Script=Latin}|\p{N}|[?？]|[未勿無毋]|不得|並非|避免|降低.{0,14}(?:可用率|運轉時間)|縮短.{0,14}正常運轉|(?:延長|增加).{0,14}停機/u.test(body)||
   /不/u.test(body.replace(/不(?:延誤|拖延)/gu,'')))return false;
 return /預防(?:性)?(?:保養|維護)/u.test(body)
   && /(?:及時|適時|儘速|盡速|迅速|按時|不延誤|不拖延)/u.test(body)
   && /(?:有效|具成效|有成效|確實)/u.test(body)
   && /(?:(?:改善|提升|加強).{0,10}(?:微粒|顆粒)|(?:減少|降低|抑制).{0,10}(?:微粒|顆粒))/u.test(body)
   && /(?:(?:改善|提升|加快|加速).{0,23}(?:復機|恢復運轉|設備復原|機台復原)|縮短.{0,12}(?:復機|恢復運轉).{0,4}時間)/u.test(body)
   && (downtime
     ? /(?:縮短|減少|降低).{0,16}(?:停機|停機停線).{0,7}時間/u.test(body)
     : /(?:(?:延長|拉長|增加).{0,12}(?:正常|穩定|持續)?運轉時間|(?:提高|提升|增加).{0,12}(?:可用率|稼動率|妥善率))/u.test(body));
}

// A distinct outcome: minimize downtime, not maximize uptime. Only the
// supported model family and complete positive source roles are admitted.
export function readNativeDowntimeObjectiveModel(source){
 return source.match(/^to effectively PM the (APPLIED MATERIALS[®™]?\*? QUANTUM[®™]?(?: [–—-])? X[®™]? PROCESS CHAMBER) in a timely manner,? while improving particle performance, tool recovery,? and minimizing (?:tool|equipment) downtime\.?$/iu)?.[1]??null;
}

// A complete AMAT PM objective can describe particle control and recovery
// without mentioning uptime, or describe a distinct etch/waste outcome.
// Keep the approved equipment name and do not promote heading-only qualifiers.
function verifiedNativeAmatPmObjective(row,all,i){
 if(i<3||!/^VACUUM CHAMBER PM TECHNIQUE$/iu.test(all[i-3]))return null;
 const title=all[i-2], flags='iu';
 const match=(shape)=>new RegExp(shape,flags).exec(row);
 const recovery=' while improving tool recovery and particle performance[.]?$';
 const txz=match('^to effectively PM the (AMAT \\d{4} TxZ[®™]?) in a timely manner,'+recovery)?.[1];
 const wxp=match('^to PM the (AMAT WXP BUFFER) in an effective and timely manner,'+recovery)?.[1];
 const etch=match('^to effectively PM the (AMAT) ETCH in a timely manner, while helping to minimize particle issues, improve tool performance and reduce hazardous waste[.]?$')?.[1];
 let text;
 if(txz&&/^AMAT \d{4} TxZ[®™]?\*? CHAMBER$/iu.test(title)&&
    title.replace(/\*? CHAMBER$/iu,'').toLowerCase()===txz.toLowerCase()){
  text='及時且有效地對 '+txz+' 做預防保養，同時改善設備復機與微粒控制。';
 }else if(wxp&&title.toLowerCase()===wxp.toLowerCase()){
  text='及時且有效地對 '+wxp+' 做預防保養，同時改善設備復機與微粒控制。';
 }else if(etch&&/^AMAT ETCHERS$/iu.test(title)){
  text='及時且有效地對 '+etch+' 蝕刻設備做預防保養，幫助減少微粒問題、改善設備效能，並減少有害廢棄物。';
 }
 return text?{text,caution:false,review:false,verifiedContextualHeading:true,verifiedPmObjective:true}:null;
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
   all.filter(x=>objective.test(x)).length!==1)return null;
 const next=all[i+1],after=all[i+2]??'';
 const imagePair=/^BEFORE$/iu.test(next)&&/^AFTER$/iu.test(after);
 if(!/^[-\p{L} ]{3,45}:$/u.test(next)&&!imagePair)return null;
 const shape=/^to PM the ([A-Z]{2,8} [0-9]{2,5}(?:[A-Z])? METAL ETCH(?: CHAMBER)?|AMAT [0-9]{2,5}[A-Z]? TXZ[®™]? CHAMBER) (?:in an effective and timely manner|promptly and effectively),? while improving particle performance, tool recovery,? and maximi[sz](?:e|ing) (?:tool|equipment) uptime\.?$/iu;
 const uptimeModel=row.match(shape)?.[1],downtimeModel=readNativeDowntimeObjectiveModel(row);
 const sourceModel=uptimeModel??downtimeModel;
 if(!sourceModel)return verifiedNativeAmatPmObjective(row,all,i);
 // Only the caller's checked exact, scoped correction enters this lane;
 // generated suggestions/cache values are never eligible for this override.
 const model=sourceModel.replace(/[.*+?^${}()|[\]\\]/gu,'\\$&');
 if(completeObjectiveCorrection(reviewedCorrection,model,Boolean(downtimeModel)))
   return {text:reviewedCorrection,caution:false,review:false,verifiedContextualHeading:true};
 return {text:`及時且有效地對 ${sourceModel} 做預防保養，同時改善微粒控制與機台復機表現，並盡可能${downtimeModel?'縮短機台停機時間':'延長機台正常運轉時間'}。`,caution:false,review:false,verifiedContextualHeading:true};
}

// A native running subtitle under a procedure heading is a purpose, not a
// command to initiate wet cleaning. Preserve the complete printed identity.
// A body line, alternative liquid, mixed region or added qualifier is not it.
export function verifiedNativeWetCleanPurpose(source,lines){
 if(typeof source!=='string'||!Array.isArray(lines)||lines.length<2||lines.length>260)return null;
 const normalized=v=>typeof v==='string'?v.trim().replace(/\s+/gu,' '):'';
 const actual=source.trim(), row=normalized(actual);
 const found=actual.match(/^to[ \t]+wet[ \t]+clean[ \t]+(AMAT[ \t]+PVD[ \t]+TxZ[ \t]+Chamber)$/iu);
 if(!found)return null;
 const map=lines.map(normalized),index=map.indexOf(row);
 if(index<1||index!==map.lastIndexOf(row))return null;
 const heading=map[index-1];
 if(!/^.{3,46}\bChamber\b.{0,40}\bMaintenance\b.{0,15}\bPM\b.{0,8}\bProcedure[.:]?$/iu.test(heading)||
  /\b(?:without|never|must|not|unless)\b/iu.test(heading))return null;
 return {text:'用於濕式清潔 '+found[1],caution:false,review:false,verifiedContextualHeading:true};
}

// A complete native recovery handoff names the manufacturer but does not
// repeat or invent its procedure. The preceding numbered step and section
// or explicit final-wipe row distinguish instructions from a quotation.
export function verifiedNativeManufacturerRecovery(source,lines){
 const normalize=s=>typeof s==='string'?s.trim().replace(/[ \t\u00a0]+/gu,' '):'';
 const text=normalize(source);
 const name=text.match(/^Follow proper tool recovery guidelines as outlined by (LAM Research Corporation)\.?$/iu)?.[1];
 if(!name||!Array.isArray(lines)||lines.length>260)return null;
 const rows=lines.map(normalize),i=rows.indexOf(text);
 if(i<2||rows.lastIndexOf(text)!==i||!/^Step \d{1,3}[A-Z]?:$/iu.test(rows[i-1]))return null;
 const contextual=/^Tool Recovery:$/iu.test(rows[i-2])||
  /^(?:(?:Use the [A-Z0-9®™ -]+ to )?perform) the final wipe of the chamber before installing new shields\.?$/iu.test(rows[i-2]);
 if(!contextual)return null;
 return {text:'請依照 '+name+' 所列的正確設備復機指引操作。',caution:true,review:false,verifiedProcedure:true,verifiedNativeManufacturerRecovery:true};
}
