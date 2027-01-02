import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {bytes,edition,pack as v2,examples} from './contextual-pack-synthetic-fixture.mjs';
import {contextualPageDigest,createContextualReviewEntry,contextualReviewPack,admitContextualReviewPack} from '../src/private-contextual-reviewed-batch.mjs';
import {contextualSemanticPageDigest,createSemanticContextualReviewEntry,semanticContextualReviewPack,contextualUnitNeighbors,verifySemanticContextualDraftPage} from '../src/semantic-contextual-review-contract.mjs';
import {keepSemanticReadingOnly,enforceSemanticDraftAtomicity} from '../src/private-semantic-reading.mjs';
const hook=registerHooks({load(url,ctx,next){if(!url.endsWith('.wasm'))return next(url,ctx);return {format:'module',source:'export default Uint8Array.from(atob('+JSON.stringify(readFileSync(new URL(url)).toString('base64'))+'),c=>c.charCodeAt(0))',shortCircuit:true};}});const {openLayout}=await import('../src/layout.mjs');hook.deregister();
const doc=await openLayout(new File([bytes],'invented-public-fixture.pdf'),undefined,{identify:true});
const page=doc.sections[0],scope='fab:document-'+edition,sha=x=>createHash('sha256').update(x).digest('hex');
const native=()=>({fileDigest:doc.fileDigest,sections:doc.sections.map(s=>({p:s.p,view:{rotation:s.view.rotation},units:s.units.map(u=>({text:u.text,orig:u.orig,boxes:u.boxes.map(b=>({...b})),tr:null}))}))});
async function draft(d=doc,rows=examples,group=null){
 const p=d.sections[0],pageSha=await contextualSemanticPageDigest(p),entries=[],edition=d.fileDigest,scope='fab:document-'+edition;
 for(const [source,translation] of rows){
  const i=p.units.findIndex(u=>u.text===source),u=p.units[i];assert(u);
  const x=await createSemanticContextualReviewEntry({scope,source,translation,association:{edition,page:1,rotation:p.view.rotation,pageSha,boxes:u.boxes.map(b=>[b.x,b.y,b.w,b.h]),neighbors:await contextualUnitNeighbors(d,p,i),sourceReviewSha:'c'.repeat(64),group}});
  assert(x);entries.push(x);
 }
 return semanticContextualReviewPack(entries);
}
test('actual existing V2 native fixture remains distinct from new V3 reviewer-only draft; no old owner import',async()=>{
 assert.equal(doc.fileDigest,edition);assert.ok(page.units.every(u=>u.orig===u.text));const p=await draft();assert(p);
 assert.equal(p.entries.length,2);assert.ok(p.entries.every(e=>e.association.version===3&&e.association.state==='reviewer-confirmed'&&!Object.hasOwn(e.association,'approvalSha')));
 assert.notEqual(await contextualPageDigest(page),await contextualSemanticPageDigest(page));
 const oldAssoc=p.entries[0].association;assert.equal(await createContextualReviewEntry({scope,source:p.entries[0].source,translation:p.entries[0].translation,association:{edition,page:1,rotation:0,pageSha:oldAssoc.pageSha,boxes:oldAssoc.boxes,neighbors:oldAssoc.neighbors,sourceReviewSha:oldAssoc.sourceReviewSha,group:null}}),null);
 assert.equal(await contextualReviewPack(p.entries),null);let confirmation=0;assert.equal(await admitContextualReviewPack({raw:JSON.stringify(p),existing:[],confirm:()=>{confirmation++;return true;}}),null);assert.equal(confirmation,0);
 const actual=await verifySemanticContextualDraftPage({doc,section:page,pack:p,scope});assert.equal(actual?.length,2);assert.deepEqual(actual.map(x=>[x.source,x.target]),examples);assert.ok(actual.every(x=>x.semanticOnly===true&&!Object.hasOwn(x,'approvalSha')));assert.ok(page.units.every(u=>!u.tr));
 const stillOld=await admitContextualReviewPack({raw:JSON.stringify(v2),existing:[],confirm:()=>{confirmation++;return true;}});assert.equal(stillOld?.length,2);assert.equal(confirmation,1);assert.ok(stillOld.every(e=>e.association.version===2&&e.association.state==='owner-approved'));
});
test('actual original geometry, rotation, distant source and exact target quality prevent draft promotion',async()=>{
 const p=await draft(),check=(d,wire=p,s=scope)=>verifySemanticContextualDraftPage({doc:d,section:d.sections[0],pack:wire,scope:s});
 for(const alter of [d=>d.fileDigest='e'.repeat(64),d=>d.sections[0].view.rotation=90,d=>d.sections[0].units[0].orig+=' edited',d=>d.sections[0].units[0].boxes[0].x++,d=>{const u=d.sections[0].units.find(u=>u.text===examples[0][0]);u.text+=' changed';u.orig=u.text;},d=>d.sections[0].units.push({...d.sections[0].units[0]})]){
  const d=native();alter(d);assert.equal(await check(d),null);
 }
 assert.equal(await check(native(),p,'litho:document-'+edition),null);
 const changed=structuredClone(p);changed.entries[0].translation+=' 5';assert.equal(await check(native(),changed),null);
 const forged=structuredClone(p);forged.entries[0].association.state='owner-approved';assert.equal(await check(native(),forged),null);
 const wrong=await createSemanticContextualReviewEntry({scope,source:examples[0][0],translation:examples[0][1].replace('250um','250mm'),association:{edition,page:1,rotation:0,pageSha:p.entries[0].association.pageSha,boxes:p.entries[0].association.boxes,neighbors:p.entries[0].association.neighbors,sourceReviewSha:'c'.repeat(64),group:null}});assert.equal(wrong,null);
});
test('complete ordered group only; delayed live source and approval draft mutations refuse',async()=>{
 // Use actual native fixture sources; the unchanged intervening literal makes
 // the two selected physical rows noncontiguous, so they are not a group.
 const group=examples.map(([s,t])=>[sha(s),sha(t)]),p=await draft(doc,examples,group);assert(p);assert.equal(await semanticContextualReviewPack([p.entries[0]]),null);
 assert.equal(await verifySemanticContextualDraftPage({doc,section:page,pack:p,scope}),null);
 const base=await draft(),d=native();const pending=verifySemanticContextualDraftPage({doc:d,section:d.sections[0],pack:base,scope});d.sections[0].units[0].orig+=' async';assert.equal(await pending,null);
 const d2=native(),wire=structuredClone(base),pending2=verifySemanticContextualDraftPage({doc:d2,section:d2.sections[0],pack:wire,scope});wire.entries.reverse();assert.equal(await pending2,null);
 const d3=native(),wire2=structuredClone(base),pending3=verifySemanticContextualDraftPage({doc:d3,section:d3.sections[0],pack:wire2,scope});wire2.entries=wire2.entries.slice();assert.equal(await pending3,null);
 const d4=native(),pending4=verifySemanticContextualDraftPage({doc:d4,section:d4.sections[0],pack:base,scope});d4.sections[0].units[0].boxes=d4.sections[0].units[0].boxes.map(b=>({...b}));assert.equal(await pending4,null);
});
test('actual invented native contiguous group accepts complete pair, rejects reverse and changed binding',async()=>{
 const pdf=await PDFDocument.create(),p=pdf.addPage([900,540]),font=await pdf.embedFont(StandardFonts.Helvetica);pdf.setCreationDate(new Date('2020-01-01'));pdf.setModificationDate(new Date('2020-01-01'));
 p.drawText('OBJECTIVE:',{x:40,y:470,font,size:12});p.drawText(examples[0][0],{x:40,y:400,font,size:12});p.drawText(examples[1][0],{x:40,y:320,font,size:12});p.drawText('HT123456',{x:40,y:200,font,size:12});
 const file=new File([await pdf.save()],'invented-contiguous.pdf',{type:'application/pdf'}),d=await openLayout(file,undefined,{identify:true});
 try{
  const rows=examples.map(([s,t])=>[sha(s),sha(t)]),complete=await draft(d,examples,rows);assert(complete);
  const scoped='fab:document-'+d.fileDigest,actual=await verifySemanticContextualDraftPage({doc:d,section:d.sections[0],pack:complete,scope:scoped});assert.deepEqual(actual?.map(x=>[x.source,x.target]),examples);
  const reverse=await draft(d,examples,[...rows].reverse());assert(reverse);assert.equal(await verifySemanticContextualDraftPage({doc:d,section:d.sections[0],pack:reverse,scope:scoped}),null);
  assert.equal(await semanticContextualReviewPack([complete.entries[0]]),null);
 }finally{await d.closeComparison();}
});
test('sparse original geometry and draft boxes, neighbors, group, page rows or entry arrays are rejected',async()=>{
 const p=await draft(),actual=p.entries[0],a=actual.association;
 const make=(association)=>createSemanticContextualReviewEntry({scope,source:actual.source,translation:actual.translation,association:{edition,page:1,rotation:0,pageSha:a.pageSha,boxes:a.boxes,neighbors:a.neighbors,sourceReviewSha:a.sourceReviewSha,group:null,...association}});
 const b=a.boxes[0].slice();delete b[0];assert.equal(await make({boxes:[b]}),null);
 const boxes=a.boxes.slice();boxes.length++;assert.equal(await make({boxes}),null);
 const neighbors=[...a.neighbors];delete neighbors[0];neighbors[1]='e'.repeat(64);assert.equal(await make({neighbors}),null);
 const pair=[a.unitSha,a.targetSha];delete pair[0];const group=[[a.unitSha,a.targetSha],pair];assert.equal(await make({group}),null);
 const group2=[[a.unitSha,a.targetSha]];group2.length=2;assert.equal(await make({group:group2}),null);
 const d=native();delete d.sections[0].units[0].boxes[0].x;assert.equal(await contextualSemanticPageDigest(d.sections[0]),null);
 const d2=native();delete d2.sections[0].units[0].boxes[0];assert.equal(await contextualSemanticPageDigest(d2.sections[0]),null);
 const d3=native();delete d3.sections[0].units[0];assert.equal(await contextualSemanticPageDigest(d3.sections[0]),null);
 const entries=p.entries.slice();delete entries[0];assert.equal(await semanticContextualReviewPack(entries),null);
 const live=native(),pending=verifySemanticContextualDraftPage({doc:live,section:live.sections[0],pack:p,scope});delete live.sections[0].units[0].boxes[0];assert.equal(await pending,null);
});
test('preclone own data checks refuse accessor-normalized reviewer arrays without executing getters',async()=>{
 const p=await draft(),e=p.entries[0],a=e.association;let got=0;
 const getter=(array,index)=>{const original=array[index];Object.defineProperty(array,index,{enumerable:true,configurable:true,get(){got++;return original;}});return array;};
 const base={edition,page:1,rotation:0,pageSha:a.pageSha,boxes:structuredClone(a.boxes),neighbors:structuredClone(a.neighbors),sourceReviewSha:a.sourceReviewSha,group:null};
 const make=association=>createSemanticContextualReviewEntry({scope,source:e.source,translation:e.translation,association});
 assert.equal(await make({...base,boxes:[getter(base.boxes[0].slice(),0)]}),null);
 assert.equal(await make({...base,neighbors:getter(base.neighbors.slice(),0)}),null);
 const g=examples.map(([s,t])=>[sha(s),sha(t)]);assert.equal(await make({...base,group:[getter(g[0].slice(),0),g[1]]}),null);
 const objectGetter={...base};Object.defineProperty(objectGetter,'edition',{enumerable:true,get(){got++;return edition;}});assert.equal(await make(objectGetter),null);
 const pack=structuredClone(p);getter(pack.entries[0].association.boxes[0],0);assert.equal(await semanticContextualReviewPack(pack.entries),null);assert.equal(await verifySemanticContextualDraftPage({doc,section:page,pack,scope}),null);
 const n=native(),original=n.sections[0].units[0].boxes[0].x;Object.defineProperty(n.sections[0].units[0].boxes[0],'x',{enumerable:true,get(){got++;return original;}});assert.equal(await contextualSemanticPageDigest(n.sections[0]),null);
 const late=structuredClone(p),pending=verifySemanticContextualDraftPage({doc,section:page,pack:late,scope});getter(late.entries[0].association.boxes[0],0);assert.equal(await pending,null);
 const top=structuredClone(p),pendingTop=verifySemanticContextualDraftPage({doc,section:page,pack:top,scope}),oldEntries=top.entries;Object.defineProperty(top,'entries',{enumerable:true,get(){got++;return oldEntries;}});assert.equal(await pendingTop,null);
 assert.equal(got,0);
});
test('V3 reading-only helpers do not create geometry/native paint; partial group stays fallback',async()=>{
 const u={tr:'wrong paint candidate'};assert.equal(keepSemanticReadingOnly(u),true);assert.equal(u.tr,null);
 const group=examples.map(([s,t])=>[sha(s),sha(t)]),binding={sourceReviewSha:'c'.repeat(64),unitSha:group[0][0],targetSha:group[0][1],group};let fallback=0;
 const a=await enforceSemanticDraftAtomicity([{a:{semanticBinding:binding}}],async()=>{fallback++;return {a:{semanticOnly:false}};});assert.equal(fallback,1);assert.equal(a[0].a.semanticOnly,false);
});
await test('close actual synthetic native comparison',()=>doc.closeComparison());

test('semantic page identity includes all current source rows and boxes beyond old fixed input limits',async()=>{
 const units=Array.from({length:1501},(_,i)=>({text:i===0?'source '.repeat(400).trim():'actual row '+i,boxes:Array.from({length:i===0?9:1},(_,j)=>({x:1,y:i+j/10,w:10,h:1}))}));
 const section={view:{rotation:0},units};
 const a=await contextualSemanticPageDigest(section);assert.match(a,/^[a-f0-9]{64}$/);
 units.at(-1).text+=' corrected';const b=await contextualSemanticPageDigest(section);assert.notEqual(a,b);
 units[0].boxes[0].w=-1;assert.equal(await contextualSemanticPageDigest(section),null);
});
