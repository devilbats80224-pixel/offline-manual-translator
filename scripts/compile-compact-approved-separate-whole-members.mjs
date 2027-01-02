// Compile only private retained source metadata into public-safe fingerprints.
// No original file, PNG, target text duplication, model, OCR or renderer.
import {createHash} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import manuals from '../src/public-draft-result-pack.json' with {type:'json'};
import extents from '../src/approved-native-group-source-extent.json' with {type:'json'};
import {matchApprovedGroupExtents} from '../src/approved-native-group-source.mjs';
import {readAcceptedPageAssociation,readPositiveApprovedSense} from '../src/reviewed-accepted-page-associations.mjs';
import {readRecoveredReviewedPreviewPage} from '../src/recovered-reviewed-preview.mjs';
import {readRetainedSearchablePage} from '../src/retained-searchable-archive.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),entries=[];
for(const key of new Set(extents.rows.map(r=>r.edition+':'+r.page))){
 const [edition,n]=key.split(':'),page=+n,pins=extents.rows.filter(r=>r.edition===edition&&r.page===page),manual=manuals.find(x=>x.rawSHA===edition),source=manual?.nativeSkeleton?.[page-1]?.units?.map(u=>u.orig);
 if(!source)continue;const proof=readRecoveredReviewedPreviewPage(manual,page)??readRetainedSearchablePage(manual,page);if(!proof||!same(proof.body?.lines,source))continue;
 for(const g of matchApprovedGroupExtents(source,pins)){
  const a=readAcceptedPageAssociation({edition,page,kind:'body-group',source:g.source}),positive=readPositiveApprovedSense(g.source,{edition,page,kind:'body-group'});
  if(!a||positive?.scope!=='exact-source-origin'||a.targetSHA!==positive.targetSHA||a.targetSHA!==g.ref.targetSHA||a.evidenceSHA!==g.ref.evidenceSHA)continue;
  const members=g.ordinals.map(i=>{const rows=proof.rows.filter(r=>r.rowId===i&&same(r.memberOrdinals,[i])&&r.source===source[i]&&r.translation===proof.body.result[i]),target=proof.body.result[i],single=readAcceptedPageAssociation({edition,page,kind:'body',source:source[i]});return rows.length===1&&typeof target==='string'&&target!==source[i]&&target.trim()&&/\p{Script=Han}/u.test(target)&&(!single||single.targetSHA===H(target))?{sourceSHA:H(source[i]),targetSHA:H(target),characters:target.length,target}:null;});
  if(members.some(m=>!m))continue;
  const separator=['',' '].find(sep=>members.map(m=>m.target).join(sep)===a.translation);if(separator===undefined)continue;
  entries.push({edition,page,sourceSHA:a.sourceSHA,targetSHA:a.targetSHA,evidenceSHA:a.evidenceSHA,priorReviewSHA:proof.proofSHA,separator,members:members.map(({target,...m})=>m)});
 }
}
const file=new URL('../src/compact-approved-separate-whole-members.json',import.meta.url),out=JSON.stringify({schema:'exact-reviewed-current-separate-whole-member-boundaries-v1',sourceOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false,entries},null,2)+'\n';
// Do not silently replace a fuller prior compact pack from an incomplete
// clean-derived checkout. New pins must be explicitly reviewed/updated.
if(process.argv.includes('--write')){const known=JSON.parse(await readFile(file,'utf8'));assert.ok(entries.length>=known.entries.length,'private source metadata incomplete');await writeFile(file,out);}else assert.equal(out,await readFile(file,'utf8'),'exact compact source evidence differs');
console.log(JSON.stringify({entries:entries.length,pages:new Set(entries.map(r=>r.edition+':'+r.page)).size,sha256:H(out),rawDocuments:0,rawFrames:0}));
