import {atomicPrimaryWireProof} from '../src/pdf-native-atomic-primary-wire.mjs';
// Hosted-only actual fixed-source worker-stage physical proof. No provider,
// output artifact, filesystem PDF or application/host acceptance claim.
import assert from 'node:assert/strict';
import {readFile,realpath,lstat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {createCanvas} from '@napi-rs/canvas';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {mixedCarrierReadbackTolerance} from '../src/pdf-native-mixed-member-fit.mjs';
import {prepareAtomicPrimaryNativeCandidate} from '../src/pdf-native-display-replacement.mjs';
import catalog from '../src/public-reconstructed-body-catalog.json' with {type:'json'};
const H=x=>createHash('sha256').update(x).digest('hex');
assert.equal(process.env.GITHUB_ACTIONS,'true','hosted physical proof only');
const root=await realpath(process.argv[2]??''),manifest=await readFile(path.join(root,'manifest.json'));
assert.equal(H(manifest),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
const meta=JSON.parse(manifest).rows.find(x=>x.id==='rit-asml'),file=path.join(root,'fixtures','rit-asml.pdf');assert.equal(await realpath(file),file);
const st=await lstat(file),source=new Uint8Array(await readFile(file));assert.ok(st.isFile()&&!st.isSymbolicLink());assert.equal(source.length,meta.bytes);assert.equal(H(source),meta.sha256);
const entry=catalog.find(x=>x.edition===meta.sha256&&x.semanticRole==='reticle-unload-ui-pair-v1');assert.ok(entry);
const open=(data,extra={})=>getDocument({data,isEvalSupported:false,disableFontFace:true,useSystemFonts:true,verbosity:VerbosityLevel.ERRORS,...extra});
const task=open(source.slice());let request;
try{const pdf=await task.promise;assert.equal(pdf.numPages,meta.pages);const p=await pdf.getPage(entry.page),raw=await p.getTextContent(),section=(await extractNativePdfPageText({pg:p,raw,view:p.getViewport({scale:1}),p:entry.page,OPS})).section;
 request={pageNumber:entry.page,view:p.view.slice(),rows:entry.primaryGroups[0].rows.map(r=>({rowIndex:r.index,original:section.units[r.index].orig,localized:r.target,boxes:section.units[r.index].boxes.map(({x,y,w,h})=>({x,y,w,h}))}))};
}finally{await task.destroy();}
const stages=[],proof=await prepareAtomicPrimaryNativeCandidate({source,sourceSha:meta.sha256,request,open,OPS,createCanvas,onStage:s=>stages.push(s)});
console.log(JSON.stringify({stage:'atomic-primary-native-worker',page:entry.page,expectedMembers:2,expectedScopes:3,actual:!!proof,last:stages.at(-1)??'admission',hostAdmitted:false,paintAuthority:false}));
assert.ok(proof,'worker physical proof held at '+(stages.at(-1)??'admission'));
const b=proof.binding,atomicPrimary={group:'public-primary-'+meta.sha256+':'+entry.page+':0',revision:1};
assert.ok(atomicPrimaryWireProof({...request,displayRotation:0,atomicPrimary},meta.sha256,b.scopes,b.changes,{...atomicPrimary,members:b.members,lines:b.lineReceipts,sourceOnly:true,hostAdmitted:false,paintAuthority:false}),'actual physical worker receipt fits exact authenticated contract');
assert.equal(b.sourceSha,meta.sha256);assert.equal(b.pageNumber,7);assert.equal(H(proof.bytes),b.sha);assert.equal(b.workerCandidate,true);assert.equal(b.hostAdmitted,false);assert.equal(b.paintAuthority,false);
assert.deepEqual(b.members.map(r=>[r.rowIndex,r.sourceSHA,r.targetSHA,r.scopes,r.boldSpans]),entry.primaryGroups[0].rows.map((r,i)=>[r.index,r.sourceSHA,r.targetSHA,i+1,2]));
assert.equal(b.scopes.length,3);assert.deepEqual(b.changes.map(r=>r.scale),[1,1.5]);assert.ok(b.changes.every(r=>['removed','written','finalDelta'].every(k=>r[k].length===3&&r[k].every(n=>n>=20))));
const reopened=open(proof.bytes.slice());try{const p=await(await reopened.promise).getPage(7),items=(await p.getTextContent()).items.filter(i=>i.str?.trim());assert.equal((await p.getAnnotations({intent:'any'})).length,0);
 const owned=b.scopes.map(q=>items.filter(i=>i.transform[4]>=q[0]&&i.transform[4]+i.width<=q[2]+.2&&i.transform[5]-i.height*.2>=q[1]-.2&&i.transform[5]+i.height*.9<=q[3]+.2));
 assert.equal(b.lineReceipts.length,3);assert.deepEqual(b.lineReceipts.map(r=>r.rowIndex),[16,17,17]);
 for(const [i,actual] of owned.entries()){
  assert.equal(actual.length,1,'one exact searchable line per native scope');assert.equal(actual[0].dir,'ltr');
  assert.equal(H(actual[0].str),b.lineReceipts[i].targetSHA,'exact reopened line spacing and characters');
  assert.ok(Math.abs(actual[0].width-b.lineReceipts[i].width)<=mixedCarrierReadbackTolerance,'exact reopened mixed occurrence advance');
 }
 assert.equal(H(owned[0][0].str),H(request.rows[0].localized));assert.equal(H(owned.slice(1).map(r=>r[0].str).join('')),H(request.rows[1].localized));
}finally{await reopened.destroy();}
console.log(JSON.stringify({stage:'atomic-primary-native-worker-reopen',members:2,scopes:3,scales:b.changes.map(r=>r.scale),hostAdmitted:false,paintAuthority:false,result:'pass'}));
