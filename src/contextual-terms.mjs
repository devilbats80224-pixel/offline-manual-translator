// Treat a document profile as a starting glossary, not proof of a word's meaning.
// Only add a short ambiguous term when this source span supplies evidence.
const rules=[
 {term:'mask',
  match:/\bmask\b/giu,
  decide:source=>{
   const protective=/\b(?:wear|don|put on|wearing)\s+(?:(?:your|a|the)\s+)?mask\b|\b(?:surgical mask|protective mask|respiratory protection|face covering)\b/iu.test(source);
   const optical=/\b(?:lithograph(?:y|ic)|exposure|reticle|CIC\s+controller|mask holder|mask vacuum|mask clamp|photoresist|mask aligner)\b/iu.test(source);
   const other=/\b(?:etch mask|hard mask|bit mask|layer mask|image mask|solder mask|shadow mask)\b/iu.test(source);
   const directOptical=/\b(?:load(?:ing)?|align(?:ing)?|mount(?:ing)?)\s+(?:(?:your|a|the)\s+)?mask\b/iu.test(source);
   if(other||(protective&&optical&&directOptical))return null;
   // Direct PPE action can accompany a mere location (“exposure room”).
   if(protective)return '口罩';
   return optical?'光罩':null;
  }},
 {term:'stylus',match:/\bstylus\b/giu,
  decide:source=>{
   const touch=/\b(?:touch\s*screen|digital pen|tablet)\b/iu.test(source);
   const measurement=/\b(?:profilometer|profilometry|stylus force|stylus tip radius|(?:stylus|the stylus) will lower and the scan will begin|stylus scans?(?: the)? (?:wafer|surface|sample)|scan(?:s|ning)?(?: the)? (?:wafer|surface|sample))\b/iu.test(source);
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
 if(mask==='光罩'&&/口罩|面罩/u.test(candidate)||mask==='口罩'&&/光罩/u.test(candidate))out.push('wrong-mask-domain');
 if(!mask&&[...source.matchAll(rules[0].match)].length===1&&/光罩|口罩|面罩/u.test(candidate)
    &&!/\b(?:photomask|reticle|respirator|face shield|hard mask|etch mask|bit mask|layer mask|image mask|solder mask|shadow mask)\b/iu.test(source))
   out.push('mask-sense-unconfirmed');
 const stylus=sense(rules[1],source);
 if(stylus==='觸針'&&/筆/u.test(candidate)&&!/觸針|探針/u.test(candidate))
   out.push('stylus-not-pen');
 if(stylus==='觸控筆'&&/觸針|探針/u.test(candidate))out.push('stylus-not-probe');
 return out;
}
