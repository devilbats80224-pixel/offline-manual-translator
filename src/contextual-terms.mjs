// Treat a document profile as a starting glossary, not proof of a word's meaning.
// Only add a short ambiguous term when this source span supplies evidence.
const rules=[
 {term:'mask',
  match:/\bmask\b/giu,
  decide:source=>{
   const appliedMask=/^\s*(?:(?:\d+\.)+\d*\s+)?(?:(?:carefully|temporarily|fully)\s+)?mask\s+(?:(?:all|any|the|these|those)\s+)?(?:(?:exposed|adjacent|remaining|uncoated)\s+)?(?:areas?|surfaces?|parts?|connectors?|openings?)\b/iu.test(source)
      &&/\b(?:coat(?:ed|ing)?|paint(?:ed|ing)?|spray(?:ed|ing)?|overspray|adhesive|primer|solvent)\b/iu.test(source);
   if(appliedMask)return '遮蔽';
   const protective=/\b(?:wear|don|put on|wearing)\s+(?:(?:your|a|the)\s+)?mask\b|\b(?:surgical mask|protective mask|respiratory protection|face covering)\b/iu.test(source);
   const optical=/\b(?:lithograph(?:y|ic)|exposure (?:dose|field|tool|system)|reticle|CIC\s+controller|mask holder|mask vacuum|mask clamp|photoresist|mask aligners?)\b/iu.test(source)||/\b(?:inspect|check|align)\s+(?:the\s+)?mask\s+before\s+exposure[.!]?\s*$/iu.test(source)||/\bmask\b[^.;!?]{0,80}\b(?:wafer|held in place by (?:the )?vacuum|held by vacuum|held down by vacuum|chrome side)\b|\bwafer\b[^.;!?]{0,70}\b(?:contact with|align(?:ed)? (?:to|with))\s+(?:the\s+)?mask\b/iu.test(source);
   // In an optical alignment clause, CAD data for each mask layer plus
   // actual alignment marks is positive lithography evidence, not PPE.
   const opticalLayer=/\bCAD data\b/iu.test(source)&&/\b(?:each|the) mask layer\b/iu.test(source)&&/\b(?:marks?|alignment)\b/iu.test(source)&&!/\b(?:image|bit|hard|etch|layer|solder|shadow) mask\b/iu.test(source);
   const opticalManufacture=/\bmask (?:making|writer)\b/iu.test(source)&&(/\b(?:GDS(?:II)?|DFAS|lens reduction|stepper|reticle)\b/iu.test(source)||/\bFrame data at (?:the )?mask writer\b/iu.test(source));
   const other=/\b(?:etch mask|hard mask|bit mask|layer mask|image mask|solder mask|shadow mask)\b/iu.test(source);
   const directOptical=/\b(?:load(?:ing)?|align(?:ing)?|mount(?:ing)?)\s+(?:(?:your|a|the)\s+)?mask\b/iu.test(source);
   if(other||(protective&&(optical||opticalManufacture||opticalLayer)&&directOptical))return null;
   // Direct PPE action can accompany a mere location (“exposure room”).
   if(protective)return '口罩';
   return optical||opticalManufacture||opticalLayer?'光罩':null;
  }},
 {term:'stylus',match:/\bstylus\b/giu,
  decide:source=>{
   const touch=/\b(?:touch\s*screen|digital pen|tablet)\b/iu.test(source);
   const measurement=/\b(?:profilometer|profilometry|stylus force|stylus tip radius|stylus will lower\s*[,，]?\s+and the scan will begin|stylus scans?(?: the)? (?:wafer|surface|sample)|scan(?:s|ning)?(?: the)? (?:wafer|surface|sample))\b/iu.test(source);
   // A short XY label can survive figure extraction with “Position” on a separate line.
   // Explicit touchscreen context outranks this label-only hint, not other measurement evidence.
   const xyLabel=/^\s*(?:cursor\s+)?stylus\s+xy(?:[\s-]+position)?[.:]?\s*$/iu.test(source);
   if(!touch&&xyLabel)return '觸針';
   if(touch===measurement)return null;
   return touch?'觸控筆':'觸針';
  }},
 // Exact source-bearing controls, never substitute a different device/action.
 {term:'leaf spring',match:/\bleaf spring\b/giu,decide:s=>/\b(?:mask holder|mask clamp|mask edge|reticle clamp)\b/iu.test(s)?'彈片':null},
 {term:'enter key',match:/\benter key\b/giu,decide:s=>{const m=s.match(/\b(?:press(?:ing)?|hit(?:ting)?|tap(?:ping)?)\s+(?:the\s+)?(enter) key\b/iu);return m?m[1]+' 鍵':null;}},
 {term:'enter',match:/\benter\b/giu,decide:s=>{const m=s.match(/\b(?:press(?:ing)?|hit(?:ting)?|tap(?:ping)?)\s+(?:the\s+)?(enter)\b(?!\s+key\b)/iu);return m?m[1]+' 鍵':null;}},
 {term:'lamp test',match:/\blamp test\b/giu,decide:s=>{const m=s.match(/\b(?:press|click|select|push)\s+(?:the\s+)?["“]?((?:lamp test))["”]?\b/iu);return m&&/\b(?:power|lamp|CH1|CIC)\b/iu.test(s)?'光源測試（'+m[1]+'）':null;}},
 {term:'switch mask vacuum on',match:/\bswitch mask vacuum on\b/giu,decide:()=> '開啟光罩真空吸附'},
 {term:'switch mask vacuum off',match:/\bswitch mask vacuum off\b/giu,decide:()=> '關閉光罩真空吸附'},
 {term:'turn on mask vacuum',match:/\bturn on mask vacuum\b/giu,decide:()=> '開啟光罩真空吸附'},
 {term:'turn off mask vacuum',match:/\bturn off mask vacuum\b/giu,decide:()=> '關閉光罩真空吸附'},
 {term:'between pins',match:/\bbetween pins\b/giu,decide:s=>/\b(?:mask holder|reticle holder|mask clamp)\b/iu.test(s)?'在定位銷之間':null},
 {term:'chrome side up',match:/\bchrome side up\b/giu,decide:s=>/\b(?:mask|reticle)\b/iu.test(s)?'鉻面朝上':null},
 {term:'chrome side down',match:/\bchrome side down\b/giu,decide:s=>/\b(?:mask|reticle)\b/iu.test(s)?'鉻面朝下':null},
 {term:'contact light',match:/\bcontact light\b/giu,decide:s=>/\b(?:illuminate|lights? up|on|off|indicator)\b/iu.test(s)?'接觸指示燈':null},
 {term:'mask detected light',match:/\bmask detected light\b/giu,decide:()=> '光罩偵測指示燈'},
 {term:'turn off the power',match:/\bturn off the power\b/giu,decide:()=> '關閉電源'},
 {term:'turn on the power',match:/\bturn on the power\b/giu,decide:()=> '開啟電源'},
 {term:'held in place by the vacuum',match:/\bheld in place by the vacuum\b/giu,decide:s=>/\b(?:mask|reticle|wafer|holder|workpiece)\b/iu.test(s)?'由真空吸附固定':null},
 {term:'held down by vacuum',match:/\bheld down by vacuum\b/giu,decide:s=>/\b(?:mask|reticle|wafer|holder|workpiece)\b/iu.test(s)?'由真空吸附固定':null},
 {term:'turn light power supply on',match:/\bturn light power supply on\b/giu,decide:()=> '開啟燈源電源供應器'},
 {term:'held by vacuum',match:/\bheld by vacuum\b/giu,decide:s=>/\b(?:mask|reticle|wafer|holder|workpiece)\b/iu.test(s)?'由真空吸附固定':null},
 {term:'clamped into place',match:/\bclamped into place\b/giu,decide:()=> '夾緊定位'},
 {term:'power reading',match:/\bpower reading\b/giu,decide:s=>/\b(?:lamp|light source|CH1|power supply|meter|reading)\b/iu.test(s)?'功率讀值':null},

];

