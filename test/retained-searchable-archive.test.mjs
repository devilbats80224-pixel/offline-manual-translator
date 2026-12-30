import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import frames from '../src/public-draft-first-preview.json' with {type:'json'};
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
