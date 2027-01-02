import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import frames from '../src/public-draft-first-preview.mjs';
import {createHash} from 'node:crypto';
import {readEarlyBundledDraft,readBundledCompletedVisualFrame,validateCompletedVisualFrameRecord,completedVisualFrameReadingStamp} from '../src/reviewed-results-pack.mjs';
import {readRetainedSearchablePage,retainedSearchableFrameMatches} from '../src/retained-searchable-archive.mjs';
const p=packs.find(x=>x.id==='foamtec-04'),H=x=>createHash('sha256').update(x).digest('hex'),args={sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe};
test('exact rotated retained frame archive loads eleven real source-qualified group searches and all graphic rows without native authority',async()=>{
 const before=JSON.stringify([p.body,p.images]),r=readEarlyBundledDraft(args);assert.ok(r);assert.deepEqual(r.completedFramePages,[1,2,3,4,5,6,7,8,9,10,11]);let count=0,groups=0,current=true;
 for(let page=1;page<=11;page++){
  const q=readRetainedSearchablePage(p,page),f=frames.find(a=>a.edition===p.rawSHA&&a.page===page&&a.complete===true);
  assert.ok(q);assert.ok(f);assert.ok(retainedSearchableFrameMatches(f,p));assert.ok(validateCompletedVisualFrameRecord(f,p));
  const v=await readBundledCompletedVisualFrame(r,page,{current:()=>current});assert.ok(v?.current());assert.ok(v.rows);assert.equal(v.saveAuthority,false);assert.equal(v.paintAuthority,false);assert.equal(v.automaticStore,false);assert.equal(v.saveVerified,false);
  assert.equal(H(v.before),q.record.beforeSHA);assert.equal(H(v.after),q.record.afterSHA);assert.equal(H(completedVisualFrameReadingStamp(r.body[page-1])),f.bodySHA);
  assert.equal(H(completedVisualFrameReadingStamp(r.images[page-1],{image:true})),f.imageSHA);assert.equal(r.body[page-1].unresolved.some(Boolean),false);
  assert.equal(v.graphicRows.length,3);assert.equal(v.rows.length,v.bodyRows.length+3);const ids=v.bodyRows.flatMap(row=>row.memberOrdinals);assert.deepEqual([...ids].sort((a,b)=>a-b),p.body[page-1].lines.map((_,i)=>i));count+=ids.length;groups+=v.bodyRows.length;
  assert.deepEqual(v.bodyRows.map(x=>[x.source,x.translation,x.boxes]),q.rows.map(x=>[x.source,x.translation,x.boxes]));assert.equal(q.record.photos.every(x=>x.changedPixels===0),true);
  const moved=structuredClone(f);moved.rows[0].boxes[0][0]++;assert.equal(validateCompletedVisualFrameRecord(moved,p),null);
  const wrong=structuredClone(f);wrong.rows[0].translation+='改動';assert.equal(validateCompletedVisualFrameRecord(wrong,p),null);
  assert.equal(validateCompletedVisualFrameRecord({...f,retainedSearchableProofSHA:'0'.repeat(64)},p),null);assert.equal(validateCompletedVisualFrameRecord({...f,retainedSearchableProofSHA:undefined},p),null);assert.equal(validateCompletedVisualFrameRecord({...f,afterSHA:'0'.repeat(64)},p),null);assert.equal(validateCompletedVisualFrameRecord({...f,saveAuthority:true},p),null);
 }
 assert.equal(count,174);assert.equal(groups,34);assert.equal(r.images.reduce((n,x)=>n+x.lines.length,0),33);assert.ok(readRetainedSearchablePage(p,6).record.photoAnnotation.includes('unreadable'));
 current=false;assert.equal(await readBundledCompletedVisualFrame(r,2,{current:()=>current}),null);assert.equal(JSON.stringify([p.body,p.images]),before);
 assert.equal(readRetainedSearchablePage({...p,recipe:'0'.repeat(64)},1),null);const drift={...p,body:structuredClone(p.body)};drift.body[0].lines[0]+='x';assert.equal(readRetainedSearchablePage(drift,1),null);
});
test('generic exact partial source-derived archive covers all eight Fo14 pages with all prior/current group members and true image search',async()=>{
 const p=packs.find(x=>x.id==='foamtec-14'),before=JSON.stringify([p.body,p.images]),r=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});assert.ok(r);assert.ok(readRetainedSearchablePage(p,1));assert.deepEqual(r.completedFramePages,[1,2,3,4,5,6,7,8]);let members=0,bodyGroups=0,graphicRows=0,photos=0,current=true;
 for(let page=1;page<=8;page++){const q=readRetainedSearchablePage(p,page),f=frames.find(a=>a.edition===p.rawSHA&&a.page===page&&a.complete===true);assert.ok(q&&f);assert.ok(retainedSearchableFrameMatches(f,p));const v=await readBundledCompletedVisualFrame(r,page,{current:()=>current});assert.ok(v?.current());assert.equal(v.saveAuthority,false);assert.equal(v.paintAuthority,false);assert.equal(v.automaticStore,false);assert.equal(v.saveVerified,false);assert.equal(H(v.before),q.record.beforeSHA);assert.equal(H(v.after),q.record.afterSHA);const ids=v.bodyRows.flatMap(x=>x.memberOrdinals);assert.deepEqual([...ids].sort((a,b)=>a-b),p.body[page-1].lines.map((_,i)=>i));assert.deepEqual(v.bodyRows.map(x=>[x.source,x.translation,x.boxes]),q.rows.map(x=>[x.source,x.translation,x.boxes]));assert.equal(v.graphicRows.length,page===4?3:2);assert.equal(v.rows.length,v.bodyRows.length+v.graphicRows.length);assert.ok(q.record.photos.every(x=>x.changedPixels===0&&x.sourceCropRGBASHA===x.afterCropRGBASHA));members+=ids.length;bodyGroups+=q.rows.length;graphicRows+=v.graphicRows.length;photos+=q.record.photos.length;}
 assert.equal(members,123);assert.equal(bodyGroups,115);assert.equal(graphicRows,17);assert.equal(photos,27);assert.equal(readRetainedSearchablePage(p,1).record.groups.filter(g=>g.target==='清潔前').length,3);assert.equal(readRetainedSearchablePage(p,1).record.groups.filter(g=>g.target==='清潔後').length,3);assert.match(readRetainedSearchablePage(p,1).record.groups[2].target,/豐美國際/);assert.match(readRetainedSearchablePage(p,4).record.occludedSourceNote,/obscured/);assert.equal(JSON.stringify([p.body,p.images]),before);
 const f=frames.find(a=>a.edition===p.rawSHA&&a.page===5&&a.complete===true),moved=structuredClone(f);moved.rows[0].boxes[0][0]++;assert.equal(validateCompletedVisualFrameRecord(moved,p),null);const wrong=structuredClone(f);wrong.rows[0].translation+='改';assert.equal(validateCompletedVisualFrameRecord(wrong,p),null);assert.equal(validateCompletedVisualFrameRecord({...f,retainedSearchableProofSHA:'0'.repeat(64)},p),null);assert.equal(validateCompletedVisualFrameRecord({...f,saveAuthority:true},p),null);assert.equal(readRetainedSearchablePage({...p,recipe:'0'.repeat(64)},2),null);
 const drift={...p,body:structuredClone(p.body)};drift.body[2].result[6]+='改';assert.equal(readRetainedSearchablePage(drift,3),null);
 current=false;assert.equal(await readBundledCompletedVisualFrame(r,5,{current:()=>current}),null);
});

