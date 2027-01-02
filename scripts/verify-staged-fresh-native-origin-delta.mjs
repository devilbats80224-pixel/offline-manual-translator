import {registerHooks} from 'node:module';
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const [root,stage]=process.argv.slice(2),H=x=>createHash('sha256').update(x).digest('hex');
const files=new Set(['reviewed-accepted-page-associations.json','positive-approved-semantic-reference-index.json','approved-native-group-source-extent.json','approved-native-compact-group-source-extent.json','current-reviewed-technical-native-coverage.json']);
registerHooks({resolve(specifier,context,next){const base=path.basename(specifier);if(files.has(base)&&context.parentURL?.startsWith(pathToFileURL(root+'/src/').href))return {url:pathToFileURL(stage+'/'+base).href,shortCircuit:true};return next(specifier,context);}});
const imp=n=>import(pathToFileURL(root+'/src/'+n+'.mjs'));
const a=await imp('reviewed-accepted-page-associations'), {createTrainedMozillaProductSelection}=await imp('trained-mozilla-action-selection');
const index=JSON.parse(fs.readFileSync(stage+'/mozilla-native-index-r15-draft.json')),delta=JSON.parse(fs.readFileSync(stage+'/staged-current-fresh-native-origin-delta.json')),cases=JSON.parse(fs.readFileSync(stage+'/private-native-source-action-cases.json')),selector=createTrainedMozillaProductSelection(index);
assert.equal(H(fs.readFileSync(stage+'/mozilla-native-index-r15-draft.json')),delta.nativeIndexSHA);
assert.equal(H(fs.readFileSync(stage+'/reviewed-accepted-page-associations.json')),delta.associationFileSHA);
assert.equal(H(fs.readFileSync(stage+'/positive-approved-semantic-reference-index.json')),delta.positiveIndexSHA);
assert.equal(cases.length,delta.newPairActions.length+delta.existingPairOriginExtensions.length);
let negative=0;
for(const c of cases){
 const {source,target,scope,native}=c,origin={edition:scope.edition,page:scope.page,kind:scope.role,source};
 assert.equal(H(source),c.sourceSHA);assert.equal(H(target),c.targetSHA);assert.equal(a.readAcceptedPageAssociation(origin)?.translation,target);
 assert.equal(a.readPositiveApprovedSense(source,origin)?.scope,'exact-source-origin');
 assert.equal(a.readTrainedNativeCanonicalOrigin({...c,...scope}),target);
 const got=await selector.decide(source,native,scope);assert.equal(got.status,'exact-approved-source');assert.equal(got.allowedMeaningCount,1);assert.equal(got.targetSHA,c.targetSHA);assert.deepEqual(got.targetTokenIds,c.expectedNativeTargetIds);assert.equal(got.mayUseUnconstrainedGenerator,false);
 // Explicit wrong original source identity/role/evidence/page is never a
 // scope for newly learned data. Existing old global known titles remain
 // known; no global sense changed by adding the same exact origin.
 for(const foreign of [{...scope,edition:'0'.repeat(64)},{...scope,page:9999},{...scope,role:scope.role==='body'?'body-group':'body'},{...scope,evidenceSHA:'0'.repeat(64)},...(c.sourceScopeRequired?[null]:[])]){
  const miss=await selector.decide(source,native,foreign);assert.equal(miss.status,'unresolved');assert.equal(miss.generatorCalls,0);assert.equal(miss.mayUseUnconstrainedGenerator,false);
  if(foreign)assert.equal(a.readTrainedNativeCanonicalOrigin({...c,...foreign}),null);negative++;
 }
 const changed=await selector.decide(source+'!',native,scope);assert.notEqual(changed.status,'exact-approved-source');negative++;
}
console.log(JSON.stringify({currentExactNativeActions:cases.length,scopeAndSourceNegatives:negative,modelGenerationRequired:false,actualNativeTokenizerCases:true,notPublished:true}));
