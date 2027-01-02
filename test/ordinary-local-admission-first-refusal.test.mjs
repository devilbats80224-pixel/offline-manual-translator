import test from 'node:test';import assert from 'node:assert/strict';
import * as local from '../src/pdf-local-multiline-preview.mjs';
import {ordinaryAuthoredOwnerRefusalStage,isRetainedPhysicalStage} from '../src/ordinary-source-stage-diagnostic.mjs';
import {ordinaryVisualStageEvidence} from '../src/ordinary-visual-completion.mjs';
const input=()=>({unit:{orig:'Inspect cover.',tr:'檢查外蓋。',boxes:[{text:'Inspect cover.',x:20,y:40,w:100,h:12}]},committedTarget:'檢查外蓋。',source:new Uint8Array([1]),page:{rotate:0},edition:'a'.repeat(64),current:()=>true,context:{maintenanceContext:true}});
test('ordinary current source admission diagnoses first exact source/geometry/reading refusal without changing admission',()=>{
 const check=local.ordinaryLocalAdmissionRefusal??(()=>undefined);assert.equal(check(input()),null);
 const cases=[['admission-source-current',x=>x.current=()=>false],['admission-source-rotation',x=>x.page.rotate=90],['admission-source-input',x=>x.source=null],['admission-source-edition',x=>x.edition='old'],['admission-reading-shape',x=>x.committedTarget=x.unit.orig],['admission-source-boxes',x=>x.unit.boxes=[]],['admission-source-overlay',x=>x.unit.boxes[0].noOverlay=true],['admission-source-box-geometry',x=>x.unit.boxes[0].h=0],['admission-source-box-identity',x=>x.unit.boxes[0].text='Other'],['admission-reading-numeric',x=>{x.unit.orig='Inspect 25 nm.';x.unit.boxes[0].text=x.unit.orig;x.committedTarget='檢查 26 nm。';}]];
 for(const [reason,change] of cases){const x=input();change(x);assert.equal(check(x),reason);const stage=ordinaryAuthoredOwnerRefusalStage(7,reason);assert.equal(stage,'local-authored-owner-7-'+reason+'-held');assert.ok(isRetainedPhysicalStage(stage));assert.equal(ordinaryVisualStageEvidence({stage},5)?.stage,stage);}
 for(const reason of ['native-owners','operator-current','logical-source','paint-mode']){const s='retained-physical-source-transcript-'+reason+'-held';assert.ok(isRetainedPhysicalStage(s));assert.equal(ordinaryVisualStageEvidence({stage:s},9)?.stage,s);}
});

test('retained selected source delta exposes final exact refusal after cross-renderer retry, with no source/pixel authority',async()=>{
 const {ordinaryPhysicalFirstRefusalStage}=await import('../src/ordinary-source-stage-diagnostic.mjs'),{createRetainedOwnerDeltaRefusals}=await import('../src/ordinary-exact-recovered-visual.mjs');
 const record=createRetainedOwnerDeltaRefusals?.();assert.ok(record);
 for(const reason of ['protected-native','protected-raster','protected-link','protected-vector','protected-caller','protected-unclassified','protected-source-opacity','protected-source-host','protected-source-mixed-ink','protected-source-shared-owner','protected-source-backing','protected-source-ink','protected-source-fringe','protected-source-no-delta']){const stage=ordinaryPhysicalFirstRefusalStage(18,reason);assert.ok(isRetainedPhysicalStage(stage));assert.equal(ordinaryVisualStageEvidence({stage},5)?.stage,stage);}
 record.refuse(0,'protected-native');record.refuse(0,'protected-source-host');assert.ok(record.invalid.has(0));assert.equal(record.reason(0),'protected-native');assert.equal(record.reason(1),'protected-source-no-delta');record.reset();assert.equal(record.invalid.size,0);record.refuse(0,'protected-source-backing');assert.equal(record.reason(0),'protected-source-backing','actual cross-renderer retry supplies final reason, not obsolete first attempt');
});
