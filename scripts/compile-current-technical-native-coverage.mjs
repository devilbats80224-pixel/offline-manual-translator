// Source-only proof for old technical fragments whose complete current source
// is already a native action. No fragment is an independent model meaning.
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import technical from '../src/public-technical-phrase-pack.json' with {type:'json'};
import archives from '../src/public-draft-result-pack.json' with {type:'json'};
import associations from '../src/reviewed-accepted-page-associations.json' with {type:'json'};
import positive from '../src/positive-approved-semantic-reference-index.json' with {type:'json'};
import {readTrainedNativeCanonicalTarget,readTrainedNativeCanonicalOrigin} from '../src/reviewed-accepted-page-associations.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),J=x=>H(JSON.stringify(x));
const need=(v,m)=>{if(!v)throw Error('exact reviewed technical source coverage: '+m);};
const mapped={
 'tel-lithius-8':1431,'foamtec-35-current-qa-1-25':3062,'foamtec-13-role-v8-1-9':2500,'asml-cornell-stepper-training-role-v8-9-2':3570,'amat-p5000-rit-teos-role-v8-4-9':3654,'foamtec-16-role-v8-6-6':615,
 'foamtec-14-role-v8-4-7':499,'foamtec-21-reviewed-caption-8-10-11':792,'rit-illumination-pair':1917,'cornell-stepper-lamp-role-pair':1817,'foamtec-14-source-order-1-3':469,'foamtec-20-reviewed-caption-5-13-15':1735,
 'foamtec-31-role-v8-2-9':1072,'foamtec-32-role-v8-2-9':1072,'foamtec-34-role-v8-2-9':1072
};
const bits=Buffer.from(positive.eligibleBits,'base64'),eligible=i=>!!(bits[i>>3]&(1<<(i%8)));
function oldRowWitness(source,sourceSHA){
 const starts=[0],ends=[];for(let k=0;k<source.length;k++)if(/\s/u.test(source[k])){starts.push(k+1);ends.push(k);}ends.push(source.length);
 const found=[];for(const i of starts)for(const j of ends)if(j>i&&H(source.slice(i,j))===sourceSHA)found.push([i,j]);
 return found.length===1?found[0]:null;
}
export function compileCurrentTechnicalNativeCoverage(){
 const proofs=[];
 for(const g of technical){
  const missing=g.rows.filter(r=>!associations.pairs.some((p,i)=>eligible(i)&&p.sourceSHA===r.sourceSHA&&p.origins.some(o=>o.edition===g.edition&&o.page===g.page&&o.kind==='body')));
  if(!missing.length)continue;
  const pairOrdinal=mapped[g.group],p=associations.pairs[pairOrdinal],origins=p?.origins.filter(o=>o.edition===g.edition&&o.page===g.page);
  need(eligible(pairOrdinal)&&origins?.length===1,g.group+' exact current source scope');
  const origin=origins[0],ref={pairOrdinal,sourceSHA:p.sourceSHA,targetSHA:p.targetSHA};
  need(readTrainedNativeCanonicalTarget(ref)===p.translation&&readTrainedNativeCanonicalOrigin({...ref,edition:origin.edition,page:origin.page,role:origin.kind,evidenceSHA:origin.evidenceSHA})===p.translation,g.group+' exact native target');
  const raw=archives.find(x=>x.rawSHA===g.edition),units=raw.nativeSkeleton[g.page-1].units.map(u=>u.orig),rosterSHA=J(units);
  let witness;
  if(g.raisedDegree===true&&pairOrdinal===1072){
   // Existing authentic reviewed raised-degree action, not separate o/C
   // literals. Original typed source members and target agree exactly.
   const source=g.rows.map(r=>units[r.index]).join(' '),logical=source.replace(/\bo C\b/gu,'°C').replace(/\s+°C/gu,'°C');
   need(g.rows.length===5&&source==='Reduce ETCH chamber heater settings to 35 o C to 40 o C'&&g.rows.every(r=>H(units[r.index])===r.sourceSHA)&&H(logical)===p.sourceSHA&&g.rows.map(r=>r.target).join('')===p.translation,g.group+' raised-degree whole source');
   witness={kind:'reviewed-raised-degree-complete-source',rawSourceSHA:H(source),rosterSHA,ordinals:g.rows.map(r=>r.index),members:missing.map(r=>({ordinal:r.index,sourceSHA:r.sourceSHA,targetSHA:r.targetSHA}))};
  }else{
   const matches=[];for(let i=0;i<units.length;i++)for(let j=i;j<units.length;j++){const source=units.slice(i,j+1).join(' ');if(H(source)===p.sourceSHA)matches.push({i,j,source});}
   need(matches.length===1,g.group+' unique exact current whole source');
   const {i,j,source}=matches[0],members=missing.map(r=>({ordinal:r.index,sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,exactSourceRange:oldRowWitness(source,r.sourceSHA)}));
   need(members.every(r=>r.exactSourceRange)&&members.every((r,k)=>!k||r.exactSourceRange[0]>=members[k-1].exactSourceRange[1]),g.group+' exact ordered historical fragment source extent');
   witness={kind:'exact-subsource-of-current-approved-whole',rosterSHA,currentOrdinals:Array.from({length:j-i+1},(_,n)=>i+n),members};
  }
  const row={group:g.group,groupSHA:J(g),edition:g.edition,page:g.page,pairOrdinal,sourceSHA:p.sourceSHA,targetSHA:p.targetSHA,origin,witness,sourceOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false};
  proofs.push({...row,evidenceSHA:J(row)});
 }
 return {schema:'current-reviewed-technical-native-whole-coverage-v1',associationFileSHA:positive.associationFileSHA,technicalSHA:J(technical),sourceOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false,proofs};
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const p=compileCurrentTechnicalNativeCoverage();if(process.argv.includes('--install'))await writeFile('src/current-reviewed-technical-native-coverage.json',JSON.stringify(p,null,2)+'\n');console.log({groups:p.proofs.length,coveredRows:p.proofs.reduce((n,r)=>n+r.witness.members.length,0),sha:J(p)});
}
