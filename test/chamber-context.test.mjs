import test from 'node:test';
import assert from 'node:assert/strict';
import {detectDocumentChamber,chamberContexts} from '../src/chamber-context.mjs';
const page=(...headingRows)=>({units:headingRows.map(text=>({text}))});
test('matches explicit Endura module headings and never guesses from brand, filenames or a mixed manual',()=>{
 const degas=page('AMAT ENDURA®* DEGAS CHAMBER PM PROCEDURE:');
 const preclean=page('Applied Materials Endura Preclean Chamber SOP');
 const d=detectDocumentChamber([degas],'fab'),p=detectDocumentChamber([preclean],'fab');
 assert.equal(d.scope,'fab:amat-endura-degas');
 assert.equal(p.scope,'fab:amat-endura-preclean');
 assert.match(d.role,/水分/u);
 assert.match(p.role,/氧化層/u);
 assert.equal(detectDocumentChamber([page('Next consider Endura Preclean Chamber documentation.')],'fab'),null);
 assert.equal(detectDocumentChamber([page('Endura PVD')],'fab'),null);
 assert.equal(detectDocumentChamber([degas],'litho'),null);
 assert.equal(detectDocumentChamber([page(...degas.units.concat(preclean.units).map(x=>x.text))],'fab'),null);
 assert.equal(detectDocumentChamber([degas,page('Contents'),page('Index'),preclean],'fab'),null);
 assert.equal(detectDocumentChamber([degas,page('AMAT Endura Buffer Chamber')],'fab'),null);
 assert.equal(chamberContexts.length,2);
});

test('a later conflicting chamber heading cannot inherit the first chamber scope',()=>{
 const page=(...lines)=>({units:lines.map(text=>({text}))});
 const degas='AMAT Endura Degas Chamber PM Procedure';
 assert.equal(detectDocumentChamber([page(degas,...Array(34).fill('Ordinary text.'),'AMAT Endura Preclean Chamber — service notes')],'fab'),null);
});
