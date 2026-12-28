// Owner-authorized historic source-line evidence only. No original PDF,
// network, inference, storage or approval changes. The output is a candidate
// reviewed Chinese/hash pack; a separate peer must approve it before use.
import {readFile,readdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {bundledReviewedPairSourcePins} from '../src/reviewed-pair-bundled.mjs';
import {reproveContextBatchRelation} from '../src/reviewed-pair-app-bridge.mjs';
import {renderText,parseGlossary,verifyAutomaticRelation} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {maintenanceContext,translationIssues} from '../src/translation-quality.mjs';
import {detectDocumentChamber} from '../src/chamber-context.mjs';
import {cassetteFeedProcedureContext} from '../src/procedure-zh.mjs';
import {admitsDomainSentence} from '../src/domain-candidate-admission.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
const H=s=>createHash('sha256').update(s).digest('hex'),norm=s=>s.normalize('NFC').replace(/\s+/gu,' ').trim(),domain=v=>typeof v==='string'&&!/^(?:fab|litho):(?:edition-local-|document-)[a-f0-9]{64}$/u.test(v)?v:null;
const fixedManifest='18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5';
export async function compileVerifiedContextualBackfill({sourceDirectory,manifestPath,base}){
 if(!/^[a-f0-9]{40}$/u.test(base))throw Error('base-identity');
 const raw=await readFile(manifestPath);if(H(raw)!==fixedManifest)throw Error('manifest-identity');
 const manifest=JSON.parse(raw),files=await readdir(sourceDirectory),by=new Map();
 for(const r of bundledReviewedPairSourcePins())if(r.role==='complete-native-prose'&&['verified-relation','context-verified-relation','approved-complete','page-local-context-verified'].includes(r.state)){const a=by.get(r.edition)??[];a.push(r);by.set(r.edition,a);}
 const accepted=[],stats={records:[...by.values()].flat().length,exactSource:0,exactContext:0,providerAttemptHeld:0,nonExactCurrent:0,genericRelation:0,contextualRelation:0,ambiguous:0},docs=new Set();let provider=0;
 for(const [ed,rs] of by){
  const id=manifest.rows.find(r=>r.sha256===ed)?.id,fs=files.filter(f=>f.startsWith('official-pdfkit-'+id+'-')&&f.endsWith('.json'));if(fs.length!==1)continue;
  const original=await readFile(join(sourceDirectory,fs[0]));if(original.length>16_000_000)continue;
  const sourcePages=JSON.parse(original).map(p=>({p:p.page,lines:p.source.map(v=>norm(v.text)).filter(Boolean)})),sections=sourcePages.map(p=>({p:p.p,units:p.lines.map(t=>({text:t,orig:t}))}));
  if(sourcePages.length!==manifest.rows.find(r=>r.sha256===ed)?.pages||sourcePages.some((p,i)=>p.p!==i+1||p.lines.length>1500))continue;
  for(const r of rs){
   const p=r.page,lines=sourcePages[p-1]?.lines??[],sp=[];
   for(let i=0;i<lines.length;i++)for(let j=i+1;j<=Math.min(i+12,lines.length);j++){const s=lines.slice(i,j).join(' ');if(H(s)===r.sourceSHA)sp.push({i,j,s});}
   if(sp.length!==1)continue;stats.exactSource++;const {i,j,s}=sp[0];if(r.state==='page-local-context-verified')continue;
   const pl=i?lines:sourcePages[p-2]?.lines??[],pi=i||pl.length,nl=j<lines.length?lines:sourcePages[p]?.lines??[],ni=j<lines.length?j:0;
   const prev=i===0&&p===1?[{text:null,h:'document-start',start:0,end:0}]:Array.from({length:Math.min(pi,12)},(_,k)=>{const z=pi-k-1,t=pl.slice(z,pi).join(' ');return {text:t,h:H(t),start:z,end:pi};});
   const next=j===lines.length&&p===sourcePages.length?[{text:null,h:'document-end',start:j,end:j}]:Array.from({length:Math.min(nl.length-ni,12)},(_,k)=>{const z=ni+k+1,t=nl.slice(ni,z).join(' ');return {text:t,h:H(t),start:ni,end:z};});
   const hits=prev.flatMap(a=>next.filter(b=>H(JSON.stringify(['reviewed-native-context-v1',r.profile,r.scope,r.role,a.h,r.sourceSHA,b.h]))===r.contextSHA).map(b=>[a,b]));if(hits.length!==1)continue;stats.exactContext++;
   const [pv,nx]=hits[0],terms=parseGlossary(defaultTerms(r.profile)),gp=[...lines.slice(0,i?pv.start:0),...(i?[pv.text]:[]),s,...(j<lines.length?[nx.text]:[]),...lines.slice(j<lines.length?nx.end:j)],front=sections.slice(0,2).flatMap(x=>x.units.map(u=>u.orig)),near=off=>{const q=sourcePages[p-1+off];return q?{page:q.p,lines:q.lines}:null;};
   const chamberScope=r.profile==='fab'?detectDocumentChamber(sections,r.profile)?.scope??null:null,cassette=cassetteFeedProcedureContext(sections,null);
   const ctx={profile:r.profile,nativePageLines:gp,nativeDocumentLines:front,nativeAdjacentPageLines:{prev:near(-1),next:near(1)},maintenanceContext:maintenanceContext(gp),documentMaintenanceContext:maintenanceContext(front),documentScope:r.scope,automaticMemoryScope:r.scope,documentDigest:ed,sourcePage:p,sourceOrdinal:gp.indexOf(s),chamberScope,cassetteFeedContext:cassette};
   let text=null;const prior=provider,deny=()=>{provider++;throw Error('provider disabled');};
   try{
    text=r.state==='approved-complete'?r.target:await reproveContextBatchRelation(s,r.targetSHA,terms,ctx,r);
    if(typeof text!=='string'||H(text)!==r.targetSHA||text.length>760||!admitsDomainSentence(s,text)||!printedNumericInvariant(s,text).exact||translationIssues(s,text,true).length||!/[\p{Script=Han}]/u.test(text)){stats.nonExactCurrent++;continue;}
    const actual=await renderText(s,terms,deny,{...ctx,allowSentenceRetry:false,allowInstructionRetry:false});
    if(actual.text!==text||actual.verifiedProcedure!==true||actual.review||actual.issue||actual.untranslated||actual.pageBoundRecovery||actual.sourceOnlyCandidate){stats.nonExactCurrent++;continue;}
    if(provider!==prior){stats.providerAttemptHeld++;continue;}
   }catch{stats.providerAttemptHeld++;continue;}
   const generic=await verifyAutomaticRelation(s,text,terms,ctx);stats[generic?'genericRelation':'contextualRelation']++;docs.add(id);
   const termStamp=JSON.stringify([...Map.prototype.entries.call(terms)].filter(([k])=>s.toLowerCase().includes(k.toLowerCase())).sort((a,b)=>a[0].localeCompare(b[0])));
   const key=H(JSON.stringify(['verified-contextual-complete-v2','en','zh-Hant-TW','complete-procedure',norm(s),pv.text===null?['document-start']:['previous',norm(pv.text)],nx.text===null?['document-end']:['next',norm(nx.text)],[r.profile,domain(r.scope),domain(r.scope),chamberScope,cassette,ctx.maintenanceContext,ctx.documentMaintenanceContext],termStamp]));
   accepted.push({key,translation:text,edition:r.edition,page:r.page,ordinal:r.ordinal,sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,contextSHA:r.contextSHA,reviewEvidenceSHA:r.reviewEvidenceSHA});
  }
 }
 const groups=new Map();for(const a of accepted){const g=groups.get(a.key)??[];g.push(a);groups.set(a.key,g);}
 const rows=[];for(const g of groups.values()){if(new Set(g.map(a=>a.targetSHA)).size!==1){stats.ambiguous+=g.length;continue;}rows.push(g[0]);}
 return {pack:{schema:'approved-contextual-backfill-v1',base,rows},summary:{...stats,actualContextsAccepted:accepted.length,distinct:rows.length,documents:docs.size,providerAttemptsHeld:provider,authority:'independent-current-source-required'}};
}
if(process.argv[1]&&import.meta.url===new URL('file://'+process.argv[1]).href){
 try{const [sourceDirectory,manifestPath,base,output]=process.argv.slice(2);if(!sourceDirectory||!manifestPath||!output)throw Error('usage');
 const {pack,summary}=await compileVerifiedContextualBackfill({sourceDirectory,manifestPath,base});
 const payload=JSON.stringify(pack)+'\n';await writeFile(output,payload,{flag:'wx',mode:0o600});console.log(JSON.stringify({...summary,packSHA:H(payload)}));
 }catch{console.error(JSON.stringify({stage:'verified-contextual-backfill-held'}));process.exitCode=1;}
}
