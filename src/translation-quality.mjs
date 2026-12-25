import {unrelatedDomainSenseIssues} from './domain-source-sense.mjs';
import {acceptsApprovedBrandText,approvedBrandTerm} from './approved-consumable-brands.mjs';
import {numberUnitConflict,printedMeasurementConflict,stripCompoundExponents,transferRoleConflict,readExactSampleRemovalInterlock} from './operation-bindings.mjs';
import {checkControlSettings} from './control-settings.mjs';
import {contextualIssues} from './contextual-terms.mjs';
// These narrow checks catch known errors, not general translation correctness.
const figureTokens=x=>[...stripCompoundExponents(x).normalize('NFKC').replace(/(\d),(?=\d{3}(?:\D|$))/gu,'$1')
 // This printed SOP omits the separator after a multi-component step.
 // Restore a boundary for comparison only; the digits themselves stay exact.
 .replace(/^(\d+(?:\.\d+){2,})(?=On the bottom (?:left|right) of the screen|Remove wafer and repeat for other wafers)/u,'$1 ')
 .replace(/^Step(?=\d+:$)/u,'Step ')

 .replace(/(?<![A-Za-z0-9])(\d+)(?:st|nd|rd|th)(?=\s+generation\b|\s+代(?:加熱器|產品|機型|設備)|\s*(?:and|&)\s*\d+(?:st|nd|rd|th)\s+generation\b)/giu,'$1')
 .replace(/(?<![A-Za-z0-9])(\d+(?:\.\d+)?)(?=(?:nm|mm|cm|µm|um|bar|kPa|MPa|sccm|W|kV|V|mA|Hz)\b)/gu,'$1 ')
 .matchAll(/(?<![A-Za-z0-9])[-+−]?(?:\d+(?:\.\d+)?|\.\d+)(?:[Ee][-+−]?\d+)?(?![A-Za-z0-9])/gu)]
 .map(v=>v[0].toLowerCase().replace('−','-'));
const figures=x=>figureTokens(x).sort().join('|');
// The seven independently checked printed contents rows are exact source
// identities. A long leader alone is not role evidence. Keep the ordinary
// checker for every other source (including a visually similar heading).
const reviewedContentsSources=new Map([
 [135,'aa0fac380f0b9dad9ec252cfd647b7b74e73977ee4d2cd9e8b5b2f685e69516b'],
 [147,'7b1f61e49f0aef36d1c3c26985498804f905f62d7efd0b14004035cce69b0aba'],
 [160,'4ced1d16b467eb2f653f95b0b0e2f3cc35f869d29a4cdb857521cbb418e8d3ad'],
 [161,'cb9e0bf2e2d2632af4aef3c04863b1adf92ee085831ed5c647444fd748416ab7'],
 [164,'05dd7c4ee0841f7b67bef1bac924f19d2fd77cc31f2c7cd7452e3f92da993185'],
 [159,'ac69b5fb90a954bdba9f2af8ba728439a40832285d30c3f6f035072a74a3ae0a'],
 [163,'b71d6a59f4486cfdb8a06ce2d18f0050f4f294e58982d019576028187a7c6e1a']
]);
// The quality screen is synchronous in every runtime. Compute the standard
// SHA-256 only for a short ASCII identity candidate after its length/leader
// prefilter; no new dependency, asynchronous authority, or exported oracle.
function shortAsciiSHA256(text){
 if(typeof text!=='string'||text.length>256||/[^\x00-\x7f]/u.test(text))return null;
 const k=[
  0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
  0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
  0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
  0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
  0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
  0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
  0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
  0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2
 ];
 const h=new Uint32Array([0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19]),
  bytes=new Uint8Array(Math.ceil((text.length+9)/64)*64),view=new DataView(bytes.buffer),w=new Uint32Array(64),
  rot=(x,n)=>(x>>>n)|(x<<(32-n));
 for(let i=0;i<text.length;i++)bytes[i]=text.charCodeAt(i);
 bytes[text.length]=0x80;view.setUint32(bytes.length-4,text.length*8);
 for(let p=0;p<bytes.length;p+=64){
  for(let i=0;i<16;i++)w[i]=view.getUint32(p+4*i);
  for(let i=16;i<64;i++){const a=w[i-15],b=w[i-2];w[i]=(w[i-16]+(rot(a,7)^rot(a,18)^(a>>>3))+w[i-7]+(rot(b,17)^rot(b,19)^(b>>>10)))>>>0;}
  let [a,b,c,d,e,f,g,z]=h;
  for(let i=0;i<64;i++){
   const t1=(z+(rot(e,6)^rot(e,11)^rot(e,25))+((e&f)^(~e&g))+k[i]+w[i])>>>0,
    t2=((rot(a,2)^rot(a,13)^rot(a,22))+((a&b)^(a&c)^(b&c)))>>>0;
   z=g;g=f;f=e;e=(d+t1)>>>0;d=c;c=b;b=a;a=(t1+t2)>>>0;
  }
  [a,b,c,d,e,f,g,z].forEach((v,i)=>{h[i]=(h[i]+v)>>>0;});
 }
 return Array.from(h,v=>v.toString(16).padStart(8,'0')).join('');
}
function reviewedContentsNumbers(source,target){
 const expected=reviewedContentsSources.get(source.length);
 if(!expected||!/(?:\.){24,}\s*\d{1,5}\s*$/u.test(source)||shortAsciiSHA256(source)!==expected)return null;
 const leader=/\.{24,}\s*(\d{1,5})\s*$/u,match=source.match(leader);
 // The source page reference must remain a terminal integer, not a decimal,
 // heading number or reordered number. Preserve all preceding numeric tokens
 // in their original order as well. Let ordinary unit/measurement checks run.
 if(!/\p{Script=Han}/u.test(target)||/[\r\n]/u.test(target))return false;
 const normalizedTarget=target.normalize('NFKC'),targetLeader=normalizedTarget.match(leader),
  terminal=targetLeader??normalizedTarget.match(/(?<![\d.])(\d{1,5})\s*$/u);
 if(!terminal||terminal[1]!==match[1])return false;
 // A separated sign is still a sign, not part of an unsigned page reference.
 // The explicitly matched dotted-leader branch is separate from this guard.
 if(!targetLeader){
  const preceding=normalizedTarget.slice(0,terminal.index),last=Array.from(preceding).at(-1);
  if(!last||!/[\s\p{Script=Han},;:!?\)\]，；：！？）】》、]/u.test(last)||
     /[\p{Pd}\p{Sm}]\s*$/u.test(preceding))return false;
 }
 return JSON.stringify(figureTokens(source.slice(0,match.index)))===JSON.stringify(figureTokens(normalizedTarget.slice(0,terminal.index)));
}
export const maintenancePM=(source,fromPage=false)=>/\bPM\b/u.test(source)&&!/\b(?:prime minister|project manager|product manager)\b/iu.test(source)
 &&(fromPage||/\b(?:chambers?|heater|tools?|equipment|grooves?|clean(?:s|ed|ing)?|wipers?|process debris|scheduled service|insulation)\b/iu.test(source));
