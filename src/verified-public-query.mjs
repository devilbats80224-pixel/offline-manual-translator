import canonicalPublicManifest from './public-manual-source-manifest.json' with {type:'json'};
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
import {textDisallowsEgress} from './document-egress-scope.mjs';
// Preflight only: no network transport. The digest must come from the local
// original reader, never from a provided filename, HTTP form, or UI claim.
const sources=new Map([
 // Byte-identical to the Arizona Nanofab publisher GET; paragraph lookup
 // eligibility only. This is not a vocabulary, layout, or rights assertion.
 [
  "762f9b40602d95fa60be69bd7094c1480b1be0c69bebaa07485eb61db71a16d3",
  "https://mfc.arizona.edu/sites/default/files/2025-09/Tencor-Profilometer-SOP-MFC.pdf"
 ],

 [
  "288d7fb5a12303647d36b8100f719010ce415eb258279bc975275d7723ef76b3",
  "https://www.foamtecintlwcc.com/wp-content/uploads/2023/09/tel-rie-chamber-clean.pdf"
 ],
 [
  "c3282c495a90aff9f9ef0e6d472a6d5ef61a4e5c272e3e3e30b8fd5284609fb3",
  "https://www.foamtecintlwcc.com/wp-content/uploads/2023/02/amat-wxp-wxz-chamber-pm.pdf"
 ],
 [
  "5964baa3d9536310530967c455013af7833e6d3edd608b4b9112623cdd044931",
  "https://www.foamtecintlwcc.com/wp-content/uploads/2022/10/amat-5500-txz-super-clean-pm.pdf"
 ],
 [
  "4f74d88ed8030adbb936d67c044069529dcc050c03f96acb92bef320d00b4e5f",
  "https://www.cnfusers.cornell.edu/sites/default/files/Equipment-Resources/ASML%20Job%20Cheat%20Sheet2020.pdf"
 ],
 [
  "0aa5585ccffa3e70552d4dbcc369b586236a35f64cf7c2db72a8575f43b1ff5a",
  "https://www.foamtecintlwcc.com/wp-content/uploads/2022/10/amat-hdp-chamber-scrub-pm.pdf"
 ],
 [
  "165a2166ea9a43845734524ad03aeea8474becbdb2cded4d0d540d30cae1e48b",
  "https://www.foamtecintlwcc.com/wp-content/uploads/2022/10/amat-cmp-tungsten-oxide-cleaning.pdf"
 ],
 [
  "bff1e8332c9d8b8d0adb7d3edeb743a56c362498d70a094d9d7c8c846f9b6b67",
  "https://www.foamtecintlwcc.com/wp-content/uploads/2022/10/amat-degas-3rd-gen.pdf"
 ],
 [
  "2c5cfee880bb2c691e77d03e55d062bce1391722c6c12be2965cd72047dc94d8",
  "https://www.foamtecintlwcc.com/wp-content/uploads/2022/10/amat-etch.pdf"
 ],
 [
  "055856c92056b76851d49f2ca0d54e52104967bdfb3f41f4062098bb4cd91e39",
  "https://www.foamtecintlwcc.com/wp-content/uploads/2022/10/amat-p5000.pdf"
 ],
 [
  "80a9dbd7c3b4c7e74c3508572c1fb9231078e355896fdf477b501792a64c307e",
  "https://www.foamtecintlwcc.com/wp-content/uploads/2026/06/amat-pvd-txz-sop-by-foamtec-international.pdf"
 ],
 [
  "da6e0490784f56777ec6ae6275dee72acaa074d0554eeaffaf82fa67a25bb680",
  "https://www.foamtecintlwcc.com/wp-content/uploads/2022/10/amat-txz-pm.pdf"
 ],
 [
  "1bf30f9d194cda0d8a5fc50c148cb735560b0ff50e4353f53737cfd8c7002b82",
  "https://www.foamtecintlwcc.com/wp-content/uploads/2023/09/lam-2300-electrode.pdf"
 ],
 [
  "f7d1ad71431854d5ccae3501aee8fc7e71d8f58215b6f4d09b598d64af067677",
  "https://www.foamtecintlwcc.com/wp-content/uploads/2023/09/lam-4520-oxide-etch.pdf"
 ],
 [
  "d2285e0fd8031c9102a7ea459e99b65864cef64b176aa470b36d1b3aad61e5e3",
  "https://www.foamtecintlwcc.com/wp-content/uploads/2023/09/lam-9600-metal-etch-super-clean-pm.pdf"
 ],
 [
  "fc1db5e63dbbd88707c247779d1a218aec441c8764069e7e9646553e3f3d0e1f",
  "https://www.foamtecintlwcc.com/wp-content/uploads/2023/09/metal-etch-chamber-pm.pdf"
 ],
 [
  "27a4f231981ad978c7444bee3bb00f7639e58ea40c6e3ae715046323bec72b1b",
  "https://web.mit.edu/scholvin/www/mq753/Documents/SOP.rainbow.pdf"
 ],
 [
  "1fc24e00b119b576b8fe56a7b13c539096d820d99dc533d3c910b3b56aa44f51",
  "https://ncf.uic.edu/wp-content/uploads/sites/819/2022/04/KLA-Tencor-P7-Stylus-Profiler-Manual.pdf"
 ],
 [
  "74e5101041acbe79c79ffbb571f20b04756fec4f42e5b6223520d47c49321e03",
  "https://www.foamtecintlwcc.com/wp-content/uploads/2026/06/tel-oxs-app-note-by-foamtec-international.pdf"
 ],
 [
  "d206f100d3cb7a3fb0a4dcc83fff9445fd30f68af1dc46c418e5686e5506d3fb",
  "https://www.foamtecintlwcc.com/wp-content/uploads/2026/06/tel-oxs-sop-by-foamtec-international.pdf"
 ],
 [
  "5f4259f3ac252a76195ab765034c46370c07c71a645c0828a7129cd0d799f630",
  "https://www.foamtecintlwcc.com/wp-content/uploads/2023/09/tel-unity-drm-chamber.pdf"
 ]
]);
// This additional internal source identity is the exact 51-manual canonical
// public manifest, not authority to send excerpts, approve a target, or paint.
const canonicalManifestSHA='adf3fcfaa51b378a15432eb3c7479cd81c877ed340988d8da52321ca187bbd67';
function readCanonicalPublicSources(manifest){
 try{
  if(manifest?.schema!==1||manifest.manifestSHA!=='c541d06f9f639a0164397b11d2cb610c4b4939c925ad427cfaa6b44715c65168'||!Array.isArray(manifest.rows)||manifest.rows.length!==51||boundedSourceSHA256(JSON.stringify(manifest))!==canonicalManifestSHA)return null;
  const result=new Map(),ids=new Set(),urls=new Set();let pages=0;
  for(const r of manifest.rows){
   if(!r||Object.keys(r).length!==5||!['id','sha256','bytes','pages','sourceUrl'].every(k=>Object.hasOwn(r,k))||!/^[a-z0-9-]+$/u.test(r.id)||!/^[a-f0-9]{64}$/u.test(r.sha256)||!Number.isSafeInteger(r.bytes)||r.bytes<1||!Number.isSafeInteger(r.pages)||r.pages<1||r.pages>400||ids.has(r.id)||result.has(r.sha256)||urls.has(r.sourceUrl))return null;
   const u=new URL(r.sourceUrl);if(u.protocol!=='https:'||u.username||u.password||u.hash)return null;
   result.set(r.sha256,r.sourceUrl);ids.add(r.id);urls.add(r.sourceUrl);pages+=r.pages;
  }
  if(pages!==384||[...sources].some(([sha,url])=>result.get(sha)!==url))return null;
  return result;
 }catch{return null;}
}
const canonicalSourceIdentity=readCanonicalPublicSources(canonicalPublicManifest);
const canonicalSources=canonicalSourceIdentity??sources;
// Public-origin metadata only. The explicit current source opt-in and owner
// proof in layout/public-sentence-fallback remain independently mandatory.
export function verifiedCanonicalPublicSourceOrigin(digest,bytes,pages){
 const url=canonicalSourceIdentity?.get(digest);if(!url)return null;
 const row=canonicalPublicManifest.rows.find(r=>r.sha256===digest&&r.bytes===bytes&&r.pages===pages&&r.sourceUrl===url);
 return row?Object.freeze({sha256:digest,bytes,pages,url}):null;
}
// Size is only an inexpensive local pre-hash candidate, never an origin
// or lookup permission. The canonical SHA must still be matched later.
// Only this bounded, exact installed public source may retain its ordinary
// original reader above the independent native-worker 8 MiB ceiling.
// Its upper boundary is the existing application upload size, not a new
// 16 MiB cap; active decoded page costs govern worker concurrency.
// The actual source hash must be verified again by its private upload lease.
export function verifiedCanonicalLargeOrdinarySource(digest,bytes){
 if(!Number.isSafeInteger(bytes)||bytes<=8*1024*1024||bytes>60*1024*1024||!canonicalSourceIdentity?.has(digest))return null;
 const row=canonicalPublicManifest.rows.find(r=>r.sha256===digest&&r.bytes===bytes&&r.pages<=24);
 return row?verifiedCanonicalPublicSourceOrigin(digest,bytes,row.pages):null;
}
export function canonicalPublicSourceByteCandidate(bytes){
 return !!canonicalSourceIdentity&&Number.isSafeInteger(bytes)&&bytes>0&&bytes<=60*1024*1024&&canonicalPublicManifest.rows.some(r=>r.bytes===bytes);
}
export const verifiedPublicSource=digest=>canonicalSources.get(digest)??null;
// External public query scope stays exactly the independently reviewed original 21.
export const verifiedPublicQuerySource=digest=>sources.get(digest)??null;
const normalize=(value)=>value.normalize('NFC').replace(/\s+/gu,' ').trim();
const forbidden=/\b(?:passwords?|passcodes?|credentials?|private keys?|access tokens?|api[- ]?keys?|secrets?|serial number|asset tag|employee id|lot id|wafer id|machine id|operator name|customer id)\b|序號|機台編號|資產編號|密碼|登入權杖|[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u202A-\u202E\u2066-\u2069]|\b(?:https?:\/\/|www\.)|\.(?:docx?|pdf|xlsx?|pptx?|txt)\b|[\w+.-]+@[\w.-]+\.[a-z]{2,}/iu;
// This returns only a short passage actually present in the proved public source.
// It does not publish the passage, authorize other editions, or infer ownership.
export function prepareVerifiedPublicExcerpt({documentDigest,sections,page,text}={}){
 const publicSource=sources.get(documentDigest);
 if(!publicSource||!Number.isInteger(page)||page<1||!Array.isArray(sections)||page>sections.length||typeof text!=='string'||text.length>720||forbidden.test(text)||textDisallowsEgress(text))return null;
 const query=normalize(text);
 const words=query.match(/[\p{L}\p{N}]+(?:[-’'][\p{L}\p{N}]+)*/gu)??[];
 if(query.length<12||query.length>360||words.length<2||words.length>45)return null;
 const exact=(sections[page-1]?.units??[]).some(unit=>typeof unit?.text==='string'&&normalize(unit.text).includes(query));
 if(!exact)return null;
 return {query,publicSource,page};
}
