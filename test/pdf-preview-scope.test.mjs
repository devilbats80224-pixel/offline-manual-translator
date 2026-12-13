import test from 'node:test';
import assert from 'node:assert/strict';
import {pdfPreviewSections, getPdfPreviewOutput} from '../src/pdf-preview-scope.mjs';

test('first and last pages only re-layout the chosen section; download still has all pages',()=>{
 const sections=[{p:1},{p:2},{p:3}];
 assert.deepEqual(pdfPreviewSections(sections,1),[sections[0]]);
 assert.deepEqual(pdfPreviewSections(sections,3),[sections[2]]);
 assert.deepEqual(pdfPreviewSections(sections,null),sections);
 assert.throws(()=>pdfPreviewSections(sections,6),RangeError);
});
test('same rendered page reuses a pending result without warming all pages; updates invalidate safely',async()=>{
 const requests=[];
 const source={export:async (images,repairs,p)=>{requests.push(p);return {p};}};
 const j={doc:source,sections:[{p:1},{p:2}],imageSections:[],repairs:[]};
 assert.deepEqual(await Promise.all([getPdfPreviewOutput(j,1),getPdfPreviewOutput(j,1),getPdfPreviewOutput(j,2)]),[{p:1},{p:1},{p:2}]);
 assert.deepEqual(await getPdfPreviewOutput(j,1),{p:1});
 assert.deepEqual(requests,[1,2]);
 j.repairs=[{page:1}];await getPdfPreviewOutput(j,1);
 assert.deepEqual(requests,[1,2,1]);
});
