import {currentReviewedPublicGraphicTarget} from '../src/current-public-graphic-target.mjs';
import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
import {readEarlyBundledDraft} from '../src/reviewed-results-pack.mjs';
import pack from '../src/public-draft-result-pack.json' with {type:'json'};
import {publicTechnicalImageClaims} from '../src/public-technical-image-claim.mjs';import {publicImageReadingCatalog} from '../src/public-technical-image-reading-catalog.mjs';
const fixtures=[['yale-kla-p7',5,'FOCUS','對焦（FOCUS）'],['kla-tencor-utah',5,'Help','說明（Help）'],['amat-p5000-rit-teos',4,'Hot Box Reset Button','熱箱重設按鈕（Hot Box Reset Button）']];
const claims=(edition,page)=>[...publicTechnicalImageClaims,...publicImageReadingCatalog].filter(c=>c.edition===edition&&c.page===page);
const fixture=([id,page,source,target])=>{const p=pack.find(x=>x.id===id),prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});assert.ok(prior);return {p,prior,page,source,target};};
const markerOutput=(prior,edition,page)=>{const image=structuredClone(prior.images[page-1]);image.publicImageSourceReadings=[];for(const c of claims(edition,page)){let i=image.lines.indexOf(c.source);if(i<0){i=image.lines.length;image.lines.push(c.source);image.result.push(currentReviewedPublicGraphicTarget(c));image.unresolved.push(false);}else{image.result[i]=currentReviewedPublicGraphicTarget(c);image.unresolved[i]=false;}image.publicImageSourceReadings.push({i,owner:c.rgbaSHA,box:c.sourceReadingBox.slice()});}return image;};
test('unbound legacy UI claim rows are stale until actual source-bound current reading is published',async()=>{
 const {createOrdinaryExactPublicFigureReadiness}=await import('../src/ordinary-exact-public-figure-readiness.mjs');
 for(const row of fixtures){const {p,prior:issued,page,source,target}=fixture(row),prior=structuredClone(issued),old=prior.images[page-1];assert.equal(old.lines.filter((s,i)=>s===source&&old.result[i]===target).length,0);
  let live=true;const state=createOrdinaryExactPublicFigureReadiness({edition:p.rawSHA,prior,current:()=>live});assert.ok(state.needs(page));assert.ok(state.blocked(prior.images));assert.equal(state.active({...prior}),false,'materialized prior needs its independently bound new state');
  assert.equal(state.remember(page,old),false);const restored=markerOutput(prior,p.rawSHA,page),noMarker={...restored,publicImageSourceReadings:[]};assert.equal(state.remember(page,noMarker),false,'exact reading is not source owner proof');assert.ok(state.needs(page));
  const rows=prior.images.slice();rows[page-1]=restored;assert.equal(state.remember(page,restored),true);assert.equal(state.needs(page),false);assert.equal(state.retained(page,rows[page-1]),restored);assert.equal(state.retained(page,structuredClone(restored)),null);
  // Never reuse a mutated source/target after proof, or an obsolete lexical/file revision.
  restored.result[restored.lines.indexOf(source)]='另一譯文';assert.equal(state.retained(page,restored),null);assert.equal(state.needs(page),true);live=false;assert.equal(state.active(prior),false);assert.equal(state.retained(page,restored),null);
 }
});
test('reviewed Foamtec Reset reading is already current, but an absent or wrong reading still requires source revalidation',async()=>{
 const {createOrdinaryExactPublicFigureReadiness}=await import('../src/ordinary-exact-public-figure-readiness.mjs');
 const {p,prior,page,source,target}=fixture(['foamtec-33',6,'Reset','重設（Reset）']);
 const old=prior.images[page-1];assert.equal(old.lines.filter((s,i)=>s===source&&old.result[i]===target&&old.unresolved[i]===false).length,1);
 assert.equal(createOrdinaryExactPublicFigureReadiness({edition:p.rawSHA,prior,current:()=>true}),null);
 for(const bad of ['未核對','重新啟動']){const stale=structuredClone(prior);stale.images[page-1].result[old.lines.indexOf(source)]=bad;
 const state=createOrdinaryExactPublicFigureReadiness({edition:p.rawSHA,prior:stale,current:()=>true});assert.ok(state.needs(page));assert.ok(state.blocked(stale.images));assert.equal(state.remember(page,stale.images[page-1]),false);}
});
test('ordinary early source path does not publish stale exact reading as Save-ready or force body hydration',async()=>{
 const src=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 assert.match(src,/ordinaryExactFigureReadiness\?\.blocked\(current\.imageSections\)/u);
 assert.match(src,/if\(plans\[i\]\.unhydrated&&!exactFigureNeedsWork\)return \{\.\.\.x,review:true\}/u);
 assert.match(src,/const section=await revalidatePublicImageSaved\(j,i\+1/u);
 assert.match(src,/if\(archive\?\.current\(\)&&!exactFigureReadiness\?\.has\(s\.p\)\)/u);
 const start=src.indexOf('const earlyCurrent=automatic?current:'),end=src.indexOf('if(automatic||!figureReadiness?.blocked(prior.images))',start);assert.ok(start>=0&&end>start);
 const route=src.slice(start,end);assert.match(route,/createOrdinaryExactPublicFigureReadiness\(\{edition:raw\.sha,prior,current:earlyCurrent\}\)/u);
 const {createOrdinaryExactPublicFigureReadiness}=await import('../src/ordinary-exact-public-figure-readiness.mjs');
 const {p,prior}=fixture(fixtures[0]),stale=structuredClone(prior),raw={sha:p.rawSHA};let originalLive=true,workspaceLive=true;
 const run=new Function('automatic','current','workspaceArchive','raw','prior','createOrdinaryExactPublicFigureReadiness',route+'return {earlyCurrent,figureReadiness};');
 const open=(automatic)=>run(automatic,()=>originalLive,{current:()=>workspaceLive},raw,stale,createOrdinaryExactPublicFigureReadiness);
 const workspace=open(false),normal=open(true);assert.ok(workspace.figureReadiness.blocked(stale.images));assert.ok(normal.figureReadiness.blocked(stale.images));
 workspaceLive=false;assert.equal(workspace.earlyCurrent(),false);assert.equal(workspace.figureReadiness.active(stale),false);assert.equal(normal.earlyCurrent(),true);
 originalLive=false;assert.equal(normal.earlyCurrent(),false);assert.equal(normal.figureReadiness.active(stale),false);
 assert.match(src,/j\.earlyDraft=\{prior,rawUpload,current:earlyCurrent,readingBody,workspaceCurrent:workspaceArchive\?\.current\};j\.ordinaryExactFigureReadiness=figureReadiness/u);
 assert.match(src,/if\(prior&&j\.earlyDraft\?\.current\(\)\)j\.ordinaryExactFigureReadiness=createOrdinaryExactPublicFigureReadiness\(\{edition:j\.doc\.fileDigest,prior,current:j\.earlyDraft\.current\}\);\s*if\(prior&&await restoreEarlyArchiveOnCurrentParser\(\{job:j,prior,entry:resume\?\.exactArchive,restore:restoreBundledDraftReading\}\)\)/u);
});

test('current source worker independently opens exact original owner once, not native body hydration',async()=>{
 const layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8'),start=layout.indexOf('async function preparePublicTechnicalImageSource('),end=layout.indexOf('// One actual visible-mode original parser',start);assert.ok(start>=0&&end>start);
 const source=layout.slice(start,end);assert.match(source,/publicTechnicalImageProof\?\?=readPublicTechnicalImageOwnerInFreshWorker\(new Uint8Array\(documentBuffer\),edition,page,rotation/u);assert.ok(!/hydrateNativePage|nativePageHydrated/u.test(source));
});

test('actual retained OXS grouped logo already contains the same source-owned reading, not a new duplicate row',async()=>{
 const {createOrdinaryExactPublicFigureReadiness}=await import('../src/ordinary-exact-public-figure-readiness.mjs');
 const {hasCurrentSourceDerivedImageClaim,readCurrentSourceDerivedArchiveRestorePage}=await import('../src/reviewed-results-pack.mjs');
 const p=pack.find(p=>p.id==='tel-oxs-appnote'),prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});
 const page=4,rows=claims(p.rawSHA,page);
 assert.equal(prior.images[page-1].lines.length,4);
 assert.ok(prior.images[page-1].lines.includes('Foamtec International | cleaning critical surfaces'));
 assert.ok(!prior.images[page-1].lines.includes('cleaning critical surfaces'));
 assert.ok(rows.every(c=>hasCurrentSourceDerivedImageClaim(prior,p.rawSHA,page,c)));
 assert.ok(claims(p.rawSHA,3).every(c=>hasCurrentSourceDerivedImageClaim(prior,p.rawSHA,3,c)));
 const state=createOrdinaryExactPublicFigureReadiness({edition:p.rawSHA,prior,current:()=>true});
 assert.ok(!state?.has(page));assert.ok(!state?.has(3));
 assert.equal(hasCurrentSourceDerivedImageClaim(structuredClone(prior),p.rawSHA,page,rows[0]),false);
 assert.equal(hasCurrentSourceDerivedImageClaim(prior,p.rawSHA,page,{...rows[0],rgbaSHA:'0'.repeat(64)}),false);
 assert.equal(hasCurrentSourceDerivedImageClaim(prior,p.rawSHA,page,{...rows[0],target:'錯誤'}),false);
 const section=p.nativeSkeleton[page-1],a={prior,documentSHA:p.rawSHA,section,bodyOverrides:prior.body[page-1].lines.map(()=>null),imageOverrides:prior.images[page-1].lines.map(()=>null),blocked:()=>false,current:()=>true};
 assert.ok(readCurrentSourceDerivedArchiveRestorePage(a)?.current());
 assert.equal(readCurrentSourceDerivedArchiveRestorePage({...a,blocked:s=>s==='cleaning critical surfaces'}),null,'an explicit correction to a retained member must invalidate the old archive');
 prior.images[page-1].result[3]='另一譯文';assert.equal(hasCurrentSourceDerivedImageClaim(prior,p.rawSHA,page,rows[1]),false);
});

test('actual independently reviewed complete raster owners supersede provisional OCR claim rows without retranslation',async()=>{
 const {createOrdinaryExactPublicFigureReadiness}=await import('../src/ordinary-exact-public-figure-readiness.mjs');
 const {hasCurrentSourceDerivedImageOwnerReview,readCurrentSourceDerivedArchiveRestorePage}=await import('../src/reviewed-results-pack.mjs');
 for(const id of ['amat-p5000-arizona-pecvd','kla-tencor-utah','yale-kla-p7','kla-arizona-p15']){
  const p=pack.find(x=>x.id===id),prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});assert.ok(prior?.completedFramePages.length===p.pages);
  const currentClaims=[...publicTechnicalImageClaims,...publicImageReadingCatalog].filter(c=>c.edition===p.rawSHA);
  assert.equal(createOrdinaryExactPublicFigureReadiness({edition:p.rawSHA,prior,current:()=>true}),null,id+' current reviewed source owners must not trigger old OCR revalidation');
  for(const c of currentClaims){
   assert.equal(hasCurrentSourceDerivedImageOwnerReview(prior,p.rawSHA,c.page,c),true,id+' current exact owner '+c.page);
   assert.equal(hasCurrentSourceDerivedImageOwnerReview(prior,p.rawSHA,c.page,{...c,rgbaSHA:'0'.repeat(64)}),false);
   assert.equal(hasCurrentSourceDerivedImageOwnerReview(structuredClone(prior),p.rawSHA,c.page,c),false);
  }
  const c=currentClaims[0],section=p.nativeSkeleton[c.page-1],a={prior,documentSHA:p.rawSHA,section,bodyOverrides:prior.body[c.page-1].lines.map(()=>null),imageOverrides:prior.images[c.page-1].lines.map(()=>null),blocked:()=>false,current:()=>true};
  assert.ok(readCurrentSourceDerivedArchiveRestorePage(a)?.current(),id+' exact unchanged archive');
  assert.equal(readCurrentSourceDerivedArchiveRestorePage({...a,blocked:s=>s===c.source}),null,'explicit old source correction invalidates retained archive');
  prior.images[c.page-1].result[0]='另一譯文';assert.equal(hasCurrentSourceDerivedImageOwnerReview(prior,p.rawSHA,c.page,c),false);
  assert.ok(createOrdinaryExactPublicFigureReadiness({edition:p.rawSHA,prior,current:()=>true})?.needs(c.page));
 }
});


