// Install existing complete previews without a new OCR/render. The file
// inputs are only the exact original and translated captured frame bytes.
import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';import {join} from 'node:path';
import records from '../src/recovered-reviewed-preview-data.mjs';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readRetainedSearchablePage} from '../src/retained-searchable-archive.mjs';
import {createBundledCompletedVisualFrameRecord,validateCompletedVisualFrameRecord} from '../src/reviewed-results-pack.mjs';
import {readSourcePreviewShards,writeSourcePreviewShards} from './source-preview-shards.mjs';
const H=b=>createHash('sha256').update(b).digest('hex'),dir=process.argv[2];assert(dir);
const stale=process.argv.slice(3).filter(x=>x.startsWith('--replace-stale=')).map(x=>x.slice('--replace-stale='.length));assert(stale.every(x=>/^[a-f0-9]{64}:[1-9]\d*:[a-f0-9]{64}$/u.test(x)),'invalid stale frame witness');const successors=process.argv.slice(3).filter(x=>x.startsWith('--replace-reviewed-current=')).map(x=>x.slice('--replace-reviewed-current='.length));assert(successors.every(x=>/^[a-f0-9]{64}:[1-9]\d*:[a-f0-9]{64}$/u.test(x)),'invalid reviewed predecessor witness');const selectors=process.argv.slice(3).filter(x=>x!=='--install'&&!x.startsWith('--replace-stale=')&&!x.startsWith('--replace-reviewed-current='));assert(selectors.every(x=>/^[a-f0-9]{64}(?::[1-9]\d*)?$/u.test(x)),'invalid edition/page selector');const selected=records.filter(r=>!selectors.length||selectors.includes(r.edition)||selectors.includes(r.edition+':'+r.page));assert(selected.length);const additions=[];
for(const r of selected){const p=packs.find(p=>p.rawSHA===r.edition),q=readRetainedSearchablePage(p,r.page);assert(q);
 const before=await readFile(join(dir,r.beforeSHA+'.png')),after=await readFile(join(dir,r.afterSHA+'.png'));assert.equal(H(before),r.beforeSHA);assert.equal(H(after),r.afterSHA);
 const f=await createBundledCompletedVisualFrameRecord({pack:p,page:r.page,body:q.body,image:q.images,geometry:r.geometry,before:new Uint8Array(before),after:new Uint8Array(after),width:r.width,height:r.height,rows:q.rows,layout:[],overflow:[],captureRecipe:q.proofSHA,packageSHA:r.basePackageSHA,retainedSearchableProofSHA:q.proofSHA});assert(f);
 const v=validateCompletedVisualFrameRecord(f,p);assert(v&&v.rows?.length===q.rows.length&&v.sourcePhotoOnly===r.photoOnly);assert.equal(H(v.before),r.beforeSHA);assert.equal(H(v.after),r.afterSHA);additions.push(f);console.log(p.id,r.page,'existing completed frame ready',f.afterSHA);
}
if(process.argv.includes('--install')){
 const prior=await readSourcePreviewShards(),remove=new Set(),consumed=new Set();
 for(const f of additions){const same=prior.filter(x=>x.edition===f.edition&&x.page===f.page&&x.schema===f.schema);if(!same.length)continue;
  assert.equal(same.length,1,'ambiguous existing frame conflicts');const old=same[0],key=old.edition+':'+old.page+':'+old.afterSHA,p=packs.find(p=>p.rawSHA===old.edition);
  const reviewed=successors.includes(key),current=reviewed&&readRetainedSearchablePage(p,f.page),caption=p.sourceWordmarkCaptionReview;
  // A complete, independently captured successor of the exact historical
  // caption may supersede that installed frame. No arbitrary same-page
  // overwrite: require an explicit old hash and the proven current frame.
  assert(stale.includes(key)&&!validateCompletedVisualFrameRecord(old,p)||reviewed&&caption?.page===f.page&&caption.afterSHA===old.afterSHA&&current?.record?.existingGraphicReview&&current.record.afterSHA===f.afterSHA&&current.proofSHA===f.retainedSearchableProofSHA&&!!validateCompletedVisualFrameRecord(f,p),'existing frame conflicts or still valid');
  remove.add(old);consumed.add(key);
 }
 assert.equal(consumed.size,stale.length+successors.length,'unused predecessor witness');
 await writeSourcePreviewShards({sourceRows:[...prior.filter(x=>!remove.has(x)),...additions]});
}
