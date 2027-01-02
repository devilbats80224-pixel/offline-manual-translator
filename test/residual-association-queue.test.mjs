import test from 'node:test';
import assert from 'node:assert/strict';
import {buildResidualAssociationQueue,createResidualAssociationAudit} from '../src/residual-association-queue.mjs';
const approved='LAM 4520 OXIDE ETCHER',target='LAM 4520 氧化物蝕刻機';
function fixture(){
 const lines=[approved,approved,'Inspect the unknown component.','Tool','Wait 40 nm.','https://example.test','Unresolved instruction.'];
 const result=[target,target,'檢查未知組件。','牽引工具','等待 40 mm。','https://example.test','未確認指示。'];
 const units=lines.map((text,i)=>({text,orig:text,tr:i?result[i]:null,boxes:[{x:1,y:i*20,w:30,h:10}]}));
 const doc={fileDigest:'a'.repeat(64),sections:[{p:1,units}],renderComparison(){}};
 const revision=['terms1','corr1'];return {doc,sections:[{lines,result,unresolved:[false,false,false,false,false,false,true]}],revision,readRevision:()=>revision,current:()=>true,maintenance:true};
}
test('distinct exact owner occurrences retained, approved pair exact, clear reading not approval and residuals routed',async()=>{
 const x=fixture(),q=await buildResidualAssociationQueue(x);assert.ok(q);
 assert.equal(q.rows.length,7);assert.equal(q.batches.length,2);
 assert.notEqual(q.batches[0].members[0].anchorSHA,q.batches[1].members[0].anchorSHA);
 assert.equal(q.batches[0].members[0].sourceSHA,q.batches[1].members[0].sourceSHA);
 assert.equal(q.rows[2].route,'contextual-review');assert.equal(q.rows[2].authority,null);
 assert.equal(q.rows[3].stage,'semantic');assert.equal(q.rows[4].stage,'semantic');
 assert.equal(q.rows[5].route,'protected-literal-no-association');assert.equal(q.rows[6].stage,'semantic');
 assert.equal(q.rows[0].placement,'native-placement-held');assert.equal(q.rows[0].stage,'physical');
 assert.equal(q.activeApproval,false);assert.equal(q.automaticStore,false);assert.equal(q.paintAuthority,false);
 assert.ok(!JSON.stringify(q).includes(approved));assert.ok(!JSON.stringify(q).includes(target));
 assert.deepEqual(await buildResidualAssociationQueue(x),q);
});
test('wrong source, target, revision and unknown extra output never become batch',async()=>{
 const x=fixture();x.sections[0].lines[0]='Foreign';x.sections[0].result[1]='LAM 4520 金屬蝕刻機';
 x.sections.push({lines:['foreign'],result:['其他']});
 const q=await buildResidualAssociationQueue(x);assert.ok(q);assert.equal(q.batches.length,0);assert.equal(q.rows.at(-1).stage,'source');
 const y=fixture(),p=buildResidualAssociationQueue(y);y.revision[0]='changed';assert.equal(await p,null);
 const nested=fixture();nested.revision.push(new Map([['a','b']]));const np=buildResidualAssociationQueue(nested);nested.revision[2].set('a','c');assert.equal(await np,null);
 const z=fixture(),p2=buildResidualAssociationQueue(z);z.doc.sections[0].units[0].boxes[0].x=7;assert.equal(await p2,null);
});
test('duplicate same physical occurrence cannot create two reusable associations; separate context remains distinct',async()=>{
 const x=fixture();x.doc.sections[0].units[1].boxes=x.doc.sections[0].units[0].boxes.map(b=>({...b}));
 const q=await buildResidualAssociationQueue(x);assert.ok(q);assert.equal(q.batches.length,0);
 assert.equal(q.rows[0].route,'physical-identity-collision');assert.equal(q.rows[1].route,'physical-identity-collision');assert.equal(q.rows.length,7);
});
test('known catalogue group member cannot bypass missing companion via independent domain reproof',async()=>{
 const x=fixture();x.doc.fileDigest='4431086f75505db82509604209c2d959cff6cc6fc897aa3b67170e91cb85fc61';
 const page=x.doc.sections[0],r=x.sections[0];while(page.units.length<9){const i=page.units.length,text=i===7?approved:'Foreign companion.';page.units.push({text,orig:text,boxes:[{x:1,y:i*20,w:30,h:10}]});r.lines.push(text);r.result.push(i===7?target:'其他。');r.unresolved.push(false);}
 const q=await buildResidualAssociationQueue(x);assert.ok(q);assert.ok(!q.batches.some(g=>g.members.some(r=>r.ordinal===7)));assert.equal(q.rows[7].authority,null);
});
test('different approved sources on identical or intersecting footprints and noOverlay cannot enter the queue',async()=>{
 const x=fixture(),r=x.sections[0],u=x.doc.sections[0].units;
 r.lines[1]='LAM METAL ETCHER';r.result[1]='LAM 金屬蝕刻機';u[1].text=u[1].orig=r.lines[1];u[1].tr=r.result[1];
 for(const mode of ['identical','partial']){
  u[1].boxes=[{...u[0].boxes[0],y:mode==='partial'?u[0].boxes[0].y+9:u[0].boxes[0].y}];
  const q=await buildResidualAssociationQueue(x);assert.ok(q);assert.equal(q.batches.length,0);
  assert.equal(q.rows[0].route,'physical-identity-collision');assert.equal(q.rows[1].route,'physical-identity-collision');
 }
 u[1].boxes=[{x:1,y:20,w:30,h:10,noOverlay:true}];u[0].noOverlay=true;
 const q=await buildResidualAssociationQueue(x);assert.ok(q);assert.equal(q.batches.length,0);assert.equal(q.rows[0].route,'unsupported-native-footprint');assert.equal(q.rows[1].route,'unsupported-native-footprint');
});