export const maintenanceContext=lines=>lines.some(x=>/\b(?:PM|preventive maintenance)\s+(?:procedure|technique|checklist|schedule)\b/iu.test(x))
 &&lines.some(x=>/\b(?:chamber|pump|heater|module|equipment|grinder|tool|filter)\b/iu.test(x));
export function translationIssues(source,candidate,fromPage=false){
 if(typeof candidate!=='string'||!candidate.trim()||candidate.trim()===source.trim())return [];
 const out=unrelatedDomainSenseIssues(source,candidate);
 if(/\bVAT valves?\b/iu.test(source)&&!/\b(?:value[- ]added|tax(?:es|able|ation)?|invoice|taxpayer)\b/iu.test(source)&&/(?:增值|加值稅|附加價值稅|加值型營業稅)/u.test(candidate))out.push('vat-valve-financial-sense');
 // “It is common/important …” is a dummy subject, even in an all-caps manual.
 if(/\bit\s+is\s+(?:common|important|necessary|recommended|advisable|possible)\b/iu.test(source)
    &&!/\b(?:information technology|IT department|IT system|IT support)\b/iu.test(source)
    &&/(?:資訊|信息)(?:科技|技術)/u.test(candidate))out.push('dummy-it-expanded');
 // Limit this check to an imperative, and ignore an opposite verb explicitly present
 // elsewhere in the source. Do not confuse a load lock (a part) with the action.
 const command=source.trim().match(/^(?:(?:step\s+)?\d+[a-z]?[.():\s]+)?(?:please\s+)?(unload|load)\s+(?:the|a|an)\s+/iu)?.[1]?.toLowerCase();
 if(command==='load'&&!/\bunload\b/iu.test(source)&&/卸載|卸下/u.test(candidate))out.push('load-unload-reversal');
 if(command==='unload'&&!/\bload\b(?!\s+lock\b)/iu.test(source)
    &&/裝載|裝入/u.test(candidate.replace(/(?:裝載)?鎖定腔[^）]*[）]/gu,'鎖定腔').replace(/裝載鎖定腔|裝載鎖/g,'鎖定腔'))
    &&!/卸載|卸下/u.test(candidate))out.push('load-unload-reversal');
 out.push(...contextualIssues(source,candidate));
 if(checkControlSettings(source,candidate))out.push('control-value-mismatch');
 const cleanerTo=/\bapply\s+(?:(?:the|some)\s+)?(?:cleaner|cleaning solution|IPA|DI water|solvent)\s+(?:to|onto)\s+(?:(?:the|a)\s+)?(?:cloth|wiper|swab|pad|sponge)\b/iu;
 if(cleanerTo.test(source)&&/(?:把|將)\s*(?:擦拭布|布|棉棒|研磨墊|海綿)(?:（[^）]+）)?\s*(?:塗|沾|抹|敷)\s*(?:在|到|於|上)\s*(?:清潔劑|清洗液|異丙醇|去離子水|溶劑)/u.test(candidate))
   out.push('apply-role-reversal');
 if(/\bDI\s+water\b/iu.test(source)&&!/(?:去離子水|脫離子水|\bDI\s+water\b)/iu.test(candidate))out.push('missing-di-water');
 if(/\b(?:tool|equipment) recovery\b/iu.test(source)&&/(?:工具|設備)\s*回收/u.test(candidate))out.push('tool-recovery-meaning');
 if(/\bPVD\b/iu.test(source)&&!/\bPVC\b|polyvinyl\s+chloride/iu.test(source)&&/\bPVC\b|聚氯乙[烯稀]/iu.test(candidate))out.push('pvd-pvc-confusion');
 if(/\bonly\s+after\b/iu.test(source)&&/(?:前|之前)\s*(?:即可|就可|就能|便可|即可先)/u.test(candidate))out.push('order-reversal');
 if(/\b(?:unless|until|only after|provided that)\b/iu.test(source)
    &&!/(?:前|後|以後|以前|除非|直到|直至|待|等到|必須在|須在|才|條件|方可|為止|一旦)/u.test(candidate))out.push('missing-condition');
 // Detect a full English clause left around translated terms. Abbreviations,
 // names/part numbers and original glossary parentheses do not count.
 const plain=candidate.replace(/（[^）]{1,110}）|\([^)]{1,110}\)/gu,' · ')
   .replace(/(?:https?:\/\/|www\.)\S+/giu,' · ');
 const common=/^(?:the|a|an|with|and|before|after|of|when|then|not|in|it|that|into|to|is|must|should|until|shall|from|on|if|only)$/iu;
 const fromSource=new Set((source.match(/[a-z]+/giu)??[]).map(x=>x.toLowerCase()));
 if(Array.from(plain.matchAll(/\b(?:[a-z]+[ \t]+){3,}[a-z]+\b/giu)).some(([span])=>{
   const words=span.toLowerCase().split(/[ \t]+/u);
   return words.filter(x=>common.test(x)).length>=2&&words.filter(w=>fromSource.has(w)).length>=Math.min(4,words.length);
 }))out.push('english-clause-left');
 // Bilingual nouns can split the remaining English into short pieces. Strip
 // only the gloss parentheses; a name or identifier is never a grammar word.
 if(fromPage&&!out.includes('english-clause-left')&&/\p{Script=Han}/u.test(candidate)){
   const words=(plain.match(/[A-Za-z]+/gu)??[]).map(x=>x.toLowerCase());
   const taskVerbs=/^(?:allow|apply|attach|bring|clean|close|continue|do|ensure|inspect|install|load|place|remove|rinse|scrub|unload|use|wipe)$/u;
   const linked=words.filter(w=>fromSource.has(w));
   if(linked.length>=5&&linked.filter(w=>common.test(w)).length>=2&&linked.some(w=>taskVerbs.test(w))){
     out.push('english-clause-left');
   }
 }

 if(/\b(?:do\s+not|never|must\s+not|shall\s+not)\b/iu.test(source)&&readExactSampleRemovalInterlock(source)!==candidate&&!/不|勿|禁止|嚴禁|切忌|(?<![A-Za-z])never\b|\bdo\s+not\b/iu.test(candidate))out.push('missing-prohibition');
 // A source trademark is an identifier even if it was not in the selected glossary.
 const trademarks=new Map();
 const approvedBrandMatch=acceptsApprovedBrandText(source,candidate);
 for(const m of source.matchAll(/([A-Za-z][A-Za-z0-9-]{1,})[®™℠]/gu)){
   if(approvedBrandMatch&&approvedBrandTerm(m[0]))continue;
   const id=m[1].toLowerCase();
   trademarks.set(id,(trademarks.get(id)??0)+1);
 }
 for(const [id,count] of trademarks){
   // This capture alphabet is ASCII letters, digits and literal hyphens.
   // A hyphen outside a character class cannot be identity-escaped with /u.
   const literalId=new RegExp('(?<![A-Za-z0-9-])'+id+'(?![A-Za-z0-9-])','giu');
   if([...candidate.matchAll(literalId)].length<count){
     out.push('changed-trademark');break;
   }
 }
 if(/\b(?:dampen|dampened|damping)\b/iu.test(source)&&/降壓|減壓|減振|抑振/u.test(candidate)
    &&!/\b(?:pressure|vibration)\b/iu.test(source)&&/\b(?:water|solvent|IPA|cloth|sponge|wiper|pad|cleaning fluid)\b/iu.test(source))out.push('wetting-as-pressure');
 if(maintenancePM(source,fromPage)&&/(?:首相|總理|專案經理)/u.test(candidate))out.push('maintenance-abbreviation-wrong-domain');
 if(transferRoleConflict(source,candidate))out.push('transfer-role-reversal');
 const contentsNumbers=reviewedContentsNumbers(source,candidate);
 if(contentsNumbers===false||contentsNumbers===null&&figures(source)!==figures(candidate))out.push('number-mismatch');
 else {
   if(numberUnitConflict(source,candidate))out.push('number-unit-binding');
   if(printedMeasurementConflict(source,candidate))out.push('printed-measurement-changed');
 }
 return out;
}
