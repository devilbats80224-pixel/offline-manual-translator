import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};import frames from '../src/public-draft-first-preview.mjs';import source from '../src/current-photo-source-reading-a1-third.json' with {type:'json'};import records from '../src/recovered-reviewed-preview-data.mjs';
import {readCurrentUICInstitutionSource,readCurrentUICInstitutionEditionPage,isAuditOnlyIncompleteUICInstitutionFrame,currentUICReviewedCellVariant,exactCurrentUICFormCellGroup} from '../src/current-uic-institution-source.mjs';
import {readEarlyBundledDraft,readBundledCompletedVisualFrame} from '../src/reviewed-results-pack.mjs';
import {publicBulkImageClaims} from '../src/public-technical-image-claim.mjs';import {coveredOlderBulkUICells} from '../src/fresh-reviewed-graphic-source.mjs';
const H=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const p=packs.find(p=>p.id==='uic-kla-p7'),edition=p.rawSHA;
test('exact current original institution source relation is reissued only for four actual identical owned assets; missing sixth source remains held',()=>{
 for(let page=1;page<=4;page++){
  const s=source.entries.find(e=>e.edition===edition&&e.page===page),r=records.find(e=>e.edition===edition&&e.page===page),x=readCurrentUICInstitutionSource(s,r);assert.ok(x);assert.equal(x.completeRoster,page!==4);assert.equal(x.group.ref,'9R');assert.equal(x.group.rgbaSHA,'bcc1c63b7c4497dc292b912afcfc8ce9a11ff3f413e671d82d96510459865bfa');assert.equal(x.paintAuthority,false);assert.equal(x.saveAuthority,false);assert.equal(x.row.target,'伊利諾大學芝加哥分校（UIC） 工程學院奈米科技核心設施');
  for(const bad of [{...s,edition:'f'.repeat(64)},{...s,objects:s.objects.map(o=>o.xref===9?{...o,box:[1,2,3,4]}:o)},{...s,objects:s.objects.map(o=>o.xref===9?{...o,rawAssetSHA:'0'.repeat(64)}:o)},{...s,objects:s.objects.map(o=>o.xref===9?{...o,opaque:false}:o)}])assert.equal(readCurrentUICInstitutionSource(bad,r),null);
  assert.equal(readCurrentUICInstitutionSource(s,{...r,afterSHA:'0'.repeat(64)}),null);
 }
 assert.equal(readCurrentUICInstitutionEditionPage(edition,5),null);assert.equal(readCurrentUICInstitutionEditionPage(edition,7),null);
});
test('old incomplete institution snapshots remain exact immutable audit-only, current visual route never substitutes stale target and retains known body/UI readings',async()=>{
 const prior=readEarlyBundledDraft({sha:edition,bytes:p.rawBytes,recipe:p.recipe});assert.deepEqual(prior.completedFramePages,[5,6,7]);
 for(let page=1;page<=4;page++){
  const f=frames.find(f=>f.edition===edition&&f.page===page),r=records.find(e=>e.edition===edition&&e.page===page);
  assert.equal(isAuditOnlyIncompleteUICInstitutionFrame(f,H(f)),true);assert.equal(isAuditOnlyIncompleteUICInstitutionFrame(f,'0'.repeat(64)),false);assert.equal(isAuditOnlyIncompleteUICInstitutionFrame({...f,afterSHA:'0'.repeat(64)}),false);
  assert.equal(await readBundledCompletedVisualFrame(prior,page,{current:()=>true}),null);
  assert.deepEqual(prior.body[page-1].result,r.body.result);assert.equal(prior.images[page-1].lines.at(-1),'UIC Nanotechnology UNIVERSITY OF ILLINOIS AT CHICAGO Core Facility COLLEGE OF ENGINEERING');assert.equal(prior.images[page-1].imageReview.unplaced,prior.images[page-1].lines.length);assert.equal(prior.images[page-1].imageReview.graphicSourceUnknown,page===4?1:0);
 }
 assert.ok((await readBundledCompletedVisualFrame(prior,5,{current:()=>true}))?.current());
});
test('older exact UIC form cell cohort superseded only by current own four source and approved target meanings, not partial or altered unit',()=>{
 const page=3,s=source.entries.find(e=>e.edition===edition&&e.page===page),r=records.find(e=>e.edition===edition&&e.page===page),c=publicBulkImageClaims(edition,page,0);
 assert.equal(exactCurrentUICFormCellGroup(c),true);assert.equal(coveredOlderBulkUICells(c,s.objects,r.graphics),true);assert.equal(coveredOlderBulkUICells(c.slice(1),s.objects,r.graphics),false);
 assert.equal(coveredOlderBulkUICells(c.map(x=>x.source.startsWith('Stylus')?{...x,source:'Stylus Radius (mm):'}:x),s.objects,r.graphics),false);assert.equal(coveredOlderBulkUICells(c,s.objects,r.graphics.map(x=>x.source.startsWith('Stylus Radius')?{...x,target:'錯誤'}:x)),false);
 assert.equal(currentUICReviewedCellVariant({...c[0],page:5},r.graphics.find(x=>x.source===c[0].source)),false);
});

