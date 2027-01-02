import test from 'node:test';import assert from 'node:assert/strict';
import pack from '../src/public-draft-result-pack.json' with {type:'json'};
import {parseGlossary,glossarySeed} from '../src/core.mjs';
import {readCompleteRetainedProcedure} from '../src/complete-retained-procedure.mjs';
const specialCases=[['foamtec-06',6,7],['foamtec-29',6,9],['foamtec-34',5,14]];
const cases=[['foamtec-33',6,14],['foamtec-07',6,10],['foamtec-07',13,4],['foamtec-07',14,6],['foamtec-07',3,6],['foamtec-25',1,16],['foamtec-34',6,15],['foamtec-33',7,15],['tel-unity-drm',3,5]];
test('actual previously source-only singleton readings get complete current deterministic prose, never model or paint authority',()=>{
 const terms=parseGlossary(glossarySeed);for(const [id,p,i] of cases){const b=pack.find(q=>q.id===id).body[p-1],s=b.lines[i],q=readCompleteRetainedProcedure(s,terms,{maintenanceContext:true});assert.ok(q,id+':'+p+':'+i);assert.ok(q.text.includes('。')||q.text.includes('刷洗'));assert.equal(q.sourceOnly,true);assert.equal(q.paintAuthority,false);assert.equal(q.automaticStore,false);assert.equal(q.semanticApproved,false);assert.equal(readCompleteRetainedProcedure(s+' foreign suffix',terms,{maintenanceContext:true}),null);}
});

import {readFile} from 'node:fs/promises';import {join} from 'node:path';import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {pdfDirectSourceSession,beginPdfUploadIdentity} from '../src/pdf-preview-session.mjs';
import {readAdaptiveUploadSourcePage} from '../src/adaptive-preview-source-session.mjs';
import {bindNativeItemOwnershipDocument,captureNativeItemOwnershipRowsForDocument} from '../src/native-item-ownership.mjs';
import {resolveRetainedKnownBodyReading} from '../src/retained-missing-body-reading.mjs';
test('all twelve prior held singleton targets have current genuine original native owner and no provider request',{skip:!process.env.RETAINED_SEVENTH_FIXTURES},async()=>{
 const terms=parseGlossary(glossarySeed);
 for(const id of new Set([...cases,...specialCases].map(x=>x[0]))){
  const prior=pack.find(q=>q.id===id),source=new Uint8Array(await readFile(join(process.env.RETAINED_SEVENTH_FIXTURES,id+'.pdf'))),edition=createHash('sha256').update(source).digest('hex');assert.equal(edition,prior.rawSHA);
  const identity=beginPdfUploadIdentity(source);assert.equal(await identity.digest,edition);
  const open=(data,extra={})=>getDocument({data:new Uint8Array(data),verbosity:VerbosityLevel.ERRORS,disableFontFace:false,fontExtraProperties:true,...extra});
  const direct=pdfDirectSourceSession({open:()=>open(source),sourceBytes:source,readEdition:()=>edition,uploadIdentity:identity.token,openSource:open});
  try{await direct.withDocument(async(pdf,lease)=>{
   const sections=Array.from({length:prior.pages},(_,i)=>({p:i+1})),doc={fileDigest:edition,sections},job={doc};
   const list=[...cases,...specialCases].filter(x=>x[0]===id);
   for(const [,page] of list){const a=await readAdaptiveUploadSourcePage({directLease:lease,source,edition,page,sections,OPS});assert.ok(a?.retained,id+':'+page);sections[page-1]=a.extracted.section;}
   doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(sections,edition);
   for(const [,page,ordinal] of list){const section=sections[page-1],unit=section.units[ordinal],body=prior.body[page-1],owner=captureNativeItemOwnershipRowsForDocument(doc,page,[ordinal])?.get(ordinal);assert.equal(unit.orig,body.lines[ordinal]);assert.ok(owner?.current(),id+':'+page+':'+ordinal);
    const args={job,doc,section,ordinal,unit,owner,terms,context:{maintenanceContext:true,nativePageLines:body.lines,documentDigest:edition,sourcePage:page,sourceOrdinal:ordinal},revisionKey:'exact-retained-seventh',excluded:false,ordinary:true,installedSourceCurrent:()=>unit.orig===body.lines[ordinal],current:()=>true};
    const q=await resolveRetainedKnownBodyReading(args);assert.ok(q,id+':'+page+':'+ordinal);assert.equal(q.paintAuthority,false);assert.equal(q.saveAuthority,false);assert.equal(await resolveRetainedKnownBodyReading({...args,excluded:true}),null);
   }
  });}finally{await direct.close();}
 }
});
