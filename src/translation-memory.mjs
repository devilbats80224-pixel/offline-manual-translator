import {completeVerifiedRelationSource} from './verified-relation-source.mjs';
import {cleanLocalNativeActions} from './local-native-action-format.mjs';
import {exactSourceSHA256 as nativeSourceSHA} from './bounded-source-sha.mjs';
import {unrelatedDomainSenseIssues,isUnrelatedDomainSenseIssue,equipmentModelSpans} from './domain-source-sense.mjs';
import {canonicalMiraWipeReading} from './approved-domain-relations.mjs';
import {sourceSlotBinding} from './private-reviewed-source-association.mjs';
import {reviewedRasterAssociation,validReviewedRasterWords} from './private-reviewed-raster-association.mjs';
import {translationIssues} from './translation-quality.mjs';
const schema='paperflow-corrections-v1';
const normalize=s=>s.trim().replace(/\s+/gu,' ');
const modelTitles=[
 {scope:'fab:amat-p5000-pecvd',label:'AMAT P5000／PE-CVD',match:/^(?:(?:AMAT|Applied Materials)\s+)?P5000\s+PE[- ]?CVD\s+(?:SOP|operating procedures?)[:.]?$/iu},
 {scope:'fab:amat-p5000-chamber-a-teos',label:'AMAT P5000／腔室 A TEOS',match:/^(?:(?:RIT\s+)?Title:\s+)?(?:(?:AMAT|Applied Materials)\s+)?P5000\s+Chamber\s+A\s*[-–—:]?\s*TEOS(?:\s+SOP)?[:.]?$/iu},
 {scope:'fab:lam-2300-exelan-flex-hotplate-oxide',label:'Lam 2300 Exelan Flex／氧化物蝕刻熱板',match:/^Lam\s+2300\s+Exelan\s+Flex\s+Oxide\s+Etch\s+Hot\s+Plate(?:\s+PM(?:\s+Procedure)?)?[:.]?$/iu},
];
const scopes=new Set(['fab','litho','fab:amat-endura-degas','fab:amat-endura-preclean','fab:amat-endura-transfer','fab:amat-endura-buffer',...modelTitles.map(x=>x.scope)]);
const enduraModule=/^(?:(?:AMAT|Applied Materials)[®™*]?\s+)?Endura[®™*]*(?:\s+PVD)?\s+(Degas|Preclean|Transfer|Buffer)\s+Chamber(?:\s+(?:(?:PM\s+)?(?:SOP|Procedures?)|PM))?(?:\s*\(cont[’']?d\))?[:.]?$/iu;
const docScope=/^(?:fab|litho):document-[a-f0-9]{64}$/u;
const verifiedScope=scope=>typeof scope==='string'&&(docScope.test(scope)||scopes.has(scope)&&scope.includes(':'));
export const isNamedCorrectionScope=scope=>verifiedScope(scope)&&!docScope.test(scope);
const scopeLabel=scope=>docScope.test(scope)?'僅同一份原檔':modelTitles.find(x=>x.scope===scope)?.label??(verifiedScope(scope)?'AMAT Endura／'+scope.split('-').at(-1):'舊記錄，僅供校對參考');
export function fileCorrectionScope(profile,digest){
 return /^(?:fab|litho)$/u.test(profile)&&/^[a-f0-9]{64}$/u.test(digest??'')?profile+':document-'+digest:profile;
}
export const isLegacyCorrection=scope=>!verifiedScope(scope);
export function namedCorrectionHeading(raw){
 const title=normalize(raw.normalize('NFKC'));
 const hit=title.match(enduraModule);
 return hit?'fab:amat-endura-'+hit[1].toLowerCase():modelTitles.find(rule=>rule.match.test(title))?.scope??null;
}
export function detectCorrectionScope(sections,profile){
 if(profile!=='fab')return profile;
 // The already parsed document is the authority. A later title can revoke
 // a named scope; a mixed document uses the exact-file scope at the caller.
 let named=null;
 for(const section of sections)for(const unit of section.units)for(const heading of unit.text.split(/\r?\n/u)){
   const scope=namedCorrectionHeading(heading);
   if(scope){if(named&&named!==scope)return profile;named=scope;}
 }
 return named??profile;
}
export const memoryKey='paperflow.private-corrections.v1';
function check(item,{retainInactiveSense=false}={}){
 const quality=(source,target)=>translationIssues(source,target).filter(x=>!retainInactiveSense||!isUnrelatedDomainSenseIssue(x));
 const {scope,source,translation}=item??{};
 if(!scopes.has(scope)&&!docScope.test(scope)||typeof source!=='string'||typeof translation!=='string')
   throw Error('修正檔的文句或適用情境不符。');
 if(item?.association?.role==='rotated-raster'){
   const raster=reviewedRasterAssociation(item.association,scope);
   if(!raster||!validReviewedRasterWords(source,translation)||quality(source,translation).length)
    throw Error('原圖位置、核對文句或保留資料不符。');
   return {scope,source,translation,association:raster};
 }
 const association=item?.association===undefined?null:sourceSlotBinding(item.association,scope);
 if(item?.association!==undefined&&!association)throw Error('原文件欄位核對資料不符。');
 // Preserve printed model spelling and spacing in correction payloads.
 // The lookup may use a normalized key, but its live identity fence below
 // still requires the exact original model span. Ordinary prose is unchanged.
 const modelBound=equipmentModelSpans(source).length>0||unrelatedDomainSenseIssues(source,translation).includes('printed-equipment-model-identity');
 const nativeActions=item.nativeActions===undefined?null:cleanLocalNativeActions(item.nativeActions);
 const pendingNativeActions=item.pendingNativeActions===undefined?null:cleanLocalNativeActions(item.pendingNativeActions);
 if(item.nativeActions!==undefined&&(!nativeActions||nativeActions.some(a=>a.sourceSHA!==nativeSourceSHA(source)))||item.pendingNativeActions!==undefined&&(!pendingNativeActions||pendingNativeActions.some(a=>a.sourceSHA!==nativeSourceSHA(source))))throw Error('核准原生來源不符。');
 const original=association||modelBound||nativeActions||pendingNativeActions?source:normalize(source),zh=modelBound?translation:normalize(translation);
 if(!association&&!completeVerifiedRelationSource(original))throw Error('獨立詞語請使用已核對的來源角色或術語詞庫；來源完整語意才收入修正記憶。');
 // Whitespace-normalized storage must not hide a changed printed model span.
 if(!retainInactiveSense&&unrelatedDomainSenseIssues(source,translation).includes('printed-equipment-model-identity')||!/[\p{Script=Han}]/u.test(zh)||quality(original,zh).length)throw Error('修正未通過數字、條件或動作核對，請先對照原文。');
 return {scope,source:original,translation:zh,...(association?{association}:{}),...(nativeActions?{nativeActions}:{}),...(pendingNativeActions?{pendingNativeActions}:{})};
}
export const correctionSourceSlotKey=x=>!x.association&&!equipmentModelSpans(x.source).length?normalize(x.source):x.source;
const reviewedKey=x=>JSON.stringify(x.association?.role==='rotated-raster'
 ?[x.scope,x.association.page,x.source,'rotated-raster',x.association.box]
 :[x.scope,x.association?.page,correctionSourceSlotKey(x)]);
export function rememberCorrection(items,entry){
 const next=check(entry),at=items.findIndex(x=>Boolean(x.association)===Boolean(next.association)&&reviewedKey(x)===reviewedKey(next));
 if(at<0)return [...items,next];
 return items.map((x,i)=>i===at?next:x);
}
export function findCorrection(items,scope,source){
 const original=normalize(source);
 return items.find(x=>!x.association&&x.scope===scope&&normalize(x.source)===original&&!unrelatedDomainSenseIssues(x.source,x.translation).length&&!unrelatedDomainSenseIssues(source,x.translation).length)?.translation??null;
}
export function hasScopedCorrections(items,scope){
 return verifiedScope(scope)&&items.some(item=>item.scope===scope&&!unrelatedDomainSenseIssues(item.source,item.translation).length);
}
export function findScopedCorrection(items,scope,source){
 return verifiedScope(scope)?findCorrection(items,scope,source):null;
}
export function isReviewedCorrection(items,scope,source,candidate){
 const exact=findScopedCorrection(items,scope,source);
 return typeof candidate==='string'&&exact!==null&&canonicalMiraWipeReading(source,exact)===canonicalMiraWipeReading(source,equipmentModelSpans(source).length?candidate:normalize(candidate));
}
function mergeCorrectionRows(local,incoming,{retainInactiveSense=false}={}){
 const list=[...local],key=x=>JSON.stringify([Boolean(x.association),reviewedKey(x)]),seen=new Set(list.map(key));
 for(const entry of incoming){
   const item=check(entry,{retainInactiveSense});
   const k=key(item);if(!seen.has(k)){seen.add(k);list.push(item);}
 }
 return list;
}
export function mergeCorrections(local,incoming){return mergeCorrectionRows(local,incoming);}
export function serializeCorrections(values){
 // Existing inactive readings remain in exported historical bytes; they
 // cannot be returned from an active lookup or admitted as a new correction.
 const all=values.map(x=>check(x,{retainInactiveSense:true})),items=all.filter(x=>!x.association),reviewedSlots=all.filter(x=>x.association);
 return JSON.stringify({schema,items,...(reviewedSlots.length?{reviewedSlots}:{})},null,2);
}
export function readCorrections(json,{contextual='deny',retainInactiveSense=false}={}){
 if(typeof json!=='string')throw Error('修正檔格式不符。');
 const m=JSON.parse(json);
 const slots=m.reviewedSlots===undefined?[]:m.reviewedSlots;
 if(m.schema!==schema||!Array.isArray(m.items)||!Array.isArray(slots)||
   m.items.some(x=>x?.association!==undefined)||slots.some(x=>!x?.association))
  throw Error('無法讀取修正檔。');
 if(slots.some(x=>x.association?.version===2)&&!['trusted-local','transport-only'].includes(contextual))throw Error('整批原位譯文必須核對批次指紋後明確匯入。');
 const keys=slots.map(reviewedKey);
 if(new Set(keys).size!==keys.length)throw Error('修正檔包含重複原文件欄位。');
 return mergeCorrectionRows([],m.items.concat(slots),{retainInactiveSense:contextual==='trusted-local'||retainInactiveSense===true&&contextual==='deny'});
}
export function correctionsMarkdown(items){
 const safe=t=>t.replace(/[&<>]/gu,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[ch]));
 return '# 私有修正清單\n\n已確認 '+items.length+' 筆。此檔供查看；要讓另一台電腦套用，請匯入 JSON 修正檔。\n\n'+items.map((entry,i)=>{
  const q=check(entry,{retainInactiveSense:true});
  return '## '+(i+1)+' · '+scopeLabel(q.scope)+(unrelatedDomainSenseIssues(q.source,q.translation).length?'（歷史詞義待覆核，未套用）':'')+'\n\n原文：'+safe(q.source)+'\n\n繁中：'+safe(q.translation);
 }).join('\n\n');
}
