import test from 'node:test';import assert from 'node:assert/strict';
test('independent visual draft pages share only sequential review admission, not their subsequent raster work',async()=>{
 const {createVisualDraftAdmissionGate}=await import('../src/visual-draft-worker-scope.mjs'),gate=createVisualDraftAdmissionGate(),events=[];let active=0,max=0,finishA,finishB;
 const endA=new Promise(r=>{finishA=r}),endB=new Promise(r=>{finishB=r});
 const run=async(name,end,ordinary)=>{const lease=await gate(()=>true);assert.ok(lease);events.push('admit'+name);if(ordinary)lease.release();active++;max=Math.max(max,active);events.push('paint'+name);await end;events.push('end'+name);active--;lease.release();};
 const a=run('a',endA,true),b=run('b',endB,true);await new Promise(r=>setTimeout(r,0));assert.deepEqual(events,['admita','painta','admitb','paintb']);assert.equal(max,2);finishB();finishA();await Promise.all([a,b]);
 const first=await gate(()=>true);let obtained=false;const pending=gate(()=>true).then(x=>{obtained=true;x.release();});await new Promise(r=>setTimeout(r,0));assert.equal(obtained,false);first.release();await pending;assert.equal(obtained,true);
});
test('stale queued review admission never reaches a raster lane',async()=>{
 const {createVisualDraftAdmissionGate}=await import('../src/visual-draft-worker-scope.mjs'),gate=createVisualDraftAdmissionGate();let current=true;const first=await gate(()=>true),waiting=gate(()=>current);current=false;first.release();assert.equal(await waiting,null);const next=await gate(()=>true);assert.ok(next);let throws=false;const failed=gate(()=>{if(throws)throw Error('retired');return true;});throws=true;next.release();assert.equal(await failed,null);const final=await gate(()=>true);assert.ok(final);final.release();
});

test('actual direct layout worker creates its own exact source session and isolated caches while preserving shared review admission',async()=>{
 const {readFile}=await import('node:fs/promises'),s=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const start=s.indexOf('openVisualDraftPageWorker({current}'),stop=s.indexOf('nativeNormalPreviewRevision(',start);assert.ok(start>0&&stop>start);
 const route=s.slice(start,stop);
 assert.match(route,/visualDraftLanes\.size>=2/u);assert.match(route,/pdfDirectSourceSession\(\{open:[\s\S]*sourceBytes:uploadBytes,readEdition:\(\)=>uploadedEdition,uploadIdentity/u);
 assert.match(route,/sourcePlanes=createPreviewSourcePlaneCache\(\),graphicOwners=createNativeGraphicOwnerReuse\(\)/u);
 assert.match(route,/acquireVisualDraftAdmission\(live\)/u);assert.match(route,/result\.export\(notes,repairs,page,canvases,\{\.\.\.control,nativeVisualDraftLane:token\}\)/u);
 assert.match(s,/visualLane\.parallel=true;visualLane\.admission\.release\(\)/u);
 assert.match(s,/const session=visualLane\?\.session\?\?directSource/u);
 assert.match(s,/nativeVisualDraftObserve\?\.\(Object\.freeze\(\{phase:'compose-start',page:previewPage,active:visualDraftActivePaints,ordinary:visualLane\.parallel\}\)\)/u);
});
