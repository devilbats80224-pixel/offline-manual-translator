import test from 'node:test';
import assert from 'node:assert/strict';
import {publicTechnicalImageClaim,reviewedImageOwnerClaims,hasPublicTechnicalImagePage} from '../src/public-technical-image-claim.mjs';
import {recoverPublicTechnicalImageLabel,publicTechnicalImageTarget,revalidatePublicTechnicalImageSection,reconcilePublicTechnicalImageAfterFresh} from '../src/public-technical-image.mjs';
import {readReceipt,makeWorkspace,readWorkspace} from '../src/workspace.mjs';
test('exact public image source scope: copied claim/forged token cannot authorize a reading or placement',()=>{
 const c=publicTechnicalImageClaim;
 assert.equal(hasPublicTechnicalImagePage(c.edition,15,0),true);
 for(const [edition,page,rotation] of [['0'.repeat(64),15,0],[c.edition,14,0],[c.edition,15,90]])assert.equal(hasPublicTechnicalImagePage(edition,page,rotation),false);
 const claim=reviewedImageOwnerClaims(c.edition)[0];claim.anchor[0]=-1;assert.notEqual(claim.anchor[0],c.anchor[0]);
 const fake=Object.freeze({...c}),entry={text:'List',kind:'label',readingOnly:true,publicTechnicalImageSource:true};
 const section={label:'PDF 第 15 頁 · 圖片辨識待校（1 段）',lines:['List'],result:['List'],review:true,caution:false};
 assert.equal(recoverPublicTechnicalImageLabel(fake,[entry]),null);
 assert.equal(publicTechnicalImageTarget(fake,entry),null);
 assert.equal(revalidatePublicTechnicalImageSection(fake,section),null);
 assert.equal(reconcilePublicTechnicalImageAfterFresh(fake,{entry,matchedOriginal:true},section),null);
});
test('workspace accepts reading-only physical source markers but refuses corresponding paint or duplicate/out-of-range markers',()=>{
 const c=publicTechnicalImageClaim,marker={i:0,owner:c.rgbaSHA,box:[318,139.2,332.4,144.4]};
 const row={label:'PDF 第 15 頁 · 圖片辨識待校（1 段）',lines:['List'],result:['清單（List）'],review:true,caution:false,publicImageSourceReadings:[marker]};
 assert.deepEqual(readReceipt([row])[0].publicImageSourceReadings,[marker]);
 for(const bad of [{...row,publicImageSourceReadings:[marker,marker]},{...row,publicImageSourceReadings:[{...marker,i:1}]},{...row,publicImageSourceReadings:[{...marker,owner:'fake'}]},{...row,labelBoxes:[{i:0,box:marker.box,figure:c.anchor}]}])assert.throws(()=>readReceipt([bad]));
});
test('the actual native layout forwards the existing SHA-256 hex edition to its exact owner reader',async()=>{
 const {readFile}=await import('node:fs/promises');
 const raw=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const actual=raw.slice(raw.indexOf('  async function preparePublicTechnicalImageSource('),raw.indexOf('\n\n  const task=pdfjs.getDocument'));
 assert.match(actual,/const edition=await digest/);
 const prior=actual.replace("const edition=await digest; // openLayout resolves the exact lowercase SHA-256 hex string.\n    if(typeof edition!=='string'||!/^[a-f0-9]{64}$/.test(edition))return null;","const edition=Array.from(new Uint8Array(await digest??[]),v=>v.toString(16).padStart(2,'0')).join('');");
 assert.notEqual(actual,prior);
 const c=publicTechnicalImageClaim,sections=Array.from({length:15},()=>({view:{rotation:0}})),buf=new Uint8Array([1,2,3]).buffer,token=Object.freeze({}),calls=[];
 const prepare=(code,value)=>new Function('digest','sections','documentBuffer','hasPublicTechnicalImagePage','readPublicTechnicalImageOwnerInFreshWorker','let publicTechnicalImageProof;\n'+code+'\nreturn preparePublicTechnicalImageSource;')
  (Promise.resolve(value),sections,buf,hasPublicTechnicalImagePage,async(bytes,edition,page,rotation)=>{calls.push({bytes:[...bytes],edition,page,rotation});return token;});
 assert.equal(await prepare(prior,c.edition)(15),null,'RED: Uint8Array of the existing SHA hex loses the edition');
 assert.deepEqual(calls,[]);
 const good=prepare(actual,c.edition);assert.equal(await good(15),token);
 assert.deepEqual(calls,[{bytes:[1,2,3],edition:c.edition,page:15,rotation:0}]);
 assert.equal(await good(15),token);assert.equal(calls.length,1,'same verified document uses the one proof');
 for(const invalid of [null,undefined,{},new Uint8Array(32),c.edition.toUpperCase(),c.edition.slice(1),'0'.repeat(64)])assert.equal(await prepare(actual,invalid)(15),null);
 assert.equal(await prepare(actual,c.edition)(14),null);
 assert.equal(await prepare(actual,c.edition)(15,{signal:AbortSignal.abort()}),null);
 sections[14].view.rotation=90;assert.equal(await prepare(actual,c.edition)(15),null);
 assert.equal(calls.length,1,'no foreign/malformed/canceled source invokes the owner worker');
});

test('working snapshot codec preserves an exact source-only image reading marker and unchanged original bytes',async()=>{
 const c=publicTechnicalImageClaim,marker={i:0,owner:c.rgbaSHA,box:[318,139.2,332.4,144.4]};
 const file=new File(['synthetic original bytes'],'synthetic-original.pdf',{type:'application/pdf'});
 const image={label:'PDF 第 15 頁 · 圖片辨識待校（2 段）',lines:['List','Other'],result:['清單（List）','其他'],review:true,caution:false,
   publicImageSourceReadings:[marker],labelBoxes:[{i:1,box:[10,10,20,20],figure:[0,0,30,30]}],imageReview:{images:1,labels:2,uncertain:0,untranslated:0,unplaced:1}};
 const packed=await makeWorkspace([{file,sections:[],glossary:'',imageSections:[image],imageGlossary:'',repairs:[]}],'','auto');
 const reopened=await readWorkspace(packed),job=reopened.jobs[0];
 assert.equal(await job.file.text(),await file.text());assert.equal(job.file.name,file.name);assert.deepEqual(job.imageSections[0],image);
 assert.equal(job.imageSections[0].labelBoxes.some(x=>x.i===marker.i),false);
});
