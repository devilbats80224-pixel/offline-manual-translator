import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {renderText,parseGlossary} from '../src/core.mjs';
import {localBodyFailureProbe,recordCommittedLocalBodyFailures,readLocalBodyFailureRows,observeLocalBodyModelFailure,childLocalBodyFailureProbe} from '../src/local-body-failure-observation.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
test('actual native row, controlled failed primary, typed first reason only after exact committed result; no raw or stale evidence',async()=>{
 const source='The panel contains the circular indicator.',pdf=await PDFDocument.create(),font=await pdf.embedFont(StandardFonts.Helvetica),p=pdf.addPage([600,800]);p.drawText(source,{x:50,y:700,size:12,font});
 const bytes=await pdf.save(),edition=H(bytes),task=getDocument({data:bytes,disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
 try{const native=await task.promise,pg=await native.getPage(1),{section}=await extractNativePdfPageText({pg,raw:await pg.getTextContent(),view:pg.getViewport({scale:1}),p:1,OPS});
 const doc={fileDigest:edition,sections:[section],renderComparison:true};doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(doc.sections,edition);const u=section.units[0],job={doc,sections:[]};assert.equal(u.text,source);
 const revision=['current'],readRevision=()=>revision;
 const record=(entry,drafts)=>recordCommittedLocalBodyFailures(job,section,entry,drafts,['current'],readRevision);
 assert.equal(localBodyFailureProbe(doc,section,u,0,revision),null);assert.equal(readLocalBodyFailureRows(),null);
 globalThis.__observeLocalModelRequests=true;
 const fresh=async()=>{const token=localBodyFailureProbe(doc,section,u,0,revision);assert.ok(token);
 const terms=parseGlossary('panel = 面板'),calls=[];const a=await renderText(source,terms,async(q,reason)=>{calls.push(reason);return null},{modelFailureProbe:token});assert.equal(a.untranslated,true);assert.deepEqual(calls,['primary','anchor-retry']);
 return {token,a,entry:{lines:[u.text],result:[a.text],unresolved:[true]},drafts:[{u,a,modelFailureProbe:token}]};};
 const publish=x=>{job.sections[0]=x.entry;record(x.entry,x.drafts);};
 const x=await fresh();record(x.entry,x.drafts);assert.equal(readLocalBodyFailureRows(),null);publish(x);
 const actual=readLocalBodyFailureRows();assert.equal(actual.schema,'local-native-body-failure-v1');assert.equal(actual.edition,edition);assert.equal(actual.rows.length,1);assert.deepEqual({...actual.rows[0],geometrySHA:null},{page:1,ordinal:1,sourceSHA:H(source),targetSHA:H(x.a.text),geometrySHA:null,firstModelStage:'primary',firstModelIssue:'draft-empty',firstModelRoute:'direct',firstModelSubtype:null,terminalIssue:'draft-empty',terminalSubtype:null});
 assert.doesNotMatch(JSON.stringify(actual),/panel|indicator|面板|QZXMN/);
 observeLocalBodyModelFailure(x.token,'protected-primary','untrusted raw model string');assert.deepEqual(readLocalBodyFailureRows(),actual);
 // Observed doc change remains revoked even if the same original ref returns.
 job.doc={...doc};assert.equal(readLocalBodyFailureRows(),null);job.doc=doc;assert.equal(readLocalBodyFailureRows(),null);publish(x);assert.equal(readLocalBodyFailureRows(),null);
 const y=await fresh();publish(y);assert.equal(readLocalBodyFailureRows().rows.length,1);
 y.entry.result[0]+='異動';assert.equal(readLocalBodyFailureRows().rows.length,0);y.entry.result[0]=y.a.text;assert.equal(readLocalBodyFailureRows().rows.length,0);
 publish(y);assert.equal(readLocalBodyFailureRows().rows.length,0);job.sections[0]={...y.entry};record(job.sections[0],y.drafts);assert.equal(readLocalBodyFailureRows().rows.length,0);
 const z=await fresh();publish(z);assert.equal(readLocalBodyFailureRows().rows.length,1);
 const old=u.boxes[0].x;u.boxes[0].x+=10;assert.equal(readLocalBodyFailureRows().rows.length,0);u.boxes[0].x=old;assert.equal(readLocalBodyFailureRows().rows.length,0);
 publish(z);assert.equal(readLocalBodyFailureRows().rows.length,0);
 const v=await fresh();publish(v);assert.equal(readLocalBodyFailureRows().rows.length,1);
 revision[0]='changed';assert.equal(readLocalBodyFailureRows().rows.length,0);revision[0]='current';assert.equal(readLocalBodyFailureRows().rows.length,0);publish(v);assert.equal(readLocalBodyFailureRows().rows.length,0);
 const late=await fresh();revision[0]='changed';publish(late);revision[0]='current';publish(late);assert.equal(readLocalBodyFailureRows().rows.length,0);
 const valid=await fresh();publish(valid);assert.equal(readLocalBodyFailureRows().rows.length,1);
 job.sections[0]={...valid.entry};assert.equal(readLocalBodyFailureRows().rows.length,0);
 }finally{delete globalThis.__observeLocalModelRequests;await task.destroy();}
});

// Actual renderer/committed-source route with synthetic provider responses;
// no model, no protected-term restoration or additional call is authorized.
test('closed transport subtypes and recursive route stay on the original native occurrence',async()=>{
 const cases=[
  ['The panel contains the circular indicator.','natural-align-unmatched','direct',q=>'中文檢視其他詞彙。'],
  ['Use a MiraWIPE cloth and wait for 10 s.','marker-missing','direct',q=>'中文內容。'],
  ['Use a MiraWIPE cloth and wait for 10 s.','marker-duplicate','direct',q=>{const m=q.match(/QZXMNAB\d{4}CDXZQ/u)?.[0];return m?`中文${m} ${m}。`:'中文內容。';}],
  ['Use a MiraWIPE cloth and wait for 10 s.','marker-foreign','direct',q=>'中文 QZXMNAB9999CDXZQ。'],
  ['Use a MiraWIPE cloth and wait for 10 s.','marker-malformed','direct',q=>'中文 QZXMNAB0CDXZQ。'],
  ['Use a MiraWIPE cloth and wait for 10 s.','marker-no-target-script','direct',q=>q],
  ['Figure 1: The panel contains the circular indicator.','natural-align-unmatched','caption-body',q=>'中文檢視其他詞彙。'],
 ];
 const pdf=await PDFDocument.create(),font=await pdf.embedFont(StandardFonts.Helvetica);
 for(const [source] of cases){const p=pdf.addPage([600,800]);p.drawText(source,{x:50,y:700,size:12,font});}
 const bytes=await pdf.save(),edition=H(bytes),task=getDocument({data:bytes,disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
 try{const native=await task.promise,sections=[];for(let i=0;i<cases.length;i++){const pg=await native.getPage(i+1);sections.push((await extractNativePdfPageText({pg,raw:await pg.getTextContent(),view:pg.getViewport({scale:1}),p:i+1,OPS})).section);}
 const doc={fileDigest:edition,sections,renderComparison:true};doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(doc.sections,edition);const job={doc,sections:[]},rev=['current'];globalThis.__observeLocalModelRequests=true;
 for(let i=0;i<cases.length;i++){
  const [source,subtype,route,reply]=cases[i],section=sections[i],u=section.units[0];assert.equal(u.orig,source);const token=localBodyFailureProbe(doc,section,u,0,rev);assert.ok(token);
  assert.equal(childLocalBodyFailureProbe({},'caption-body'),null);assert.equal(childLocalBodyFailureProbe(token,'foreign raw string'),null);
  const terms=parseGlossary('panel = 面板\nchamber = 腔室\nwafer = 晶圓'),calls=[];
  const a=await renderText(source,terms,async(q,reason)=>{calls.push(reason);return reply(q);},{modelFailureProbe:token});assert.equal(a.untranslated,true);assert.equal(a.issue,'protected-anchor-unmatched');
  assert.ok(calls.length<=3);const entry={lines:[u.text],result:[a.text],unresolved:[true]};job.sections[i]=entry;recordCommittedLocalBodyFailures(job,section,entry,[{u,a,modelFailureProbe:token}],rev,()=>rev);
  const r=readLocalBodyFailureRows().rows.find(x=>x.page===i+1);assert.ok(r);assert.equal(r.firstModelSubtype,subtype);assert.equal(r.firstModelRoute,route);assert.equal(r.terminalSubtype,route==='direct'?subtype:null);
  assert.doesNotMatch(JSON.stringify(r),/QZXMN|indicator|其他詞彙/);assert.equal(childLocalBodyFailureProbe(token,'caption-body'),null);
 }
 const section=sections[0],u=section.units[0],token=localBodyFailureProbe(doc,section,u,0,rev),x=u.boxes[0].x;u.boxes[0].x+=1;assert.equal(childLocalBodyFailureProbe(token,'caption-body'),null);u.boxes[0].x=x;assert.equal(childLocalBodyFailureProbe(token,'caption-body'),null);
 }finally{delete globalThis.__observeLocalModelRequests;await task.destroy();}
});
