// A previously qualified physical snapshot is evidence of what was seen,
// not authority to substitute a retired target for a newer approved one.
// Preserve exact source shard bytes; omit only this specifically catalogued
// historical frame from active transport until a full typed successor exists.
import {createHash} from 'node:crypto';
import custody from '../src/current-qualified-semantic-revision-custody.json' with {type:'json'};
import approved from '../src/reviewed-accepted-page-associations.json' with {type:'json'};
import {verifyQualifiedSemanticRevision} from './install-current-qualified-semantic-revision.mjs';
const hash=x=>createHash('sha256').update(x).digest('hex'),J=x=>hash(JSON.stringify(x));
const dispositions=Object.freeze([Object.freeze({edition:'f7d1ad71431854d5ccae3501aee8fc7e71d8f58215b6f4d09b598d64af067677',page:1,ordinal:17,frameSHA:'b42ba6bc477c1b47c425391de9e126bdd21197e03ba50aabe68c30ef6a8be43c',packSHA:'29f254287b0a7ca145f173f33d4e009d92725af83d8a003eef1354b1e4712e23',revisionSHA:'e9a2e6fe9c8149b32c57719cc5f74e28288dde35809c50eda64852ba35c218e1',retainedProofSHA:'7f45f66ae8b034d152ad81d1e39483e289f0394229d9d9f53af63a265ad1e9d2'})]);
export function isAuditOnlyRetiredSemanticFrame(frame,pack){
 const d=dispositions.find(x=>x.edition===frame?.edition&&x.page===frame?.page);if(!d)return false;
 try{
  const revision=custody.proofs.find(x=>x.evidenceSHA===d.revisionSHA),row=frame.rows?.find(x=>x.rowId===d.ordinal);
  if(!revision||!verifyQualifiedSemanticRevision(revision)||revision.edition!==d.edition||revision.page!==d.page||revision.ordinal!==d.ordinal||J(frame)!==d.frameSHA||J(pack)!==d.packSHA||pack.allowReadingOnly!==true||frame.retainedSearchableProofSHA!==d.retainedProofSHA||frame.beforeSHA!==revision.beforeSHA||frame.afterSHA===revision.afterSHA||row?.source!==revision.source||row.translation!==revision.retired.translation)return false;
  const pairs=approved.pairs.filter(p=>p.sourceSHA===revision.sourceSHA&&p.origins.some(o=>o.edition===d.edition&&o.page===d.page&&o.kind==='body'));
  return pairs.length===1&&pairs[0].targetSHA===revision.targetSHA&&pairs[0].translation===revision.target&&pairs[0].origins.some(o=>o.evidenceSHA===d.revisionSHA)&&!pairs.some(p=>p.targetSHA===revision.retired.targetSHA);
 }catch{return false;}
}
