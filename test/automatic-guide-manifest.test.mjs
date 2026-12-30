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