test('post-upload and Save audit only publishes exact live revision and independently held output counts',async()=>{
 const x=fixture(),job={},audit=createResidualAssociationAudit(),published=[];let selected=true,output=null;
 const read=()=>({doc:x.doc,sections:x.sections,images:[],revision:x.revision,output,selectionEpoch:1,maintenance:true});
 const input={job,read,current:()=>selected,publish:r=>published.push(r)};
 const p=audit(input);assert.equal(published.at(-1),null);
 assert.equal(audit(input),p);const first=await p;assert.ok(first);assert.equal(first.actualOutput,null);
 output={overflow:3,layoutRows:4,selectionEpoch:1};const saved=await audit(input);assert.deepEqual(saved.actualOutput,{overflow:3,layoutRows:4});assert.equal(saved.visualAccepted,false);
 x.sections[0].result[0]='changed';const stale=audit(input);x.revision[0]='changed terms';assert.equal(await stale,null);assert.equal(published.at(-1),null);
 const next=audit(input);selected=false;assert.equal(await next,null);assert.equal(published.at(-1),null);
});
test('same job A-B-A cannot publish previous generation even when source, targets and revision are identical',async()=>{
 const x=fixture(),job={},audit=createResidualAssociationAudit(),published=[];let selected=true,selectionEpoch=1,output=null;
 const read=()=>({doc:x.doc,sections:x.sections,images:[],revision:x.revision,output,selectionEpoch,maintenance:true});
 const input={job,read,current:()=>selected,publish:r=>published.push(r)};
 const old=audit(input);selected=false;selectionEpoch++;selected=true;selectionEpoch++;
 assert.equal(await old,null);assert.equal(published.at(-1),null);
 const fresh=await audit(input);assert.ok(fresh);assert.equal(fresh.selectionEpoch,3);
 output={overflow:0,layoutRows:2,selectionEpoch:3};const saved=await audit(input);assert.deepEqual(saved.actualOutput,{overflow:0,layoutRows:2});
 selectionEpoch+=2;const returned=await audit(input);assert.equal(returned.actualOutput,null);
});

