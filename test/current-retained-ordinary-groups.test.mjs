import test from 'node:test';
import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {boundedSourceSHA256 as sha} from '../src/bounded-source-sha.mjs';
import {projectRetainedDraftAlignment,readCurrentRetainedOrdinaryGroups} from '../src/retained-reading-alignment.mjs';

const setup=id=>{
 const p=packs.find(x=>x.id===id);
 return {p,doc:{fileDigest:p.rawSHA,sections:structuredClone(p.nativeSkeleton)},body:projectRetainedDraftAlignment({edition:p.rawSHA,body:p.body})};
};
test('actual Fo04 and Fo10 prior retained ordinary group records preserve every exact member and separate dispositions',()=>{
 for(const id of ['foamtec-04','foamtec-10']){
  const {p,doc,body}=setup(id),counts={'reading-complete':0,'reading-needs-review':0,literal:0};
  for(let page=1;page<=p.pages;page++){
   const records=readCurrentRetainedOrdinaryGroups({doc,body,page,current:()=>true}),row=body[page-1],seen=new Set();
   assert.ok(Object.isFrozen(records));
   for(const r of records){
    assert.ok(r.current());assert.ok(Object.isFrozen(r));assert.ok(Object.isFrozen(r.indices));assert.ok(Object.isFrozen(r.memberSources));
    assert.equal(sha(r.source),r.sourceSHA);assert.equal(sha(r.target),r.targetSHA);
    assert.deepEqual(r.memberSources,r.indices.map(i=>row.lines[i]));
    assert.equal(r.edition,p.rawSHA);assert.equal(r.page,page);assert.equal(r.sourceOnly,true);assert.equal(r.semanticApproved,false);assert.equal(r.paintAuthority,false);assert.equal(r.automaticStore,false);assert.equal(r.saveAuthority,false);
    assert.equal(row.result[Math.min(...r.indices)],r.target);
    for(const k of r.indices){assert.ok(row.unresolved[k]);assert.ok(!seen.has(k));seen.add(k);}
    assert.equal(r.disposition,r.literal?'literal':r.needsReview?'reading-needs-review':'reading-complete');counts[r.disposition]+=r.indices.length;
   }
   assert.equal(seen.size,(p.body[page-1].unresolved??[]).filter(Boolean).length);
  }
  assert.equal(Object.values(counts).reduce((n,v)=>n+v,0),p.body.reduce((n,row)=>n+(row.unresolved??[]).filter(Boolean).length,0),'every actual original unresolved member is accounted for; status may improve with supporting source proof');
 }
});
test('ordinary reading records cannot be forged, drifted, moved across editions/pages or reused after live owner change',()=>{
 const {doc,body}=setup('foamtec-10'),page=1,args={doc,body,page,current:()=>true},first=readCurrentRetainedOrdinaryGroups(args);
 assert.ok(first.length);const r=first.find(x=>x.disposition==='reading-complete'),i=r.indices[0];
 assert.deepEqual(readCurrentRetainedOrdinaryGroups({...args,body:structuredClone(body)}),[]);
 assert.deepEqual(readCurrentRetainedOrdinaryGroups({...args,doc:{...doc,fileDigest:'0'.repeat(64)}}),[]);
 assert.deepEqual(readCurrentRetainedOrdinaryGroups({...args,page:2,body:[body[1],body[0],...body.slice(2)]}),[]);
 assert.deepEqual(readCurrentRetainedOrdinaryGroups({...args,current:()=>false}),[]);
 const row=body[0],old=row.lines[i];row.lines[i]+=' changed';
 assert.equal(r.current(),false);assert.deepEqual(readCurrentRetainedOrdinaryGroups(args),[]);
 row.lines[i]=old;assert.equal(r.current(),false);
 const r2=readCurrentRetainedOrdinaryGroups(args).find(x=>x.indices.includes(i)),unit=doc.sections[0].units[i],orig=unit.orig;unit.orig+=' foreign';
 assert.equal(r2.current(),false);assert.deepEqual(readCurrentRetainedOrdinaryGroups(args),[]);unit.orig=orig;assert.equal(r2.current(),false);
 const r3=readCurrentRetainedOrdinaryGroups(args).find(x=>x.indices.includes(i)),target=row.result[Math.min(...r3.indices)];row.result[Math.min(...r3.indices)]='不同譯文';
 assert.equal(r3.current(),false);assert.ok(!readCurrentRetainedOrdinaryGroups(args).some(x=>x.indices.includes(i)));row.result[Math.min(...r3.indices)]=target;assert.equal(r3.current(),false);
 let blocked=false,live=true;const r4=readCurrentRetainedOrdinaryGroups({...args,current:()=>live,blocked:(_p,k)=>blocked&&k===i}).find(x=>x.indices.includes(i));blocked=true;assert.equal(r4.current(),false);blocked=false;assert.equal(r4.current(),false);
 const r5=readCurrentRetainedOrdinaryGroups({...args,current:()=>live}).find(x=>x.indices.includes(i));live=false;assert.equal(r5.current(),false);live=true;assert.equal(r5.current(),false);
});

test('actual Fo04 recovered logical group requires current issued source proof and actual unique physical placement, not concatenated duplicated native text',async()=>{
 const {ordinaryVisualBodyCoverage}=await import('../src/ordinary-visual-completion.mjs');const {currentVisualDraftReport}=await import('../src/pdf-preview-scope.mjs');
 const {doc,body}=setup('foamtec-04'),page=1,raw=body[0],section=doc.sections[0],groups=readCurrentRetainedOrdinaryGroups({doc,page,body,current:()=>true}),g=groups.find(x=>x.indices[0]===0);assert.ok(g?.current());assert.notEqual(g.source.replace(/\s/gu,''),g.memberSources.join('').replace(/\s/gu,''));
 const row={rowId:0,source:g.source,translation:g.target,memberOrdinals:g.indices,boxes:[[206,129,638,171]]};
 assert.equal(ordinaryVisualBodyCoverage([row],raw).matched.size,0);assert.equal(ordinaryVisualBodyCoverage([row],raw,[{...g}]).matched.size,0);assert.equal(ordinaryVisualBodyCoverage([row],structuredClone(raw),[g]).matched.size,0);
 const c=ordinaryVisualBodyCoverage([row],raw,[g]);assert.ok(g.indices.every(i=>c.matched.get(i)===row));assert.equal(ordinaryVisualBodyCoverage([row,{...row}],raw,[g]).search.size,0);
 const held={page,source:raw.lines[0],translation:raw.result[0],state:'output-reading-pending'};const report=currentVisualDraftReport({section,body:raw,rows:[row],layout:[held],overflow:[held],page,retainedGroups:[g]});assert.ok(!report.overflow.some(h=>h.source===held.source&&h.translation===held.translation));
 raw.result[0]='使用者更正';assert.equal(g.current(),false);assert.equal(ordinaryVisualBodyCoverage([row],raw,[g]).matched.size,0);
});
