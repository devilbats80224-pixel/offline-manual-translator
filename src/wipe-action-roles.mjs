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
  render:([freshness,brand])=>(freshness.toLowerCase()==='fresh'?'用沾透 IPA 的全新 ':'用剛沾透 IPA 的 ')+brand+' 高纖無塵布擦拭上方反射板。'},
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


// Complete native prose may regroup a run-in recommendation and its
// following condition when the printed Celsius mark is recovered. Match
// both independent whole meanings and their actual adjacency, not an old
// physical line count, edition, or saved target.
const pairedChamberPad=/^The (?:tech|technician) should mix and match the (UltraSOLV[®™]?) (HT[0-9]{3,5}[A-Z0-9-]{0,16}) Diamond[- ]based (ScrubPAD[®™]?) with an (UltraSOLV[®™]?) (HT[0-9]{3,5}[A-Z0-9-]{0,16}) (SIC)-based, slitted (ScrubPAD[®™]?) to clean the lid, lip and walls of the chamber[.]$/iu;
const pairedChamberWipe=/^(?:Since|Because) the chamber is (normally|typically) cleaned at (\d{1,4}(?:\.\d+)?)\s*°C, then it is (?:best|recommended) to immediately wipe the (?:recently|just) scrubbed areas with the back of (?:the )?(ScrubPAD[®™]?) or an (UltraSOLV[®™]?) (HT[0-9]{3,5}[A-Z0-9-]{0,16}) Wiper, (?:as to|so as to|to) prevent re-adhesion to the chamber[.]$/iu;
export function resolveCompleteChamberWipePair(source,pageLines,terms){
 if(typeof source!=='string'||!Array.isArray(pageLines)||!(terms instanceof Map)||source!==source.trim())return null;
 const ids=pageLines.flatMap((x,i)=>x===source?[i]:[]);if(ids.length!==1)return null;
 const i=ids[0],pad=pairedChamberPad.exec(source),wipe=pairedChamberWipe.exec(source);
 const first=pad??(typeof pageLines[i-1]==='string'?pairedChamberPad.exec(pageLines[i-1]):null),second=wipe??(typeof pageLines[i+1]==='string'?pairedChamberWipe.exec(pageLines[i+1]):null);
 if(!first||!second||(!pad&&!wipe)||first[2]===first[5]||
    pageLines.filter(x=>x===first[0]).length!==1||pageLines.filter(x=>x===second[0]).length!==1)return null;
 const whole=first[0]+' '+second[0];
 const relevant=key=>typeof key==='string'&&key.length>0&&whole.toLowerCase().includes(key.toLowerCase());
 // Explicit current overrides or conflict markers take the ordinary
 // current translation route; they never silently acquire this reading.
 if(['userKeys','conflicts'].some(k=>terms[k] instanceof Set&&[...terms[k]].some(relevant))||
  [['chamber','腔室'],['scrubpad','清潔研磨墊'],['diamond scrubpad','鑽石研磨墊'],['ultrasolv wiper','無塵泡棉擦拭片']]
   .some(([key,value])=>terms.has(key)&&terms.get(key)!==value))return null;
 const text=pad?'技術人員應搭配使用 '+first[1]+' '+first[2]+' 鑽石研磨墊（'+first[3]+'）與 '+first[4]+' '+first[5]+' 碳化矽（'+first[6]+'）開槽研磨墊（'+first[7]+'），清潔腔室的蓋、唇緣及壁面。':
  '由於腔室通常在 '+second[2]+'°C 下清潔，因此建議立即使用 '+second[3]+' 研磨墊的背面或 '+second[4]+' '+second[5]+' 無塵泡棉擦拭片，擦拭剛刷洗過的區域，以防止殘留物重新附著於腔室。';
 return {text,relations:[pad?'wet-clean.complete-pad-pair':'wet-clean.complete-temperature-wipe']};
}
