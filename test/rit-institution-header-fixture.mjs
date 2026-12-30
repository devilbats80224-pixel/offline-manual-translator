import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,lstat,realpath} from 'node:fs/promises';
import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {printedLiteralPolicy} from '../src/printed-literal-policy.mjs';
import {renderText} from '../src/core.mjs';
import {screenReading,pageCoverage} from '../src/upload-coverage.mjs';
import {revalidateChangedRepeatBody} from '../src/repeat-cache.mjs';
import {verifiedPublicSource,verifiedCanonicalPublicSourceOrigin,verifiedPublicQuerySource,prepareVerifiedPublicExcerpt} from '../src/verified-public-query.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
export async function verifyRitInstitutionHeaderFixture(fixtureRoot){
 const root=await realpath(fixtureRoot),manifest=await readFile(path.join(root,'manifest.json'));
 assert.equal(H(manifest),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 const row=JSON.parse(manifest).rows.find(r=>r.id==='amat-p5000-rit-teos');
 assert.equal(row.sha256,'5b3e3c74885d505247a36a98916158e555458e61ebc71aae0d40313e8023fbe7');
 assert.equal(row.sourceUrl,'https://nano-fab.git-pages.rit.edu/lab-user-information/Manuals/P5000_Chamber_A_TEOS.pdf');
 assert.equal(row.pages,8);
 // Internal canonical public-origin metadata now covers all 51 editions.
 // It must not widen the independently reviewed external query allowlist.
 assert.equal(verifiedPublicSource(row.sha256),row.sourceUrl);
 assert.deepEqual(verifiedCanonicalPublicSourceOrigin(row.sha256,row.bytes,row.pages),{sha256:row.sha256,bytes:row.bytes,pages:row.pages,url:row.sourceUrl});
 assert.equal(verifiedCanonicalPublicSourceOrigin(row.sha256,row.bytes+1,row.pages),null);
 assert.equal(verifiedPublicQuerySource(row.sha256),null,'literal scope adds no external lookup eligibility');
 const fixtures=await realpath(path.join(root,'fixtures')),file=path.join(fixtures,row.id+'.pdf');
 const st=await lstat(file);assert.ok(st.isFile()&&!st.isSymbolicLink());assert.equal(await realpath(file),file);
 const bytes=new Uint8Array(await readFile(file));assert.equal(bytes.length,row.bytes);assert.equal(H(bytes),row.sha256);
 const task=getDocument({data:bytes,isEvalSupported:false,disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS});
 let positive=0,negative=0,model=0;
 try{
  const d=await task.promise;assert.equal(d.numPages,8);
  for(let p=1;p<=8;p++){
   const pg=await d.getPage(p);
   try{
    const {section}=await extractNativePdfPageText({pg,raw:await pg.getTextContent(),view:pg.getViewport({scale:1}),p,OPS});
    const lines=section.units.map(u=>u.text),source=lines[0],ctx={documentDigest:row.sha256,sourcePage:p,sourceOrdinal:0,nativePageLines:lines};
    assert.equal(H(source),'4a712a39b040932fda9ce04d3d6bb91f30be8ba25d877cc9c5f928459461eee9');
    assert.equal(H(lines[1]),'f2110d3af491242f353c0f8d12804670b8bae09a69382ef8f45176f7111d2e03');
    assert.equal(H(lines[p===1?8:5]),'809163d1319cc02b334e10e2e9bfb222cef5b461af01d00a837bb80d951f0608');
    assert.equal(prepareVerifiedPublicExcerpt({documentDigest:row.sha256,sections:Array.from({length:p},()=>({units:section.units})),page:p,text:source}),null,'exact literal still does not authorize a public excerpt query');
    assert.deepEqual(printedLiteralPolicy(source,ctx),{role:'verified-institution-header',preserve:true,approved:true});
    assert.deepEqual(await renderText(source,new Map(),()=>{model++;throw Error('unexpected inference');},ctx),{text:source,caution:false,review:false});
    assert.deepEqual(screenReading(source,source,ctx),{state:'exact-printed-literal',issues:[]});
    // Actual live coverage path binds document digest and page lines, rather
    // than approving an unscoped identical English row.
    const body={label:section.label,lines,result:lines.slice()};
    const coverage=pageCoverage({fileDigest:row.sha256,sections:[section],renderComparison(){}},0,body);
    assert.equal(coverage.rows[0].state,'exact-printed-literal');
    assert.equal(coverage.rows[0].placement,'not-assessed');
    const stale={...body,result:['unverified alternative',...lines.slice(1)]};
    assert.equal(await revalidateChangedRepeatBody({section,cached:stale,terms:new Map(),context:ctx,current:()=>true,hasConflict:()=>false}),null);negative++;
    for(const wrong of [{...ctx,documentDigest:'0'.repeat(64)},{...ctx,sourcePage:9},{...ctx,sourceOrdinal:1},
      {...ctx,nativePageLines:lines.map((x,i)=>i===1?'Other title':x)},
      {...ctx,nativePageLines:lines.map((x,i)=>i===(p===1?8:5)?'Other publisher':x)},
      {...ctx,nativePageLines:lines.map((x,i)=>i===2?'RIT':x)}]){
     assert.equal(printedLiteralPolicy(source,wrong).approved,false);negative++;
    }
    assert.equal(printedLiteralPolicy('RIT descriptive prose',ctx).approved,false);negative++;
    assert.deepEqual(screenReading(source,'unverified alternative',ctx),{state:'quality-screen',issues:['printed-institution-header-changed']});negative++;
    positive++;
   }finally{pg.cleanup();}
  }
 }finally{await task.destroy();}
 assert.equal(positive,8);assert.equal(negative,72);assert.equal(model,0);
 return {edition:row.sha256,positive,negative,model,placementAuthority:false,automaticStore:false};
}
