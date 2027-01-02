import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {ordinaryAuthoredOwnerExceptionStage,ordinaryLocalExceptionKind,isRetainedPhysicalStage} from '../src/ordinary-source-stage-diagnostic.mjs';
import {ordinaryVisualStageEvidence,appendOrdinaryVisualStageEvidence} from '../src/ordinary-visual-completion.mjs';
test('body placement diagnostic retains exact cache/painter route and closed owner exception without source data',()=>{
 const source=readFileSync(new URL('../src/pdf-preview-scope.mjs',import.meta.url),'utf8'),local=readFileSync(new URL('../src/pdf-local-multiline-preview.mjs',import.meta.url),'utf8');
 const routes=['ordinary-cache-background-current','ordinary-cache-foreground-current','ordinary-cache-foreground-deferred-source-held','ordinary-source-painter-dispatch','ordinary-source-painter-returned'];
 for(const stage of routes){assert.ok(source.includes("publishStage('"+stage+"')"));assert.equal(ordinaryVisualStageEvidence({stage},4)?.stage,stage);}
 assert.ok(local.includes('ordinaryAuthoredOwnerExceptionStage(sourceOrdinal,ordinaryLocalExceptionKind(error),lastCheckpoint)'));
 assert.equal(ordinaryLocalExceptionKind(new TypeError('private message')),'type-error');
 const s=ordinaryAuthoredOwnerExceptionStage(7,'type-error','shared-show-slice-current');assert.equal(s,'local-authored-owner-7-exception-type-error-after-shared-show-slice-current-held');assert.ok(isRetainedPhysicalStage(s));
 assert.equal(ordinaryVisualStageEvidence({stage:s,message:'private'},5)?.stage,s);
 assert.equal(ordinaryAuthoredOwnerExceptionStage(7,'private error','source-lines-current'),null);assert.equal(ordinaryAuthoredOwnerExceptionStage(7,'type-error','private text'),null);
 const history=[];for(const stage of [...routes,s])appendOrdinaryVisualStageEvidence(history,ordinaryVisualStageEvidence({stage},5));
 for(let i=0;i<60;i++)appendOrdinaryVisualStageEvidence(history,ordinaryVisualStageEvidence({stage:'ordinary-owner-'+i+'-attempted'},i));
 for(const stage of [...routes,s])assert.ok(history.some(r=>r.stage===stage),stage);
});
