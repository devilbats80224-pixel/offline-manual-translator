// Publisher final-wipe importance headings can be split across native rows.
// Match each exact sequence only with its surrounding note and following
// boundary; one source row remains one translation with literal ownership.
const note=/^(?:VERY )?IMPORTANT NOTE:?$/iu;
const boundary=/^(?:NOTE:|(?:The )?Figure below shows\b.*|CONTINUE TO WIPE-DOWN ALL OF THE AFFECTED PM AREAS\b.*)$/iu;
const materials=/^THE USE OF (HT5790S MiraWIPES[®™]?)(?: AND (HT1511FC MiraSWABS[®™]?))?(.*)$/u;
const begin=m=>m[1]+' 高纖無塵布'+(m[2]?' 與 '+m[2]+' 超細纖維無塵清潔棉棒':'');
const target=s=>({
 'DPS® CHAMBER':'DPS® Chamber','HDP CHAMBER':'HDP Chamber','HEATER ASSEMBLY':'加熱器組件','AMAT WxP BUFFER':'AMAT WxP Buffer','ETCH HOT PLATE':'蝕刻加熱板','THE LAM 9600.':'LAM 9600','LAM 9600':'LAM 9600','THE CHAMBER':'Chamber',
})[s];
function dependentFinalWipePair(rows){
 if(rows.length!==2)return null;
 const quantum=rows[0]?.match(/^AS THE (QUANTUM–X™) PROCESS CHAMBER IS A VERY PARTICLE SENSITIVE AREA, IT IS CRITICAL TO FOLLOW THE FOAMTEC INTERNATIONAL FINAL WIPE PROCEDURE IN ITS$/u);
 if(quantum&&rows[1]==='ENTIRETY TO MAXIMIZE TOOL RECOVERY BENEFITS')return ['由於 '+quantum[1]+' 製程腔室對微粒非常敏感，務必完整遵循豐美國際的最終擦拭程序，','以最大化機台復機效益。'];
 // Complete authorial comparison split across two native rows. Both
 // named consumables and the comparative object must be present.
 const recovery=rows[0]?.match(/^IN ORDER TO HELP WITH AN EFFECTIVE TOOL RECOVERY, FOAMTEC INTERNATIONAL WIPE DOWN PROCEDURE MUST BE FOLLOWED WITH ALL (HT5790S MiraWIPES[®™]?) AND (HT1511FC MiraSWABS[®™]?)\. THE MICRO-FIBER CHARACTERISTICS OF THESE PRODUCTS HELP REMOVE MORE DEPOSITION FROM$/u);
 if(recovery&&rows[1]==='THE PARTS THAN ANY OTHER STANDARD FAB WIPER')return ['為有助於機台有效復機，務必使用 '+recovery[1]+' 高纖無塵布與 '+recovery[2]+' 超細纖維無塵清潔棉棒，遵循豐美國際擦拭程序。這些產品的超細纖維特性有助於自','零件上去除比任何一般廠內擦拭布更多的沉積物。'];
 const m=rows[0]?.match(materials);if(!m)return null;
 const mat=begin(m),tail=m[3];
  const finalPair=new RegExp(['^ DURING (?:THE )?FINAL WIPE ','(?:PROCEDURE|PORTION OF (?:THE )?PROCEDURE)',' IS A CRITICAL STEP TO EFFECTIVELY REMOV(?:E|ING) PARTICLE$'].join(''),'u');
  const equipment=rows[1].match(/^DEFECTS FROM ((?:AMAT|LAM|TEL) [A-Z0-9][A-Z0-9-]{1,11}|DEGAS) CHAMBER[.]?$/u);
  if(finalPair.test(tail)&&equipment)return ['在程序最後一道擦拭階段使用 '+mat+'，是有效去除',(equipment[1]==='DEGAS'?'Degas':equipment[1])+' 腔室內粒子缺陷的關鍵步驟。'];
  // The printed ETCH CHAMER form is independently meaningful only here,
  // in the complete, adjacent important-note particle-defect role.
  if(finalPair.test(tail)&&m[2]&&/^DEFECTS FROM ETCH CHAM(?:B)?ER[.]?$/u.test(rows[1]))return ['在程序最後一道擦拭階段使用 '+mat+'，是有效去除','蝕刻腔室內微粒缺陷的關鍵步驟。'];
 return null;
}
function group(rows){
 if(rows.length===1){const required=rows[0].match(/^MUST USE (HT[0-9A-Z-]+ MiraWIPES[®™]) DURING FINAL WIPE PORTION OF PROCEDURE TO EFFECTIVELY REMOVE PARTICLE DEFECTS FROM DEGAS CHAMBER$/u);if(required)return ['務必在最終擦拭程序中使用 '+required[1]+' 高纖無塵布，有效去除 Degas 腔室內的粒子缺陷。'];}
 const m=rows[0]?.match(materials);if(!m)return null;
 const mat=begin(m),tail=m[3],lead='在最終擦拭程序中使用 '+mat+'，',critical='是有效去除',end='粒子缺陷的關鍵步驟。';
 if(rows.length===1&&m[1].endsWith('®')&&!m[2]){const q=tail.match(/^ DURING FINAL WIPE PORTION OF PROCEDURE IS A CRITICAL STEP TO EFFECTIVELY REMOVE PARTICLE DEFECTS FROM THE LAM (\d+) METAL ETCH CHAMBER$/u);if(q)return ['使用 '+mat+'進行最終擦拭程序，是有效去除 LAM '+q[1]+' 金屬蝕刻腔室粒子缺陷的關鍵步驟。'];const m9600=tail.match(/^ DURING FINAL WIPE PORTION OF PROCEDURE IS A CRITICAL STEP TO EFFECTIVELY REMOVING PARTICLE DEFECTS FROM LAM (\d+) METAL ETCH$/u);if(m9600)return ['使用 '+mat+'進行最終擦拭程序，是有效去除 LAM '+m9600[1]+' 金屬蝕刻設備的粒子缺陷的關鍵步驟。'];}
 if(rows.length===1){const q=tail.match(/^ DURING (?:THE )?FINAL WIPE (?:PROCEDURE|PORTION OF THE PROCEDURE) IS A CRITICAL STEP TO EFFECTIVELY REMOVE PARTICLE DEFECTS(?: FROM (.+))?$/u);if(!q)return null;const object=q[1]?target(q[1]):'';return q[1]&&!object?null:[lead+critical+(object?object+' 的':'')+end];}
 if(rows.length===2){
  if(tail===' DURING THE FINAL WIPE PROCEDURE IS A CRITICAL STEP TO EFFECTIVELY REMOVE PARTICLE DEFECTS FROM THE'&&rows[1]==='DPS® CHAMBER')return [lead+critical+' ','DPS® 腔室粒子缺陷的關鍵步驟。'];
  if(tail===' DURING THE FINAL WIPE PROCEDURE IS A CRITICAL'&&rows[1]==='STEP TO EFFECTIVELY REMOVE PARTICLE DEFECTS FROM HDP CHAMBER')return [lead+'是','有效去除 HDP Chamber 的'+end];
  if(tail===' DURING THE FINAL WIPE PROCEDURE IS A CRITICAL STEP TO EFFECTIVELY REMOVE PARTICLE DEFECTS FROM IMPLANT'&&rows[1]==='DECEL COLUMN')return [lead+critical+'植入設備','減速柱上的'+end];
  if(/^ DURING (?:THE FINAL WIPE PROCEDURE|THE FINAL WIPE PORTION OF THE PROCEDURE) IS A CRITICAL STEP TO EFFECTIVELY REMOVE PARTICLE$/u.test(tail)){
   const q=rows[1].match(/^DEFECTS FROM (HEATER ASSEMBLY|AMAT WxP BUFFER)$/u);if(q)return [lead+critical,target(q[1])+' 的'+end];}
  // Closed cross-row note grammar: the publisher's grammatical variation
  // changes neither the cleanup action nor its OEM/model identity. Require
  // the entire material/critical/particle and equipment continuation roles.
  const dependent=dependentFinalWipePair(rows);if(dependent)return dependent;
  if(tail===' DURING THE FINAL WIPE PORTION OF THE PROCEDURE IS A CRITICAL STEP TO EFFECTIVELY REMOVE'&&m[2]&&rows[1]==='PARTICLE DEFECTS FROM ETCH HOT PLATE')return [lead+critical,'蝕刻加熱板上的'+end];
 }
 if(rows.length===3){
  if(tail===' DURING FINAL WIPE PROCEDURE'&&rows[1]==='IS A CRITICAL STEP TO EFFECTIVELY REMOVING PARTICLE DEFECTS'&&rows[2]==='FROM THE LAM 9400')return [lead,critical+'下列設備粒子缺陷的關鍵步驟：','LAM 9400。'];
  if(tail===''&&rows[1]==='DURING FINAL WIPE PORTION OF'&&rows[2]==='PROCEDURE IS A CRITICAL STEP TO EFFECTIVELY REMOVING PARTICLE DEFECTS FROM LAM 9600 METAL ETCH')return ['使用 '+mat+'，','進行最終擦拭','程序，'+critical+' LAM 9600 金屬蝕刻設備的'+end];
 }
 if(rows.length===4&&tail===''&&rows[1]==='DURING FINAL WIPE PORTION OF PROCEDURE'&&rows[2]==='IS A CRITICAL STEP TO EFFECTIVELY REMOVE PARTICLE DEFECTS FROM THE LAM'&&rows[3]==='2300 METAL ETCH CHAMBER')return ['使用 '+mat+'，','進行最終擦拭程序，',critical+' LAM','2300 金屬蝕刻 Chamber 的'+end];
 return null;
}
export function readPublisherFinalWipeRelation(t,ctx,{dependentOnly=false}={}){
 if(!ctx)return null;
 const product=t.match(/^The use of the (UltraSOLV® HT4536DS-10) diamond-based, slitted (ScrubPAD) allows for a much more thorough and faster clean of the chamber as compared with (ScotchBrite®)\.$/u);
 if(!dependentOnly&&product&&ctx.next==='Procedure:')return '與 '+product[3]+' 相比，使用 '+product[1]+' 開槽式鑽石研磨墊（'+product[2]+'）能更徹底且快速地清潔 Chamber。';
 const nearby=ctx.near??[],matches=[];for(let start=0;start<nearby.length;start++){
  if(!note.test(nearby[start]))continue;
  for(let length=1;length<=4;length++){
   const rows=nearby.slice(start+1,start+1+length);if(rows.length!==length)continue;
   const next=nearby[start+1+length]??'',comparative=length===2&&rows[0].startsWith('IN ORDER TO HELP WITH AN EFFECTIVE TOOL RECOVERY,')&&/^Fig [1-9][0-9]*(?:, [1-9][0-9]*)* & [1-9][0-9]*: Continuing SCRUB – WIPE – RINSE procedure on remaining [A-Za-z ]+ Chamber parts$/u.test(next);
   if(!boundary.test(next)&&!comparative)continue;
   const localized=dependentOnly?dependentFinalWipePair(rows):group(rows);if(!localized)continue;
   const index=rows.indexOf(t);if(index>=0&&rows.lastIndexOf(t)===index)matches.push(localized[index]);
  }
 }
 return matches.length===1?matches[0]:null;
}
