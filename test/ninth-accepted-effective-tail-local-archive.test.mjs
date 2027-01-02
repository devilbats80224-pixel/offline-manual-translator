import test from 'node:test';
import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import frames from '../src/public-draft-first-preview.mjs';
import {readRetainedSearchablePage} from '../src/retained-searchable-archive.mjs';
import {readEarlyBundledDraft,readBundledNativeSkeleton,readBundledCompletedVisualFrame,readCurrentSourceDerivedArchiveRestorePage,validateCompletedVisualFrameRecord} from '../src/reviewed-results-pack.mjs';
const cases=[
 ['foamtec-34',9,17,'LAM 9600','圖 22a：完全擦拭 LAM 9600 後的廠內原有擦拭布。','795166e3793a8c0ec80fbc45b816233a3ddd8cbfa7b650285c1534ccfe471abd',19,3],
 ['foamtec-35',3,10,'PARTICLE DEFECTS','在程序最後一道擦拭中使用 HT5790S MIRAWIPES® 高纖無塵布，是有效去除微粒缺陷的關鍵步驟。','de9f35bf2be169e2baa01cb92225a260c1fc284e4c0677663956c9ee0be25a71',19,1],
 ['amat-wxp-wxz-correct',3,16,'chamber wall','圖 4：用沾濕的無塵清潔海綿（UltraSOLV® Sponge）擦去 WxP 腔室內壁的沉積物。','a11f6778b8869feb1f895c8b649db21473c91399e128665afb6fceefe00a0940',17,2]
];
test('three actual retained ninth caption corrections bind current authored source, genuine changed PNG and all current searchable members without minting native authority',async()=>{
 for(const[id,page,n,tail,target,afterSHA,count,photos] of cases){
  const p=packs.find(x=>x.id===id),archive=readRetainedSearchablePage(p,page),record=frames.find(f=>f.edition===p.rawSHA&&f.page===page);
  assert.ok(archive?.effectiveSourceVariant,id);assert.ok(record);assert.equal(archive.record.effectiveTailArchive.priorAccepted,true);assert.equal(archive.record.effectiveTailArchive.productMountedAfterCorrection,false);assert.equal(archive.record.photos.length,photos);assert.ok(archive.record.photos.every(x=>x.changedPixels===0));assert.equal(archive.rows.length,count);assert.ok(archive.body.lines[n].endsWith(tail));assert.equal(archive.body.result[n],target);assert.equal(archive.images.imageReview.graphicSourceUnknown,0);
  assert.equal(archive.record.afterSHA,afterSHA);assert.notEqual(afterSHA,archive.record.effectiveTailArchive.oldAfterSHA);
  const args={sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe},prior=readEarlyBundledDraft(args),skel=await readBundledNativeSkeleton(prior.lazySource,args),section=skel.sections[page-1],body=prior.body[page-1],image=prior.images[page-1];
  let live=true;const f=await readBundledCompletedVisualFrame(prior,page,{body,image,geometry:section.view,current:()=>live});assert.ok(f?.current(),id+' current actual frame');assert.equal(f.afterSHA,afterSHA);assert.equal(f.bodyRows.length,count);assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);assert.equal(f.bodyRows[n].translation,target);
  const restore={prior,documentSHA:p.rawSHA,section,bodyOverrides:body.lines.map(()=>false),imageOverrides:image.lines.map(()=>false),blocked:()=>false,current:()=>live};assert.ok(readCurrentSourceDerivedArchiveRestorePage(restore)?.current());
  assert.equal(readCurrentSourceDerivedArchiveRestorePage({...restore,section:p.nativeSkeleton[page-1]}),null);assert.equal(readCurrentSourceDerivedArchiveRestorePage({...restore,documentSHA:'0'.repeat(64)}),null);assert.equal(readCurrentSourceDerivedArchiveRestorePage({...restore,prior:structuredClone(prior)}),null);
  const wrong=structuredClone(section);wrong.units[n].boxes[0].x++;assert.equal(readCurrentSourceDerivedArchiveRestorePage({...restore,section:wrong}),null);
  const oldFrame={...record};delete oldFrame.retainedSearchableProofSHA;assert.equal(validateCompletedVisualFrameRecord(oldFrame,p),null);assert.equal(validateCompletedVisualFrameRecord({...record,retainedSearchableProofSHA:'0'.repeat(64)},p),null);
  body.result[n]+='錯';assert.equal(f.current(),false);live=false;
 }
});
