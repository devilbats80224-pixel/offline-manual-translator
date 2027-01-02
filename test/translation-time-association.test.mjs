import test from 'node:test';
import assert from 'node:assert/strict';
import {captureImageCoverageContext,captureDocumentSourceContext} from '../src/upload-coverage.mjs';
import {sealTranslationAssociationPage,readTranslationAssociationEvidence,historyAssociationEvidence,liveWholeHistoryEvidenceCurrent,translationAssociationProposalCurrent,translationAssociationProposalsCurrent,translationAssociationProposalsEvaluation} from '../src/translation-time-association.mjs';
import {verifySavedProcedure,parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
const source='LAM 4520 OXIDE ETCHER',target='LAM 4520 氧化物蝕刻機';
function fixture(){
 const lines=[source,'Inspect the component.','Other source.'],result=[target,'檢查零件。','其他文字。'];
 const units=lines.map((text,i)=>({text,orig:text,boxes:[{x:1,y:20*i,w:30,h:10}]})),section={p:1,units},doc={fileDigest:'a'.repeat(64),sections:[section]},entry={lines,result};
 const revision=['terms'],token=captureImageCoverageContext(doc,1,revision),rows=units.map((unit,i)=>Object.freeze({unit,source:lines[i],target:result[i],disposition:i===2?'source-only':'verified-current-relation'}));
 return {doc,section,entry,rows,token,revision,readRevision:()=>revision,current:()=>true,verify:(s,t)=>verifySavedProcedure(s,t,parseGlossary(defaultTerms('fab')),{nativePageLines:lines,maintenanceContext:true})};
}
test('actual translation-time verified relation and rejected exact target are distinguished, source-only stays held',async()=>{
 const x=fixture();assert.equal(await sealTranslationAssociationPage(x),true);
 const evidence=readTranslationAssociationEvidence(x.doc,[x.entry]);assert.equal(evidence.length,1);
 assert.deepEqual(evidence[0].rows.map(r=>r.state),['verified-current-relation','target-reproof-held','source-only']);
 assert.equal(evidence[0].automaticStore,false);assert.ok(!JSON.stringify(evidence).includes(source));assert.ok(!JSON.stringify(evidence).includes(target));
 assert.deepEqual(historyAssociationEvidence(evidence,x.doc.fileDigest,[x.entry]),evidence);
 assert.deepEqual(readTranslationAssociationEvidence(x.doc,[{...x.entry}]),[]);
 x.entry.result[0]='changed';assert.deepEqual(readTranslationAssociationEvidence(x.doc,[x.entry]),[]);
});
test('mutation while deterministic verification awaits cannot mint current or restore authority',async()=>{
 const x=fixture();let calls=0;assert.equal(await sealTranslationAssociationPage({...x,verify:async()=>{calls++;x.revision[0]='new';return true;}}),false);
 assert.equal(calls,1);assert.deepEqual(readTranslationAssociationEvidence(x.doc,[x.entry]),[]);
 const y=fixture();assert.equal(await sealTranslationAssociationPage({...y,verify:async()=>{y.section.units[1].boxes[0].x++;return true;}}),false);
 assert.deepEqual(readTranslationAssociationEvidence(y.doc,[y.entry]),[]);
});

test('same-edition different document cannot read or admit another live page; revoked existing proof invalidates page',async()=>{
 const x=fixture();let owned=true;x.rows[1]=Object.freeze({...x.rows[1],disposition:'existing-reviewed-context',proofCurrent:()=>owned});
 assert.equal(await sealTranslationAssociationPage(x),true);
 const exact={doc:x.doc,entry:x.entry,page:1,ordinal:0,source,target};
 assert.equal(translationAssociationProposalCurrent(exact),true);
 assert.equal(translationAssociationProposalCurrent({...exact,ordinal:1,source:x.rows[1].source,target:x.rows[1].target}),false,'context-specific review never grants generic memory');
 const foreign={...x.doc,sections:[...x.doc.sections]};
 assert.deepEqual(readTranslationAssociationEvidence(foreign,[x.entry]),[]);
 assert.equal(translationAssociationProposalCurrent({...exact,doc:foreign}),false);
 assert.equal(translationAssociationProposalCurrent({...exact,target:'different'}),false);
 assert.equal(translationAssociationProposalCurrent({...exact,entry:{...x.entry}}),false);
 owned=false;
 assert.deepEqual(readTranslationAssociationEvidence(x.doc,[x.entry]),[]);
 assert.equal(translationAssociationProposalCurrent(exact),false);
});

test('synchronous candidate batch scans shared source once, never retains the result across mutation or await',async()=>{

 const sections=Array.from({length:3},(_,index)=>({p:index+1,units:Array.from({length:4},(_,i)=>({text:source,orig:source,x:1,boxes:[{x:1,y:i*20,w:30,h:10}]}))}));
 const doc={fileDigest:'b'.repeat(64),sections,renderComparison(){}},revision=['terms'];
 const whole=captureDocumentSourceContext(doc),entries=[],proposals=[];
 const terms=parseGlossary(defaultTerms('fab'));
 for(const section of sections){
  const entry={lines:section.units.map(u=>u.text),result:section.units.map(()=>target)};entries.push(entry);
  const rows=section.units.map((unit,i)=>{proposals.push({page:section.p-1,unit:i,source,translation:target});return Object.freeze({unit,source,target,disposition:'verified-current-relation'});});
  assert.equal(await sealTranslationAssociationPage({doc,section,entry,rows,token:captureImageCoverageContext(doc,section.p,revision,whole),revision,readRevision:()=>revision,current:()=>true,verify:(s,t)=>verifySavedProcedure(s,t,terms,{maintenanceContext:true})}),true);
 }
 const old=proposals.map(x=>translationAssociationProposalCurrent({doc,entry:entries[x.page],page:x.page+1,ordinal:x.unit,source:x.source,target:x.translation}));
 assert.ok(old.every(Boolean));assert.equal(proposals.length,12);
 const measured=translationAssociationProposalsEvaluation(doc,entries,proposals);
 assert.deepEqual(measured.current,old);assert.equal(measured.graphScans,1,'one whole document graph scan instead of twelve individual full predicates');
 assert.equal(readTranslationAssociationEvidence(doc,entries).length,3);
 await Promise.resolve();sections[2].units[3].x=2;
 assert.ok(translationAssociationProposalsCurrent(doc,entries,proposals).every(x=>x===false));
 sections[2].units[3].x=1;revision[0]='new';assert.ok(translationAssociationProposalsCurrent(doc,entries,proposals).every(x=>x===false));
 revision[0]='terms';entries[1].result[0]='changed';
 assert.deepEqual(translationAssociationProposalsCurrent(doc,entries,proposals),[true,true,true,true,false,false,false,false,true,true,true,true]);
 const foreign={...doc,sections:[...doc.sections]};
 assert.ok(translationAssociationProposalsCurrent(foreign,entries,proposals).every(x=>x===false));
});
test('reviewed proof callbacks run once and revoke pure proposal admission on same page',async()=>{
 const x=fixture();let owned=true,calls=0;
 x.rows[1]=Object.freeze({...x.rows[1],disposition:'existing-reviewed-context',proofCurrent:()=>{calls++;return owned;}});
 assert.equal(await sealTranslationAssociationPage(x),true);calls=0;
 const p={page:0,unit:0,source,translation:target};
 assert.deepEqual(translationAssociationProposalsCurrent(x.doc,[x.entry],[p,p]),[true,true]);assert.equal(calls,1);
 await Promise.resolve();owned=false;
 assert.deepEqual(translationAssociationProposalsCurrent(x.doc,[x.entry],[p,p]),[false,false]);
});
test('accessor graph that mutates an earlier geometry cannot admit a shared proposal',async()=>{
 const x=fixture();let armed=false;
 Object.defineProperty(x.section.units[2],'x',{get(){if(armed)x.section.units[0].boxes[0].x=99;return 1;},configurable:true});
 x.token=captureImageCoverageContext(x.doc,1,x.revision);
 assert.equal(await sealTranslationAssociationPage(x),true);
 armed=true;
 assert.deepEqual(translationAssociationProposalsCurrent(x.doc,[x.entry],[{page:0,unit:0,source,translation:target}]),[false]);
});
test('later reviewed proof callback mutating an earlier pure geometry invalidates both without re-invoking marker',async()=>{
 const a=fixture(),b=fixture(),doc={fileDigest:'c'.repeat(64),sections:[a.section,b.section],renderComparison(){}};
 b.section.p=2;let armed=false,calls=0;
 b.rows[1]=Object.freeze({...b.rows[1],disposition:'existing-reviewed-context',proofCurrent:()=>{calls++;if(armed)a.section.units[0].boxes[0].x=99;return true;}});
 const whole=captureDocumentSourceContext(doc);
 for(const x of [a,b])assert.equal(await sealTranslationAssociationPage({...x,doc,token:captureImageCoverageContext(doc,x.section.p,x.revision,whole)}),true);
 calls=0;armed=true;
 assert.deepEqual(translationAssociationProposalsCurrent(doc,[a.entry,b.entry],[{page:0,unit:0,source,translation:target},{page:1,unit:0,source,translation:target}]),[false,false]);
 assert.equal(calls,1);
});

test('native view, nested source proof/style and revision own-data alternatives are explicit',async()=>{
 const proposed={page:0,unit:0,source,translation:target};
 class View{constructor(){Object.assign(this,{width:200,height:100,rotation:0,transform:[1,0,0,-1,0,100],viewBox:[0,0,200,100]});}}
 const clean=fixture();clean.section.view=new View();clean.section.units[0].styleRuns=[{text:source,x:1}];clean.token=captureImageCoverageContext(clean.doc,1,clean.revision);
 assert.equal(await sealTranslationAssociationPage(clean),true);
 assert.deepEqual(translationAssociationProposalsCurrent(clean.doc,[clean.entry],[proposed]),[true]);
 for(const variant of ['view','style','proof','revision']){
  const x=fixture();
  if(variant==='view'){x.section.view=new View();Object.defineProperty(x.section.view,'width',{get:()=>200});}
  else if(variant==='style')x.section.units[0].styleRuns=[{get x(){return 1;}}];
  else if(variant==='proof')x.section.units[0].boxes[0].proof={get x(){return 1;}};
  else x.revision.push({get stale(){throw Error('accessor must not be read');}});
  x.token=captureImageCoverageContext(x.doc,1,x.revision);
  assert.equal(await sealTranslationAssociationPage(x),true);
  const checked=translationAssociationProposalsEvaluation(x.doc,[x.entry],[proposed]);
  assert.deepEqual(checked.current,[false],variant);assert.equal(checked.graphScans,0,variant);
 }
});
test('late proposal accessor cannot mutate already validated source during final admission',async()=>{
 const x=fixture();assert.equal(await sealTranslationAssociationPage(x),true);
 let reads=0;const proposal={page:0,unit:0,source,get translation(){if(++reads===2)x.section.units[0].boxes[0].x=99;return target;}};
 const measured=translationAssociationProposalsEvaluation(x.doc,[x.entry],[proposal]);
 assert.ok(!measured.current.includes(true));assert.equal(measured.graphScans,0);assert.equal(reads,0);
});

test('plain proposal and entry boundary rejects caller methods, field/ref drift and accessors without invoking them',async()=>{
 const x=fixture();let armed=false,change=()=>{},calls=0;
 x.rows[1]=Object.freeze({...x.rows[1],disposition:'existing-reviewed-context',proofCurrent:()=>{if(armed)change();return true;}});
 assert.equal(await sealTranslationAssociationPage(x),true);
 const p={page:0,unit:0,source,translation:target},entries=[x.entry],proposals=[p];
 assert.deepEqual(translationAssociationProposalsCurrent(x.doc,entries,proposals),[true]);
 for(const key of ['page','unit','source','translation']){
  const bad={...p};Object.defineProperty(bad,key,{get(){calls++;return p[key];}});
  assert.ok(!translationAssociationProposalsCurrent(x.doc,entries,[bad]).includes(true));
 }
 const evil=[p];evil.map=()=>{calls++;return [p];};
 assert.ok(!translationAssociationProposalsCurrent(x.doc,entries,evil).includes(true));
 const evilEntries=[x.entry];Object.defineProperty(evilEntries,'map',{get(){calls++;return Array.prototype.map;}});
 assert.ok(!translationAssociationProposalsCurrent(x.doc,evilEntries,proposals).includes(true));
 assert.deepEqual(readTranslationAssociationEvidence(x.doc,evilEntries),[]);
 assert.equal(calls,0);
 armed=true;change=()=>{p.translation='changed';};
 assert.deepEqual(translationAssociationProposalsCurrent(x.doc,entries,proposals),[false]);
 p.translation=target;change=()=>{entries[0]={...x.entry};};
 assert.deepEqual(translationAssociationProposalsCurrent(x.doc,entries,proposals),[false]);
 entries[0]=x.entry;change=()=>{proposals[0]={...p};};
 assert.deepEqual(translationAssociationProposalsCurrent(x.doc,entries,proposals),[false]);
});

test('whole relation overlap is ambiguous; exact same members/source/target/context deduplicate only',async()=>{
 const {disjointApprovedWholeRelations}=await import('../src/translation-time-association.mjs');
 const e=(members,sourceSHA='a',targetSHA='b',contextSHA='c')=>({evidence:{members:members.map(ordinal=>({ordinal,sourceSHA:'same'})),sourceSHA,targetSHA,contextSHA},current:()=>true});
 const a=e([1,2]),duplicate=e([1,2]),b=e([2,3]),c=e([3,4]),unrelated=e([7]),otherTarget=e([1,2],'a','different');
 assert.deepEqual(disjointApprovedWholeRelations([a,duplicate,unrelated]),[a,unrelated]);
 assert.deepEqual(disjointApprovedWholeRelations([a,b,unrelated]),[unrelated]);
 assert.deepEqual(disjointApprovedWholeRelations([a,b,c,unrelated]),[unrelated]);
 assert.deepEqual(disjointApprovedWholeRelations([a,otherTarget,unrelated]),[unrelated]);
 assert.deepEqual(disjointApprovedWholeRelations([a,e([1,2],'a','b','foreign-context')]),[]);
});

test('serialized reviewed damaged logical whole role is retained as history only, never live authority',async()=>{
 const x=fixture();assert.equal(await sealTranslationAssociationPage(x),true);
 const entries=[x.entry],current=readTranslationAssociationEvidence(x.doc,entries),serialized=structuredClone(current);
 serialized[0].whole=[{state:'approved-current-whole-reading',sourceSHA:'1'.repeat(64),targetSHA:'2'.repeat(64),contextSHA:'3'.repeat(64),members:[{ordinal:2,sourceSHA:current[0].rows[2].sourceSHA}],automaticStore:false,paintAuthority:false,sourceRole:'reviewed-damaged-logical-reading'}];
 assert.deepEqual(historyAssociationEvidence(serialized,x.doc.fileDigest,entries),serialized);
 assert.equal(liveWholeHistoryEvidenceCurrent(serialized,x.doc.fileDigest,entries),false);
 assert.equal(translationAssociationProposalCurrent({doc:x.doc,entry:x.entry,page:1,ordinal:2,source:x.entry.lines[2],target:x.entry.result[2]}),false);
 assert.equal(await sealTranslationAssociationPage({...x,splitProjection:{sourceOnly:true,splitGroups:serialized[0].whole,current:()=>true}}),true);
 assert.equal(readTranslationAssociationEvidence(x.doc,entries)[0].whole,undefined);
 const foreign=structuredClone(serialized);foreign[0].whole[0].sourceRole='foreign';assert.equal(historyAssociationEvidence(foreign,x.doc.fileDigest,entries),undefined);
});
test('immediate page observer reads only exact private current page association, no copy or other page',async()=>{
 const {readTranslationAssociationPageEvidence,hasTranslationAssociationPageReceipt}=await import('../src/translation-time-association.mjs'),x=fixture();
 assert.equal(hasTranslationAssociationPageReceipt(x.entry),false);
 assert.equal(readTranslationAssociationPageEvidence(x.doc,x.entry,1),null);
 assert.equal(await sealTranslationAssociationPage(x),true);
 assert.equal(hasTranslationAssociationPageReceipt(x.entry),true);
 const r=readTranslationAssociationPageEvidence(x.doc,x.entry,1);
 assert.deepEqual(r,readTranslationAssociationEvidence(x.doc,[x.entry])[0]);
 assert.equal(readTranslationAssociationPageEvidence(x.doc,{...x.entry},1),null);
 assert.equal(readTranslationAssociationPageEvidence({...x.doc},x.entry,1),null);
 assert.equal(readTranslationAssociationPageEvidence(x.doc,x.entry,2),null);
 x.entry.result[0]='foreign';assert.equal(readTranslationAssociationPageEvidence(x.doc,x.entry,1),null);assert.equal(hasTranslationAssociationPageReceipt(x.entry),true);
});

test('complete source-owned page and history above former row/page caps remain valid, changed source is rejected',async()=>{
 const n=1501,lines=Array.from({length:n},(_,i)=>'Source line '+i),result=lines.map((_,i)=>'譯文 '+i),units=lines.map((text,i)=>({text,orig:text,boxes:[{x:1,y:i,w:30,h:1}]})),section={p:1,units},doc={fileDigest:'a'.repeat(64),sections:[section]},entry={lines,result},revision=['terms'];
 const token=captureImageCoverageContext(doc,1,revision),rows=units.map((unit,i)=>({unit,source:lines[i],target:result[i],disposition:'source-only'}));
 assert.equal(await sealTranslationAssociationPage({doc,section,entry,rows,token,revision,readRevision:()=>revision,current:()=>true,verify:()=>false}),true);
 const evidence=readTranslationAssociationEvidence(doc,[entry]);assert.equal(evidence[0].rows.length,n);assert.deepEqual(historyAssociationEvidence(evidence,doc.fileDigest,[entry]),evidence);
 const page=Object.freeze({...evidence[0],rows:[evidence[0].rows[0]]}),longBody=Array.from({length:401},()=>({result:['譯文']}));
 const many=Array.from({length:401},(_,i)=>({...page,page:i+1}));
 assert.equal(historyAssociationEvidence(many,doc.fileDigest,longBody).length,401);
 assert.equal(historyAssociationEvidence([...many.slice(0,-1),{...many.at(-1),page:402}],doc.fileDigest,longBody),undefined);
 units[0].text='changed';assert.deepEqual(readTranslationAssociationEvidence(doc,[entry]),[]);
});
