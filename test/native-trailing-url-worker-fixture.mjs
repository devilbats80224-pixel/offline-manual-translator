// Mandatory worker-stage physical proof against exact fixed public originals.
// No browser/Poppler, user data or output PDF retained. This is NOT the
// host application Preview/Save/SOP acceptance gate.
import assert from 'node:assert/strict';
import {readFile,realpath,lstat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {createCanvas} from '@napi-rs/canvas';
import {renderText,parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {prepareTrailingUrlNativeReplacement} from '../src/pdf-native-display-replacement.mjs';
import {trailingUrlFixtureContract as contract} from './native-trailing-url-source-fixture.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const open=data=>getDocument({data,isEvalSupported:false,disableFontFace:true,useSystemFonts:true,verbosity:VerbosityLevel.ERRORS});
const root=await realpath(process.argv[2]??''),raw=await readFile(path.join(root,'manifest.json'));assert.equal(H(raw),contract.manifestSHA);
const registry=JSON.parse(raw).rows,fixtures=await realpath(path.join(root,'fixtures'));
let proved=0,model=0;
const holds=[];
for(const id of contract.ids){
 const meta=registry.find(x=>x.id===id),file=path.join(fixtures,id+'.pdf');assert.equal(await realpath(file),file);
 const st=await lstat(file),source=new Uint8Array(await readFile(file));assert.ok(st.isFile()&&!st.isSymbolicLink());assert.equal(source.length,meta.bytes);assert.equal(H(source),meta.sha256);
 let original,target,url;const task=open(source.slice());
 try{
  const pdf=await task.promise;assert.equal(pdf.numPages,meta.pages);
  const page=await pdf.getPage(2),items=(await page.getTextContent()).items;
  const exact=items.filter(i=>typeof i.str==='string'&&H(i.str)===contract.sourceSHA);assert.equal(exact.length,1);
  original=exact[0].str;url=original.match(/https?:\/\/\S+$/u)?.[0];assert.ok(url);
  const reading=await renderText(original,parseGlossary(defaultTerms('fab')),async()=>{model++;throw Error('unexpected provider');},
   {maintenanceContext:true,documentMaintenanceContext:true,allowSentenceRetry:false,allowInstructionRetry:false,nativePageLines:items.filter(i=>typeof i.str==='string').map(i=>i.str)});
  assert.equal(H(reading.text),contract.targetSHA);assert.ok(!reading.issue&&!reading.untranslated&&!reading.review);target=reading.text;
 }finally{await task.destroy();}
 const stages=[],candidate=await prepareTrailingUrlNativeReplacement({source,sourceSha:meta.sha256,pageNumber:2,original,target,open,OPS,createCanvas,onStage:s=>stages.push(s)});
 if(!candidate){holds.push({id,stage:stages.at(-1)??'admission'});continue;}
 const b=candidate.binding;assert.equal(H(candidate.bytes),b.sha);assert.equal(b.sourceSha,meta.sha256);assert.equal(b.pageNumber,2);assert.equal(b.scopes.length,1);
 assert.equal(b.hostAdmitted,false);assert.equal(b.paintAuthority,false);assert.equal(b.workerCandidate,true);assert.ok(b.points>=8);
 assert.deepEqual(b.changes.map(c=>c.scale),[1,1.5]);assert.ok(b.changes.every(c=>['removed','written','finalDelta'].every(k=>c[k].length===1&&c[k][0]>=20)));
 assert.ok(b.protectedScope[2]>b.scopes[0][2]);assert.equal(stages.at(-1),'trailing-url-pixel-proof');
 // Independent serialized URL and CJK prefix search, not a painted claim
 // based only on diff pixels. The other source transcript was checked in
 // the adapter; do not emit original or translated words here.
 const reopened=open(candidate.bytes.slice());try{
  const page=await (await reopened.promise).getPage(2),items=(await page.getTextContent()).items,urls=items.filter(i=>i.str===url);
  const prefix=target.slice(0,-url.length).trimEnd(),added=items.filter(i=>i.str===prefix);
  assert.equal(urls.length,1);assert.equal(added.length,1);assert.equal(items.filter(i=>i.str===original).length,0);
  assert.ok(urls[0].transform[4]>b.scopes[0][2]);assert.ok(added[0].transform[4]>=b.scopes[0][0]&&added[0].transform[4]<b.scopes[0][2]);
  assert.equal((await page.getAnnotations({intent:'any'})).length,0);
 }finally{await reopened.destroy();}
 proved++;
}
console.log(JSON.stringify({trailingUrlWorker:{expected:contract.ids.length,proved,holds,model,hostAdmitted:false,paintAuthority:false}}));
assert.equal(model,0);assert.equal(proved,contract.ids.length,'expected all thirteen worker candidates with independent protected pixels and native reopened URL');
