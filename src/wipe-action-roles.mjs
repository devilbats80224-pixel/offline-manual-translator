// Reviewed combinations of an action, its targets/material and its qualifiers.
// Recognize only complete positive source shapes plus corroborating context.
const finalContext=text=>/\b(?:vacuum|degas|process|transfer) chamber\b/iu.test(text)&&
 /\bfinal wipe\b/iu.test(text)&&/\bIPA[ -]saturated MiraWIPE[®™]?\b/iu.test(text);
const wetContext=text=>/\b(?:CVD|vacuum|process) chamber\b/iu.test(text)&&/\bwet clean\b/iu.test(text);
const wetPrefix=text=>/\b(?:scrubpad|scrubbing)\b[^.]{0,140}\bclean\b[^.]{0,140}\bchamber\b/iu.test(text)&&
 /\b(?:since|because) the chamber is (?:normally|typically) cleaned at\b/iu.test(text);

const relations=[
 {id:'final-wipe.all-targets',context:finalContext,ordered:1,
  forms:[/^(?:Make sure to|Ensure you|Be sure to) wipe all pump ports, slit valves(?:,)? and o[- ]ring surfaces[.]?$/iu,
         /^(?:Make sure to|Ensure you|Be sure to) wipe every pump port, slit valve(?:,)? and o[- ]ring surface[.]?$/iu],
  render:()=> '務必擦拭所有泵浦孔、狹縫閥和 O 型環表面。'},
 {id:'final-wipe.fresh-ipa-reflector',context:finalContext,ordered:2,
  forms:[/^Wipe the (?:top|upper) reflector plate with a (fresh|freshly) IPA[- ]saturated (MiraWIPE[®™]?)[.]?$/iu,
         /^Use a (fresh|freshly) IPA[- ]saturated (MiraWIPE[®™]?) to wipe the (?:top|upper) reflector plate[.]?$/iu],
  // The adjective qualifies a fresh cloth; the adverb qualifies when
  // it was saturated. Neither means a fresh batch of the liquid itself.
  render:([freshness,brand])=>(freshness.toLowerCase()==='fresh'?'用以 IPA 浸透的全新 ':'用剛以 IPA 浸透的 ')+brand+' 高纖無塵布擦拭上方反射板。'},
 {id:'wet-clean.post-scrub-recommended-wipe',context:wetContext,prior:wetPrefix,
  forms:[/^then it is (?:best|recommended) to immediately wipe the (?:recently|just) scrubbed areas with the back of (?:the )?(ScrubPAD[®™]?) or an (UltraSOLV[®™]? HT4790) Wiper, (?:as to|so as to|to) prevent re-adhesion to the chamber\.$/iu,
         /^then it is (?:best|recommended) to wipe the (?:recently|just) scrubbed areas immediately with the back of (?:the )?(ScrubPAD[®™]?) or an (UltraSOLV[®™]? HT4790) Wiper, (?:as to|so as to|to) prevent re-adhesion to the chamber\.$/iu],
  render:([pad,wiper])=>'因此建議立即用 '+pad+' 的背面或 '+wiper+' 擦拭片，擦拭剛刷洗過的區域，以免殘留物重新附著在 Chamber 上。'}
];
export function resolveWipeActionRelationship(source,pageLines){
 if(typeof source!=='string'||!Array.isArray(pageLines)||!/\bwipe\b/iu.test(source))return null;
 const body=source.trim(),evidence=pageLines.filter(v=>typeof v==='string'&&v.trim()!==body).join(' ');
 const match=(text,ordered)=>{
  const line=text.match(/^(?:(\d{1,2}[.)])\s*)?(.+)$/u);
  if(!line)return null;
  for(const relation of relations){
   if((ordered!==undefined&&relation.ordered!==ordered)||!relation.context(evidence))continue;
   if(relation.prior){
    const occurrences=pageLines.flatMap((v,i)=>v===source?[i]:[]);
    if(line[1]||occurrences.length!==1||occurrences[0]<1||
       !relation.prior(pageLines.slice(Math.max(occurrences[0]-4,0),occurrences[0]).join(' ')))continue;
   }
   for(const re of relation.forms){const result=re.exec(line[2]);
    if(result)return {id:relation.id,text:(line[1]?line[1]+' ':'')+relation.render(result.slice(1))};}
  }
  return null;
 };
 const direct=match(body);
 if(direct)return {text:direct.text,relations:[direct.id]};
 // Match two adjacent source steps only in their printed order. Do not
 // split, recombine or re-number an arbitrary list based on a shared noun.
 const grouped=body.match(/^(\d{1,2}[.)])\s+(.+?)\s+(\d{1,2}[.)])\s+(.+)$/u);
 if(!grouped||parseInt(grouped[3],10)!==parseInt(grouped[1],10)+1)return null;
 const first=match(grouped[1]+' '+grouped[2],1),second=match(grouped[3]+' '+grouped[4],2);
 return first&&second?{text:first.text+' '+second.text,relations:[first.id,second.id]}:null;
}
export function verifiedFinalWipeAction(source,pageLines){
 const result=resolveWipeActionRelationship(source,pageLines);
 return result?.relations[0].startsWith('final-wipe.')?result.text:null;
}
