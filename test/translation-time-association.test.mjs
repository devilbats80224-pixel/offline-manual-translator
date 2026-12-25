import test from 'node:test';
import assert from 'node:assert/strict';
import {captureImageCoverageContext} from '../src/upload-coverage.mjs';
import {sealTranslationAssociationPage,readTranslationAssociationEvidence,historyAssociationEvidence,translationAssociationProposalCurrent} from '../src/translation-time-association.mjs';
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
