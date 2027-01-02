import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {automaticGuideControls,automaticGuideNames,validateCurrentUtilityManifest} from '../scripts/current-utility-guide-manifest.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const actual=await readFile(new URL('../illustrated-sop/current-ui-capture.json',import.meta.url),'utf8');
function fixture(){
 // Synthetic validator fixture only. It does not replace the real receipt,
 // regenerate photos, or claim screenshot accuracy.
 const x=JSON.parse(actual);x.schema='translator-current-utility-guide-manifest-v4';
 x.capture.schema='translator-current-utility-guide-actual-v4';delete x.nativePicker;delete x.manualCurrentAnnotations;
 for(const q of x.capture.actual)Object.assign(q,{localScopedReviewRecycled:true,localScopedReviewRestored:true,automaticDefaultsFixed:true,portableBackupRoundtrip:true,portableCorruptRefused:true,backupExcludesOriginal:true,threeEqualTabs:true});
 for(const mode of ['desktop','mobile']){const base=x.capture.captures.find(r=>r.scene==='relation-local'&&r.mode===mode);x.capture.captures.push({...base,name:'current-recycle-'+mode+'.png',scene:'recycle',geometry:automaticGuideControls.recycle.map((id,i)=>({id,x:20,y:20+i*60,width:120,height:45,actualHit:true}))});}
 for(const r of x.capture.captures)if(['entry','settings','storage'].includes(r.scene))r.geometry=automaticGuideControls[r.scene].map((id,i)=>({id,x:20,y:20+i*60,width:120,height:45,actualHit:true}));
 return x;
}
function check(x){x.provenance.receiptSHA=H(JSON.stringify(x.capture,null,2)+'\n');return validateCurrentUtilityManifest(x);}
test('automatic guide receipt requires real backup roundtrip, old-off defaults, corrupt rejection, and visible portable controls',()=>{
 assert.equal(check(fixture()).size,automaticGuideNames.length);
 for(const mutate of [
  x=>x.capture.actual[0].portableBackupRoundtrip=false,
  x=>x.capture.actual[1].automaticDefaultsFixed=false,
  x=>x.capture.actual[0].portableCorruptRefused=false,
  x=>x.capture.actual[1].backupExcludesOriginal=false,
  x=>x.capture.actual[0].threeEqualTabs=false,
  x=>x.capture.captures.find(r=>r.scene==='settings').geometry[0].id='#auto-start',
  x=>x.capture.captures.find(r=>r.scene==='settings').geometry[1].actualHit=false,
  x=>x.capture.schema='translator-current-utility-guide-actual-v3'
 ]){
  const x=fixture();mutate(x);assert.throws(()=>check(x),/Current utility guide receipt/);
 }
});

test('new guide capture observes real automatic upload, not the retired historical screenshots controls',async()=>{
 const current=await readFile(new URL('./actual-minimal-guide-capture.mjs',import.meta.url),'utf8'),synthetic=await readFile(new URL('./illustrated-sop-capture.mjs',import.meta.url),'utf8');
 for(const code of [current,synthetic]){
  assert.match(code,/assertCurrentFixedUploadWorkflow\(page,'ordinary'\)/u);
  assert.doesNotMatch(code,/locator\('#(?:page-step|auto-start|public-auto|saved-results-enabled)'\)\.(?:evaluate|check|click)|setTestWorkflowState\(/u);
 }
 assert.match(synthetic,/locator\('#file'\)\.setInputFiles[\s\S]*?locator\('#count'\)/u);
 assert.match(synthetic,/storage-category\]\[value=history\]/u);
 assert.match(synthetic,/translator-illustrated-synthetic-current-workflow-v2/u);
});

test('current local observed-draft package acceptance reads immutable defaults before genuine upload',async()=>{
 const code=await readFile(new URL('./local-observed-draft-package-browser.mjs',import.meta.url),'utf8');
 assert.match(code,/await assertCurrentFixedUploadWorkflow\(page,'ordinary'\);[\s\S]*?locator\('#file'\)\.setInputFiles/u);
 assert.doesNotMatch(code,/document\.getElementById\(id\)\?\.checked===true/u);
 assert.match(code,/actualFreshBody:/u);assert.match(code,/browserRestartRetains:/u);
});
