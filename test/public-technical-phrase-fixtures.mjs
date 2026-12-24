// Run only against the separately pinned public fixture repository, not an
// arbitrary user folder. It emits counts/digests, never the original text.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,lstat,realpath} from 'node:fs/promises';
import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {renderText,verifySavedProcedure,parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {deriveConsumableTerms,catalogConflict} from '../src/document-consumables.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {verifiedPublicSource} from '../src/verified-public-query.mjs';
import {resolveScopedLexicalTerms,scopedLexicalConflict} from '../src/scoped-lexical-resolution.mjs';
import {preparePublicTechnicalPhrasePage,publicTechnicalPhraseReading,publicTechnicalPhraseForSource,publicTechnicalPhraseStats} from '../src/public-technical-phrases.mjs';
import pack from '../src/public-technical-phrase-pack.json' with {type:'json'};
import {publicTechnicalImageClaim,publicTechnicalImageClaims} from '../src/public-technical-image-claim.mjs';
import {publicImageReadingCatalog} from '../src/public-technical-image-reading-catalog.mjs';
import {createCanvas} from '@napi-rs/canvas';
import {publicCompositedSourceClaims} from '../src/public-composited-source-claims.mjs';
import {readCanonicalReviewedCompositedBatch,verifiedCompositedWitness} from '../src/public-composited-source-reader.mjs';
import {exactReviewedImageOwnerClaim,readCanonicalReviewedImageOwnerBatch} from '../src/reviewed-image-owner-canonical.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const root=await realpath(process.argv[2]??'');
const manifest=await readFile(path.join(root,'manifest.json'));
assert.equal(H(manifest),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5','fixed public originals required');
const registry=JSON.parse(manifest).rows;
const fixtures=await realpath(path.join(root,'fixtures'));
let positions=0,groups=0,negatives=0,model=0;
const provider=()=>{model++;throw Error('unexpected provider');};
for(const edition of [...new Set(pack.map(g=>g.edition))]){
 const m=registry.find(r=>r.sha256===edition),g=pack.filter(p=>p.edition===edition);
 assert.ok(m&&/^[a-z0-9-]+$/.test(m.id));
 const p=path.join(fixtures,m.id+'.pdf');assert.equal(await realpath(p),p);
 const st=await lstat(p),bytes=await readFile(p);assert.ok(st.isFile()&&!st.isSymbolicLink());assert.equal(bytes.length,m.bytes);assert.equal(H(bytes),edition);
 const task=getDocument({data:new Uint8Array(bytes),isEvalSupported:false,disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS});
 try{
  const pdf=await task.promise;assert.equal(pdf.numPages,m.pages);
  const doc={fileDigest:edition,sections:Array.from({length:m.pages},(_,i)=>({p:i+1}))};
  const bom=g.find(x=>x.group==='fo09-p1-complete-bom');
  const loaded=new Map();
  if(bom){
   // Actual untouched native source for every page of this one edition:
   // exercise the same fresh document-scoped lexical resolution that can
   // veto an otherwise valid complete group in the ordinary/SOP writer.
   for(let page=1;page<=m.pages;page++){
    const pg=await pdf.getPage(page);
    try{const section=(await extractNativePdfPageText({pg,raw:await pg.getTextContent(),view:pg.getViewport({scale:1}),p:page,OPS})).section;loaded.set(page,section);doc.sections[page-1]=section;}
    finally{pg.cleanup();}
   }
   const catalogue=applyCatalogFacts(deriveConsumableTerms(doc.sections),doc.sections,[]);
   const defaults=parseGlossary(defaultTerms(detectDocumentProfile(doc.sections)));
   const reviewed=reviewedCorpusTerms(doc.sections,doc.fileDigest);
   const resolve=reviewed=>resolveScopedLexicalTerms({defaults,current:defaults,catalogue,reviewed,reviewedAuthoritative:!!verifiedPublicSource(doc.fileDigest)});
   const conflict=(u,resolution)=>Boolean(catalogConflict(u.text,catalogue)??scopedLexicalConflict(u.text,resolution));
   const s=doc.sections[0],legacy=new Map(reviewed);legacy.set('ht4790-5','UltraSOLV® 無塵布');
   const old=resolve(legacy),fixed=resolve(reviewed);
   assert.equal(scopedLexicalConflict(s.units[22].text,old),'ht4790-5');
   const held=await preparePublicTechnicalPhrasePage(doc,s,{overridden:u=>conflict(u,old)});
   const current=await preparePublicTechnicalPhrasePage(doc,s,{overridden:u=>conflict(u,fixed)});
   for(const r of bom.rows){
    assert.equal(publicTechnicalPhraseReading(held,s.units[r.index]),null);
    assert.equal(publicTechnicalPhraseReading(current,s.units[r.index])?.targetSHA,r.targetSHA);
   }
   const overridden=await preparePublicTechnicalPhrasePage(doc,s,{overridden:u=>u===s.units[22]||conflict(u,fixed)});
   for(const r of bom.rows)assert.equal(publicTechnicalPhraseReading(overridden,s.units[r.index]),null);
   negatives+=bom.rows.length*2;
  }
  for(const page of [...new Set(g.map(x=>x.page))]){
   const pg=await pdf.getPage(page);
   try{
    const s=loaded.get(page)??(await extractNativePdfPageText({pg,raw:await pg.getTextContent(),view:pg.getViewport({scale:1}),p:page,OPS})).section;
    doc.sections[page-1]=s;
    const groupsHere=g.filter(q=>q.page===page),token=await preparePublicTechnicalPhrasePage(doc,s);
    assert.ok(token,'actual exact native source group proof');
    const context={documentDigest:edition,sourcePage:page,nativePageLines:s.units.map(u=>u.text),publicTechnicalToken:token};
    for(const group of groupsHere){
     for(const r of group.rows){
      const unit=s.units[r.index],reading=publicTechnicalPhraseReading(token,unit);
      assert.equal(H(unit.text),r.sourceSHA);assert.equal(reading?.targetSHA,r.targetSHA);
      if(s.units.filter(u=>u.text===unit.text).length===1){
       const result=await renderText(unit.text,new Map(),provider,context);
       assert.equal(H(result.text),r.targetSHA);assert.equal(result.verifiedProcedure,false);assert.equal(result.sourceOnlyCandidate,true);
       assert.equal(await verifySavedProcedure(unit.text,result.text,new Map(),context),false,'not owner/procedure authority');
      }else{
       // A repeated physical source fragment is only readable via the bound
       // actual unit identity (the ordinary/SOP page writer uses this route).
       // Never broaden the context-only API to choose another occurrence.
       assert.equal(group.raisedDegree,true,'only reviewed repeated degree glyphs use physical identity');
       assert.equal(unit.text,'o');assert.equal(r.target,'°');
       assert.equal(publicTechnicalPhraseForSource(token,unit.text,context),null);
       assert.equal(reading.ownerApproved,false);assert.equal(reading.paintAuthority,false);
      }
      assert.equal(publicTechnicalPhraseReading(token,{...unit}),null);negatives++;positions++;
     }
     const blocked=await preparePublicTechnicalPhrasePage(doc,s,{overridden:u=>u===s.units[group.rows[0].index]});
     for(const r of group.rows)assert.equal(publicTechnicalPhraseReading(blocked,s.units[r.index]),null);
     negatives+=group.rows.length;groups++;
    }
    const u=s.units[0],box=u.boxes[0],old=box.x;
    box.x+=.0001;assert.equal(publicTechnicalPhraseReading(token,s.units[groupsHere[0].rows[0].index]),null);box.x=old;negatives++;
    assert.equal(await preparePublicTechnicalPhrasePage({...doc,fileDigest:'0'.repeat(64)},s),null);negatives++;
    const pending=preparePublicTechnicalPhrasePage(doc,s);box.x+=.1;assert.equal(await pending,null);box.x=old;negatives++;
   }finally{pg.cleanup();}
  }
 }finally{await task.destroy();}
}
const open=(data,options)=>getDocument({data,isEvalSupported:false,disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS,...options});
let canonicalImageOwners=0;
const allImageClaims=[...publicTechnicalImageClaims,...publicImageReadingCatalog.filter(c=>!c.proofKind)];
for(const edition of [...new Set(allImageClaims.map(c=>c.edition))]){
 const file=registry.find(r=>r.sha256===edition),imageBytes=await readFile(path.join(fixtures,file.id+'.pdf')),expected=allImageClaims.filter(c=>c.edition===edition);
 assert.equal(H(imageBytes),edition);
 const proved=await readCanonicalReviewedImageOwnerBatch({source:new Uint8Array(imageBytes),edition,open,OPS});
 assert.equal(proved.length,expected.length);
 for(const c of expected){const hit=proved.find(x=>exactReviewedImageOwnerClaim(x,c));assert.equal(hit?.rgbaSHA,c.rgbaSHA);assert.equal(hit?.regionRGBAsha,c.regionRGBAsha);assert.deepEqual(hit?.regionPixels,c.regionPixels);if(c.contextProof){assert.deepEqual(hit?.contextProof,c.contextProof);assert.deepEqual(hit?.sourceAliases,c.sourceAliases);assert.equal(exactReviewedImageOwnerClaim(hit,{...c,contextProof:{...c.contextProof,rgbaSHA:'0'.repeat(64)}}),false);assert.equal(exactReviewedImageOwnerClaim(hit,{...c,contextProof:{...c.contextProof,box:c.contextProof.box.map(v=>v+.1)}}),false);negatives+=2;}if(c.compactPaint){assert.deepEqual(hit?.compactPaint,c.compactPaint);assert.equal(H(Uint8Array.from(hit.compactBackdrop)),c.compactPaint.edgeSHA);}}
 canonicalImageOwners+=proved.length;
 const corrupted=new Uint8Array(imageBytes);corrupted[100]^=1;
 assert.deepEqual(await readCanonicalReviewedImageOwnerBatch({source:corrupted,edition,open,OPS}),[]);negatives++;
}
assert.equal(canonicalImageOwners,68);
let compositedImageOwners=0;
for(const edition of [...new Set(publicCompositedSourceClaims.map(c=>c.edition))]){
 const file=registry.find(r=>r.sha256===edition),imageBytes=new Uint8Array(await readFile(path.join(fixtures,file.id+'.pdf'))),expected=publicCompositedSourceClaims.filter(c=>c.edition===edition);
 assert.equal(H(imageBytes),edition);const p=await readCanonicalReviewedCompositedBatch({source:imageBytes,edition,open,OPS,createCanvas});assert.equal(p.length,expected.length);
 for(const c of expected){const hit=p.find(x=>x.sourceSHA===c.sourceSHA);assert.ok(verifiedCompositedWitness(hit,c));assert.equal(verifiedCompositedWitness({...hit,compositeWitness:{...hit.compositeWitness,composedSHA:'0'.repeat(64)}},c),false);assert.equal(verifiedCompositedWitness({...hit,proofKind:'opaque'},c),false);negatives+=2;}
 const corrupt=imageBytes.slice();corrupt[100]^=1;assert.deepEqual(await readCanonicalReviewedCompositedBatch({source:corrupt,edition,open,OPS,createCanvas}),[]);negatives++;
 // Actual original pixels changed by exactly one channel: proof must fail
 // even though the source edition and every owner/strip hash remain exact.
 let canvasCalls=0;const driftCanvas=(w,h)=>{const canvas=createCanvas(w,h);if(canvasCalls++%3===0){const ctx=canvas.getContext('2d'),raw=ctx.getImageData.bind(ctx);ctx.getImageData=(...args)=>{const image=raw(...args);image.data[0]^=1;return image;};}return canvas;};
 assert.deepEqual(await readCanonicalReviewedCompositedBatch({source:imageBytes,edition,open,OPS,createCanvas:driftCanvas}),[]);assert.ok(canvasCalls>0);negatives++;
 compositedImageOwners+=p.length;
}
assert.equal(compositedImageOwners,6);assert.equal(positions,publicTechnicalPhraseStats.positions);assert.equal(groups,publicTechnicalPhraseStats.groups);assert.equal(model,0);
console.log(JSON.stringify({scope:'actual fixed public native originals, shared renderer source reading only, no application/visual/owner claim',positions,groups,editions:publicTechnicalPhraseStats.editions,negatives,canonicalImageOwners,compositedImageOwners,model,ownerImported:false,visualAccepted:false}));
