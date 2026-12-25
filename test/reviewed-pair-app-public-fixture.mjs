// Native-only fixed-source proof of the actual bundled application bridge.
// No browser, inference transport, protected output or manual upload.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,lstat,realpath} from 'node:fs/promises';
import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {maintenanceContext} from '../src/translation-quality.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {detectAutomaticMemoryScope} from '../src/automatic-translation-memory.mjs';
import {detectDocumentChamber} from '../src/chamber-context.mjs';
import {cassetteFeedProcedureContext} from '../src/procedure-zh.mjs';
import {verifiedPublicSource} from '../src/verified-public-query.mjs';
import {bundledReviewedPairIndex,bundledReviewedPairSourcePins} from '../src/reviewed-pair-bundled.mjs';
import {prepareContextBatchPage,contextBatchDraft} from '../src/reviewed-pair-app-bridge.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
export async function verifyReviewedPairAppPublicFixture(root){
 const manifest=await readFile(path.join(root,'manifest.json'));
 assert.equal(H(manifest),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 const registry=JSON.parse(manifest).rows,fixtureRoot=await realpath(path.join(root,'fixtures')),pins=bundledReviewedPairSourcePins(),index=await bundledReviewedPairIndex();
 assert.ok(index);assert.equal(pins.length,894);assert.equal(index.records,pins.length);assert.equal(index.held,0);
 let pages=0,hits=0,held=0,negatives=0,novel=0;
 for(const edition of new Set(pins.map(r=>r.edition))){
  const m=registry.find(r=>r.sha256===edition);
  assert.ok(m&&/^[a-z0-9-]+$/.test(m.id));const p=path.join(fixtureRoot,m.id+'.pdf');
  assert.equal(await realpath(p),p);const st=await lstat(p);assert.ok(st.isFile()&&!st.isSymbolicLink());
  const bytes=await readFile(p);assert.equal(bytes.length,m.bytes);assert.equal(H(bytes),edition);
  const task=getDocument({data:new Uint8Array(bytes),isEvalSupported:false,disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS});
  const sections=[];
  try{const pdf=await task.promise;assert.equal(pdf.numPages,m.pages);
   for(let page=1;page<=pdf.numPages;page++){
    const pg=await pdf.getPage(page);sections.push((await extractNativePdfPageText({pg,raw:await pg.getTextContent(),view:pg.getViewport({scale:1}),p:page,OPS})).section);pages++;
   }
  }finally{await task.destroy();}
  const doc={fileDigest:edition,sections,renderComparison(){}},profile=detectDocumentProfile(sections),scope=detectAutomaticMemoryScope(sections);
  const terms=parseGlossary(defaultTerms(profile)),documentLines=sections.slice(0,2).flatMap(s=>s.units.map(u=>u.orig));
  const chamberScope=profile==='fab'?detectDocumentChamber(sections,profile)?.scope??null:null,cassetteFeedContext=cassetteFeedProcedureContext(sections,verifiedPublicSource(edition));
  for(const page of new Set(pins.filter(r=>r.edition===edition).map(r=>r.page))){
   const records=pins.filter(r=>r.edition===edition&&r.page===page),section=sections[page-1],units=section.units,lines=units.map(u=>u.orig);
   const adjacent=offset=>{const part=sections[page-1+offset];return part?{page:part.p,lines:part.units.map(u=>u.orig)}:null;};
   const context={nativePageLines:lines,nativeAdjacentPageLines:{prev:adjacent(-1),next:adjacent(1)},chamberScope,cassetteFeedContext,documentDigest:edition,sourcePage:page,nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:units,nativePageRotation:section.view?.rotation,nativePageView:section.view,nativeDocumentLines:documentLines,maintenanceContext:maintenanceContext(lines),documentMaintenanceContext:maintenanceContext(documentLines),documentScope:scope};
   const args={doc,units,current:()=>true,terms,context,overridden:()=>false},receipts=await prepareContextBatchPage(index,args);
   for(const r of records){
    const u=units[r.ordinal-1];assert.equal(H(u.orig),r.sourceSHA);assert.equal(r.target,null);if(r.profile!==null){assert.equal(r.profile,profile);assert.equal(r.scope,scope);}
    const receipt=receipts.get(u);
    if(r.state==='source-only'){assert.equal(receipt,undefined);held++;continue;}
    assert.ok(receipt,'active native relation must hit '+r.edition.slice(0,8)+':'+r.page+':'+r.ordinal+':'+r.state);
    const draft=contextBatchDraft(receipt,u);assert.equal(H(draft.a.text),r.targetSHA);
    assert.equal(draft.a.pageBoundRecovery,true);assert.equal(receipt.automaticStore,false);assert.equal(receipt.paintAuthority,false);hits++;
   }
   if(!novel&&receipts.size){
    // A distinct document with genuinely identical source context must
    // qualify without borrowing the first document's physical coordinates.
    // Use a different edition with cloned source rows/coordinates; its own
    // live graph is captured independently (no fabricated product fixture).
    const other={...doc,fileDigest:'e'.repeat(64),sections:sections.map(s=>({...s,units:s.units.map(u=>({...u,boxes:u.boxes.map(b=>({...b}))}))}))};
    const otherUnits=other.sections[page-1].units;
    const original=[...receipts.values()][0],position=units.indexOf(original.unit);
    otherUnits[position].boxes[0].x+=2; // independently bound synthetic different physical geometry
    const nextArgs={...args,doc:other,units:otherUnits,context:{...context,documentDigest:other.fileDigest,nativeDocumentRef:other,nativeSectionRef:other.sections[page-1],nativePageUnits:otherUnits}};
    const fresh=await prepareContextBatchPage(index,nextArgs);
    const candidate=fresh.get(otherUnits[position]);
    assert.ok(candidate&&candidate.unit!==original.unit&&candidate.targetSHA===original.targetSHA);novel++;
    otherUnits[position].boxes[0].x+=1;assert.equal(candidate.current(),false);assert.equal(original.current(),true);negatives++;
    const needed=await prepareContextBatchPage(index,{...args,overridden:u=>u===original.unit});assert.equal(needed.has(original.unit),false);negatives++;
   }
  }
 }
 assert.equal(novel,1);assert.equal(negatives,2);assert.equal(hits+held,pins.length);
 assert.equal(held,pins.filter(r=>r.state==='source-only').length,'held source-only never becomes a successful lookup');
 assert.equal(hits,pins.filter(r=>r.state!=='source-only').length);assert.equal(hits,887);assert.equal(held,7);
 return {sourcePages:pages,hashOnlyRecords:pins.length,actualLookups:hits,held,novel,negatives,automaticStore:false,paintAuthority:false};
}
if(process.argv[1]&&await realpath(process.argv[1])===await realpath(new URL(import.meta.url).pathname))console.log(JSON.stringify(await verifyReviewedPairAppPublicFixture(await realpath(process.argv[2]??''))));
