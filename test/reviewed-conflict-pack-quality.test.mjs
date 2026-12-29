import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {screenReading,ordinaryStoredQualityNeedsCheck,revalidateOrdinaryStoredDraft,captureDocumentSourceContext,captureImageCoverageContext} from '../src/upload-coverage.mjs';
import {renderText,parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {readApprovedDomainRelation,refreshApprovedDomainReading} from '../src/approved-domain-relations.mjs';

test('conflict pack disjoint recovery time stays unit-correct after original pack authority is revoked',async()=>{
 const fixture=await readFile(new URL('./reviewed-pack-browser.mjs',import.meta.url),'utf8');
 const literal=name=>fixture.match(new RegExp(`const ${name}='([^']+)';`))?.[1];
 const source='Recovery Time: 135 hours.',old='測試用藍色標籤 135',target='恢復時間：135 小時。',ordinary='機台恢復時間：135 小時';
 assert.equal(literal('conflictRecoverySource'),source);assert.equal(literal('conflictRecoveryTarget'),target);assert.equal(literal('conflictRecoveryOrdinary'),ordinary);
 const context={maintenance:false};
 assert.deepEqual(screenReading(source,old,context),{state:'quality-screen',issues:['printed-numeric-order-screen']});
 assert.equal(ordinaryStoredQualityNeedsCheck(source,old,context),true);
 const unit={text:source,orig:source,boxes:[{x:24,y:210,w:160,h:14}]},doc={fileDigest:'a'.repeat(64),renderComparison(){},sections:[{p:1,units:[unit]}]};
 const revision=['verified current terms'],whole=captureDocumentSourceContext(doc),proof={token:captureImageCoverageContext(doc,1,revision,whole),doc,page:1,ordinal:0,revision:()=>revision};
 let repairCalls=0;const args={source,target:old,context,proof,current:()=>true,approved:false,accept:()=>true,repair:()=>{repairCalls++;throw Error('short field must not invoke repair');}};
 const held=await revalidateOrdinaryStoredDraft(args);assert.equal(held.untranslated,true);assert.equal(held.text,source);
 assert.equal(ordinaryStoredQualityNeedsCheck(source,target,context),false);assert.equal(await revalidateOrdinaryStoredDraft({...args,target}),null);assert.equal(repairCalls,0);
 const sourceContext={nativePageLines:[source],nativeDocumentLines:['HT99123 360 Grit Diamond ScrubPAD','HT99123 800 Grit Diamond ScrubPAD',source,'Blue label 135','Blue label 135','Blue label 135'],maintenanceContext:false};
 assert.equal(readApprovedDomainRelation(source,sourceContext.nativePageLines,sourceContext),null);
 assert.equal(refreshApprovedDomainReading(source,target,sourceContext.nativePageLines,sourceContext),target);
 let providerCalls=0;const draft=await renderText(source,parseGlossary(defaultTerms('fab')),()=>{providerCalls++;throw Error('deterministic ordinary field must not invoke provider');},sourceContext);assert.equal(providerCalls,0);
 assert.equal(draft.text,ordinary);assert.notEqual(draft.text,target);assert.equal(screenReading(source,draft.text,context).state,'reading-screen-clear');
});