test('Fo12 p4 independently accepted actual source frame retains corrected grit and evaporation causality without repaint',async()=>{
 const p=packs.find(x=>x.id==='foamtec-12'),q=readRetainedSearchablePage(p,4);assert.ok(q);assert.equal(q.rows.length,16);assert.equal(q.record.photos.length,2);assert.ok(q.record.photos.every(o=>o.changedPixels===0&&o.sourceCropRGBASHA===o.afterCropRGBASHA));
 assert.equal(q.body.result[6],'使用擠壓瓶將少量去離子水施加在加熱器邊緣。開始使用 360 Grit ScrubPAD 鑽石研磨墊刷洗。');assert.equal(q.body.result[10],'務必保持該區域濕潤。受加熱器溫度影響，水會迅速蒸發並留下氟化鋁殘留物。');
 const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});let current=true;const f=await readBundledCompletedVisualFrame(prior,4,{body:prior.body[3],image:prior.images[3],geometry:p.nativeSkeleton[3].view,current:()=>current});assert.ok(f?.current());assert.equal(f.afterSHA,'43fc785789e0fb7259ce6bd144b3a858988222cebdd157df637e87713ead6897');assert.equal(f.beforeSHA,'c03a1ec47d4ec06ee11966d284602840ed9f351d6d43123da6e5e8d73bde53b2');assert.equal(f.bodyRows.length,16);assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);assert.equal(f.automaticStore,false);
 const changed=structuredClone(p);changed.body[3].lines[6]+=' changed';assert.equal(readRetainedSearchablePage(changed,4),null);current=false;assert.equal(f.current(),false);
});