test('UIC retired incomplete original frames cannot satisfy legacy figure readiness from saved text alone; pages1 and3 remain source-pending',async()=>{
 const {createOrdinaryExactPublicFigureReadiness}=await import('../src/ordinary-exact-public-figure-readiness.mjs');
 const {hasCurrentSourceDerivedImageOwnerReview,readCurrentSourceDerivedArchiveRestorePage}=await import('../src/reviewed-results-pack.mjs');
 const p=pack.find(x=>x.id==='uic-kla-p7'),prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});
 assert.deepEqual(prior.completedFramePages,[5,6,7]);
 const ready=createOrdinaryExactPublicFigureReadiness({edition:p.rawSHA,prior,current:()=>true});assert.ok(ready);
 assert.equal(ready.needs(1),true);assert.equal(ready.needs(3),true);assert.equal(ready.blocked(prior.images),true);
 for(const c of [...publicTechnicalImageClaims,...publicImageReadingCatalog].filter(c=>c.edition===p.rawSHA)){
  assert.equal(hasCurrentSourceDerivedImageOwnerReview(prior,p.rawSHA,c.page,c),false);
  assert.equal(ready.remember(c.page,prior.images[c.page-1]),false);
  assert.equal(ready.rememberSourceReview(c.page,prior.images[c.page-1],{doc:{fileDigest:p.rawSHA},revision:['current']}),false);
 }
 for(const page of [1,2,3,4]){
  const section=p.nativeSkeleton[page-1],a={prior,documentSHA:p.rawSHA,section,bodyOverrides:prior.body[page-1].lines.map(()=>null),imageOverrides:prior.images[page-1].lines.map(()=>null),blocked:()=>false,current:()=>true};
  assert.equal(readCurrentSourceDerivedArchiveRestorePage(a),null,'historical wordmark omission is not an active archive');
 }
});
