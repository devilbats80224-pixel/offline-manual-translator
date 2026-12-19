// Private receipts only. Run against a separately reviewed source inventory and
// candidate captures; never derive expected words from the translating code.
import {readFileSync,realpathSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve,sep} from 'node:path';
import {pathToFileURL} from 'node:url';
const sha=/^[0-9a-f]{64}$/u, rev=/^[0-9a-f]{40}$/u;
const regionKinds=['body','table','image'];
const surfaces=['translator','sop','export'];
const exactLiteral={
 'number':/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:[eE][+-]?\d+)?$/u,
 'number-unit':/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)\s*(?:nm|mm|cm|mL|kV|mA|s|ms|min|h|Pa|kPa|mTorr|Torr|rpm|sccm|°[CF]|[µμ]m|%)$/u,
 'part-number':/^(?=[A-Z0-9._/-]*\d)[A-Z][A-Z0-9]*(?:[._/-][A-Z0-9]+)*$/u,
 'model':/^(?=.*\d)[A-Z0-9][A-Z0-9._/-]*$/u,
 'url':/^https?:\/\/[^\s]+$/u,
};
const norm=s=>typeof s==='string'?s.trim().replace(/[\s\u00a0]+/gu,' '):'';
const han=/\p{Script=Han}/u;
const asArray=x=>Array.isArray(x)?x:[];
const key=(p,id)=>p+':'+id;
const actor=s=>norm(s).normalize('NFKC').toLowerCase();
const nonzeroSha=s=>sha.test(s??'')&&!/^0{64}$/u.test(s);
const ids=/\b(?=[A-Z0-9._/-]*\d)[A-Z][A-Z0-9]*(?:[._/-][A-Z0-9]+)*\b/gu;
const quantities=/(?<![A-Za-z0-9.])[-+−]?\d+(?:\.\d+)?(?![A-Za-z0-9.])/gu;
const unavoidable=s=>Array.from(new Set([...s.matchAll(ids),...s.matchAll(quantities)].map(m=>m[0])));
const hasForeignProse=(text,slot)=>{
 let remainder=text;
 const allowed=[...asArray(slot.protected),...asArray(slot.englishLiterals)].map(norm).filter(Boolean).sort((a,b)=>b.length-a.length);
 for(const word of allowed)remainder=remainder.split(word).join(' ');
 return /[A-Za-z]{2,}/u.test(remainder);
};
const matchesLiteral=(literal,text)=>{
 if(!norm(literal))return false;
 const raw=literal.replace(/[.*+?^${}()|[\]\\]/gu,'\\$&');
 return new RegExp('(?<![A-Za-z0-9_-])'+raw+'(?![A-Za-z0-9_-]|[./]\\d)','u').test(text);
};
export function verifyManualCorpus({cases,inventory,proof,expectedBuild,verifyArtifact}) {
 const failures=[]; let pages=0,rows=0;
 const fail=(code,doc='-',page=0,slot='-',surface='-')=>failures.push({code,doc,page,slot,surface});
 const index=(items,get,duplicate,doc='-')=>{
  const map=new Map();
  for(const item of asArray(items)){
    const id=get(item);
    if(!id||map.has(id))fail(duplicate,doc);else map.set(id,item);
  }
  return map;
 };
 const source=index(cases,d=>d?.id,'manifest-duplicate');
 const inv=index(inventory?.documents,d=>d?.id,'inventory-duplicate');
 const work=index(proof?.documents,d=>d?.id,'proof-duplicate');
 if(!source.size)fail('manifest-empty');
 if(!rev.test(expectedBuild??'')||proof?.build!==expectedBuild)fail('wrong-build');
 const author=actor(inventory?.translator),auditor=actor(inventory?.inventoryReviewer);
 if(!author||!auditor||author===auditor)fail('self-review');
 for(const id of new Set([...inv.keys(),...work.keys()]))if(!source.has(id))fail('unexpected-document',id);
 for(const [id,expected] of source){
  let substantive=0;
  const b=inv.get(id),p=work.get(id);
  if(!b||!p){fail('document-missing',id);continue;}
  if(!sha.test(expected.sourceSha??'')||b.sourceSha!==expected.sourceSha||p.sourceSha!==expected.sourceSha)fail('wrong-source',id);
  if(!Number.isSafeInteger(expected.pages)||expected.pages<1){fail('invalid-page-count',id);continue;}
  const pageMap=index(b.inventory,x=>x?.page,'page-duplicate',id);
  const rowMap=index(p.rows,r=>r&&key(r.page,r.id),'row-duplicate',id);
  for(const n of pageMap.keys())if(!Number.isSafeInteger(n)||n<1||n>expected.pages)fail('unexpected-page',id,n);
  for(let n=1;n<=expected.pages;n++){
   const q=pageMap.get(n);
   if(!q){fail('page-missing',id,n);continue;}
   pages++;
   const slots=index(q.slots,x=>x?.id,'source-row-duplicate',id);
   for(const region of regionKinds){
    const count=[...slots.values()].filter(s=>s.region===region).length;
    if(q.regions?.[region]!==(count?'checked':'none'))fail('region-unchecked',id,n,region);
   }
   if(!slots.size&&(!nonzeroSha(q.blankProof)||verifyArtifact&&!verifyArtifact(q.blankProof,'source')))fail('unverified-blank-page',id,n);
   for(const [sid,slot] of slots){
    rows++;
    const row=rowMap.get(key(n,sid));rowMap.delete(key(n,sid));
    if(!regionKinds.includes(slot.region)||!norm(slot.source))fail('invalid-source-row',id,n,sid);
    let reading=norm(slot.approvedReading),display=norm(slot.approvedDisplay)||reading;
    if(slot.type==='translate'){
     substantive++;
     const frozen=asArray(slot.protected);
     if(unavoidable(norm(slot.source)).some(token=>!frozen.some(protectedToken=>matchesLiteral(token,norm(protectedToken)))))fail('untracked-source-token',id,n,sid);
    }
    if(slot.type==='preserve'){
     if(!Object.hasOwn(exactLiteral,slot.reason)||!exactLiteral[slot.reason].test(norm(slot.source)))fail('invalid-exemption',id,n,sid);
     reading=display=norm(slot.source);
    }else if(slot.type!=='translate'||!han.test(reading)||!han.test(display)||reading===norm(slot.source)||display===norm(slot.source)||hasForeignProse(reading,slot)||hasForeignProse(display,slot)){
     fail('untranslated',id,n,sid);
    }
    if(!row){fail('row-missing',id,n,sid);continue;}
    const reviewer=actor(row.reviewer);
    if(!reviewer||reviewer===author)fail('self-review',id,n,sid);
    if(row.reading?.verified!==true||norm(row.reading?.text)!==reading)fail('reading-mismatch',id,n,sid,'reading');
    const guard=(text,surface)=>{
     if(asArray(slot.protected).some(token=>!matchesLiteral(token,text)))fail('protected-token',id,n,sid,surface);
    };
    guard(norm(row.reading?.text),'reading');
    const v=index(row.visible,x=>x?.surface,'surface-duplicate',id);
    for(const name of v.keys())if(!surfaces.includes(name))fail('unexpected-surface',id,n,sid,name);
    for(const s of surfaces){
     const item=v.get(s);
     if(!item){fail('surface-missing',id,n,sid,s);continue;}
     if(norm(item.text)!==display)fail('visible-text-mismatch',id,n,sid,s);
     guard(norm(item.text),s);
     if(item.inPlace!==true||item.clipped!==false||!nonzeroSha(item.artifact))fail('visible-geometry',id,n,sid,s);
     if(verifyArtifact&&!verifyArtifact(item.artifact,s))fail('artifact-unverified',id,n,sid,s);
     if(s==='export'&&item.reopened!==true)fail('export-not-reopened',id,n,sid,s);
    }
   }
  }
  if(!substantive)fail('no-reviewed-translation',id);
  for(const item of rowMap.values())fail('unexpected-row',id,item.page,item.id);
 }
 return {ok:failures.length===0,documents:source.size,pages,rows,failures};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [catalog,inventory,proof,approvalFile,approvalSHA,artifacts]=process.argv.slice(2);
 if(!catalog||!inventory||!proof||!approvalFile||!approvalSHA||!artifacts){
  console.error('Usage: node scripts/verify-manual-corpus.mjs <pinned-manifest.json> <independent-inventory.json> <private-output-proof.json> <independent-approval.json> <approval-sha-from-reviewer> <private-artifact-folder>');
  process.exitCode=2;
 }else{
  const digest=b=>createHash('sha256').update(b).digest('hex');
  const bound=(path,expected)=>{
   const b=readFileSync(path);
   if(!nonzeroSha(expected)||digest(b)!==expected)throw Error('unapproved-receipt');
   return JSON.parse(b.toString('utf8'));
  };
  try{
   const approval=bound(approvalFile,approvalSHA);
   const cases=asArray(bound(catalog,approval.catalogSHA).cases).map(d=>({id:d.id,sourceSha:d.sourceSha??d.sha256,pages:d.pages}));
   const independentInventory=bound(inventory,approval.inventorySHA);
   const outputProof=bound(proof,approval.proofSHA);
   if(actor(independentInventory.translator)!==actor(approval.translator)
      ||actor(independentInventory.inventoryReviewer)!==actor(approval.inventoryReviewer)
      ||asArray(outputProof.documents).some(doc=>asArray(doc.rows).some(row=>!asArray(approval.outputReviewers).map(actor).includes(actor(row.reviewer)))))throw Error('unapproved-roles');
   const folder=realpathSync(artifacts),cache=new Map();
   const verifyArtifact=(digest,surface)=>{
    if(!nonzeroSha(digest))return false;
    const pdf=surface==='export',name=digest+(pdf?'.pdf':'.png');
    if(cache.has(name))return cache.get(name);
    let valid=false;
    try{
     const file=resolve(folder,name);
     if(!file.startsWith(folder+sep)||realpathSync(file)!==file)return false;
     const body=readFileSync(file);
     const magic=pdf?body.subarray(0,5).toString()==='%PDF-':body.subarray(0,8).toString('hex')==='89504e470d0a1a0a';
     valid=magic&&createHash('sha256').update(body).digest('hex')===digest;
    }catch{}
    cache.set(name,valid);
    return valid;
   };
   const result=verifyManualCorpus({cases,inventory:independentInventory,proof:outputProof,expectedBuild:approval.build,verifyArtifact});
   // Never print source lines, proof paths or private translations in CI.
   console.log(JSON.stringify({...result,failures:result.failures.slice(0,120),failureCount:result.failures.length}));
   if(!result.ok)process.exitCode=1;
  }catch{
   console.error(JSON.stringify({code:'invalid-or-unreadable-private-receipt'}));process.exitCode=2;
  }
 }
}
