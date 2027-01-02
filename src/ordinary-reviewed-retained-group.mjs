// Closed source-only adapter for independently reviewed same-page whole
// readings. It supplies ordinary local candidate data, not ink, a native
// owner, memory approval or authority to splice source text. The existing
// local supplement route separately proves current actual native owners.
import {readExactAuthoredTailVariant} from './exact-authored-tail-variant.mjs';
import {captureReviewedAdjacentNativeBoundary} from './public-reconstructed-body-reading.mjs';
import {readOrdinaryArchiveProjectedGroups} from './ordinary-archive-body.mjs';
import {readRetainedSearchablePage} from './retained-searchable-archive.mjs';
import {readPublisherClosedMaintenanceProcedure,readPublisherClosedFigureCaption} from './publisher-equipment-ui-relations.mjs';
import {readAcceptedPageAssociation,readPositiveApprovedSense,acceptedBodyGroupTargetsForPage} from './reviewed-accepted-page-associations.mjs';
import correctedArchive from './retained-local-terminology-corrections.json' with {type:'json'};
import {captureNativeOwnedOrdinaryLineMemberships,readNativeOwnedMultilineLineIndicesAndOwner} from './native-item-ownership.mjs';
import localCatalogue from './public-local-native-group-reading.json' with {type:'json'};
import reconstructed from  './public-reconstructed-body-catalog.json' with {type:'json'};
import reviewed from './reviewed-complete-native-source-groups.json' with {type:'json'};
import packs from './public-draft-result-pack.json' with {type:'json'};
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {captureReviewedReconstructedTermIntent} from './reconstructed-history-reading.mjs';
import {projectRequiredTerminology} from './required-chamber-terminology.mjs';
import {conditionScreen,exactBrandOrder} from './whole-source-operational-screen.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {translationIssues} from './translation-quality.mjs';
import {screenReading} from './upload-coverage.mjs';
import {admitsDomainSentence} from './domain-candidate-admission.mjs';
import {acceptsApprovedEtchText} from './etch-equipment-terms.mjs';
import {acceptsApprovedBrandText} from './approved-consumable-brands.mjs';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
// BODY uses a compact all-resolved shape: absent own unresolved is not
// missing source evidence. Only genuine absence, or a dense boolean array,
// is admissible. Never invoke an accessor or inherit a caller property.
// Later changes to the selected flags or representation revoke the lease.
export function captureCompactBodyUnresolved(body){
 try{
  const lines=Object.getOwnPropertyDescriptor(body,'lines')?.value,n=lines?.length,d=Object.getOwnPropertyDescriptor(body,'unresolved');
  if(!Array.isArray(lines)||!Number.isSafeInteger(n)||(!d&&'unresolved' in body)||d&&(!Object.hasOwn(d,'value')||!Array.isArray(d.value)||d.value.length!==n))return null;
  const flags=d?.value,ownBool=i=>{const q=Object.getOwnPropertyDescriptor(flags,String(i));return q&&Object.hasOwn(q,'value')&&typeof q.value==='boolean'?q.value:undefined;};
  const values=Array.from({length:n},(_,i)=>flags===undefined?false:ownBool(i));if(values.some(v=>typeof v!=='boolean'))return null;
  let valid=true;const current=(selected=[])=>{try{
   if(!valid)return false;
   const now=Object.getOwnPropertyDescriptor(body,'unresolved'),sameShape=!d?now===undefined&&!('unresolved' in body):!!now&&Object.hasOwn(now,'value')&&now.value===flags&&flags.length===n&&['writable','enumerable','configurable'].every(k=>d[k]===now[k]);
   return valid=Object.getOwnPropertyDescriptor(body,'lines')?.value===lines&&lines.length===n&&sameShape&&selected.every(i=>Number.isSafeInteger(i)&&i>=0&&i<n&&(flags===undefined||ownBool(i)===values[i]));
  }catch{return valid=false;}};
  return current()?Object.freeze({at:i=>values[i],copy:()=>values.slice(),current}):null;
 }catch{return null;}
}
// Immutable exact old target and current reviewed whole-source identities,
// only actual missing source groups, never unrelated other reviewed shapes.
const pins=new Map([
 ['d380956cde11929fe27068acd4a6c6e2ea8cb6978955df93071526bcfe3abf7b',['ef9cac4396b87ce1c17626e286967baebbb5a21017b2db1f229dbc42640602e7',['e5ff2319ae17113c3bb77a4905cb15e6da439817476c02d8fef7f624e482ee98','4563be4b55f098cf76a50cf3194642ea19bdd5e6ca63ef846f1b2ec202cab7b0']]],
 ['a8bb4d9f62ebeac2723666e1e275a41b028944700db5c872b4f6dab18b49fa60',['f8148f498552c22b0094ff82716edbcfe7265c997d2af02be5189f006ba73af7',['0d3c517c339adbb035982c8ad8944bfdf8d1b74d9513149ef15cd3c796a8e2f1','3e42ad3771ef478e6a02c78035ee8ef5d0d352146616fee4b73953e1cf1aaf5c']]],
 ['aa5425d98b6058b1709158294050255126f6fe13396b78595e4163e79383a3aa',['48f3b3581ab292ca9b074516439347c4aefdfe3e74a73c753d21eb74602e29ad',['ad858782b49ebe8462f0c2923fcd60bc941fe20f8270a339d40805fc70f57700','69f395bd2151dad8d2021c0219d35a028117673bff49f30db8affb1802a2ab48']]]
]);
// Independently reviewed native whole targets already exist for these
// physical multi-owner clauses. The exact observed fragment vector is
// evidence of incomplete presentation, not a new approved translation.
// A nonempty fragment must not prevent admission of its complete role.
const completeFragmentVectors=new Map([
 ['480a3830f5007fbd29c8f9b9337fbe39586e5fa5afe2a340081e5d0df8725a28',['1012ec09b87f002ff772c73d8ec78056776f8ad9b970c6f9c2431471ac93ab4c',['cd7b25116464ed7e3b82041d6fb43179e7633efeb785214a5f17a7ddb2822cf0','8ba8406a2208e47871e7987b92406df72231bd2016faa4a6a167042c9b570def']]],
 ['4f460464ea3e4eecba78bb64db8f9a89fc201eefbacee754adebe11c31ddc86b',['3f8e35c83be13eb390477c47dfe8f31d80ab30bf18f50c0aec3ea22b4c830c60',['d75d6cf6cb9fbaa1f269b3f0000abc0029bb2c8e1275eea819a5adf717751d12','3aed55ee9d00de3ee11c5ee21eeff2556699293c09014a087ebe66750db75ac2']]],
 ['cd0920620eb2deccec1d24e8ff1f34a9d5bd4c1ef58e7960368b68e174a6753c',['3632f4f437df7871b19f688d12f0abdfb5c7e6f3b265fdfd664d6c360e294d26',['57cb8789ef342b0a00ff06ce1f4b50609708ad4dfe3e4e5077c32747b5fa6297','745308f2354600cf0b340f688111b6de1984fa8f1d14f881fc031b31046d505b']]],

 ['784b87a4f3e86e83453fbd80a22f7aa0dc28dacb1c1e043bbc345f4824659da7',['62daba7b95b1982d858e1763717a3bc1da2abc045929a047010dbab172908399',['82b049f391a8afe3b9a480a07ce6db58c907c6c53fd27e3319bd1050e91f942a','183415e60729c4021e5689b3048c0ee25574e3d5a7c77071c67f311dbd991e1e']]],
 ['91459ad7c848491e878eff879dfeff56bd48b057b976d48ef5faaa76add12e41',['c6fc461c01dc78c29cfbe74729adb91c3a4682ffa7a8865dfe96603425b91ba9',['dfe42e322b1cbd780a4c99d6ff711de3a3c9a55f39e01630d179db1ea3b4ed79','81e20637cc6d6dcb2300db2f65d4d571d95c3161b8f8815818c0bcde750365d0','013a8b7a05b646e0ffef5e76336e22d72919d83a749f524e1d6476a21ab67ef5']]],
 ['d9e47ffce241b31fb4f40c5cbbdf147e49783147864967c574d9f4a58075a0c4',['ce017722fbc54d7d3f632eee5572a1e1e7dc547f0bfa2a48fa0e18c9459c70d5',['f4041f00c79d8f4eb2a76685ea17fa93ce95bf654d14744a3e75b64b36fd1a7a','fd478611f5596478aa94e29280992fd5a856a601584afcbdd371d24930721206']]],
 ['db98199da8c2c3117e3ae156af27980001427025a3bfc19294775dede7a03ce6',['f98107532e7d1d6465d3537cf1b918e2d2f8ae8968637bd760af178b55549cd9',['75c1e5a1bab12caf5657cba676df2ea329d0a2b1f30f37fd7b47b75a4df8589d','b1c27820fec23edbd70cecde2f968ad3f392c5be332a7606c7ea8d9fa75c846f','03839c129b51e66b0e801bb3b5af0710c58fcc5600dbdabb1b8f43857b15ab36']]],
 ['be328782f6eca75621cc8e581e97ac4519f493ac39aeb9f3daa0e3338d225107',['7072113a08291748617c1c60d1395afdaf1a374c320b67938766f2fdaaad4a26',['c3d566b94300e404bbe6566729a91721cad8cd22adf9b1fa41ce509f3b39bc60','10673d39f5dde877d0e2090e3cad4aea155a1c7ba25d8f2ded6f8907094f6dad','5048acdf5c8a20ae3ee2f8ab57739de411cade6d10dcd7aafae6a947c068c97f']]],
 ['66f130587d3f0718fe911dc00bd51555299d68dc99024e263bbb5db447d30863',['3c5ec702beb696ed01510b4a7d8cebaf3d4145d2d88fcff7bfea3834ee63a390',['e6c942d37338c6ec03c5200530ac9d35364b45d7e9d30ea13090e3108f6f86c2','4fe7bbad2daed5350d05ddaec091ae8bbcc7af1979c4c4527b7a3f4ade1589ca']]],
 ['0e7b4a65cf99a8c950a5b26fc94423f3e859e000d87c43cd4ed57ab5d6ce7b28',['6cb77f9b5d3144aef1aa31e1689a3018eb572b0140c9c7e960aeaf9c75991592',['82803a16e7ae535dae1c113ba332887b083e6f2985bc5c6f82710728612b6935','27dab3175499509ad353f089953c2c969b8a04f08b6aeba8a08df998a5e05a3c']]],
 ['6ad1c5df23ae257c3e63f497b1cf43c4e4c290d3fe6a67e2815eb82f7eb459de',['32ef18243095f3fae1677daf260db7ffe015eb740c4dd40f7e0e4783d9739e74',['6087deb56ba33a17dc5ee633844e54ba87469cf2ae48532648d8eb7a2133fc34','30636205e4d45fe42349b2a6f34db4b16ba7ac6b84e1799b4546807c800bed13']]],
 ['3b3e5fc2f14f3b6bb94568e65aa915a53ab7085ae84b6f922ed310ca29aa515d',['5db75e230eb590f70195180f851528e605a6dcb4b3353510b0cbe739aab95887',['fe9fc4618a6b772e06ef9b4a6bcab4e51d3e9d8e9030203e68da394e565eed57','f58abd9e729314273b78db17698815269ae621eb379942c661e9e3a5f0ff4924']]]
]);
// The accepted-only source group is queried only on its exact original
// page; no full-corpus hashing or model work is added to initial load.
const positiveOnlyGroupPages=new Map([['b77de5a6d48c50b209f2e2e325d121d181bf1f6c906e74eb5fbce2162891e7a3:7','91459ad7c848491e878eff879dfeff56bd48b057b976d48ef5faaa76add12e41']]);
const ritPage7='311eb23235d25c57912cfc20ee2da7ae811d9ce074e8abdb2bb16e2fa25973d9:7';
const acceptedOnlyGroupPages=new Map([[ritPage7,[
 '784b87a4f3e86e83453fbd80a22f7aa0dc28dacb1c1e043bbc345f4824659da7','480a3830f5007fbd29c8f9b9337fbe39586e5fa5afe2a340081e5d0df8725a28','4f460464ea3e4eecba78bb64db8f9a89fc201eefbacee754adebe11c31ddc86b','cd0920620eb2deccec1d24e8ff1f34a9d5bd4c1ef58e7960368b68e174a6753c'
]],['d2285e0fd8031c9102a7ea459e99b65864cef64b176aa470b36d1b3aad61e5e3:3',['66f130587d3f0718fe911dc00bd51555299d68dc99024e263bbb5db447d30863']],['c044b568e506cb860df010c9dc283fcc44587e9f0a73510e56ed851748ec69fe:3',['0e7b4a65cf99a8c950a5b26fc94423f3e859e000d87c43cd4ed57ab5d6ce7b28']]]);
// Reuse the existing independently verified terminal page boundary, never
// infer the end of a completed paragraph solely from the last ordinal.
const reviewedTerminalRit=reviewed.pages.find(p=>p.edition+':'+p.page===ritPage7)?.groups.find(g=>g.sourceSHA==='cd0920620eb2deccec1d24e8ff1f34a9d5bd4c1ef58e7960368b68e174a6753c');
// The independently authenticated current outline variant also restores
// printed section numbers on page 8, but its first native owner is identical.
// Rebind the whole neighboring page digest only through that exact variant.
function currentRitTerminalBoundary(pack){
 try{const pin=reviewedTerminalRit?.nextBoundary,old=pack.nativeSkeleton[pin.page-1],now=readExactAuthoredTailVariant(pack,pin.page)?.section,shape=s=>[s.p,s.view.rotation,s.units.map(u=>[u.text,u.orig,u.boxes.map(b=>[b.x,b.y,b.w,b.h,b.noOverlay===true])])];
  if(!pin||!old||!now||sha(JSON.stringify(shape(old)))!==pin.nativeSHA||sha(old.units[0].orig)!==pin.firstSourceSHA||!same(shape(old)[2][0],shape(now)[2][0]))return null;
  return Object.freeze({...pin,nativeSHA:sha(JSON.stringify(shape(now)))});
 }catch{return null;}
}


