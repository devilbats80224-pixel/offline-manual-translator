import test from 'node:test';
import assert from 'node:assert/strict';
import {detectDocumentProfile} from '../src/document-profile.mjs';
const doc=(...lines)=>[{units:lines.map(text=>({text}))}];
test('requires independent terminology signals rather than a name or ambiguous word',()=>{
 assert.equal(detectDocumentProfile(doc('ASML is one brand. Target and track.')),'fab');
 assert.equal(detectDocumentProfile(doc('Wafer alignment, reticle alignment, overlay measurement.')),'litho');
 assert.equal(detectDocumentProfile(doc('Some wafer alignment, but the Endura degas heater and PVD chamber with sputter target.')),'fab');
});
