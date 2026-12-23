// Read-only local audit. Usage: node scripts/audit-approved-domain-relations.mjs <frozen-corpus-directory>.
// Never loads models or exports source/candidate text. The archive stays outside Git.
import fs from 'node:fs';
import path from 'node:path';
import {renderText,parseGlossary,glossarySeed,verifySavedProcedure,tokens} from '../src/core.mjs';
import {readApprovedDomainRelation,withApprovedDomainTerms,cassetteRelation,canonicalMiraWipeReading} from '../src/approved-domain-relations.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
const root=path.resolve(process.argv[2]??'');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'queue.json'),'utf8'));
const terms=parseGlossary(glossarySeed);
const counts={documents:0,sourceRows:0,directRows:0,cassetteRows:0,cassetteDirectRows:0,reticleRows:0,miraRows:0,miraTokenRows:0,historicalMiraAliasRows:0,photoresistFlakeRows:0,photoresistFlakeTokenRows:0};
const fail=[],directDocs=new Set(),ids=new Set();
for(const item of manifest.rows){
 if(!/^[a-z0-9-]+$/u.test(item.id)||ids.has(item.id)||!/^[a-f0-9]{64}$/u.test(item.sha256))throw Error('Unverified archive manifest row');
 ids.add(item.id);counts.documents++;
 const units=fs.readFileSync(path.join(root,item.id,'units.jsonl'),'utf8').trim().split('\n').map(JSON.parse);
 const pages=new Map();
 for(const u of units){
  if(!/^\d+:\d+$/u.test(u.uid)||typeof u.source!=='string')throw Error('Unverified source-unit record');
  const key=u.uid.split(':')[0],p=pages.get(key)??[];
  pages.set(key,[...p,u.source]);
 }
 for(const u of units){
  counts.sourceRows++;
  const s=u.source,lines=pages.get(u.uid.split(':')[0]);
  const relation=readApprovedDomainRelation(s,lines),map=withApprovedDomainTerms(s,terms,lines),spans=tokens(s,map);
  if(/\bcassettes?\b/iu.test(s)){
   counts.cassetteRows++;if(relation!==null)counts.cassetteDirectRows++;
   if(cassetteRelation(s,lines)==='光罩匣')counts.reticleRows++;
  }
  if(/\bmirawipes?\b/iu.test(s.replace(/https?:\/\/\S+/giu,''))){
   counts.miraRows++;
   if(spans.some(x=>/^MiraWIPES?[®™]?$/iu.test(x.old)&&/高纖無塵布/u.test(x.value)))counts.miraTokenRows++;
   if(typeof u.draft==='string'&&canonicalMiraWipeReading(s,u.draft)!==u.draft)counts.historicalMiraAliasRows++;
  }
  if(/\bphoto\s*resist flakes\b/iu.test(s)){
   counts.photoresistFlakeRows++;
   if(spans.some(x=>/photo\s*resist flakes/iu.test(x.old)&&/光阻碎屑/u.test(x.value)))counts.photoresistFlakeTokenRows++;
  }
  if(relation===null)continue;
  counts.directRows++;directDocs.add(item.id);
  const opts={nativePageLines:lines,maintenanceContext:true};
  try{
   const result=await renderText(s,terms,()=>{throw Error('unexpected inference')},opts);
   if(result.text!==relation||result.untranslated||!await verifySavedProcedure(s,result.text,terms,opts))fail.push([item.id,u.uid,'direct-or-saved-mismatch']);
   const errors=translationIssues(s,result.text,true);
   if(errors.length)fail.push([item.id,u.uid,...errors]);
  }catch{fail.push([item.id,u.uid,'unexpected-inference']);}
 }
}
console.log(JSON.stringify({manifestSHA:manifest.manifestSHA,...counts,directDocuments:directDocs.size,fail,
 scope:'source-only approved relation and nomenclature; not a full linguistic or PDF-rendering acceptance'},null,2));
if(fail.length||counts.miraRows!==counts.miraTokenRows||counts.photoresistFlakeRows!==counts.photoresistFlakeTokenRows)process.exitCode=1;
