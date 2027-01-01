import test from 'node:test';
import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {publicImageReadingCatalog} from '../src/public-technical-image-reading-catalog.mjs';
import {createOrdinaryExactPublicFigureReadiness} from '../src/ordinary-exact-public-figure-readiness.mjs';
import {readEarlyBundledDraft,readBundledNativeSkeleton,readBundledCompletedVisualFrame,hasCurrentSourceDerivedImageClaim,readVerifiedInstalledVisualArchive} from '../src/reviewed-results-pack.mjs';
import {readOrdinaryArchiveProjectedGroups} from '../src/ordinary-archive-body.mjs';
import {captureBundledVisualDraftFrameForSave,reservePdfPreviewForSave} from '../src/pdf-preview-scope.mjs';
import {captureDocumentRenderGeneration} from '../src/current-render-generation.mjs';
import {composeCurrentVisualDraftPdf} from '../src/visual-draft-pdf.mjs';
const pack=packs.find(x=>x.id==='amat-p5000-rit-teos'),arg={sha:pack.rawSHA,bytes:pack.rawBytes,recipe:pack.recipe};
const old=publicImageReadingCatalog.find(x=>x.edition===pack.rawSHA&&x.page===4&&x.group==='teos-hotbox-strips');
test('independently localized current composite strip graphic supersedes the obsolete parenthetical label without repeating native image extraction',async()=>{
 const prior=readEarlyBundledDraft(arg);assert.deepEqual(prior.completedFramePages,[1,2,3,4,5,6,7,8]);
 const images=prior.images[3],ordinal=images.lines.indexOf(old.source);assert.ok(ordinal>=0);assert.equal(images.result[ordinal],'熱箱重設按鈕');assert.notEqual(images.result[ordinal],old.target);
 const frame=await readBundledCompletedVisualFrame(prior,4,{body:prior.body[3],image:images,current:()=>true});assert.ok(frame?.current());assert.ok(readVerifiedInstalledVisualArchive(frame,{page:4,body:prior.body[3],image:images}));
 assert.equal(hasCurrentSourceDerivedImageClaim(prior,pack.rawSHA,4,old),true,'current accepted composite label should supersede exact obsolete historical claim');
 assert.equal(createOrdinaryExactPublicFigureReadiness({edition:pack.rawSHA,prior,current:()=>true}),null,'no stale exact figure readiness after all independently approved frames are installed');
 assert.equal(hasCurrentSourceDerivedImageClaim(prior,pack.rawSHA,4,{...old}),false,'copied claim is not installed source authority');
 assert.equal(hasCurrentSourceDerivedImageClaim(prior,pack.rawSHA,3,old),false,'wrong page cannot claim coverage');
 images.result[ordinal]='不相符';assert.equal(hasCurrentSourceDerivedImageClaim(prior,pack.rawSHA,4,old),false,'changed reading invalidates exact coverage');
});
test('all eight current TEOS visual-only archives collect exact effective source and private group authority',async()=>{
 const prior=readEarlyBundledDraft(arg),skeleton=await readBundledNativeSkeleton(prior.lazySource,arg);assert.ok(skeleton);
 const doc={fileDigest:pack.rawSHA,renderComparison(){throw Error('no ordinary repaint for installed current archive');},sections:skeleton.sections};
 const job={doc,file:{size:pack.rawBytes},sections:prior.body.slice(),imageSections:prior.images.slice(),bundledDraftPrior:prior,bundledDraftRevision:prior.revision,reviewedPackCheck:'draft',repairs:[],glossary:'terms'};
 assert.deepEqual(job.sections.map((r,i)=>readOrdinaryArchiveProjectedGroups(r)?i+1:null).filter(Boolean),[2,5,6]);
 const generation=captureDocumentRenderGeneration(job,()=>['terms']),current=()=>generation?.current()===true,res=reservePdfPreviewForSave(job,{current},current);assert.ok(res);assert.ok(await res.ready());
 try{
  const frames=[];for(let page=1;page<=8;page++){const f=await captureBundledVisualDraftFrameForSave({job,page,reservation:res,workCurrent:current,figureRevision:()=>['terms'],protectedSourcePages:[]});assert.ok(f?.current(),'current archive page '+page);frames.push(f);}
  const draft=await composeCurrentVisualDraftPdf({frames,sourceSHA:pack.rawSHA,current});assert.ok(draft?.visualDraft===true&&draft.saveVerified===false);assert.equal(frames.reduce((n,f)=>n+f.rows.length,0),191);
 }finally{res.release();}
});