// Same independent approved source capture, two complete caption owners
// with exact contiguous member receipts. Joining their approved wording
// fixes the detached final text without learning fragment meanings.
const approvedCaptionMemberGroups=new Map([['c044b568e506cb860df010c9dc283fcc44587e9f0a73510e56ed851748ec69fe:4',[
 {sourceSHA:'54322925f4957fc14089c208f1c427ab1ef4c2a578e38a80bf39be23f0b015ff',targetSHA:'491b3192a93857f2c163300c303ae0db0723813750c6b4d0131452f8e1c9328f',memberTargets:['d4da7cf9770ec78b452662562dc5ab5ddeb0d755bc4ad0346396692129068b17','59c528ccff35b56bab7ee941ab16ecdc3e8962e9b0bba847f17b94e9038422f7'],evidenceSHA:'d00655ec30a225b4faaa602f969a1bb7310b019bfcbd8335f3851a7b376020e3'},
 {sourceSHA:'847686927ec91ed1045e06113292b87f0075bf6bdc2c38d779c3b727c095e64d',targetSHA:'e4dea82ed2db0b5dc0e4c249c7fa89563a93a8d2b62a10375e90592ca88c69e8',memberTargets:['6ee1f879b30e3b3b6b29e8951af8b90fb45573dd610ddbbc3dd64f5421e81b08','96e90e00d00f99eb73ce03cafa6db7a0608e08bc4c05598d73cfd9f7aa0168c0'],evidenceSHA:'d00655ec30a225b4faaa602f969a1bb7310b019bfcbd8335f3851a7b376020e3'}
]]]);
function readApprovedCaptionMembers(edition,page,parts,pin){
 if(!pin||parts.length!==pin.memberTargets.length||sha(parts.join(' '))!==pin.sourceSHA)return null;
 const members=parts.map(source=>readAcceptedPageAssociation({edition,page,kind:'body',source}));
 if(members.some((m,i)=>!m||m.evidenceSHA!==pin.evidenceSHA||m.targetSHA!==pin.memberTargets[i]||sha(m.translation)!==m.targetSHA))return null;
 const translation=members.map(m=>m.translation).join(' ');return sha(translation)===pin.targetSHA?translation:null;
}
// Reuse complete independently approved source corrections whose exact local
// historical target vector joins to a single accepted body-group. A semantic
// correction does not confer historical paint/save authority on fresh owners.
const approvedWholeCorrections=new Map();
for(const c of correctedArchive){
 if(c.sourceOnly!==true||c.paintAuthority!==false||c.saveAuthority!==false||c.automaticStore!==false||c.foreignChanged!==0||c.exteriorChanged!==0||!Array.isArray(c.rows)||c.rows.length<2)continue;
 const rows=c.rows.slice().sort((a,b)=>a.ordinal-b.ordinal);
 if(!rows.every((r,i)=>(!i||r.ordinal===rows[i-1].ordinal+1)&&sha(r.source)===r.sourceSHA&&sha(r.oldTarget)===r.oldTargetSHA&&sha(r.target)===r.targetSHA))continue;
 const source=rows.map(r=>r.source).join(' '),target=rows.map(r=>r.target).join(''),association=readAcceptedPageAssociation({edition:c.edition,page:c.page,kind:'body-group',source});
 if(!association||association.translation!==target||association.targetSHA!==sha(target))continue;
 const k=c.edition+':'+c.page;approvedWholeCorrections.set(k,{source,sourceSHA:sha(source),target,targetSHA:sha(target),rows});
 acceptedOnlyGroupPages.set(k,[...new Set([...(acceptedOnlyGroupPages.get(k)??[]),sha(source)])]);completeFragmentVectors.set(sha(source),[sha(target),rows.map(r=>r.oldTargetSHA)]);
}

