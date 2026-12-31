import test from 'node:test';import assert from 'node:assert/strict';
import {readAcceptedPageAssociation} from '../src/reviewed-accepted-page-associations.mjs';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readEarlyBundledDraft,readBundledCompletedVisualFrame,readVerifiedInstalledVisualArchive} from '../src/reviewed-results-pack.mjs';
test('verified native vector revision table is recoverable from actual existing complete original/translated frames without an image text requirement',async()=>{
 const p=packs.find(x=>x.id==='rit-asml'),prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),page=11,body=prior.body[page-1],image=prior.images[page-1];
 const f=await readBundledCompletedVisualFrame(prior,page,{body,image,geometry:p.nativeSkeleton[page-1].view,current:()=>true});
 assert.ok(f?.current());assert.equal(f.afterSHA,'d613dc3227465e948ab11f0ba036e6df04e3142dff5aeb08869017b53d3b7b56');
 const proof=readVerifiedInstalledVisualArchive(f,{page,body,image});assert.ok(proof?.current());assert.equal(proof.bodyMembers.length,body.lines.length);assert.equal(proof.graphicRows,0);
 assert.equal(body.result[body.lines.indexOf('D-05/23/2022')],'D-05/23/2022');assert.match(readAcceptedPageAssociation({edition:p.rawSHA,page,kind:'body',source:'REVISION RECORD'})?.translation??'',/版.*修訂/u);assert.equal(readAcceptedPageAssociation({edition:p.rawSHA,page,kind:'image',source:'本頁無可確認的圖中文字。'}),null);assert.equal(proof.paintAuthority,false);assert.equal(proof.saveAuthority,false);
 const bad=structuredClone(image);bad.imageReview.graphicSourceUnknown=1;assert.equal(readVerifiedInstalledVisualArchive(f,{page,body,image:bad}),null);
 body.result[body.lines.indexOf('D-05/23/2022')]='D-05/23/2023';assert.equal(proof.current(),false);
});
