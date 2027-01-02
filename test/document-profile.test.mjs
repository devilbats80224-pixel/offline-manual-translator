import test from 'node:test';
import assert from 'node:assert/strict';
import {detectDocumentProfile} from '../src/document-profile.mjs';
const doc=(...lines)=>[{units:lines.map(text=>({text}))}];
test('requires independent terminology signals rather than a name or ambiguous word',()=>{
 assert.equal(detectDocumentProfile(doc('ASML is one brand. Target and track.')),'fab');
 assert.equal(detectDocumentProfile(doc('Wafer alignment, reticle alignment, overlay measurement.')),'litho');
 assert.equal(detectDocumentProfile(doc('Some wafer alignment, but the Endura degas heater and PVD chamber with sputter target.')),'fab');
});

test('known equipment and module titles give a process hint, but conflicts never decide the whole manual',()=>{
 const record=(...lines)=>[{units:lines.map(text=>({text}))}];
 assert.equal(detectDocumentProfile(record('Karl Suss MA6 Mask Aligner')),'litho');
 assert.equal(detectDocumentProfile(record('AMAT Endura PVD Degas Chamber')),'fab');
 assert.equal(detectDocumentProfile(record('Tencor P-7 Stylus Profilometer SOP')),'litho');
 assert.equal(detectDocumentProfile(record('AMAT Endura PVD Degas Chamber','Karl Suss MA6 Mask Aligner')),'fab');
 assert.equal(detectDocumentProfile(record('AMAT / SUSS / KLA equipment experience','MA6, Endura, Tencor')),'fab');
 assert.equal(detectDocumentProfile(record('Advantages of the ASML brand','Glossary note: the MA6 mask aligner is only an example.')),'fab');
});

test('document profile considers later title and terminology evidence across the entire parsed source',()=>{
 const page=(...lines)=>({units:lines.map(text=>({text}))});
 const neutral=()=>page('Ordinary text.');
 assert.equal(detectDocumentProfile([neutral(),neutral(),neutral(),page('Karl Suss MA6 Mask Aligner')]),'litho');
 assert.equal(detectDocumentProfile([page('AMAT Endura PVD Degas Chamber',...Array(34).fill('Ordinary text.'),'Karl Suss MA6 Mask Aligner')]),'fab');
 assert.equal(detectDocumentProfile([...Array.from({length:80},neutral),page('Wafer alignment, overlay measurement.')]),'litho');
 assert.equal(detectDocumentProfile([page(...Array(120).fill('Ordinary text.'),'Wafer alignment, overlay measurement.')]),'litho');
 assert.equal(detectDocumentProfile([page('x'.repeat(250001)+' Wafer alignment, overlay measurement.')]),'litho');
});

// Actual R18 automatic-context owner classification on an independently
// verified named source family. Broad lexical profile is not family memory
// authority, so a new P-series model remains unscoped.
test('typed profilometer title selects a coherent source profile without borrowing another model memory',async()=>{
 const {detectAutomaticMemoryScope}=await import('../src/automatic-translation-memory.mjs');
 const title='KLA Tencor P15 Step Profilometer',source=doc(title,'Inspection procedure for the lid:');
 assert.equal(detectDocumentProfile(source),'litho');
 assert.equal(detectAutomaticMemoryScope(source),'litho:kla-tencor-p15');
 const reopened=structuredClone(source);assert.equal(detectDocumentProfile(reopened),detectDocumentProfile(source));assert.equal(detectAutomaticMemoryScope(reopened),detectAutomaticMemoryScope(source));
 const unknown=doc('KLA Tencor P159A Step Profilometer','Inspection procedure for the lid:');
 assert.equal(detectDocumentProfile(unknown),'litho');assert.equal(detectAutomaticMemoryScope(unknown),null);
 assert.equal(detectDocumentProfile(doc('See the KLA Tencor P15 Step Profilometer for the result.')),'fab');
 assert.equal(detectDocumentProfile(doc('KLA Tencor P15')),'fab');
 assert.equal(detectDocumentProfile(doc(title,'AMAT Endura PVD Degas Chamber')),'fab');
});