const known=new Map();
for(const p of [...reviewed.pages,...(reviewed.sourceShapeVariants??[])]){
 for(const g of p.groups){const complete=completeFragmentVectors.get(g.sourceSHA),pin=pins.get(g.sourceSHA)??complete;if(!pin||g.targetSHA!==pin[0]||sha(g.target)!==pin[0]||g.rows.length!==pin[1].length)continue;const k=p.edition+':'+p.page,rows=known.get(k)??[];rows.push({p,g,pin,completeFragmentRole:!!complete});known.set(k,rows);}
}
// Existing independently reviewed native-member reconstruction groups
// already contain exact whole-source and target hashes. Admit their
// complete contiguous source reading as a *local candidate*, not native
// approval; the ordinary supplement route separately proves actual raw
// current source ownership and geometry before any physical placement.
for(const p of reconstructed){
 if(p.nativeGroups!==true||!Array.isArray(p.members)||!Array.isArray(p.affected)||!p.rawSHA||!p.nativeSHA||p.primaryGroups)continue;
 const pack=packs.find(r=>r.rawSHA===p.edition&&r.pages===p.pageCount),body=pack?.body[p.page-1];if(!body)continue;
 const affected=new Map(p.affected.map(r=>[r.index,r.sourceSHA]));
 if(affected.size!==p.affected.length||p.affected.some(r=>sha(body.lines[r.index])!==r.sourceSHA))continue;
 const used=new Set(),members=[];
 for(const m of p.members){
  const ids=m.nativeIndices??[m.index];
  if(!Array.isArray(ids)||!ids.length||ids.some((n,i)=>!Number.isSafeInteger(n)||n<0||n>=body.lines.length||i&&n!==ids[i-1]+1||used.has(n))){members.length=0;break;}
  ids.forEach(n=>used.add(n));if(m.targetSHA!==null){if(!ids.every(n=>affected.has(n))||sha(ids.map(n=>body.lines[n]).join(' '))!==m.sourceSHA||typeof m.target!=='string'||sha(m.target)!==m.targetSHA){members.length=0;break;}members.push({m,ids});}
 }
 if(!members.length||!same(members.flatMap(x=>x.ids),p.affected.map(r=>r.index)))continue;
 for(const {m,ids} of members){
  if(!m.nativeIndices||ids.length<2||ids.length>6||ids[0]<1||ids.at(-1)>=body.lines.length-1)continue;
  const whole=ids.map(n=>body.lines[n]).join(' ');
  // Specialized typed degree/formula rows retain their independent
  // source bridge; only an intact normal prose clause may use this route.
  if(whole.length<45||/[\ufffd°º℃]/u.test(whole)||!/(?:\b(?:wipe|wiped|clean|cleaning|remove|removing|scrub|scrubbing|install|place|use|using|select|expose|verify|check)\b)/iu.test(whole))continue;
  const g={sourceSHA:m.sourceSHA,targetSHA:m.targetSHA,target:m.target,rows:ids.map(index=>({index,sourceSHA:affected.get(index)})),previousSHA:sha(body.lines[ids[0]-1]),nextSHA:sha(body.lines[ids.at(-1)+1])},complete=completeFragmentVectors.get(m.sourceSHA),exactComplete=complete?.[0]===m.targetSHA&&complete[1].length===ids.length,pin=exactComplete?complete:[m.targetSHA,ids.map(n=>sha(body.result[n]))],key=p.edition+':'+p.page,rows=known.get(key)??[];
  if(rows.some(x=>x.g.rows.some(r=>ids.includes(r.index))))continue;
  rows.push({p,g,pin,completeFragmentRole:exactComplete});known.set(key,rows);
 }
}
// Complete independently defined operational clauses may straddle two
// current neighboring native owners. Scan existing installed source rows;
// never create an ordinary group from arbitrarily similar fragment text.
for(const p of packs)for(const [pageIndex,oldBody] of p.body.entries()){
 const body=p.rawSHA+':'+(pageIndex+1)===ritPage7?readExactAuthoredTailVariant(p,pageIndex+1)?.body:null;
 const sourceBody=body??oldBody;
 for(let i=1;i<sourceBody.lines.length-1;i++){
  const captionRole=/^Fig \d+/u.test(sourceBody.lines[i]),read=captionRole?readPublisherClosedFigureCaption:readPublisherClosedMaintenanceProcedure;
  // Existing source rows are traversed once. A caption may have two or
  // three members; independent operational clauses still use two.
  const pageKey=p.rawSHA+':'+(pageIndex+1),exactScopes=acceptedOnlyGroupPages.get(pageKey)??(positiveOnlyGroupPages.has(pageKey)?[positiveOnlyGroupPages.get(pageKey)]:[]),exactCounts=exactScopes.map(q=>completeFragmentVectors.get(q)?.[1].length).filter(Boolean),captionPins=approvedCaptionMemberGroups.get(pageKey)??[];
  for(const count of [...new Set([...(captionRole?[2,3]:[2]),...exactCounts])]){
   if(i+count>sourceBody.lines.length)continue;
   const ids=Array.from({length:count},(_,n)=>i+n),parts=ids.map(n=>sourceBody.lines[n]),whole=parts.join(' ');
   const k=pageKey,rows=known.get(k)??[],candidateSHA=exactScopes.length||captionPins.length?sha(whole):null,acceptedScope=exactScopes.includes(candidateSHA),terminalPin=k===ritPage7&&candidateSHA===reviewedTerminalRit?.sourceSHA&&i+count===sourceBody.lines.length?currentRitTerminalBoundary(p):null;
   const memberPin=captionRole?captionPins.find(x=>x.sourceSHA===candidateSHA):null,memberTarget=readApprovedCaptionMembers(p.rawSHA,pageIndex+1,parts,memberPin);
   if(rows.some(x=>x.g.rows.some(r=>ids.includes(r.index))))continue;
   // An exact independently accepted whole BODY group may have no prior
   // native catalogue group (e.g. the warning whose last word fell in a
   // different source box). The exact actual fragment vector allows only
   // that reviewed target; physical ownership is still proven separately.
   const complete=acceptedScope?completeFragmentVectors.get(candidateSHA):null,association=complete&&(i+count<sourceBody.lines.length||terminalPin)&&complete[1].length===ids.length?(readAcceptedPageAssociation({edition:p.rawSHA,page:pageIndex+1,kind:'body-group',source:whole})??(positiveOnlyGroupPages.get(k)===candidateSHA?readPositiveApprovedSense(whole):null)):null;
   const exactAssociation=association?.targetSHA===complete?.[0]&&!!association&&sha(association.translation)===complete[0],exactComplete=exactAssociation||!!memberTarget;
   const target=memberTarget??(exactAssociation?association.translation:read(whole));
   if(!target||!exactComplete&&parts.some(x=>read(x)!==null))continue;
   const g={sourceSHA:candidateSHA??sha(whole),targetSHA:sha(target),target,rows:ids.map(index=>({index,sourceSHA:sha(sourceBody.lines[index])})),previousSHA:sha(sourceBody.lines[i-1]),nextSHA:i+count<sourceBody.lines.length?sha(sourceBody.lines[i+count]):null,...(terminalPin?{nextBoundary:terminalPin}:{})},pin=memberTarget?[memberPin.targetSHA,memberPin.memberTargets]:exactAssociation?complete:[g.targetSHA,ids.map(n=>sha(oldBody.result[n]))];
   rows.push({p:{pageCount:p.pages},g,pin,closedOperationalRole:!exactComplete,captionRole:!exactComplete&&captionRole,completeFragmentRole:exactComplete,memberCaptionPin:memberTarget?memberPin:null});known.set(k,rows);
  }
 }
}
const issued=new WeakSet();
export const isOrdinaryReviewedRetainedGroupClaim=r=>issued.has(r)&&r.current()===true;
// Only the independently published exact corrected member vector may
// retain its original two native lines as one complete semantic meaning.
// This is not true of arbitrary independently translated fragments.
export function readApprovedWholeCorrectionSeparateTargets(r){
 try{
  if(!isOrdinaryReviewedRetainedGroupClaim(r))return null;
  const recent=approvedArchivedSeparateRows.get(r);if(recent&&same(recent,r.priorTargets)&&['',' '].some(sep=>recent.join(sep)===r.targetLines.join('')))return Object.freeze(recent.slice());
  const c=approvedWholeCorrections.get(r.edition+':'+r.page);
  if(!c||c.source!==r.source.join(' ')||c.target!==r.targetLines.join('')||!same(c.rows.map(x=>x.ordinal),r.ordinals)||!same(c.rows.map(x=>x.target),r.priorTargets)||c.target!==c.rows.map(x=>x.target).join(''))return null;
  return Object.freeze(c.rows.map(x=>x.target));
 }catch{return null;}
}

