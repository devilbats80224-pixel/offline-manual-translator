import {acceptsProtectedReading,resolveProtectedSourceOrdinal} from './deterministic-protected-meaning.mjs';
import {verifyDeterministicNativeAssociations} from './deterministic-native-association-fixture.mjs';
// Exact current original-source regressions. No manual text or target is
// published; the existing renderer must reproduce the pinned complete reading.
import assert from 'node:assert/strict';
import {readFile,realpath} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {nativeItemOwnershipForPage,bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {prepareAcceptedNativeBodyPage} from '../src/reviewed-accepted-page-associations.mjs';
import {parseGlossary,renderText,verifySavedProcedure} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {translationIssues,maintenanceContext} from '../src/translation-quality.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {acceptsApprovedBrandText} from '../src/approved-consumable-brands.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const cases=[
 ['foamtec-08',11,5,'a532dd644cd3f0242e706c3ac1d9477a31e0e48b4029924d6985d4879fa210c1','439b60a4b0d901d26b0c4a4f9e1660ccad4d62481767ecf3c247e2607f59ef4f'],
 ['foamtec-08',13,7,'5eb41f056b1c6bf9c4484b49e62969a253c1151dcf10f8ec34accbce5de73777','b0634918429402b4d1de26643676e7bb15915a354baa1bc8db579b9f716f6791'],
 ['foamtec-07',10,5,'a8b33c99b165e41f7262d6306e15cd77a64bce25bd4659b7a9e954d62c94805f','72014e65a1831a1ff0848cda3c9ba025aaf7307f8c22f84ff662a22b84f8abe1'],
 ['foamtec-07',10,8,'a532dd644cd3f0242e706c3ac1d9477a31e0e48b4029924d6985d4879fa210c1','439b60a4b0d901d26b0c4a4f9e1660ccad4d62481767ecf3c247e2607f59ef4f'],
 ['foamtec-10',4,5,'f083cf169aa1aefd0a703a55e7b9c1c3bc325b723f7794cd9d7fbdcd1bcfee49','ef569f034e0c34f376bdf49583a64b13794a935809d69778413ba281e747bd92'],
 ['foamtec-24',1,18,'10fb857cdafac9b03e7d3185cffd7fd6dd3b4beac6ebf1563fd25db4f478e4ed','42c98546c92b0e4c874da62b3c66a8b75f19ed0e52cf3b35dd4ee4865d8f6f9a'],
 ['tel-oxs-sop',1,11,'8c590d0302230b83ffaf74be54d22113c06fea110a49eefcaa634f942df4ddbc','3cc4b4bdd73e313643fcedcf0797924d88e5564228093141c51d4129ea2c2ed5'],
 // Distinct actual unbulleted original preserves its already-correct result.
 ['tel-oxs-appnote',1,15,'05835ccb253f5efd06b65dbe4955b4976a2bb40d942e6653700062b56bf5dc13','7b494f9b0023807580a83ef87aaacd4a666bc18b882cbff91698393f1bec0fdc'],
];
export async function verifyDeterministicProtectedSourceFixture(root){
 root=await realpath(root);const manifest=await readFile(join(root,'manifest.json'));
 assert.equal(H(manifest),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 const registry=JSON.parse(manifest).rows;let positive=0,provider=0,negatives=0;const association={generic:0,typed:0,held:0,sourceOnly:0,negatives:0,provider:0,observed:0,readback:0,reopenedHits:0};
 for(const id of new Set(cases.map(r=>r[0]))){
  const m=registry.find(r=>r.id===id),path=join(root,'fixtures',id+'.pdf');assert.ok(m);assert.equal(await realpath(path),path);
  const bytes=await readFile(path);assert.equal(H(bytes),m.sha256);assert.equal(bytes.length,m.bytes);
  const task=getDocument({data:new Uint8Array(bytes),isEvalSupported:false,disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS});
  try{
   const pdf=await task.promise,historical=cases.filter(r=>r[0]===id),sections=[];
   for(let page=1;page<=pdf.numPages;page++){const pg=await pdf.getPage(page),raw=await pg.getTextContent(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:page,OPS});sections.push(section);}
   const doc={fileDigest:m.sha256,sections,renderComparison(){throw Error('source-only fixture; no raster');},nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,m.sha256)};
   const selected=historical.map(r=>{const ordinal=resolveProtectedSourceOrdinal(sections[r[1]-1]?.units.map(u=>u.text),r[3]);assert.ok(ordinal,id+':'+r[1]+' unique current source owner');return [r[0],r[1],ordinal,r[3],r[4]];});
   for(const page of new Set(selected.map(r=>r[1]))){
    const section=sections[page-1],lines=section.units.map(u=>u.text),owner=nativeItemOwnershipForPage(section);assert.ok(owner);
    const terms=parseGlossary(defaultTerms('fab')),opts={nativePageLines:lines,sourcePage:page,documentDigest:m.sha256,maintenanceContext:maintenanceContext(lines),documentMaintenanceContext:true};
    for(const [,,ordinal,sourceSHA,targetSHA] of selected.filter(r=>r[1]===page)){
     const u=section.units[ordinal-1];assert.equal(H(u.text),sourceSHA);assert.equal(owner.rows[ordinal-1]?.sourceSHA,sourceSHA);
     const a=await renderText(u.text,terms,()=>{provider++;throw Error('closed original relation cannot invoke provider');},opts);
     assert.ok(acceptsProtectedReading(sourceSHA,a.text,targetSHA),'source-bound operational meaning or previously approved wording');assert.notEqual(a.text,u.text);assert.equal(!!a.untranslated,false);
     assert.deepEqual(translationIssues(u.text,a.text,true),[]);assert.equal(printedNumericInvariant(u.text,a.text).exact,true);assert.equal(acceptsApprovedBrandText(u.text,a.text),true);
     if(a.sourceOnlyCandidate===true&&a.positiveApprovedSense==='exact-source-origin'){
      // An exact current approved source reading is not a generic
      // verified procedure. Reprove its actual original native owner in
      // this same already parsed document; keep generic verification off.
      const context={...opts,nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:section.units,nativePageView:section.view,nativePageRotation:section.view.rotation,sourceOrdinal:ordinal-1};
      let active=true;
      const args={doc,section,terms,context,current:()=>active,blocked:()=>false,ordinals:[ordinal-1]};
      const claim=prepareAcceptedNativeBodyPage(args).get(u);
      assert.ok(claim?.current(),id+':'+page+' exact source owner '+sourceSHA);assert.equal(claim.text,a.text);
      assert.equal(claim.paintAuthority,false);assert.equal(claim.saveAuthority,false);assert.equal(claim.automaticStore,false);assert.equal(a.verifiedProcedure,false);
      assert.equal(await verifySavedProcedure(u.text,a.text,terms,opts),false);
      assert.equal(prepareAcceptedNativeBodyPage({...args,blocked:()=>true}).get(u),undefined);
      active=false;assert.equal(claim.current(),false);
     }else assert.equal(await verifySavedProcedure(u.text,a.text,terms,opts),true);
     assert.equal(u.tr,null);
     // A changed target cannot pass the same current verified recipe.
     assert.equal(await verifySavedProcedure(u.text,a.text+'額外操作。',terms,opts),false);negatives++;
     const mark=a.text.match(/[A-Za-z][A-Za-z0-9-]*[®™℠]/u)?.[0];
     assert.ok(mark);const withoutMark=a.text.replace(mark,mark.slice(0,-1));
     assert.equal(await verifySavedProcedure(u.text,withoutMark,terms,opts),false);negatives++;
     const missingBrand=a.text.replace(mark,'');assert.equal(await verifySavedProcedure(u.text,missingBrand,terms,opts),false);negatives++;
     const changedNumeric=a.text+' 9999';assert.equal(printedNumericInvariant(u.text,changedNumeric).exact,false);
     assert.equal(await verifySavedProcedure(u.text,changedNumeric,terms,opts),false);negatives++;

     positive++;
    }
   }
   if(id!=='tel-oxs-appnote'){const proof=await verifyDeterministicNativeAssociations({fileDigest:m.sha256,sections,scannedPages:[],renderComparison(){}},selected,async()=>{
     const fresh=getDocument({data:new Uint8Array(bytes),isEvalSupported:false,disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS});
     try{const original=await fresh.promise,out=[];for(let p=1;p<=original.numPages;p++){const page=await original.getPage(p),raw=await page.getTextContent();out.push((await extractNativePdfPageText({pg:page,raw,view:page.getViewport({scale:1}),p,OPS})).section);}return {fileDigest:m.sha256,sections:out,scannedPages:[],renderComparison(){}};}finally{await fresh.destroy();}
    });for(const k of Object.keys(association))association[k]+=proof[k];}
  }finally{await task.destroy();}
 }
 assert.equal(positive,8);assert.equal(provider,0);assert.equal(negatives,32);
 // All seven current scoped owners independently reproduce their approved
 // reading; none asserts generic/native memory learning authority.
 assert.deepEqual(association,{generic:0,typed:0,held:0,sourceOnly:7,negatives:14,provider:0,observed:7,readback:0,reopenedHits:0});
 return {positive,negatives,provider,association:{...association,inMemoryOnly:true},sourceOnly:true,paintAuthority:false,automaticStore:false};
}
