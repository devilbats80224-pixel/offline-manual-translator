import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import technical from '../src/public-technical-phrase-pack.json' with {type:'json'};
import pack from '../src/reviewed-accepted-page-associations.json' with {type:'json'};
import archives from '../src/public-draft-result-pack.json' with {type:'json'};
import positive from '../src/positive-approved-semantic-reference-index.json' with {type:'json'};
import {readTrainedNativeCanonicalTarget,readTrainedNativeCanonicalOrigin,readAcceptedPageAssociation} from '../src/reviewed-accepted-page-associations.mjs';
const H=s=>createHash('sha256').update(s).digest('hex'),norm=s=>H(s.normalize('NFC').replace(/\s/gu,''));
const active=Buffer.from(positive.eligibleBits,'base64');
function canonical(g,r){
 const owners=pack.pairs.flatMap((p,i)=>!!(active[i>>3]&(1<<(i%8)))&&p.sourceSHA===r.sourceSHA?p.origins.filter(o=>o.edition===g.edition&&o.page===g.page&&o.kind==='body').map(o=>({p,i,o})):[]);
 if(owners.length!==1)return null;
 const {p,i,o}=owners[0],source=archives.find(a=>a.rawSHA===g.edition)?.nativeSkeleton[g.page-1]?.units[r.index]?.orig,a=source&&H(source)===r.sourceSHA?readAcceptedPageAssociation({edition:o.edition,page:o.page,kind:o.kind,source}):null,ref={pairOrdinal:i,sourceSHA:p.sourceSHA,targetSHA:a?.targetSHA??p.targetSHA};
 const t=readTrainedNativeCanonicalTarget(ref);
 return typeof t==='string'&&readTrainedNativeCanonicalOrigin({...ref,edition:o.edition,page:o.page,role:o.kind,evidenceSHA:a?.evidenceSHA??o.evidenceSHA})===t?t:null;
}
test('all authenticated whole source origins in technical phrase pack expose only current valid R4 native approved target',async()=>{
 const {default:archive}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),{translationIssues}=await import('../src/translation-quality.mjs');
 const mismatches=[];let matches=0;
 for(const g of technical)for(const r of g.rows){const t=canonical(g,r);if(t===null)continue;matches++;if(r.targetSHA!==H(t)||r.target!==t){const source=archive.find(a=>a.rawSHA===g.edition)?.nativeSkeleton[g.page-1]?.units[r.index]?.orig;
  // Never require a real known erroneous native choice to remain present.
  // Only the independently exact current original may reject an otherwise
  // current model action on genuine source integrity grounds.
  if(g.group==='fo07-p16-step27'&&H(source)===r.sourceSHA&&translationIssues(source,t,true).includes('changed-trademark')&&!translationIssues(source,r.target,true).includes('changed-trademark'))continue;
  mismatches.push({group:g.group,ordinal:r.index,expected:H(t),actual:r.targetSHA});}}
 assert.ok(matches>0);
 assert.deepEqual(mismatches,[]);
});
test('official Fo33 exact source technical route rejects observed old alternate target',()=>{
 const g=technical.find(g=>g.group==='foamtec33-3-17'),r=g.rows[0];
 assert.equal(r.sourceSHA,'3978dc792cd3a2c8bf1039f79b8e68c58f3aef960e2b35ad6e430a79fe0cfc4d');
 assert.equal(norm('圖 9：預先擦拭 VAT 閥內部區域。'),'07ea6bdc3e52eabde4805ea5bb6590b30adccf7e584bd4caa237576bd03c52d7');
 assert.equal(norm(r.target),'5c54dc85a39b7f19c227d5460aaed1c1b9104b07e2a8410f3a72c9b8cd5a02d7');
 assert.equal(r.target,canonical(g,r));
 assert.equal(canonical({...g,edition:'0'.repeat(64)},r),null);
});