test('Save-only receipt changes reuse exact semantic queue without hashing any source rows again',async()=>{
 const x=fixture(),job={},audit=createResidualAssociationAudit(),published=[];let output=null,outputChecks=0,hashes=0;
 const subtle=globalThis.crypto.subtle,originalDigest=subtle.digest,descriptor=Object.getOwnPropertyDescriptor(subtle,'digest');
 Object.defineProperty(subtle,'digest',{configurable:true,value(...args){hashes++;return originalDigest.apply(this,args);}});
 try{
  const read=()=>({doc:x.doc,sections:x.sections,images:[],revision:x.revision,selectionEpoch:1,maintenance:true,output});
  const input={job,read,readOutput:()=>{outputChecks++;return output;},current:()=>true,publish:r=>published.push(r)};
  const first=await audit(input);assert.ok(first);assert.ok(hashes>0);const expected=hashes;
  assert.equal(first.actualOutput,null);
  output={overflow:3,layoutRows:4,selectionEpoch:1};
  const saved=await audit(input);
  assert.equal(hashes,expected,'Save-only receipt must not repeat source/target/context hashing');
  assert.equal(outputChecks,2);assert.equal(saved.rows,first.rows);assert.deepEqual(saved.actualOutput,{overflow:3,layoutRows:4});
  assert.equal(saved.activeApproval,false);assert.equal(saved.paintAuthority,false);assert.equal(saved.visualAccepted,false);
  assert.throws(()=>{saved.rows[0].stage='physical';});
  output=null;const removed=await audit(input);assert.equal(hashes,expected);assert.equal(removed.actualOutput,null);
 }finally{if(descriptor)Object.defineProperty(subtle,'digest',descriptor);else delete subtle.digest;}
});

test('semantic reuse invalidates native placement, geometry, target, terms, images, selection and maintenance',async()=>{
 for(const mutate of [
  x=>x.doc.sections[0].units[0].tr=target,
  x=>x.doc.sections[0].units[0].boxes[0].x+=1,
  x=>x.sections[0].result[0]='其他',
  x=>x.revision[0]='terms2',
  x=>x.images.push({lines:['other'],result:['其他']}),
  x=>x.selectionEpoch++,
  x=>x.maintenance=false
 ]){
  const x=Object.assign(fixture(),{images:[],selectionEpoch:1,maintenance:true}),job={},audit=createResidualAssociationAudit();
  const read=()=>({doc:x.doc,sections:x.sections,images:x.images,revision:x.revision,selectionEpoch:x.selectionEpoch,maintenance:x.maintenance});
  const input={job,read,current:()=>true,publish:()=>{}};
  const old=await audit(input);assert.ok(old);mutate(x);const next=await audit(input);assert.ok(next);assert.notEqual(next.rows,old.rows);
 }
});

test('output-only change during active semantic build reuses one promise; output callback drift never publishes',async()=>{
 const x=fixture(),job={},audit=createResidualAssociationAudit(),published=[];let output=null,mutate=false;
 const read=()=>({doc:x.doc,sections:x.sections,images:[],revision:x.revision,selectionEpoch:1,maintenance:true,output});
 const readOutput=()=>{if(mutate)x.sections[0].result[0]='changed during readback';return output;};
 const input={job,read,readOutput,current:()=>true,publish:r=>published.push(r)};
 const running=audit(input);output={overflow:0,layoutRows:2,selectionEpoch:1};
 assert.equal(audit(input),running);assert.deepEqual((await running).actualOutput,{overflow:0,layoutRows:2});
 mutate=true;assert.equal(await audit(input),null);assert.equal(published.at(-1),null);
});
test('residual audit covers original page rosters above old total-page threshold and does not grant authority to foreign output',async()=>{
 const x=fixture();for(let i=2;i<=401;i++){const text='Unresolved instruction.';x.doc.sections.push({p:i,units:[{text,orig:text,boxes:[{x:1,y:20,w:30,h:10}]}]});x.sections.push({lines:[text],result:[text],unresolved:[true]});}
 const q=await buildResidualAssociationQueue(x);assert.ok(q);assert.equal(q.rows.length,407);assert.equal(q.rows.at(-1).page,401);assert.equal(q.rows.at(-1).authority,null);assert.equal(q.rows.at(-1).stage,'semantic');
});
