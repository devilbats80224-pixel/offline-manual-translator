import path from 'node:path';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {encodeLiteReadingCatalogue} from './lite-catalog-pack.mjs';
import {readTrainedNativeCanonicalTarget,readTrainedNativeCanonicalOrigin} from '../src/reviewed-accepted-page-associations.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const originKey=o=>JSON.stringify([o.edition,o.page,o.kind,o.evidenceSHA]);
const pairKey=(s,t)=>s+':'+t;
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const fail=s=>{throw Error('Public approved derived model boundary: '+s);};
export const publicCorpusTitle='核對的半導體專業翻譯語料與關聯庫';
export function buildPublicApprovedAuthority({pack,positive,index,resolveTarget=readTrainedNativeCanonicalTarget,resolveOrigin=readTrainedNativeCanonicalOrigin}){
 if(pack?.schema!=='accepted-page-associations-v1'||positive?.schema!=='exact-current-positive-reference-index-v1'||positive.pairCount!==pack.pairs.length||positive.associationLedgerSHA!==pack.ledgerSHA)fail('source authority identity');
 const bits=Buffer.from(positive.eligibleBits,'base64'),eligible=i=>Boolean(bits[i>>3]&(1<<(i%8)));if(bits.length!==Math.ceil(pack.pairs.length/8))fail('positive extent');
 const rows=new Map();
 const add=(e,origins)=>{const r=e.targetRef;if(!['pair','recovered-pair'].includes(r?.kind))return;const id=r.pairOrdinal,sourceSHA=r.originalSourceSHA??r.sourceSHA,targetSHA=r.targetSHA;
  if(!Number.isSafeInteger(id)||!eligible(id)||pack.pairs[id]?.sourceSHA!==sourceSHA||!hex(targetSHA))fail('noncurrent pair in public native index');
  let record=rows.get(id);if(!record){record={pairOrdinal:id,sourceSHA,targetSHA,origins:new Map()};rows.set(id,record);}else if(record.sourceSHA!==sourceSHA||record.targetSHA!==targetSHA)fail('conflicting public native target reference');
  for(const o of origins)record.origins.set(originKey(o),o);
 };
 for(const e of Object.values(index.directExactSourceMap??{}))add(e,e.sourceEvidenceRefs??[]);
 for(const e of index.additionalCanonicalPairActions??[])add(e,e.sourceEvidenceRefs??[]);
 for(const e of index.canonicalOriginExtensions??[]){const x=rows.get(e.pairOrdinal);if(!x)fail('origin extension without approved path');for(const o of e.origins)x.origins.set(originKey(o),o);}
 for(const e of index.recoveredCanonicalPairActions??[])add(e,e.recoveredScopes.map(o=>({edition:o.edition,page:o.page,kind:o.role,evidenceSHA:o.evidenceSHA})));
 const count=pack.pairs.filter((_,i)=>eligible(i)).length;if(rows.size!==count||count!==index.effectiveCanonicalAuthority?.eligiblePairs)fail('incomplete current native-approved corpus');
 let retired=0,origins=0,corrected=0;
 const result=pack.pairs.map((p,i)=>{if(!eligible(i)){retired++;return {sourceSHA:p.sourceSHA,targetSHA:p.targetSHA,translation:'',origins:[]};}
 const r=rows.get(i);if(!r?.origins.size)fail('missing exact source owner');
 const translation=resolveTarget(r);if(typeof translation!=='string'||H(translation)!==r.targetSHA)fail('current canonical target not proved');
 const current=[...r.origins.values()];for(const o of current){if(resolveOrigin({...r,edition:o.edition,page:o.page,role:o.kind,evidenceSHA:o.evidenceSHA})!==translation)fail('current origin not proved');}
 origins+=current.length;if(p.targetSHA!==r.targetSHA)corrected++;
 return {sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,translation,origins:current};
 });
 // Keep the historical ordinal/hash tombstones without source text/target,
 // and retain only seeds still bound to an independently approved current
 // exact edition/page/body target. Never reassign a stale frame receipt.
 const active=new Map(result.filter((_,i)=>eligible(i)).map(r=>[pairKey(r.sourceSHA,r.targetSHA),r]));
 const seeds=pack.seeds.filter(s=>active.get(pairKey(s.unitSha,s.targetSha))?.origins.some(o=>o.edition===s.edition&&o.page===s.page&&o.kind==='body'));
 const sanitized={...pack,pairs:result,seeds};
 if(Object.values(positive.canonicalRefs).some(i=>!eligible(i)))fail('canonical positive reference includes excluded pair');
 return {pack:sanitized,positive,receipt:{title:publicCorpusTitle,eligiblePairs:count,retiredTargetsOmitted:retired,activeSourceOrigins:origins,effectiveCorrections:corrected,currentSeeds:seeds.length,excludedSeeds:pack.seeds.length-seeds.length,derivedAuthoritySHA:H(JSON.stringify(sanitized)),wholeManualOriginalsIncluded:false,wholePageFramesIncluded:false,unapprovedDraftsIncluded:false}};
}
// Technical phrase relations and the native model share exactly one current
// approved target for the same original edition/page/body-source fingerprint.
// A legacy phrase may be an independently sourced unmatched relation, but
// must never be a competing target for an existing native source action.
export function verifyPublicTechnicalNativeAuthority(technical,pack,coverage=null){
 if(!Array.isArray(technical)||!Array.isArray(pack?.pairs))fail('invalid technical source authority');
 const scope=new Map();
 for(const p of pack.pairs)for(const o of p.origins??[]){if(o.kind!=='body')continue;const key=JSON.stringify([o.edition,o.page,p.sourceSHA]),rows=scope.get(key)??[];rows.push(p);scope.set(key,rows);}
 const covered=new Map();
 if(coverage!==null){
  if(coverage?.schema!=='current-reviewed-technical-native-whole-coverage-v1'||coverage.technicalSHA!==H(JSON.stringify(technical))||coverage.sourceOnly!==true||coverage.paintAuthority!==false||coverage.saveAuthority!==false||coverage.automaticStore!==false||!Array.isArray(coverage.proofs))fail('technical whole source coverage identity');
  for(const q of coverage.proofs){
   const {evidenceSHA,...core}=q,p=pack.pairs[q.pairOrdinal],g=technical.find(v=>v.group===q.group);
   if(!g||H(JSON.stringify(g))!==q.groupSHA||q.edition!==g.edition||q.page!==g.page||!p||p.sourceSHA!==q.sourceSHA||p.targetSHA!==q.targetSHA||!p.origins.some(o=>JSON.stringify(o)===JSON.stringify(q.origin))||q.origin.edition!==g.edition||q.origin.page!==g.page||H(JSON.stringify(core))!==evidenceSHA||q.sourceOnly!==true||q.paintAuthority!==false||q.saveAuthority!==false||q.automaticStore!==false||!['exact-subsource-of-current-approved-whole','reviewed-raised-degree-complete-source'].includes(q.witness?.kind)||!Array.isArray(q.witness.members))fail('technical whole source coverage proof');
   for(const m of q.witness.members){
    const key=JSON.stringify([g.group,m.ordinal]),r=g.rows.find(v=>v.index===m.ordinal);
    if(covered.has(key)||!r||r.sourceSHA!==m.sourceSHA||r.targetSHA!==m.targetSHA)fail('technical whole source member mismatch');
    covered.set(key,m);
   }
  }
 }
 let exact=0,unmatched=0,wholeSourceCovered=0;
 for(const group of technical)for(const row of group.rows??[]){
  if(!hex(group.edition)||!Number.isSafeInteger(group.page)||!hex(row.sourceSHA)||!hex(row.targetSHA)||typeof row.target!=='string'||H(row.target)!==row.targetSHA)fail('invalid technical phrase source/target digest');
  const hits=scope.get(JSON.stringify([group.edition,group.page,row.sourceSHA]));
  if(!hits?.length){unmatched++;if(coverage!==null){if(!covered.delete(JSON.stringify([group.group,row.index])))fail('missing current technical whole source coverage');wholeSourceCovered++;}continue;}
  if(hits.length!==1||hits[0].targetSHA!==row.targetSHA||hits[0].translation!==row.target)fail('technical/native current exact source target mismatch');
  exact++;
 }
 if(coverage!==null&&covered.size)fail('obsolete technical whole source coverage member');
 return Object.freeze(coverage===null?{exact,unmatched}:{exact,unmatched,wholeSourceCovered,uncovered:unmatched-wholeSourceCovered});
}
// Explicit archive-only runtime inputs must not ride along with a public
// derived model. No original PDFs, raster pages, or draft readings are read
// from these files by this build; the actual user's local upload is required.
const omitted=new Map([
 ['public-draft-result-pack.json',[]],
 ['public-historical-draft-catalog.json',{schema:'public-exact-historical-draft-v1',approval:'unapproved-draft',automaticStore:false,paintAuthority:false,rows:[],recoveredGroups:[],separateDispositions:{},bulkDraftMeta:{}}],
 ['public-embedded-image-draft-catalog.json',{schema:'public-exact-embedded-image-reading-v1',semanticApproved:false,automaticStore:false,paintAuthority:false,pages:[],assets:[],legacyWordmarkFullSourceReviews:[]}],
 ['public-accepted-callback-archive-proof.json',[]],
 ['public-accepted-callback-batch-proof.json',[]],
 ['public-retained-searchable-frame-proof.json',[]],
 ['public-retained-reading-alignment.json',{schema:'public-exact-retained-source-alignment-v1',sourceOnly:true,semanticApproved:false,automaticStore:false,paintAuthority:false,rows:[],existingRecoveredGroups:[],directRows:[],currentRecoveredReadingClearances:[],currentRetainedOperationalCorrections:[]}]
]);
export const omittedPublicDraftCatalogues=Object.freeze([...omitted.keys(),'public-draft-first-preview.mjs','recovered-reviewed-preview-data.mjs','retained-archive-build-binding.mjs']);
export function publicDerivedModelPlugin(authority){
 const root=path.resolve('src'),allowed=new Set([...omittedPublicDraftCatalogues,'reviewed-accepted-page-associations.json','positive-approved-semantic-reference-index.json'].map(x=>path.join(root,x)));
 const filter=/^\.\/(?:public-draft-result-pack\.json|public-historical-draft-catalog\.json|public-embedded-image-draft-catalog\.json|public-retained-reading-alignment\.json|public-accepted-callback-archive-proof\.json|public-accepted-callback-batch-proof\.json|public-retained-searchable-frame-proof\.json|recovered-reviewed-preview-data\.mjs|public-draft-first-preview\.mjs|retained-archive-build-binding\.mjs|reviewed-accepted-page-associations\.json|positive-approved-semantic-reference-index\.json)$/;
 return {name:'public-reviewed-derived-model-boundary',setup(api){
  api.onResolve({filter},a=>{const f=path.resolve(a.resolveDir,a.path);if(allowed.has(f))return {path:f,namespace:'public-approved-derived'};});
  api.onLoad({filter:/.*/,namespace:'public-approved-derived'},a=>{
   if(!allowed.has(a.path))fail('unexpected catalogue');const n=path.basename(a.path);
   if(n==='public-draft-first-preview.mjs')return {loader:'js',contents:'const empty=Object.freeze([]);function read(){return empty;}Object.defineProperty(read,"preload",{value:async()=>false});export default read;'};
   if(n==='recovered-reviewed-preview-data.mjs')return {loader:'js',contents:'export default Object.freeze([]);'};
   if(n==='retained-archive-build-binding.mjs')return {loader:'js',contents:'export default null;'};
   if(omitted.has(n))return {loader:'js',contents:'export default '+JSON.stringify(omitted.get(n))+';'};
   const data=n==='reviewed-accepted-page-associations.json'?authority.pack:authority.positive;
   const raw=JSON.stringify(data),packed=encodeLiteReadingCatalogue(raw),keys=Object.keys(data),getters=keys.map(k=>'get '+JSON.stringify(k)+'(){return read()['+JSON.stringify(k)+'];}').join(',');
   return {loader:'js',resolveDir:path.resolve('.'),contents:'import {gunzipSync,strFromU8} from "fflate";import {decodeCoreCatalogueBytes} from "./src/core-catalogue-decode.mjs";let memo;const read=()=>memo??=JSON.parse(strFromU8(gunzipSync(decodeCoreCatalogueBytes('+JSON.stringify(packed)+'))));export default Object.freeze({'+getters+'});'};
  });
 }};
}
export async function readPublicDerivedAuthority(index,expected){const packRaw=await readFile('src/reviewed-accepted-page-associations.json'),positiveRaw=await readFile('src/positive-approved-semantic-reference-index.json');if(H(packRaw)!==expected.associationFileSHA||H(positiveRaw)!==expected.positiveIndexSHA)fail('pinned original source authority');const result=buildPublicApprovedAuthority({pack:JSON.parse(packRaw),positive:JSON.parse(positiveRaw),index});const technicalRaw=await readFile('src/public-technical-phrase-pack.json'),coverageRaw=await readFile('src/current-reviewed-technical-native-coverage.json'),coverage=JSON.parse(coverageRaw);if(coverage.associationFileSHA!==expected.associationFileSHA)fail('technical coverage source association pin');result.receipt.currentTechnicalNativeAuthority=verifyPublicTechnicalNativeAuthority(JSON.parse(technicalRaw),result.pack,coverage);result.receipt.currentTechnicalPhraseSHA=H(technicalRaw);result.receipt.currentTechnicalWholeCoverageSHA=H(coverageRaw);const extRaw=await readFile('src/approved-native-group-source-extent.json'),ext=JSON.parse(extRaw),wanted=new Set();for(const r of result.pack.pairs)for(const o of r.origins)if(o.kind==='body-group')wanted.add(JSON.stringify([o.edition,o.page,r.sourceSHA,r.targetSHA,o.evidenceSHA]));if(ext.associationFileSHA!==expected.associationFileSHA||ext.positiveIndexSHA!==expected.positiveIndexSHA||ext.schema!=='approved-native-body-group-source-extents-v1'||ext.rows.length!==wanted.size)fail('approved group extent authority');for(const r of ext.rows){if(!Number.isSafeInteger(r.characters)||r.characters<1||!wanted.delete(JSON.stringify([r.edition,r.page,r.sourceSHA,r.targetSHA,r.evidenceSHA])))fail('unapproved group extent');}if(wanted.size)fail('missing current group extent');result.receipt.approvedGroupOrigins=ext.rows.length;result.receipt.approvedGroupExtentSHA=H(extRaw);return result;}
