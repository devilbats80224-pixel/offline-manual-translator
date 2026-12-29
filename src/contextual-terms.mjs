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
   const optical=/\b(?:lithograph(?:y|ic)|exposure (?:dose|field|tool|system)|reticle|CIC\s+controller|mask holder|mask vacuum|mask clamp|photoresist|mask aligners?)\b/iu.test(source)||/\b(?:inspect|check|align)\s+(?:the\s+)?mask\s+before\s+exposure[.!]?\s*$/iu.test(source);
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
];

function sense(rule,source){
 const hits=[...source.matchAll(rule.match)];
 if(hits.length!==1)return null;
 const clauses=source.split(/(?<=[.!?;])\s+|[\r\n]+/u);
 return rule.decide(clauses.find(x=>[...x.matchAll(rule.match)].length===1)??source);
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
 if(mask==='光罩'&&/口罩|面罩/u.test(candidate)||mask==='口罩'&&/光罩/u.test(candidate)||mask==='遮蔽'&&/光罩|光掩模|口罩|面罩/u.test(candidate))out.push('wrong-mask-domain');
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
