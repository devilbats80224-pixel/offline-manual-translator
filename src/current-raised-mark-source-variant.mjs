// Only actual current parser custody may rebind the four affected source
// pages. Historical archive graphs/PNG receipts remain intact and cannot
// be silently promoted into a new current source variant.
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {readNativeSeedLegacyOwnerMap} from './native-page-text.mjs';
import {nativeItemOwnershipForPage} from './native-item-ownership.mjs';
import {readApprovedDomainRelation} from './approved-domain-relations.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
const pins=[
["0aa5585ccffa3e70552d4dbcc369b586236a35f64cf7c2db72a8575f43b1ff5a",2,9,2,[16,18,19,21,22,23,25],"c44ab37454b23db5b239ce9c2e2382d7f835a3751789f2f5d16ada07748353ec","17dfc5a47d582e2369fe17c9fec67e68594d4545ca10e349cc1e19bf08955c1a"],
["47ebfb3224f0748255fbe6187fd5daa26be55b5535c892d8fcaee0adb8b9abef",11,5,3,[27,29,31,32,33,34,36,38],"7e9977bbfee473ec802c50ff01df9df9fa3cb8f6be3ef4ad6a05853476a0bb21","c4d2a628fbcccac59a99599cdee398211b3faa8622b1c82736235a27732a5f81"],
["8fa2fec27191a146a9feb853a75358577f2d98c53d8b8761e81326b3e7785869",2,7,1,[24,26,28,29,30,31],"b203e9374cf779938fbeff5ea3fa87f13c5a9e0fb7811ab5499a22bc7e0186c8","3a0b2c0f1726103d42b108a1fc1fed978c1ab53ef1c2eb9c3b439b89812a63dc"],
["dc6fb99874c296f7c1da9aec8709c98fc355fa925f63466d8fbe76a14b5aac7b",6,10,4,[28,30,31,32,33,34],"dd4f6ac91917e0a4ba5099612ab084c8df74762057f259dd622d410033ce8972","d2ea1f2bdb0a9e587384bb75627ad99c3668bb87e01655f68be8654e659fbb66"],
["c044b568e506cb860df010c9dc283fcc44587e9f0a73510e56ed851748ec69fe",5,5,3,[11,13,15,16,17,18,20,22],"b38b0b1d31417d04a05a81af0380187e43e600fa39788b753808595646ad3d7e","58ee2c236b7f3d442148cfac1d9e07fa130091f70a3739b0785f1b9bc316d095"]
];
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),hash=a=>sha(JSON.stringify(a));
export function readCurrentRaisedMarkSourceVariant(pack,section){
 try{
  const pin=pins.find(q=>q[0]===pack?.rawSHA&&q[1]===section?.p);if(!pin)return null;
  const [edition,page,n,d,indices,bodySHA,pageSHA]=pin,old=pack.body?.[page-1],oldSection=pack.nativeSkeleton?.[page-1];
  if(pack.automaticStore!==false||pack.paintAuthority!==false||hash(old)!==bodySHA||hash(oldSection)!==pageSHA)return null;
  const map=readNativeSeedLegacyOwnerMap(section),owner=nativeItemOwnershipForPage(section)?.rows[n],lines=section.units.map(u=>u.orig);
  if(!map?.current()||!owner||!same(owner.indices,indices)||!same(map.legacy.units.map(u=>u.orig),old.lines)||lines.length!==old.lines.length-d+1)return null;
  const combined=old.lines.slice(n,n+d).join(' '),source=combined.includes('Centura® ')?combined.replace('Centura® ','Centura®* '):combined.replace(/(MiraWIPES|UltraSOLV)\b/u,'$1®');
  if(lines[n]!==source||section.units[n].text!==source||!same(lines.slice(0,n),old.lines.slice(0,n))||!same(lines.slice(n+1),old.lines.slice(n+d)))return null;
  for(const [from,to] of [[0,n],[n+d,old.lines.length]])if(from<to){const ids=Array.from({length:to-from},(_,j)=>from+j);if(!same(map.map(ids),ids.map(i=>i<n?i:i-d+1)))return null;}
  // Fo19's exact original target is already complete; only reattach the
  // newly recovered published mark. Other complete notes have approved
  // relation grammar and are independently read as one coherent sentence.
  const target=d===1?old.result[n].replace('UltraSOLV Sponge','UltraSOLV® Sponge'):readApprovedDomainRelation(source,lines);
  if(typeof target!=='string'||!target.includes('®')||!printedNumericInvariant(source,target).exact||!map.current())return null;
  const body=structuredClone(old);body.lines.splice(n,d,source);body.result.splice(n,d,target);body.unresolved.splice(n,d,false);
  return Object.freeze({edition,page,body,section,requiresFreshVisual:true,sourceOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false});
 }catch{return null;}
}