test('source compiler preserves exact original archive custody while transport omits only the four incomplete current snapshots',async()=>{
 const {bindCoreDraftRecipe}=await import('../scripts/core-draft-catalog-pack.mjs'),{default:manifest}=await import('../src/public-manual-source-manifest.json',{with:{type:'json'}}),old=frames.filter(f=>f.edition===edition),recipe=p.recipe;
 const bound=bindCoreDraftRecipe({packs:[p],frames:old,manifest:{rows:manifest.rows.filter(r=>r.id===p.id)},recipe});
 assert.deepEqual(bound.frames.map(f=>f.page),[7,6,5]);assert.equal(old.length,7);
 assert.throws(()=>bindCoreDraftRecipe({packs:[p],frames:old.map(f=>f.page===1?{...f,afterSHA:'0'.repeat(64)}:f),manifest:{rows:manifest.rows.filter(r=>r.id===p.id)},recipe}));
});

 test('current UIC institution source and its graphic source dependencies invalidate semantic recipe',async()=>{const {readFile}=await import('node:fs/promises');const recipe=await readFile(new URL('../build.mjs',import.meta.url),'utf8');const section=recipe.slice(recipe.indexOf('const semanticFiles='),recipe.indexOf('const domainRecipeSources='));for(const name of ['current-uic-institution-source','fresh-reviewed-graphic-source','recovered-institution-wordmark'])assert.ok(section.includes("'"+name+"'"),name);});

test('compact public UIC source-owned artwork survives sanitizing inactive model candidate; no learned or physical authority',async()=>{
 const {default:a}=await import('../src/reviewed-accepted-page-associations.json',{with:{type:'json'}});
 const {default:c}=await import('../src/compact-uic-current-ui-source.json',{with:{type:'json'}});
 const {readCurrentUICCompactUIReview}=await import('../src/current-uic-institution-source.mjs');
 const index=a.pairs.findIndex(x=>x.sourceSHA===c.reference.sourceSHA&&x.targetSHA===c.reference.targetSHA);assert.ok(index>=0);
 const old=a.pairs[index];a.pairs[index]={...old,translation:'',origins:[]};
 try{
   const s=source.entries.find(e=>e.edition===edition&&e.page===1),r=readCurrentUICCompactUIReview(s);
   assert.ok(r);const x=readCurrentUICInstitutionSource(s,r);assert.ok(x);assert.equal(x.sourceOnly,true);assert.equal(x.automaticStore,false);assert.equal(x.paintAuthority,false);assert.equal(x.saveAuthority,false);
   const ref=c.reference;const before=ref.evidenceSHA;try{ref.evidenceSHA='0'.repeat(64);assert.equal(readCurrentUICInstitutionSource(s,r),null);}finally{ref.evidenceSHA=before;}
 }finally{a.pairs[index]=old;}
});
