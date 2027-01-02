import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {beginPdfUploadIdentity,pdfDirectSourceSession,readPdfDirectOriginalLease} from '../src/pdf-preview-session.mjs';
import {canShareAdaptiveUploadSource,readAdaptiveUploadSourcePage,createAdaptivePreviewSourceSession,closeAdaptivePreviewSourceSession,acquireAdaptivePreviewSourcePage} from '../src/adaptive-preview-source-session.mjs';
import {verifiedCanonicalLargeOrdinarySource} from '../src/verified-public-query.mjs';
const [fo14,oxs]=process.argv.slice(2),fixtures=[[fo14,'6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7',[3,4,5,6,7,8]],[oxs,null,[2,3,4,5,6,7]]],result=[];
for(const [file,expected,wanted]of fixtures){
 const source=new Uint8Array(await readFile(file)),edition=createHash('sha256').update(source).digest('hex'),record=verifiedCanonicalLargeOrdinarySource(edition,source.length);
 assert.ok(record);if(expected)assert.equal(edition,expected);assert.ok(source.length>8*1024*1024);
 const identity=beginPdfUploadIdentity(source);assert.ok(identity,'genuine original source identity is not arbitrarily size limited');assert.equal(await identity.digest,edition);
 assert.equal(canShareAdaptiveUploadSource({identify:true,edition,byteLength:source.length}),true);assert.equal(canShareAdaptiveUploadSource({identify:true,edition:'0'.repeat(64),byteLength:source.length}),true,'eligibility is not an authenticated identity or paint authority');assert.equal(canShareAdaptiveUploadSource({identify:true,edition,byteLength:source.length,host:true}),false);
 const open=(data,extra={})=>getDocument({data,disableFontFace:false,fontExtraProperties:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS,...extra});let opens=0,closes=0;const started=performance.now();
 const direct=pdfDirectSourceSession({open:()=>{assert.fail('unsealed reopen');},sourceBytes:source,readEdition:()=>edition,uploadIdentity:identity.token,openSource:data=>{opens++;const task=open(data);return {promise:task.promise,destroy(){closes++;return task.destroy();}};}});
 let oldLease;const rows=[];
 try{
  for(const p of wanted)await direct.withDocument(async(pdf,lease)=>{
   oldLease=lease;assert.ok(lease);assert.equal(pdf.numPages,record.pages);assert.equal(readPdfDirectOriginalLease(lease,{source,edition:'0'.repeat(64)}),null,'foreign edition never borrows an authenticated original lease');
   const sections=Array.from({length:pdf.numPages},(_,i)=>({p:i+1}));
   const r=await readAdaptiveUploadSourcePage({directLease:lease,source,edition,page:p,sections,OPS});assert.ok(r?.extracted?.section?.units?.length);const section=sections[p-1]=r.extracted.section,doc={fileDigest:edition,sections};
   const args={doc,source,page:p,edition,open,OPS,directLease:lease,borrowedPage:r.page};const strict=createAdaptivePreviewSourceSession(args);assert.ok(strict,'current source admission is not arbitrarily size limited');try{assert.ok(await acquireAdaptivePreviewSourcePage(strict,{source,page:p,edition,doc}));}finally{await closeAdaptivePreviewSourceSession(strict);}assert.equal(createAdaptivePreviewSourceSession({...args,edition:'0'.repeat(64)}),null,'unrelated edition does not gain native authority');
   const session=createAdaptivePreviewSourceSession({...args,ordinaryVisual:true});assert.ok(session,'exact live ordinary lease should not hit old size bound');await closeAdaptivePreviewSourceSession(session);rows.push({page:p,units:section.units.length,retained:r.retained});
  });
 }finally{await direct.close();}
 assert.equal(opens,1);assert.equal(closes,1);assert.equal(readPdfDirectOriginalLease(oldLease,{source,edition}),null);assert.equal(rows.length,wanted.length);
 result.push({edition,bytes:source.length,rows,opens,closes,rendered:0,elapsedMs:Math.round(performance.now()-started)});
}
console.log(JSON.stringify({result,requested:12,verified:result.reduce((n,r)=>n+r.rows.length,0),sourceRenders:0,genericExactByteCustody:true,strictNativeAuthority:false}));