test('retained exact Fo33 source group selects whole native source action without physical permission; stale/foreign/user held',async()=>{
 const {default:archive}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}});
 const {preparePublicTechnicalPhrasePage,publicTechnicalPhraseReading,dispatchCurrentPublicTechnicalNativeAction,currentPublicTechnicalNativeAuthority}=await import('../src/public-technical-phrases.mjs');
 const {trainedMozillaNativeScope,resolveTrainedMozillaResult}=await import('../src/trained-mozilla-product-authority.mjs');
 const {contextualPageDigest}=await import('../src/private-contextual-reviewed-batch.mjs');
 const saved=archive.find(x=>x.id==='foamtec-33'),doc={fileDigest:saved.rawSHA,sections:structuredClone(saved.nativeSkeleton),renderComparison(){}},section=doc.sections[2],unit=section.units[16],terms=new Map();
 const g=technical.find(g=>g.group==='foamtec33-3-17');
 assert.equal(await contextualPageDigest(section),g.pageSHA);
 assert.equal(unit.orig,'Fig 9: Pre-wipe inner portions of VAT valve');
 const context={nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:section.units,documentDigest:doc.fileDigest,sourcePage:3,nativePageLines:section.units.map(u=>u.text),documentScope:'fab:foamtec-33'};
 const token=await preparePublicTechnicalPhrasePage(doc,section,{terms});
 const reading=publicTechnicalPhraseReading(token,unit);assert.equal(reading.currentNativeApprovedSource,true);assert.equal(reading.paintAuthority,false);
 const expected=readCurrent();function readCurrent(){return currentPublicTechnicalNativeAuthority(unit.orig,{edition:doc.fileDigest,page:3,sourceSHA:H(unit.orig),terms});}
 assert.equal(expected.targetSHA,g.rows[0].targetSHA);
 const calls=[];const translate=async source=>{
  calls.push(source);
  const scope=trainedMozillaNativeScope(source,{area:'body',context,source:unit});assert.equal(scope.kind,'verified-source-origin');assert.equal(scope.evidenceSHA,expected.evidenceSHA);
  assert.equal(trainedMozillaNativeScope(source.replace(/^Fig 9: /,''),{area:'body',context,source:unit})?.kind,'verified-semiconductor-profile','fragment loses exact native whole source');
  return resolveTrainedMozillaResult(source,{text:expected.translation,targetSHA:expected.targetSHA,exactNativeAction:true,nativeSteps:1,targetRef:{kind:'pair',pairOrdinal:1152,sourceSHA:expected.sourceSHA,targetSHA:expected.targetSHA}},scope);
 };
 const options={terms,context,current:()=>true,translate};
 const got=await dispatchCurrentPublicTechnicalNativeAction(token,unit,options);assert.deepEqual(calls,[unit.orig]);assert.equal(got.text,expected.translation);assert.equal(got.paintAuthority,false);assert.equal(got.saveAuthority,false);assert.equal(got.automaticStore,false);
 assert.equal(await dispatchCurrentPublicTechnicalNativeAction(token,unit,{...options,context:{...context,documentDigest:'0'.repeat(64)}}),null);
 assert.equal(await dispatchCurrentPublicTechnicalNativeAction(token,{...unit},options),null);
 assert.equal(await dispatchCurrentPublicTechnicalNativeAction(token,unit,{...options,current:()=>false}),null);
 const userTerms=new Map();userTerms.userKeys=new Set(['VAT valve']);
 assert.equal(await dispatchCurrentPublicTechnicalNativeAction(token,unit,{...options,terms:userTerms}),null);
 assert.equal(calls.length,1);
 await assert.rejects(dispatchCurrentPublicTechnicalNativeAction(token,unit,{...options,translate:async()=> '圖 9：預先擦拭 VAT 閥內部區域。'}),/原始句義/);
 let current=true;await assert.rejects(dispatchCurrentPublicTechnicalNativeAction(token,unit,{...options,current:()=>current,translate:async()=>{current=false;return expected.translation;}}),/原始句義/);
});

test('exact retained current Fo07 trademark completeness holds wrong R4 pair; TEL OXS exact clause synonyms preserve precautions',async()=>{
 const {default:archive}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}});
 const {preparePublicTechnicalPhrasePage,publicTechnicalPhraseReading,currentPublicTechnicalNativeAuthority,completePublicProcedureCandidate}=await import('../src/public-technical-phrases.mjs');
 const {translationIssues}=await import('../src/translation-quality.mjs');
 for(const id of ['fo07-p16-step27','tel-oxs-appnote-complete-procedure-4-5','tel-oxs-appnote-complete-procedure-5-4']){
  const g=technical.find(x=>x.group===id),saved=archive.find(x=>x.rawSHA===g.edition),doc={fileDigest:saved.rawSHA,sections:structuredClone(saved.nativeSkeleton),renderComparison(){}},section=doc.sections[g.page-1],token=await preparePublicTechnicalPhrasePage(doc,section);
  for(const r of g.rows){const u=section.units[r.index],actual=publicTechnicalPhraseReading(token,u);assert.equal(actual?.targetSHA,r.targetSHA,id+' '+r.index);
   if(id==='fo07-p16-step27'){assert.equal((u.text.match(/MiraWIPE®/g)||[]).length,2);assert.equal((r.target.match(/MiraWIPE®/g)||[]).length,2);const native=canonical(g,r),candidate=currentPublicTechnicalNativeAuthority(u.text,{edition:g.edition,page:g.page,sourceSHA:r.sourceSHA});if(native!==r.target){assert.ok(translationIssues(u.text,native,true).includes('changed-trademark'));assert.equal(candidate,null);assert.notEqual(actual.currentNativeApprovedSource,true);}else{assert.equal(candidate?.translation,r.target);assert.equal(actual.currentNativeApprovedSource,true);}}
   else{assert.equal(actual.currentNativeApprovedSource,true);assert.equal(completePublicProcedureCandidate(u.text,r.target),true);}
  }
 }
 assert.equal(completePublicProcedureCandidate('The pad may not remove all residue.','研磨墊不一定能去除全部殘留物。'),true);
 assert.equal(completePublicProcedureCandidate('The pad may not remove all residue.','研磨墊能去除全部殘留物。'),false);
 assert.equal(completePublicProcedureCandidate('Apply only light pressure.','僅需輕壓。'),true);
 assert.equal(completePublicProcedureCandidate('Apply only light pressure.','僅需重壓。'),false);
});
