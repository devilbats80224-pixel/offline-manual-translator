import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

test('one synchronous six-member native BOM scope checks complete source at group boundaries rather than 36 repeated page scans',async()=>{
 // Execute the actual private reader implementations against the exact dual
 // three-member marker shape. These are synthetic private tokens, not new
 // source authority; the packed real fixture also exercises the actual reader.
 const src=await readFile(new URL('../src/public-technical-phrases.mjs',import.meta.url),'utf8');
 const extract=(start,end)=>{const a=src.indexOf(start),b=src.indexOf(end,a);assert.ok(a>=0&&b>a);return src.slice(a,b).replace(/^export /gmu,'');};
 const tokens=new WeakMap(),primaryMarks=new WeakMap(),token={},state={valid:true},units=Array.from({length:6},()=>({tr:null})),readings=units.map((_,i)=>Object.freeze({text:'測試'+i}));
 const calls={source:0,primary:0,overridden:0},reset=()=>{for(const k of Object.keys(calls))calls[k]=0;};
 const t={state,readings:new Map(units.map((u,i)=>[u,readings[i]])),groupsByUnit:new Map(),primaryUnits:new Set(units),ownerPins:new Map(),primaryCurrent:()=>{calls.primary++;return true;},overridden:u=>{calls.overridden++;return u.override===true;}};
 tokens.set(token,t);
 for(const first of [0,3]){const members=units.slice(first,first+3),group={token,members,readings:readings.slice(first,first+3)};for(const u of members){t.groupsByUnit.set(u,members);primaryMarks.set(u,group);}}
 const {readPublicPrimaryBodyReading:read,capturePublicPrimaryBodyReadingSet:capture}=new Function('tokens','primaryMarks','live',extract('export function publicTechnicalPhraseReading(','export function publicTechnicalPhraseForSource(')+extract('export function readPublicPrimaryBodyReading(','export function commitPublicPrimaryBodyReadings(')+'return {readPublicPrimaryBodyReading,capturePublicPrimaryBodyReadingSet};')(tokens,primaryMarks,s=>{calls.source++;return s.valid;});
 const entries=units.map((unit,i)=>({unit,reading:readings[i]}));
 reset();assert.deepEqual(units.map(read),readings);assert.deepEqual(calls,{source:36,primary:18,overridden:54});
 const lease=capture(entries);assert.ok(lease);
 reset();assert.ok(lease.current());assert.deepEqual(calls,{source:3,primary:3,overridden:6});
 state.valid=false;assert.equal(lease.current(),false);state.valid=true;assert.equal(lease.current(),false);
 // Independent fresh receipt can read current unchanged actual markers;
 // the old observed-invalid lease cannot be revived by restoring input.
 const fresh=capture(entries);assert.ok(fresh);units[2].tr='foreign';assert.equal(fresh.current(),false);units[2].tr=null;assert.equal(fresh.current(),false);
 const overridden=capture(entries);assert.ok(overridden);units[5].override=true;assert.equal(overridden.current(),false);delete units[5].override;assert.equal(overridden.current(),false);
 const callbackMutation=capture(entries);assert.ok(callbackMutation);const normalOverride=t.overridden;
 t.overridden=u=>{if(u===units[0])state.valid=false;if(u===units[3])state.valid=true;return false;};
 assert.equal(callbackMutation.current(),false,'an observed source mutation between distinct groups cannot be hidden by restoring it in a later callback');
 state.valid=true;t.overridden=normalOverride;assert.equal(callbackMutation.current(),false);
 assert.equal(capture([{unit:units[0],reading:readings[1]}]),null);assert.equal(capture([entries[0],entries[0]]),null);
 const remapped=capture(entries);assert.ok(remapped);const old=primaryMarks.get(units[0]);primaryMarks.delete(units[0]);assert.equal(remapped.current(),false);primaryMarks.set(units[0],old);assert.equal(remapped.current(),false);
 // Owner-specific contextual pins keep their original stricter callbacks,
 // including a denial on a companion not directly requested by the caller.
 let pinCurrent=true,pinCalls=0;t.ownerPins.set(units[2],()=>{pinCalls++;return pinCurrent;});
 const pinned=capture([entries[0]]);assert.ok(pinned);assert.ok(pinCalls>=2);pinCurrent=false;assert.equal(pinned.current(),false);pinCurrent=true;assert.equal(pinned.current(),false);
});
