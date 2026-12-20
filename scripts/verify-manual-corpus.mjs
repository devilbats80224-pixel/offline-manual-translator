// Private receipts only. Run against a separately reviewed source inventory and
// candidate captures; never derive expected words from the translating code.
import {readFileSync,realpathSync,statSync} from 'node:fs';
import {PDFDocument} from 'pdf-lib';
import {createHash} from 'node:crypto';
import {resolve,sep} from 'node:path';
import {pathToFileURL} from 'node:url';
import {assertSamePageBox,manualCropSha,openManualPdf,pageGeometry,pngPageCanvas,renderReopenedPage} from './manual-corpus-pixels.mjs';
import {nativeCorpusCoverage} from './manual-corpus-native-coverage.mjs';
import {indexRasterWitness,rasterWitnessForPage,visualWitnessIssue} from './manual-corpus-raster-witness.mjs';
const sha=/^[0-9a-f]{64}$/u, rev=/^[0-9a-f]{40}$/u;
const regionKinds=['body','table','image'];
const surfaces=['translator','sop','export'];
const exactLiteral={
 'number':/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:[eE][+-]?\d+)?$/u,
 'number-unit':/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)\s*(?:nm|mm|cm|mL|kV|mA|s|ms|min|h|Pa|kPa|mTorr|Torr|rpm|sccm|°[CF]|[µμ]m|%)$/u,
 'part-number':/^(?=[A-Z0-9._/-]*\d)[A-Z][A-Z0-9]*(?:[._/-][A-Z0-9]+)*$/u,
 'model':/^(?=.*\d)[A-Z0-9][A-Z0-9._/-]*$/u,
 'url':/^https?:\/\/[^\s]+$/u,
};
const norm=s=>typeof s==='string'?s.trim().replace(/[\s\u00a0]+/gu,' '):'';
const han=/\p{Script=Han}/u;
const asArray=x=>Array.isArray(x)?x:[];
const key=(p,id)=>p+':'+id;
const actor=s=>norm(s).normalize('NFKC').toLowerCase();
const nonzeroSha=s=>sha.test(s??'')&&!/^0{64}$/u.test(s);
const ids=/\b(?=[A-Z0-9._/-]*\d)[A-Z][A-Z0-9]*(?:[._/-][A-Z0-9]+)*\b/gu;
const quantities=/(?<![A-Za-z0-9.])[-+−]?\d+(?:\.\d+)?(?![A-Za-z0-9.])/gu;
const unavoidable=s=>Array.from(new Set([...s.matchAll(ids),...s.matchAll(quantities)].map(m=>m[0])));
const hasForeignProse=(text,slot)=>{
 let remainder=text;
 const allowed=[...asArray(slot.protected),...asArray(slot.englishLiterals)].map(norm).filter(Boolean).sort((a,b)=>b.length-a.length);
 for(const word of allowed)remainder=remainder.split(word).join(' ');
 return /[A-Za-z]{2,}/u.test(remainder);
};
const matchesLiteral=(literal,text)=>{
 if(!norm(literal))return false;
 const raw=literal.replace(/[.*+?^${}()|[\]\\]/gu,'\\$&');
 return new RegExp('(?<![A-Za-z0-9_-])'+raw+'(?![A-Za-z0-9_-]|[./]\\d)','u').test(text);
};
export async function isDecodableManualArtifact(bytes,surface,pages){
 try{
  const body=Buffer.from(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  if(surface==='export'){
   if(body.subarray(0,5).toString()!=='%PDF-')return false;
   const pdf=await PDFDocument.load(body,{updateMetadata:false,throwOnInvalidObject:true});
   return Number.isSafeInteger(pages)&&pdf.getPageCount()===pages&&pdf.getPages().every(p=>p.getWidth()>0&&p.getHeight()>0);
  }
  if(body.length<33||body.subarray(0,8).toString('hex')!=='89504e470d0a1a0a'||body.subarray(12,16).toString()!=='IHDR')return false;
  const pixels=body.readUInt32BE(16)*body.readUInt32BE(20);
  if(!pixels||pixels>25000000)return false;
  const pdf=await PDFDocument.create();
  const png=await pdf.embedPng(body);
  return png.width*png.height===pixels;
 }catch{return false;}
}
export function verifyManualCorpus({cases,inventory,proof,expectedBuild,verifyArtifact,verifyPlacement,verifyBlank,verifyNativeCoverage,verifySourceRaster,verifyReadback}) {
 const failures=[]; let pages=0,rows=0;
 const fail=(code,doc='-',page=0,slot='-',surface='-')=>failures.push({code,doc,page,slot,surface});
 const index=(items,get,duplicate,doc='-')=>{
  const map=new Map();
  for(const item of asArray(items)){
    const id=get(item);
    if(!id||map.has(id))fail(duplicate,doc);else map.set(id,item);
  }
  return map;
 };
 const source=index(cases,d=>d?.id,'manifest-duplicate');
 const inv=index(inventory?.documents,d=>d?.id,'inventory-duplicate');
 const work=index(proof?.documents,d=>d?.id,'proof-duplicate');
 if(!source.size)fail('manifest-empty');
 if(!rev.test(expectedBuild??'')||proof?.build!==expectedBuild)fail('wrong-build');
 const author=actor(inventory?.translator),auditor=actor(inventory?.inventoryReviewer);
 if(!author||!auditor||author===auditor)fail('self-review');
 for(const id of new Set([...inv.keys(),...work.keys()]))if(!source.has(id))fail('unexpected-document',id);
 for(const [id,expected] of source){
  let substantive=0;
  const b=inv.get(id),p=work.get(id);
  if(!b||!p){fail('document-missing',id);continue;}
  if(!sha.test(expected.sourceSha??'')||b.sourceSha!==expected.sourceSha||p.sourceSha!==expected.sourceSha)fail('wrong-source',id);
  if(!Number.isSafeInteger(expected.pages)||expected.pages<1){fail('invalid-page-count',id);continue;}
  const pageMap=index(b.inventory,x=>x?.page,'page-duplicate',id);
  const rowMap=index(p.rows,r=>r&&key(r.page,r.id),'row-duplicate',id);
  for(const n of pageMap.keys())if(!Number.isSafeInteger(n)||n<1||n>expected.pages)fail('unexpected-page',id,n);
  for(let n=1;n<=expected.pages;n++){
   const q=pageMap.get(n);
   if(!q){fail('page-missing',id,n);continue;}
   pages++;
   const slots=index(q.slots,x=>x?.id,'source-row-duplicate',id);
   for(const region of regionKinds){
    const count=[...slots.values()].filter(s=>s.region===region).length;
    if(q.regions?.[region]!==(count?'checked':'none'))fail('region-unchecked',id,n,region);
   }
   if(!slots.size&&(!nonzeroSha(q.blankProof)||verifyBlank?.(id,n)!==true))fail('unverified-blank-page',id,n);
   if(slots.size&&verifyNativeCoverage){
    const issue=verifyNativeCoverage(id,n);
    if(issue!==null)fail(issue==='source-native-text-unowned'?issue:'source-native-geometry-unverified',id,n);
   }
   if(slots.size){
    const issue=verifySourceRaster?.(id,n);
    if(issue!==null)fail(issue==='source-raster-unowned'?issue:'source-raster-unverified',id,n);
   }
   for(const [sid,slot] of slots){
    rows++;
    const row=rowMap.get(key(n,sid));rowMap.delete(key(n,sid));
    if(!regionKinds.includes(slot.region)||!norm(slot.source))fail('invalid-source-row',id,n,sid);
    let reading=norm(slot.approvedReading),display=norm(slot.approvedDisplay)||reading;
    if(slot.type==='translate'){
     substantive++;
     const frozen=asArray(slot.protected);
     if(unavoidable(norm(slot.source)).some(token=>!frozen.some(protectedToken=>matchesLiteral(token,norm(protectedToken)))))fail('untracked-source-token',id,n,sid);
    }
    if(slot.type==='preserve'){
     if(!Object.hasOwn(exactLiteral,slot.reason)||!exactLiteral[slot.reason].test(norm(slot.source)))fail('invalid-exemption',id,n,sid);
     reading=display=norm(slot.source);
    }else if(slot.type!=='translate'||!han.test(reading)||!han.test(display)||reading===norm(slot.source)||display===norm(slot.source)||hasForeignProse(reading,slot)||hasForeignProse(display,slot)){
     fail('untranslated',id,n,sid);
    }
    if(!row){fail('row-missing',id,n,sid);continue;}
    const reviewer=actor(row.reviewer);
    if(!reviewer||reviewer===author)fail('self-review',id,n,sid);
    if(row.reading?.verified!==true||norm(row.reading?.text)!==reading)fail('reading-mismatch',id,n,sid,'reading');
    const guard=(text,surface)=>{
     if(asArray(slot.protected).some(token=>!matchesLiteral(token,text)))fail('protected-token',id,n,sid,surface);
    };
    guard(norm(row.reading?.text),'reading');
    const v=index(row.visible,x=>x?.surface,'surface-duplicate',id);
    for(const name of v.keys())if(!surfaces.includes(name))fail('unexpected-surface',id,n,sid,name);
    for(const s of surfaces){
     const item=v.get(s);
     if(!item){fail('surface-missing',id,n,sid,s);continue;}
     if(norm(item.text)!==display)fail('visible-text-mismatch',id,n,sid,s);
     guard(norm(item.text),s);
     if(item.inPlace!==true||item.clipped!==false||!nonzeroSha(item.artifact))fail('visible-geometry',id,n,sid,s);
     if(verifyArtifact&&!verifyArtifact(item.artifact,s,id))fail('artifact-unverified',id,n,sid,s);
     if(verifyPlacement&&!verifyPlacement(id,n,sid,s))fail('artifact-placement-mismatch',id,n,sid,s);
     const readback=verifyReadback?.(id,n,sid,s);
     if(readback!==null)fail(['visible-source-residual','visible-target-unverified'].includes(readback)?readback:'visible-readback-unverified',id,n,sid,s);
     if(s==='export'&&item.reopened!==true)fail('export-not-reopened',id,n,sid,s);
    }
   }
  }
  if(!substantive)fail('no-reviewed-translation',id);
  for(const item of rowMap.values())fail('unexpected-row',id,item.page,item.id);
 }
 return {ok:failures.length===0,documents:source.size,pages,rows,failures};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [catalog,inventory,proof,approvalFile,approvalSHA,artifacts,rasterWitnessFile]=process.argv.slice(2);
 if(process.argv.length>9||!catalog||!inventory||!proof||!approvalFile||!approvalSHA||!artifacts){
  console.error('Usage: node scripts/verify-manual-corpus.mjs <pinned-manifest.json> <independent-inventory.json> <private-output-proof.json> <independent-approval.json> <approval-sha-from-reviewer> <private-artifact-folder> <private-raster-witness.json>');
  process.exitCode=2;
 }else{
  const digest=b=>createHash('sha256').update(b).digest('hex');
  const bound=(path,expected)=>{
   const stat=statSync(path);
   if(!stat.isFile()||stat.size>64*1024*1024)throw Error('invalid-private-receipt-size');
   const b=readFileSync(path);
   if(!nonzeroSha(expected)||digest(b)!==expected)throw Error('unapproved-receipt');
   return JSON.parse(b.toString('utf8'));
  };
  try{
   const approval=bound(approvalFile,approvalSHA);
   const cases=asArray(bound(catalog,approval.catalogSHA).cases).map(d=>({id:d.id,sourceSha:d.sourceSha??d.sha256,pages:d.pages}));
   const independentInventory=bound(inventory,approval.inventorySHA);
   const outputProof=bound(proof,approval.proofSHA);
   const rasterIndex=rasterWitnessFile&&approval.rasterWitnessSHA
     ?indexRasterWitness(bound(rasterWitnessFile,approval.rasterWitnessSHA),approval):null;
   if(actor(independentInventory.translator)!==actor(approval.translator)
      ||actor(independentInventory.inventoryReviewer)!==actor(approval.inventoryReviewer)
      ||asArray(outputProof.documents).some(doc=>asArray(doc.rows).some(row=>!asArray(approval.outputReviewers).map(actor).includes(actor(row.reviewer)))))throw Error('unapproved-roles');
   const folder=realpathSync(artifacts),cache=new Map(),spec=new Map(cases.map(c=>[c.id,c.pages]));
   const fileKey=(digest,surface,doc)=>digest+(surface==='export'?'-pdf-'+spec.get(doc):'-png');
   const probe=async(digest,surface,doc)=>{
    if(!nonzeroSha(digest))return;
    const k=fileKey(digest,surface,doc);
    if(cache.has(k))return;
    let valid=false;
    try{
     const file=resolve(folder,digest+(surface==='export'?'.pdf':'.png'));
     if(!file.startsWith(folder+sep)||realpathSync(file)!==file||statSync(file).size>250*1024*1024)return;
     const body=readFileSync(file);
     valid=createHash('sha256').update(body).digest('hex')===digest
       &&await isDecodableManualArtifact(body,surface,spec.get(doc));
    }catch{}
    cache.set(k,valid);
   };
   for(const doc of asArray(independentInventory.documents))
    for(const page of asArray(doc.inventory))if(page.blankProof)await probe(page.blankProof,'source',doc.id);
   for(const doc of asArray(outputProof.documents))
    for(const row of asArray(doc.rows))
     for(const item of asArray(row.visible))await probe(item.artifact,item.surface,doc.id);
   const verifyArtifact=(digest,surface,doc)=>cache.get(fileKey(digest,surface,doc))===true;
   const placement=new Set(),blankPages=new Set(),nativeCoverage=new Map(),sourceRasterCoverage=new Map(),readbackCoverage=new Map();
   const bindKey=(...args)=>JSON.stringify(args);
   // The source PDF provides the coordinate space. Independently approved
   // source and translated crop digests are not inferred from proof text.
   const readAsset=(sha256,ext)=>{
    if(!nonzeroSha(sha256))throw Error('wrong-asset-id');
    const file=resolve(folder,sha256+ext);
    if(!file.startsWith(folder+sep)||realpathSync(file)!==file||statSync(file).size>250*1024*1024)throw Error('invalid-asset');
    const bytes=readFileSync(file);
    if(digest(bytes)!==sha256)throw Error('wrong-asset-bytes');
    return bytes;
   };
   for(const source of cases){
    const inv=asArray(independentInventory.documents).find(d=>d.id===source.id);
    const found=asArray(outputProof.documents).find(d=>d.id===source.id);
    if(!inv||!found)continue;
    const jobs=new Map();
    const doc=async sha256=>{
     if(!jobs.has(sha256))jobs.set(sha256,openManualPdf(readAsset(sha256,'.pdf')));
     return jobs.get(sha256).promise;
    };
    try{
     const native=await doc(source.sourceSha);
     if(native.numPages!==source.pages)continue;
     for(const page of asArray(inv.inventory)){
      try{
       const nativePage=await native.getPage(page.page);
       assertSamePageBox(page.geometry,pageGeometry(nativePage));
       const sourceRaster=await renderReopenedPage(nativePage,nativePage);
       const raster=new Map(),sourceOwners=[];
       const rasterWitness=asArray(page.slots).length?rasterWitnessForPage(rasterIndex,source,page,box=>manualCropSha(sourceRaster,nativePage,box)):null;
       if(rasterWitness)sourceRasterCoverage.set(bindKey(source.id,page.page),rasterWitness.issue);
       const nativeText=await nativePage.getTextContent();
       if(!asArray(page.slots).length&&verifyArtifact(page.blankProof,'source',source.id)){
        // A blank screenshot from elsewhere cannot exempt a marked source page.
        // Require actual white source pixels, no native glyphs, and the matching
        // full-page proof at the same 72-DPI dimensions.
        const proofRaster=await pngPageCanvas(readAsset(page.blankProof,'.png'));
        const {width,height}=sourceRaster;
        if(proofRaster.width===width&&proofRaster.height===height&&
           !nativeText.items.some(item=>norm(item.str))&&
           sourceRaster.getContext('2d').getImageData(0,0,width,height).data.every(value=>value===255)&&
           proofRaster.getContext('2d').getImageData(0,0,width,height).data.every(value=>value===255)){
         blankPages.add(bindKey(source.id,page.page));
        }
       }
       for(const slot of asArray(page.slots)){
        try{
         if(!nonzeroSha(slot.sourceCropSha)||manualCropSha(sourceRaster,nativePage,slot.rect)!==slot.sourceCropSha)continue;
         sourceOwners.push(slot.rect);
         const row=asArray(found.rows).find(x=>x.id===slot.id&&x.page===page.page);
         for(const item of asArray(row?.visible)){
          if(!surfaces.includes(item.surface)||!verifyArtifact(item.artifact,item.surface,source.id))continue;
          const approved=slot.visibleCropSha?.[item.surface];
          if(!nonzeroSha(approved)||(item.surface==='export'&&slot.type==='translate'&&approved===slot.sourceCropSha))continue;
          try{
           const ext=item.surface==='export'?'.pdf':'.png';
           const k=item.artifact+ext;
           if(!raster.has(k))raster.set(k,ext==='.pdf'
            ?renderReopenedPage(await (await doc(item.artifact)).getPage(page.page),nativePage)
            :pngPageCanvas(readAsset(item.artifact,ext)));
           const outputRaster=await raster.get(k),key=bindKey(source.id,page.page,slot.id,item.surface);
           if(manualCropSha(outputRaster,nativePage,slot.rect)===approved){
            placement.add(key);
            readbackCoverage.set(key,visualWitnessIssue(rasterWitness,slot,item,box=>manualCropSha(outputRaster,nativePage,box),box=>manualCropSha(sourceRaster,nativePage,box)));
           }
          }catch{}
         }
        }catch{}
       }
       if(asArray(page.slots).length)
        nativeCoverage.set(bindKey(source.id,page.page),nativeCorpusCoverage(nativeText,nativePage.view,sourceOwners));
      }catch{}
     }
    }catch{}finally{await Promise.allSettled([...jobs.values()].map(job=>job.destroy()));}
   }
   const verifyPlacement=(...args)=>placement.has(bindKey(...args));
   const verifyBlank=(...args)=>blankPages.has(bindKey(...args));
   const verifyNativeCoverage=(...args)=>nativeCoverage.get(bindKey(...args));
   const verifySourceRaster=(...args)=>sourceRasterCoverage.get(bindKey(...args));
   const verifyReadback=(...args)=>readbackCoverage.get(bindKey(...args));
   const result=verifyManualCorpus({cases,inventory:independentInventory,proof:outputProof,expectedBuild:approval.build,verifyArtifact,verifyPlacement,verifyBlank,verifyNativeCoverage,verifySourceRaster,verifyReadback});
   // Never print source lines, proof paths or private translations in CI.
   const publicID=x=>typeof x==='string'&&/^[\p{L}\p{N}_.:-]{1,96}$/u.test(x)?x:'-';
   const safeFailures=result.failures.slice(0,120).map(f=>({...f,doc:publicID(f.doc),slot:publicID(f.slot),surface:publicID(f.surface),page:Number.isSafeInteger(f.page)?f.page:0}));
   console.log(JSON.stringify({...result,failures:safeFailures,failureCount:result.failures.length}));
   if(!result.ok)process.exitCode=1;
  }catch{
   console.error(JSON.stringify({code:'invalid-or-unreadable-private-receipt'}));process.exitCode=2;
  }
 }
}
