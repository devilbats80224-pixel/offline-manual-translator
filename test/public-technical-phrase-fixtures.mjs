// Run only against the separately pinned public fixture repository, not an
// arbitrary user folder. It emits counts/digests, never the original text.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,lstat,realpath} from 'node:fs/promises';
import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {renderText,verifySavedProcedure} from '../src/core.mjs';
import {preparePublicTechnicalPhrasePage,publicTechnicalPhraseReading,publicTechnicalPhraseStats} from '../src/public-technical-phrases.mjs';
import pack from '../src/public-technical-phrase-pack.json' with {type:'json'};
import {publicTechnicalImageClaim} from '../src/public-technical-image-claim.mjs';
import {readCanonicalReviewedImageOwnerBatch} from '../src/reviewed-image-owner-canonical.mjs';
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
  for(const page of [...new Set(g.map(x=>x.page))]){
   const pg=await pdf.getPage(page);
   try{
    const raw=await pg.getTextContent(),view=pg.getViewport({scale:1}),s=(await extractNativePdfPageText({pg,raw,view,p:page,OPS})).section;
    doc.sections[page-1]=s;
    const groupsHere=g.filter(q=>q.page===page),token=await preparePublicTechnicalPhrasePage(doc,s);
    assert.ok(token,'actual exact native source group proof');
    const context={documentDigest:edition,sourcePage:page,nativePageLines:s.units.map(u=>u.text),publicTechnicalToken:token};
    for(const group of groupsHere){
     for(const r of group.rows){
      const unit=s.units[r.index],reading=publicTechnicalPhraseReading(token,unit);
      assert.equal(H(unit.text),r.sourceSHA);assert.equal(reading?.targetSHA,r.targetSHA);
      const result=await renderText(unit.text,new Map(),provider,context);
      assert.equal(H(result.text),r.targetSHA);assert.equal(result.verifiedProcedure,false);assert.equal(result.sourceOnlyCandidate,true);
      assert.equal(await verifySavedProcedure(unit.text,result.text,new Map(),context),false,'not owner/procedure authority');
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
const imageFile=registry.find(r=>r.sha256===publicTechnicalImageClaim.edition),imageBytes=await readFile(path.join(fixtures,imageFile.id+'.pdf'));
assert.equal(H(imageBytes),publicTechnicalImageClaim.edition);
const open=(data,options)=>getDocument({data,isEvalSupported:false,disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS,...options});
const image=await readCanonicalReviewedImageOwnerBatch({source:new Uint8Array(imageBytes),edition:publicTechnicalImageClaim.edition,open,OPS});
assert.equal(image.length,1);assert.equal(image[0].rgbaSHA,publicTechnicalImageClaim.rgbaSHA);
const corrupted=new Uint8Array(imageBytes);corrupted[100]^=1;
assert.deepEqual(await readCanonicalReviewedImageOwnerBatch({source:corrupted,edition:publicTechnicalImageClaim.edition,open,OPS}),[]);negatives++;
assert.equal(positions,publicTechnicalPhraseStats.positions);assert.equal(groups,publicTechnicalPhraseStats.groups);assert.equal(model,0);
console.log(JSON.stringify({scope:'actual fixed public native originals, shared renderer source reading only, no application/visual/owner claim',positions,groups,editions:publicTechnicalPhraseStats.editions,negatives,canonicalImageOwners:image.length,model,ownerImported:false,visualAccepted:false}));
