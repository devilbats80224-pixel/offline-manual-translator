import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readMaintenanceRationale} from '../src/maintenance-headings.mjs';

test('a maintenance purpose preserves elimination rather than recommending the reagent',()=>{
 const source='To effectively perform preventive maintenance on the AMAT Endura® CVD/PVD Lid in a timely manner, while improving particle performance and eliminating the use of H2O2.';
 const text=readMaintenanceRationale(source);
 assert.match(text,/不再使用過氧化氫（H2O2）/u);
 assert.match(text,/改善微粒表現/u);
 assert.match(text,/AMAT Endura® CVD\/PVD/u);
});

test('generic or positive reagent language is not guessed as elimination',()=>{
 const base='To effectively PM the AMAT Endura® CVD/PVD Lid in a timely manner, while ';
 for(const end of ['using H2O2','considering elimination of H2O2','eliminating the use of an unspecified chemical','eliminating the use of H2O2, and checking pressure'])assert.equal(readMaintenanceRationale(base+end),null);
});

test('verified Chinese retains a source formula with subscript digits',()=>{
 const source='To effectively PM the AMAT Endura® CVD/PVD Lid in a timely manner, while eliminating the use of H₂O₂ and reducing hazardous waste.';
 assert.match(readMaintenanceRationale(source),/不再使用過氧化氫（H₂O₂）、減少有害廢棄物/u);
});
