import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import reviewed from '../src/reviewed-complete-native-source-groups.json' with {type:'json'};
import {prepareReviewedCrossPageSourcePage,readReviewedCrossPageSourceGroup} from '../src/public-reconstructed-body-reading.mjs';
import {compatibleReviewedParagraphTerms} from '../src/source-semantic-group.mjs';
import {parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {detectAutomaticMemoryScopeForDocument} from '../src/automatic-translation-memory.mjs';
import {deriveConsumableTerms,catalogConflict} from '../src/document-consumables.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {verifiedPublicSource} from '../src/verified-public-query.mjs';
import {resolveScopedLexicalTerms,scopedLexicalConflict} from '../src/scoped-lexical-resolution.mjs';
import {reviewedMemoryOverridePresent} from '../src/reviewed-memory-revalidation.mjs';
import {findScopedCorrection,fileCorrectionScope} from '../src/translation-memory.mjs';
import {readPublicPrimaryBodyReading} from '../src/public-technical-phrases.mjs';
import {translationIssues as regionIssues} from '../src/translation-quality.mjs';
import {guardDomainSenseDraft} from '../src/domain-candidate-admission.mjs';
const H=s=>createHash('sha256').update(s).digest('hex');
export async function verifyReviewedCrossPageSource({source,doc,rawPages}){
 const pins=reviewed.crossPageGroups.filter(g=>g.edition===doc.fileDigest);
 if(!pins.length)return {groups:0,negatives:0};
 const layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8'),app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 assert.ok(layout.includes('const token=await prepareReviewedCrossPageSourcePage({source:new Uint8Array(documentBuffer),edition,pageCount:pd.numPages,raw,section,sections})'));
 const start=layout.indexOf('publicCrossPageReviewedReadingAt(p){'),end=layout.indexOf('},graphicInventoryAt(p)',start);
 assert.ok(start>0&&end>start);
 const map=new Map(),sections=doc.sections;
 const method=new Function('reviewedCrossPageProofs','sections','readReviewedCrossPageSourceGroup','return ({'+layout.slice(start,end+1)+'}).publicCrossPageReviewedReadingAt;')(map,sections,readReviewedCrossPageSourceGroup);
 doc.publicCrossPageReviewedReadingAt=method;
 const appStart=app.indexOf('function reviewedCrossPageSection('),appEnd=app.indexOf('function nativeParagraphCoverage(',appStart);
 assert.ok(appStart>0&&appEnd>appStart);assert.ok(app.includes('if(j){mountReviewedCrossPageCard(el,j,s);mountReviewedSingletonCard(el,j,s);}'));assert.ok(app.includes("$('results').append(card(saved,j));refreshReviewedCrossPageCards();"));assert.ok(app.includes("$('results').append(card(entry,j));refreshReviewedCrossPageCards();"));assert.ok(app.includes('...body.map(s=>reviewedCrossPageSection(j,s))'));assert.ok(app.includes("$('terms').addEventListener('input',invalidateReviewedCrossPageCards)")&&app.includes('updateAssociationBatchTerminal(current);refreshReviewedCrossPageCards();void saveManualGlossary();'));assert.ok(app.includes('corrections=items;localCache.clear();refreshReviewedCrossPageCards();')&&app.includes('memoryOption.write();invalidateReviewedCrossPageCards();')&&app.includes('sessionContextualEntries=Object.freeze(entries);if(j===current)refreshReviewedCrossPageCards();'));
 const profile=detectDocumentProfile(sections),scope=detectAutomaticMemoryScopeForDocument(doc,profile),exactScope=fileCorrectionScope(profile,doc.fileDigest);
 const catalogue=applyCatalogFacts(deriveConsumableTerms(sections),sections,[]),defaults=parseGlossary(defaultTerms(profile)),resolved=resolveScopedLexicalTerms({defaults,current:defaults,catalogue,reviewed:reviewedCorpusTerms(sections,doc.fileDigest),reviewedAuthoritative:!!verifiedPublicSource(doc.fileDigest)});
 let negatives=0;
 for(const g of pins){
  assert.equal(g.profile,profile);assert.equal(g.scope,scope);
  for(const side of [g.left,g.right]){
   const section=sections[side.page-1],raw=rawPages.get(side.page),token=await prepareReviewedCrossPageSourcePage({source,edition:g.edition,pageCount:g.pageCount,raw,section,sections});
   assert.ok(token);map.set(side.page,{edition:g.edition,section,token});
  }
  const proof=method.call(doc,g.left.page);assert.ok(proof?.current());assert.equal(H(proof.source),g.sourceSHA);assert.equal(H(proof.target),g.targetSHA);assert.deepEqual(proof.members,[{page:g.left.page,index:g.left.index},{page:g.right.page,index:g.right.index}]);
  assert.equal(method.call(doc,g.right.page),null);
  for(const fullSopOffline of [false,true]){
   // Real original rows and sealed native proof, controlled committed
   // untranslated results; ordinary/SOP differ only in current owner source.
   const corrections=[],session=[],memoryOption={checkbox:{checked:true}},activeStart=app.indexOf('const activePrivateEntriesFor='),activeEnd=app.indexOf('\nconst privateEntriesFor=',activeStart);
   const activePrivateEntriesFor=new Function('fullSopOffline','memoryOption','corrections',app.slice(activeStart,activeEnd)+';return activePrivateEntriesFor;')(fullSopOffline,memoryOption,corrections);
   let revision=0,terms=resolved.terms,selectedProfile=profile;
   const rows=[g.left,g.right].map(side=>{const s=sections[side.page-1];return {label:s.label,lines:s.units.map(u=>u.text),result:s.units.map(u=>u.text),unresolved:s.units.map(()=>true)};});
   const job={doc,sections:rows,profile,automaticScope:scope,sessionContextualEntries:session,docConsumables:catalogue};
   const domNode=()=>({hidden:false,isConnected:true,dataset:{},children:[],replaceChildren(...nodes){this.children=nodes;},append(...nodes){this.children.push(...nodes);}});
   const document={createElement:domNode},visibleReviewedCrossPageCards=new Map();
   const bindings={document,visibleReviewedCrossPageCards,current:job,memoryPending:false,coverageRevision:()=>[revision],termsFor:()=>terms,scopeFor:()=>selectedProfile,memoryScopeFor:()=>exactScope,fileCorrectionScope,activePrivateEntriesFor,corrections,readPublicPrimaryBodyReading,regionIssues,reviewedMemoryOverridePresent,findScopedCorrection,guardDomainSenseDraft,compatibleReviewedParagraphTerms,sourceConflictFor:s=>catalogConflict(s,catalogue)??scopedLexicalConflict(s,resolved)};
   const run=new Function(...Object.keys(bindings),app.slice(appStart,appEnd)+ 'return {reviewedCrossPageSection,mountReviewedCrossPageCard,refreshReviewedCrossPageCards,invalidateReviewedCrossPageCards};')(...Object.values(bindings));
   const api=run,reading=api.reviewedCrossPageSection;
   const before=JSON.stringify(rows),read=reading(job,rows[0]);assert.ok(read?.current());assert.equal(H(read.section.result[0]),g.targetSHA);assert.equal(JSON.stringify(rows),before);assert.equal(reading(job,rows[1]),null);negatives++;
   job.sections=[rows[0]];assert.equal(reading(job,rows[0]),null);assert.equal(read.current(),false);job.sections=rows;assert.equal(read.current(),false);negatives++;
   const correction={scope:exactScope,source:sections[g.right.page-1].units[g.right.index].text,translation:'核對中的更正'};
   (fullSopOffline?session:corrections).push(correction);assert.equal(reading(job,rows[0]),null);(fullSopOffline?session:corrections).pop();negatives++;
   const edited=reading(job,rows[0]);assert.ok(edited?.current());rows[1].result[g.right.index]='修改';assert.equal(edited.current(),false);rows[1].result[g.right.index]=rows[1].lines[g.right.index];assert.equal(edited.current(),false);negatives++;
   selectedProfile='fab';assert.equal(reading(job,rows[0]),null);selectedProfile=profile;negatives++;
   const changedTerms=new Map(terms);changedTerms.set('reticle','不同術語');changedTerms.set('metrology','不同術語');terms=changedTerms;assert.equal(reading(job,rows[0]),null);terms=resolved.terms;negatives++;
   const revisionRead=reading(job,rows[0]);assert.ok(revisionRead?.current());revision++;assert.equal(revisionRead.current(),false);negatives++;
   // Actual visible slot remains empty until the adjacent body commits.
   job.sections=[rows[0]];const parent=domNode();api.mountReviewedCrossPageCard(parent,job,rows[0]);const slot=parent.children[0];assert.ok(slot?.hidden);assert.equal(slot.children.length,0);
   job.sections=rows;api.refreshReviewedCrossPageCards();assert.equal(slot.hidden,false);assert.equal(H(slot.children[1].textContent),g.targetSHA);
   const events={},profileControl={get value(){return selectedProfile;},set value(v){selectedProfile=v;},addEventListener:(k,f)=>events['profile:'+k]=f},termsControl={value:defaultTerms(profile),addEventListener:(k,f)=>events['terms:'+k]=f};
   const otherControls={addEventListener(){}},eventStart=app.indexOf("$('profile').addEventListener('change',"),eventEnd=app.indexOf('let engineBoot=',eventStart);assert.ok(eventStart>0&&eventEnd>eventStart);
   new Function('$','lastPreset','defaultTerms','confirm','updateAssociationBatchTerminal','current','saveManualGlossary','refreshReviewedCrossPageCards','invalidateReviewedCrossPageCards',app.slice(eventStart,eventEnd))(id=>id==='profile'?profileControl:id==='terms'?termsControl:otherControls,profile,defaultTerms,()=>true,()=>{},job,()=>{},api.refreshReviewedCrossPageCards,api.invalidateReviewedCrossPageCards);
   profileControl.value='fab';events['profile:change']();assert.equal(slot.hidden,true);assert.equal(slot.children.length,0);assert.equal(slot.dataset.reviewedCrossPageReading,undefined);profileControl.value=profile;events['profile:change']();assert.equal(slot.hidden,false);
   (fullSopOffline?session:corrections).push(correction);api.refreshReviewedCrossPageCards();assert.equal(slot.hidden,true);assert.equal(slot.children.length,0);(fullSopOffline?session:corrections).pop();api.refreshReviewedCrossPageCards();assert.equal(slot.hidden,false);
   terms=changedTerms;events['terms:input']();assert.equal(slot.hidden,true);assert.equal(slot.children.length,0);events['terms:change']();assert.equal(slot.hidden,true);terms=resolved.terms;events['terms:change']();assert.equal(slot.hidden,false);
   // Extract the actual late term retry commit, and observe its local
   // visible slot before any following awaited retry or final redraw.
   const retryStart=app.indexOf('async function retrySettledEvidence('),commitStart=app.indexOf('commit:(item,result)=>{',retryStart),commitEnd=app.indexOf('\n    },',commitStart);
   assert.ok(retryStart>0&&commitStart>retryStart&&commitEnd>commitStart);
   const item={section:0,unit:g.left.index,source:rows[0].lines[g.left.index]},target={put(){}},binding={page:sections[g.left.page-1],target},retrySources=new Map([[item,binding]]);
   const commitBindings={retrySources,currentRetrySource:()=>binding,sourceConflictFor:()=>false,after:new Map(),terms,job,current:job,refreshReviewedCrossPageCards:api.refreshReviewedCrossPageCards,changedPages:new Set()};
   const commit=new Function(...Object.keys(commitBindings),'return '+app.slice(commitStart+'commit:'.length,commitEnd+6))(...Object.values(commitBindings));
   // Use an independent body array: the prior left slot must lose custody
   // when the actual commit replaces it, not only after the final redraw.
   job.sections=rows.slice();assert.equal(commit(item,{text:'更新譯文'}),true);assert.notEqual(job.sections[0],rows[0]);assert.equal(slot.hidden,true);assert.equal(slot.children.length,0);assert.equal(slot.dataset.reviewedCrossPageReading,undefined);negatives++;
   job.sections=rows;
   slot.isConnected=false;api.refreshReviewedCrossPageCards();assert.equal(visibleReviewedCrossPageCards.size,0);assert.equal(slot.children.length,0);negatives+=4;

  }
 }
 return {groups:pins.length,negatives};
}
