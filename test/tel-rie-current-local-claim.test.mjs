import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {publicImageReadingCatalog as catalogue} from '../src/public-technical-image-reading-catalog.mjs';
import {readEarlyBundledDraft,readBundledCompletedVisualFrame,readVerifiedInstalledVisualArchive,hasCurrentSourceDerivedImageClaim} from '../src/reviewed-results-pack.mjs';
import {createOrdinaryExactPublicFigureReadiness} from '../src/ordinary-exact-public-figure-readiness.mjs';
const pack=packs.find(x=>x.id==='tel-rie-pc'),args={sha:pack.rawSHA,bytes:pack.rawBytes,recipe:pack.recipe},claim=catalogue.find(x=>x.edition===pack.rawSHA&&x.page===2&&x.source==='with LOWER ELECTRODE');
test('exact raw and decoded source owner binds the current archived TEL image synonym without a second native extraction',async()=>{
 const prior=readEarlyBundledDraft(args),image=prior.images[1];assert.equal(image.result[0],'含下電極');assert.equal(claim.target,'裝有下電極');
 const f=await readBundledCompletedVisualFrame(prior,2,{body:prior.body[1],image,current:()=>true});assert.ok(f?.current());assert.ok(readVerifiedInstalledVisualArchive(f,{page:2,body:prior.body[1],image}));
 assert.equal(hasCurrentSourceDerivedImageClaim(prior,pack.rawSHA,2,claim),true);
 assert.equal(createOrdinaryExactPublicFigureReadiness({edition:pack.rawSHA,prior,current:()=>true}),null);
 assert.equal(hasCurrentSourceDerivedImageClaim(prior,pack.rawSHA,2,{...claim}),false);
 assert.equal(hasCurrentSourceDerivedImageClaim(prior,pack.rawSHA,3,claim),false);
 image.result[0]='裝有上電極';assert.equal(hasCurrentSourceDerivedImageClaim(prior,pack.rawSHA,2,claim),false);
});