function sense(rule,source){
 const hits=[...source.matchAll(rule.match)];
 if(!hits.length)return null;
 const clauses=source.split(/(?<=[.!?;])\s+|[\r\n]+/u);
 if(hits.length===1)return rule.decide(clauses.find(x=>[...x.matchAll(rule.match)].length===1)??source);
 const active=clauses.filter(x=>[...x.matchAll(rule.match)].length);
 if(rule.term==='mask'&&active.some(c=>[...c.matchAll(rule.match)].length>1&&/\b(?:wear|don|put on|protective mask|surgical mask)\b/iu.test(c)&&(/\b(?:mask holder|mask vacuum|mask clamp|reticle|photoresist|mask aligners?)\b/iu.test(c)||/\b(?:load|align|mount|insert|place)\s+(?:(?:the|a|your)\s+)?mask\b/iu.test(c))))return null;
 const readings=active.map(c=>rule.decide(c));
 return readings.length&&readings.every(x=>x&&x===readings[0])?readings[0]:null;
}
export function contextualTerms(source,terms){
 let next=terms;
 for(const rule of rules){
   if(![...source.matchAll(rule.match)].length)continue;
   const translation=sense(rule,source);
   if(!translation&&!next.has(rule.term))continue;
   if(next===terms)next=new Map(terms);
   next.delete(rule.term);
   if(translation)next.set(rule.term,translation);
 }
 return next;
}
export function contextualIssues(source,candidate){
 const out=[];
 const mask=sense(rules[0],source);
 const unrelatedShieldMeaning=/\b(?:shield|shroud|cover|screen)\b/iu.test(source);
 if(mask==='光罩'&&(/口罩|面罩/u.test(candidate)||!unrelatedShieldMeaning&&/遮罩|遮光罩/u.test(candidate))||mask==='口罩'&&/光罩/u.test(candidate)||mask==='遮蔽'&&/光罩|光掩模|口罩|面罩/u.test(candidate))out.push('wrong-mask-domain');
 if(!mask&&[...source.matchAll(rules[0].match)].length===1&&/光罩|口罩|面罩/u.test(candidate)
    &&!/\b(?:photomask|reticle|respirator|face shield|hard mask|etch mask|bit mask|layer mask|image mask|solder mask|shadow mask)\b/iu.test(source))
   out.push('mask-sense-unconfirmed');
 const rawWear=/\b(?:wear|don|put on)\s+(?:(?:the|a|your)\s+)?mask\b/iu;
 const rawAlign=/\b(?:align|load|mount)\s+(?:(?:the|a|your)\s+)?mask\b.*\b(?:mask holder|reticle|aligner|photoresist)\b/iu;
 if(rawWear.test(source)&&rawAlign.test(source)
    &&/(?:戴(?:上|好)|配戴|佩戴)\s*(?:光罩|光掩模)|(?:將|把)\s*(?:口罩|面罩)[^，。；、]{0,8}(?:對位|裝載|裝入|安裝)|(?:對位|裝載|裝入|安裝)\s*(?:口罩|面罩)/u.test(candidate))
   out.push('mixed-mask-role-reversal');
 const inputSenses=source.split(/(?<=[.!?;])\s+|[\r\n]+/u).map(part=>sense(rules[1],part));
 if(inputSenses.includes('觸控筆')&&inputSenses.includes('觸針')){
   const reversed=candidate.split(/[。；;!?！？，,]/u).some(part=>{
     const touch=/觸控螢幕|觸控屏|touchscreen/iu.test(part);
     const probe=/輪廓儀|profilometer/iu.test(part);
     return touch!==probe&&(touch?/觸針|探針/u.test(part)&&!/觸控筆/u.test(part):/觸控筆/u.test(part)&&!/觸針|探針/u.test(part));
   });
   if(reversed)out.push('mixed-stylus-role-reversal');
 }
 const stylus=sense(rules[1],source);
 if(stylus==='觸針'&&/筆/u.test(candidate)&&!/觸針|探針/u.test(candidate))
   out.push('stylus-not-pen');
 if(stylus==='觸控筆'&&/觸針|探針/u.test(candidate))out.push('stylus-not-probe');
 return out;
}

// A bare "Load" is ambiguous. Only a matched optical-control panel gives
// permission to name the paired actions; electrical and mechanical load remain untouched.
export function opticalPanelLabel(rows,source){
 const word=source.trim();
 if(!/^(?:load|unload)$/iu.test(word))return null;
 const have=expr=>rows.some(row=>expr.test(row.trim()));
 if(!have(/^(?:title:\s*)?(?:ASML\s+)?(?:stepper|mask aligner)$/iu)||
    !have(/^reticle$/iu)||!have(/^load$/iu)||!have(/^unload$/iu))return null;
 return (/^unload$/iu.test(word)?'卸載':'裝載')+'（'+word+'）';
}