// An approved whole target may have been independently displayed in several
// exact original owner rows. Reuse only its complete exact source, exact
// target vector and ordering. No fragment is an independent association.
function archivedSeparateWholeRows(archive,edition,page,lines){
 const targets=acceptedBodyGroupTargetsForPage(edition,page),joined=[];
 for(let start=0;start<archive.rows.length;start++){
  const first=archive.rows[start];if(first.memberOrdinals.length!==1)continue;
  let tight='',spaced='',prefixes=targets;const ids=[],parts=[];
  for(let k=start;k<archive.rows.length;k++){
   const part=archive.rows[k],n=part.rowId;if(part.memberOrdinals.length!==1||part.memberOrdinals[0]!==n||ids.length&&n!==ids.at(-1)+1||part.source!==lines[n])break;
   ids.push(n);parts.push(part.translation);tight+=part.translation;spaced+=(ids.length===1?'':' ')+part.translation;
   prefixes=prefixes.filter(t=>t.startsWith(tight)||t.startsWith(spaced));if(!prefixes.length)break;
   if(ids.length>1){const whole=ids.map(i=>lines[i]).join(' '),a=readAcceptedPageAssociation({edition,page,kind:'body-group',source:whole}),positive=readPositiveApprovedSense(whole,{edition,page,kind:'body-group'});
    if(a&&positive?.scope==='exact-source-origin'&&a.targetSHA===positive.targetSHA&&(a.translation===tight||a.translation===spaced)&&prefixes.includes(a.translation))joined.push({rowId:ids[0],memberOrdinals:ids.slice(),source:whole,translation:a.translation,memberTargets:parts.slice()});
   }
  }
 }
 return joined.filter(r=>!joined.some(q=>q!==r&&q.memberOrdinals.some(n=>r.memberOrdinals.includes(n))));
}
// Exact historical wrong UI role corrections reuse the same approved complete
// member vector. The generic word "manual" is never enough for this route:
// actual adjacent machine-mode/system-state or full Heat Exchanger menu
// source plus exact current page archive and positive origin are required.
export function readApprovedArchivedUiRoleRepairs({edition,page,lines,targets,terms}={}){
 try{
  if(!Array.isArray(lines)||!Array.isArray(targets)||lines.length!==targets.length||!targets.some(t=>typeof t==='string'&&/手冊|暖氣/u.test(t))||!lines.some(s=>typeof s==='string'&&/\bManual Mode\b|\bheat exchanger\b/iu.test(s)))return [];
  const pack=packs.find(p=>p.rawSHA===edition),archive=pack&&readRetainedSearchablePage(pack,page);
  if(!archive||!same(archive.body.lines,lines))return [];
  return archivedSeparateWholeRows(archive,edition,page,lines).filter(r=>{
   const actual=r.memberOrdinals.map(n=>targets[n]);if(actual.some(t=>typeof t!=='string')||same(actual,r.memberTargets))return false;
   const s=r.source,t=actual.join(' '),manual=/\bManual Mode\b.*\bSystem State\b.*\bselect Manual(?:[.!?]|$)/iu.test(s)&&/手冊/u.test(t)&&/Manual（手動）/u.test(r.translation),heat=/\bheat exchanger is on\b.*\bMonitor Facilities, Heat Exchanger Frame\b/iu.test(s)&&/暖氣/u.test(t)&&/Heat Exchanger Frame（熱交換器框架）/u.test(r.translation);
   if(!manual&&!heat||[...(terms?.userKeys??[]),...(terms?.conflicts??[])].some(k=>typeof k!=='string'||!k.trim()||s.toLowerCase().includes(k.toLowerCase())))return false;
   return printedNumericInvariant(s,r.translation).exact&&conditionScreen(s,r.translation)&&!translationIssues(s,r.translation,true).length&&projectRequiredTerminology(s,r.translation,terms)===r.translation;
  });
 }catch{return [];}
}
const approvedArchivedSeparateRows=new WeakMap();
const exactCurrentApprovedGroup=(x,ids,source,target)=>x.approvedCurrentGroup===true&&x.current?.()===true&&same(x.ordinals,ids)&&x.source===source&&x.sourceSHA===sha(source)&&x.expectedTarget===target;
export function readOrdinaryReviewedRetainedGroupClaims({doc,section,body,terms,current,blocked=()=>false,blockedGroup=blocked,installedGroups=[]}={}){
 try{
  if(current?.()!==true||doc.sections[section.p-1]!==section||!Array.isArray(body?.lines)||!Array.isArray(body.result)||!(terms instanceof Map))return [];
  const status=captureCompactBodyUnresolved(body);if(!status)return [];
  const records=known.get(doc.fileDigest+':'+section.p)??[];
  const pack=packs.find(p=>p.rawSHA===doc.fileDigest),old=pack?.body[section.p-1];if(!old||pack.pages!==doc.sections.length||section.units.length!==body.lines.length)return [];
  const exactRoster=same(body.lines,old.lines),corrected=approvedWholeCorrections.get(doc.fileDigest+':'+section.p);
  const refs=section.units,edition=doc.fileDigest,recordsOut=[];
  for(const {p,g,pin,closedOperationalRole=false,captionRole=false,completeFragmentRole=false,memberCaptionPin=null} of records){
   const ids=g.rows.map(r=>r.index),source=ids.map(i=>body.lines[i]),whole=source.join(' '),neighbors=[ids[0]-1,ids.at(-1)+1].filter(n=>n>=0&&n<body.lines.length),scopedAccepted=completeFragmentRole?readAcceptedPageAssociation({edition:doc.fileDigest,page:section.p,kind:'body-group',source:whole}):null,currentAccepted=scopedAccepted&&localCatalogue.groups.some(h=>h.edition===doc.fileDigest&&h.page===section.p&&same(h.ordinals,ids)&&same(h.source,source)&&h.targetLines.join('').replace(/\s/gu,'')===scopedAccepted.translation.replace(/\s/gu,''))?scopedAccepted:null,wholeTarget=currentAccepted?.translation??g.target,target=projectRequiredTerminology(whole,wholeTarget,terms);
   if((!completeFragmentRole&&!exactRoster)||p.pageCount!==pack.pages||ids.some((n,i)=>i&&n!==ids[i-1]+1)||installedGroups.some(x=>x.ordinals.some(n=>ids.includes(n))&&!exactCurrentApprovedGroup(x,ids,whole,target))||!closedOperationalRole&&!completeFragmentRole&&!ids.some(n=>status.at(n)===true)||sha(whole)!==g.sourceSHA||g.rows.some((r,i)=>r.sourceSHA!==sha(source[i]))||sha(body.lines[neighbors[0]])!==g.previousSHA||(g.nextSHA===null?ids.at(-1)!==body.lines.length-1:sha(body.lines[neighbors[1]])!==g.nextSHA))continue;
   const oldTargets=ids.map(n=>old.result[n]),observedTargets=ids.map(n=>body.result[n]);
   const archiveGroup=completeFragmentRole&&scopedAccepted?.targetSHA===g.targetSHA?readOrdinaryArchiveProjectedGroups(body)?.find(x=>same(x.ordinals,ids)&&x.sourceSHA===g.sourceSHA&&x.targetSHA===g.targetSHA&&x.target===g.target&&same(x.members.map(m=>m.sourceSHA),g.rows.map(m=>m.sourceSHA))&&same(observedTargets,[g.target,...ids.slice(1).map(()=> '')])):null;
   const boundary=g.nextBoundary?captureReviewedAdjacentNativeBoundary(g.nextBoundary,{doc,section,direction:1}):null;if(g.nextBoundary&&!boundary?.())continue;
   const priorTargets=completeFragmentRole?observedTargets:oldTargets;
   if(completeFragmentRole?!(archiveGroup||same(observedTargets,oldTargets)||same(observedTargets.map(sha),pin[1])||corrected?.sourceSHA===g.sourceSHA&&same(observedTargets,corrected.rows.map(r=>r.target))):(!same(priorTargets.map(sha),pin[1])||captionRole&&!same(observedTargets,priorTargets)))continue;
   const targetValid=()=>printedNumericInvariant(whole,target).exact&&!translationIssues(whole,target,true).length&&admitsDomainSentence(whole,target)&&conditionScreen(whole,target)&&exactBrandOrder(whole,target)&&acceptsApprovedEtchText(whole,target)&&acceptsApprovedBrandText(whole,target);
   const intent=captureReviewedReconstructedTermIntent(terms,whole);if(!intent||!targetValid())continue;
   const indices=[...ids,...neighbors],units=indices.map(i=>refs[i]),values=indices.map(i=>body.lines[i]),termStamp=JSON.stringify([...terms]);let active=true;
   const live=()=>{try{return active=active&&current()===true&&status.current(ids)&&doc.fileDigest===edition&&doc.sections[section.p-1]===section&&section.units===refs&&refs.length===body.lines.length&&(g.nextSHA!==null||ids.at(-1)===refs.length-1)&&terms instanceof Map&&intent()&&JSON.stringify([...terms])===termStamp&&indices.every((i,k)=>refs[i]===units[k]&&refs[i]?.orig===values[k]&&refs[i]?.text===values[k]&&body.lines[i]===values[k]&&!blocked(refs[i]))&&(!(captionRole||completeFragmentRole)||ids.every((n,i)=>body.result[n]===priorTargets[i]))&&(!boundary||boundary()===true)&&(!archiveGroup||readOrdinaryArchiveProjectedGroups(body)?.includes(archiveGroup))&&(!scopedAccepted||readAcceptedPageAssociation({edition:doc.fileDigest,page:section.p,kind:'body-group',source:whole})?.targetSHA===scopedAccepted.targetSHA)&&(!currentAccepted||readAcceptedPageAssociation({edition:doc.fileDigest,page:section.p,kind:'body-group',source:whole})?.targetSHA===currentAccepted.targetSHA)&&(!memberCaptionPin||readApprovedCaptionMembers(doc.fileDigest,section.p,source,memberCaptionPin)===g.target)&&(completeFragmentRole||closedOperationalRole&&(captionRole?readPublisherClosedFigureCaption:readPublisherClosedMaintenanceProcedure)(whole)===g.target||ids.some(n=>status.at(n)===true));}catch{return active=false;}};
   if(!live())continue;
   const r=Object.freeze({id:'reviewed-retained-ordinary-'+g.sourceSHA.slice(0,12),edition:doc.fileDigest,page:section.p,ordinals:Object.freeze(ids),source:Object.freeze(source),sourceSHA:Object.freeze(g.rows.map(r=>r.sourceSHA)),targetLines:Object.freeze([wholeTarget]),layout:'grouped-paragraph',requiredWholeReading:captionRole||completeFragmentRole,priorTargets:Object.freeze(priorTargets),priorTargetSHA:Object.freeze(priorTargets.map(sha)),current:live,sourceOnly:true,paintAuthority:false,saveAuthority:false});issued.add(r);recordsOut.push(r);
  }
  // Independently verified installed searchable groups are a reusable
  // source reading, not a page-specific old fragment-vector whitelist. The
  // full current source roster and both exact source/approved target receipts
  // must agree; local native ownership and fresh physical proof remain separate.
  const archive=readRetainedSearchablePage(pack,section.p);
  if(archive&&same(archive.body.lines,body.lines)&&refs.every((u,i)=>u?.orig===body.lines[i]&&u.text===body.lines[i])){
   const check=(source,target)=>printedNumericInvariant(source,target).exact&&!translationIssues(source,target,true).length&&admitsDomainSentence(source,target)&&conditionScreen(source,target)&&exactBrandOrder(source,target)&&acceptsApprovedEtchText(source,target)&&acceptsApprovedBrandText(source,target);
   // An exact current separately approved vector may still need whole-owner
   // placement. Require real source-region structure; a metadata-only
   // semantic review must not schedule work on already clear fragments.
   const exactSeparateCurrent=(ids,row)=>Array.isArray(row.memberTargets)&&same(ids.map(i=>body.result[i]),row.memberTargets)&&ids.every(i=>Array.isArray(refs[i]?.boxes)&&refs[i].boxes.length>0&&refs[i].boxes.every(b=>[b.x,b.y,b.w,b.h].every(Number.isFinite)&&b.w>0&&b.h>0));
   const occupied=(ids,row)=>records.some(x=>x.g.rows.some(r=>ids.includes(r.index))&&!(exactSeparateCurrent(ids,row)&&same(x.g.rows.map(r=>r.index),ids)&&sha(row.source)===x.g.sourceSHA&&sha(row.translation)===x.g.targetSHA))||[...recordsOut,...installedGroups,...localCatalogue.groups.filter(g=>g.edition===edition&&g.page===section.p)].some(x=>x.ordinals.some(n=>ids.includes(n))&&!exactCurrentApprovedGroup(x,ids,row.source,row.translation));
   // Some approved complete semantic groups were independently mounted as
   // separate physical archive rows. Join only consecutive singleton owners
   // whose exact targets spell an existing scoped whole target, including its
   // original inter-member spaces. No search over unrelated source phrases.
   const joined=archivedSeparateWholeRows(archive,edition,section.p,body.lines);
   const candidates=[...archive.rows,...joined];
   for(const row of candidates){
    const ids=row.memberOrdinals,source=ids?.map(n=>body.lines[n]);if(!Array.isArray(ids)||ids.length<2||row.rowId!==ids[0]||ids.some((n,i)=>!Number.isSafeInteger(n)||n<0||n>=refs.length||i&&n!==ids[i-1]+1)||occupied(ids,row)||candidates.some(other=>other!==row&&other.memberOrdinals.length>1&&other.memberOrdinals.some(n=>ids.includes(n)))||source.join(' ')!==row.source)continue;
    const whole=row.source,scope={edition,page:section.p,kind:'body-group'},accepted=readAcceptedPageAssociation({...scope,source:whole}),positive=readPositiveApprovedSense(whole,scope),target=row.translation,sourceSHA=sha(whole),targetSHA=sha(target),priorTargets=ids.map(n=>body.result[n]);
    if(!accepted||positive?.scope!=='exact-source-origin'||accepted.targetSHA!==targetSHA||positive.targetSHA!==targetSHA||accepted.translation!==target||positive.translation!==target||!check(whole,target)||projectRequiredTerminology(whole,target,terms)!==target||priorTargets.some(t=>typeof t!=='string'))continue;
    // A fragment can pass dictionary/domain checks but remain real English
    // prose (or lose every substantive word except an equipment identifier).
    // Match the existing product reading screen, including exact preserved
    // printed roles, before deciding a correct whole reading is unnecessary.
    const wholeCurrentClear=check(whole,priorTargets.join(' ')),fragmentRoleMissing=ids.some((n,i)=>!['reading-screen-clear','exact-printed-literal'].includes(screenReading(source[i],priorTargets[i],{maintenance:true,nativePageLines:body.lines,documentDigest:edition,sourcePage:section.p,sourceOrdinal:n,nativePageUnits:refs,nativePageView:section.view,nativePageRotation:section.view?.rotation,nativeDocumentRef:doc,nativeSectionRef:section}).state)),exactSeparate=exactSeparateCurrent(ids,row),required=ids.some(n=>status.at(n))||!wholeCurrentClear||fragmentRoleMissing||exactSeparate;
    if(!required&&ids.every((n,i)=>check(source[i],priorTargets[i])))continue;
    const intent=captureReviewedReconstructedTermIntent(terms,whole),units=refs.slice(),lines=body.lines,termStamp=JSON.stringify([...terms]),conflict=()=>[...(terms.conflicts??[]),...(terms.userKeys??[])].some(k=>typeof k!=='string'||!k.trim()||whole.toLowerCase().includes(k.toLowerCase()));let active=true;
    const live=()=>{try{return active=active&&current()===true&&status.current(ids)&&doc.fileDigest===edition&&doc.sections[section.p-1]===section&&section.units===refs&&refs.length===units.length&&body.lines===lines&&intent?.()===true&&!conflict()&&JSON.stringify([...terms])===termStamp&&units.every((u,i)=>refs[i]===u&&u.orig===archive.body.lines[i]&&u.text===archive.body.lines[i]&&lines[i]===archive.body.lines[i])&&ids.every((n,i)=>!blockedGroup(refs[n])&&body.result[n]===priorTargets[i])&&readAcceptedPageAssociation({...scope,source:whole})?.targetSHA===targetSHA&&readPositiveApprovedSense(whole,scope)?.targetSHA===targetSHA;}catch{return active=false;}};
    if(!live())continue;
    const r=Object.freeze({id:'reviewed-retained-ordinary-'+sourceSHA.slice(0,12),edition,page:section.p,ordinals:Object.freeze(ids.slice()),source:Object.freeze(source),sourceSHA:Object.freeze(source.map(sha)),targetLines:Object.freeze([target]),layout:'grouped-paragraph',requiredWholeReading:required,priorTargets:Object.freeze(priorTargets),priorTargetSHA:Object.freeze(priorTargets.map(sha)),current:live,sourceOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false});issued.add(r);if(row.memberTargets)approvedArchivedSeparateRows.set(r,row.memberTargets);recordsOut.push(r);
   }
  }
  return Object.freeze(recordsOut.filter(r=>!recordsOut.some(q=>q!==r&&q.ordinals.some(n=>r.ordinals.includes(n)))));
 }catch{return [];}
}

