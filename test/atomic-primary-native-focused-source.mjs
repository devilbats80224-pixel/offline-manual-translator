// The branch-only diagnostic reads the same pinned public original already
// used by fixed51. Emit no source or translated text; do not render.
import assert from 'node:assert/strict';
import {readFile,lstat,realpath} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {verifyAtomicPrimaryNativeSource} from './atomic-primary-native-source-fixture.mjs';
import catalog from '../src/public-reconstructed-body-catalog.json' with {type:'json'};
const H=x=>createHash('sha256').update(x).digest('hex');
let stage='admission',task;
try{
 assert.equal(process.env.GITHUB_ACTIONS,'true');
 const root=await realpath(process.argv[2]??''),manifest=await readFile(path.join(root,'manifest.json'));
 assert.equal(H(manifest),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 const meta=JSON.parse(manifest).rows.find(x=>x.id==='rit-asml'),file=path.join(root,'fixtures','rit-asml.pdf');
 assert.equal(await realpath(file),file);const st=await lstat(file),source=new Uint8Array(await readFile(file));
 assert.ok(st.isFile()&&!st.isSymbolicLink());assert.equal(source.length,meta.bytes);assert.equal(H(source),meta.sha256);
 const entry=catalog.find(x=>x.edition===meta.sha256&&x.semanticRole==='reticle-unload-ui-pair-v1');assert.ok(entry);
 stage='native-extraction';task=getDocument({data:source.slice(),isEvalSupported:false,disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS});
 const pdf=await task.promise;assert.equal(pdf.numPages,meta.pages);const p=await pdf.getPage(entry.page),raw=await p.getTextContent(),section=(await extractNativePdfPageText({pg:p,raw,view:p.getViewport({scale:1}),p:entry.page,OPS})).section;
 stage='exact-source-omission-and-style';const result=await verifyAtomicPrimaryNativeSource({args:{source,section},entry});
 assert.equal(result.groups,1);assert.equal(result.negatives,25);assert.equal(result.resourceProjection,2);assert.equal(result.resourceProjectionNegatives,9);p.cleanup();
 console.log(JSON.stringify({stage,groups:result.groups,negatives:result.negatives,resourceProjection:result.resourceProjection,resourceProjectionNegatives:result.resourceProjectionNegatives,hostAdmitted:false,paintAuthority:false,result:'pass'}));
}catch{console.error(JSON.stringify({stage,expected:'exact-source-and-style-proof',actual:'held',hostAdmitted:false,paintAuthority:false}));process.exitCode=1;}
finally{await task?.destroy().catch(()=>{});}