// Read the reviewed complete correction before any fragment model inference.
// The approved target is represented in its already-reviewed native member
// places, never approved or learned as independent fragment meanings.
// A reviewed complete source sentence may genuinely continue onto the
// next original page. Its independently reviewed archived member targets
// are already split at the correct native boundary. Reuse those exact
// placements as reading only, rather than invoke fragment inference or
// invent an independently learnable fragment. Both real page owners,
// complete current source rosters and the single approved whole origin must
// remain current. No previous page is repainted or parsed here.
function prepareApprovedCrossPageArchiveMembers({doc,section,terms,current,blocked,archiveBlocked,pack,out}){
 try{
  if(!pack||!current())return;
  const edition=doc.fileDigest,page=section.p;
  const candidates=new Map(),archiveByPage=new Map();
  for(const g of reviewed.crossPageGroups??[]){
   if(g.edition!==edition||g.pageCount!==doc.sections.length||g.left.page+1!==g.right.page||![g.left.page,g.right.page].includes(page))continue;
   const parts=[g.left,g.right].map((pin,i)=>{
    const sec=doc.sections[pin.page-1],units=sec?.units;if(!Array.isArray(units)||sec.p!==pin.page||pin.index!==(i===0?units.length-1:0))return null;
    if(!archiveByPage.has(pin.page))archiveByPage.set(pin.page,readRetainedSearchablePage(pack,pin.page));const archive=archiveByPage.get(pin.page);
    if(!archive||!same(archive.body.lines,units.map(u=>u.orig))||!units.every((u,n)=>u.text===archive.body.lines[n]))return null;
    const u=units[pin.index],source=u.orig,target=archive.body.result[pin.index],row=archive.rows.filter(r=>r.rowId===pin.index&&same(r.memberOrdinals,[pin.index])&&r.source===source&&r.translation===target);
    if(sha(source)!==pin.sourceSHA||row.length!==1||typeof target!=='string'||!target)return null;
    const memberships=captureNativeOwnedOrdinaryLineMemberships(doc,pin.page,[pin.index]),membership=memberships?.get(pin.index),owner=membership&&readNativeOwnedMultilineLineIndicesAndOwner(membership,{doc,page:pin.page,ordinal:pin.index})?.owner;
    return owner?.sourceSHA===pin.sourceSHA?{pin,sec,units,unit:u,source,target,archive,membership}:null;
   });
   if(parts.some(x=>!x))continue;
   const source=parts.map(x=>x.source).join(' '),scope={edition,page:g.left.page,kind:'body-group'},whole=readAcceptedPageAssociation({...scope,source}),positive=readPositiveApprovedSense(source,scope);
   if(sha(source)!==g.sourceSHA||!whole||positive?.scope!=='exact-source-origin'||positive.targetSHA!==whole.targetSHA||!['',' '].some(sep=>parts.map(x=>x.target).join(sep)===whole.translation))continue;
   const target=whole.translation,intent=captureReviewedReconstructedTermIntent(terms,source);
   if(!intent||projectRequiredTerminology(source,target,terms)!==target||!printedNumericInvariant(source,target).exact||translationIssues(source,target,true).length||!admitsDomainSentence(source,target)||!conditionScreen(source,target)||!exactBrandOrder(source,target)||!acceptsApprovedEtchText(source,target)||!acceptsApprovedBrandText(source,target))continue;
   const termStamp=JSON.stringify([...terms]),conflict=()=>[...(terms.conflicts??[]),...(terms.userKeys??[])].some(k=>typeof k!=='string'||!k.trim()||source.toLowerCase().includes(k.toLowerCase()));let valid=true;
   const live=()=>{try{return valid=valid&&current()===true&&intent()&&!conflict()&&JSON.stringify([...terms])===termStamp&&doc.fileDigest===edition&&readAcceptedPageAssociation({...scope,source})?.targetSHA===whole.targetSHA&&readPositiveApprovedSense(source,scope)?.targetSHA===whole.targetSHA&&parts.every(r=>doc.sections[r.pin.page-1]===r.sec&&r.sec.units===r.units&&r.units[r.pin.index]===r.unit&&r.units.length===r.archive.body.lines.length&&r.units.every((u,n)=>u.orig===r.archive.body.lines[n]&&u.text===r.archive.body.lines[n])&&r.membership.current()&&!blocked(r.unit,source)&&!archiveBlocked(r.unit,source,r.target));}catch{return valid=false;}};
   if(!live())continue;
   const here=parts.find(r=>r.sec===section);if(!here||out.has(here.unit))continue;
   const key=source+':'+whole.targetSHA+':'+here.pin.index; if(!candidates.has(key))candidates.set(key,{here,live,source,target});
  }
  for(const [key,c]of candidates){if([...candidates].some(([k,r])=>key!==k&&r.here.unit===c.here.unit)||!c.live())continue;
   out.set(c.here.unit,Object.freeze({text:c.here.target,wholeSource:c.source,wholeTarget:c.target,sourceOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false,current:c.live}));
  }
 }catch{}
}
// Independent exact group member reading remains available when public
// packaging intentionally excludes historical frame/whole-page archives.
// Only the already approved whole target is stored elsewhere; these are
// its actual reviewed member boundaries and source/target fingerprints.
import compactSeparateWholeMembers from './compact-approved-separate-whole-members.json' with {type:'json'};
const compactSeparateWholeMemberPins=compactSeparateWholeMembers.entries;
export function compactApprovedSeparateWholeMembers(edition,page,lines){
 try{
  const out=[];
  if(compactSeparateWholeMembers.schema!=='exact-reviewed-current-separate-whole-member-boundaries-v1'||compactSeparateWholeMembers.sourceOnly!==true||compactSeparateWholeMembers.paintAuthority!==false||compactSeparateWholeMembers.saveAuthority!==false||compactSeparateWholeMembers.automaticStore!==false||!Array.isArray(lines))return out;
  for(const p of compactSeparateWholeMemberPins.filter(r=>r.edition===edition&&r.page===page)){
   const count=p.members.length,matches=[];for(let i=0;i+count<=lines.length;i++){const parts=lines.slice(i,i+count);if(parts.every((s,k)=>sha(s)===p.members[k].sourceSHA)&&sha(parts.join(' '))===p.sourceSHA)matches.push(i);}
   if(matches.length!==1)continue;const start=matches[0],source=lines.slice(start,start+count).join(' '),scope={edition,page,kind:'body-group'},a=readAcceptedPageAssociation({...scope,source}),positive=readPositiveApprovedSense(source,scope);
   if(!a||a.evidenceSHA!==p.evidenceSHA||a.targetSHA!==p.targetSHA||positive?.scope!=='exact-source-origin'||positive.targetSHA!==p.targetSHA||sha(a.translation)!==p.targetSHA)continue;
   if(!['',' '].includes(p.separator)||!/[a-f0-9]{64}/u.test(p.priorReviewSHA)||p.members.some(m=>!Number.isSafeInteger(m.characters)||m.characters<1))continue;
   let offset=0;const rows=p.members.map((m,k)=>{const ordinal=start+k;if(k){if(a.translation.slice(offset,offset+p.separator.length)!==p.separator)return null;offset+=p.separator.length;}const target=a.translation.slice(offset,offset+m.characters);offset+=m.characters;const single=readAcceptedPageAssociation({edition,page,kind:'body',source:lines[ordinal]});return sha(target)===m.targetSHA&&(!single||single.targetSHA===m.targetSHA)?{ordinal,source:lines[ordinal],sourceSHA:m.sourceSHA,target}:null;});
   if(offset!==a.translation.length||rows.some(r=>!r))continue;
   out.push({source,sourceSHA:p.sourceSHA,target:a.translation,targetSHA:p.targetSHA,rows,compact:true});
  }return out.filter((g,i)=>!out.some((h,j)=>i!==j&&g.rows.some(r=>h.rows.some(q=>q.ordinal===r.ordinal))));
 }catch{return [];}
}
export function prepareApprovedWholeNativeCorrectionMembers({doc,section,terms,current,blocked=()=>false,archiveBlocked=blocked,compactBlocked=archiveBlocked}={}){
 try{
  const out=new Map();
  if(current?.()!==true||doc?.sections?.[section.p-1]!==section||!(terms instanceof Map))return out;
  const edition=doc.fileDigest,page=section.p,refs=section.units,lines=refs.map(u=>u.orig),legacy=approvedWholeCorrections.get(edition+':'+page),pack=packs.find(p=>p.rawSHA===edition&&p.pages===doc.sections.length),archive=pack&&readRetainedSearchablePage(pack,page);
  const archiveRows=!legacy&&archive&&same(archive.body.lines,lines)&&refs.every((u,i)=>u.text===lines[i])?archivedSeparateWholeRows(archive,edition,page,lines):[];
  const compact=compactApprovedSeparateWholeMembers(edition,page,lines);
  const candidates=legacy?[{...legacy,legacy:true}]:[...compact,...archiveRows.filter(r=>!compact.some(c=>c.source===r.source&&c.target===r.translation)).map(r=>({source:r.source,sourceSHA:sha(r.source),target:r.translation,targetSHA:sha(r.translation),rows:r.memberOrdinals.map((ordinal,i)=>({ordinal,source:lines[ordinal],sourceSHA:sha(lines[ordinal]),target:r.memberTargets[i]}))}))];
  const termStamp=JSON.stringify([...terms]),policyStamp=()=>JSON.stringify([[...terms.userKeys??[]],[...terms.conflicts??[]]]),policy=policyStamp();
  for(const c of candidates){
   const ids=c.rows.map(r=>r.ordinal),units=ids.map(i=>refs[i]),source=units.map(u=>u?.orig).join(' '),intent=captureReviewedReconstructedTermIntent(terms,source),scope={edition,page,kind:'body-group'},wholeCurrent=()=>readAcceptedPageAssociation({...scope,source}),positiveCurrent=()=>readPositiveApprovedSense(source,scope),deny=c.legacy?blocked:c.compact?compactBlocked:archiveBlocked;
   if(units.some(u=>out.has(u))||source!==c.source||sha(source)!==c.sourceSHA||!intent||wholeCurrent()?.targetSHA!==c.targetSHA||(!c.legacy&&(positiveCurrent()?.scope!=='exact-source-origin'||positiveCurrent()?.targetSHA!==c.targetSHA))||projectRequiredTerminology(source,c.target,terms)!==c.target||!printedNumericInvariant(source,c.target).exact||translationIssues(source,c.target,true).length||!admitsDomainSentence(source,c.target)||!conditionScreen(source,c.target)||!exactBrandOrder(source,c.target)||!acceptsApprovedEtchText(source,c.target)||!acceptsApprovedBrandText(source,c.target))continue;
   const memberships=captureNativeOwnedOrdinaryLineMemberships(doc,page,ids);if(!memberships||ids.some(i=>!memberships.has(i)))continue;
   const owners=ids.map(i=>readNativeOwnedMultilineLineIndicesAndOwner(memberships.get(i),{doc,page,ordinal:i})?.owner);if(owners.some((o,i)=>!o||o.sourceSHA!==c.rows[i].sourceSHA))continue;
   const raw=owners.flatMap(o=>o.indices);if(!raw.length||new Set(raw).size!==raw.length||raw.some((n,i)=>i&&n<=raw[i-1]))continue;
   const relevantConflict=()=>[...(terms.conflicts??[]),...(c.legacy?[]:terms.userKeys??[])].some(k=>typeof k!=='string'||!k.trim()||source.toLowerCase().includes(k.toLowerCase()));let valid=true;
   const live=()=>{try{return valid=valid&&current()===true&&intent()&&!relevantConflict()&&JSON.stringify([...terms])===termStamp&&policyStamp()===policy&&doc.fileDigest===edition&&doc.sections[page-1]===section&&section.units===refs&&wholeCurrent()?.targetSHA===c.targetSHA&&(c.legacy||positiveCurrent()?.targetSHA===c.targetSHA&&refs.length===lines.length&&refs.every((u,i)=>u.orig===lines[i]&&u.text===lines[i]))&&ids.every((n,i)=>refs[n]===units[i]&&units[i]?.orig===c.rows[i].source&&units[i].text===c.rows[i].source&&!deny(units[i],source,c.rows[i].target)&&memberships.get(n).current());}catch{return valid=false;}};
   if(!live())continue;
   for(const [i,u] of units.entries())out.set(u,Object.freeze({text:c.rows[i].target,wholeSource:source,wholeTarget:c.target,sourceOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false,current:live}));
  }
  prepareApprovedCrossPageArchiveMembers({doc,section,terms,current,blocked,archiveBlocked,pack,out});
  return out;
 }catch{return new Map();}
}
