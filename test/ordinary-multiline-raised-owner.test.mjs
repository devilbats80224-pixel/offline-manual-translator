import test from 'node:test';
import assert from 'node:assert/strict';
import * as ordinary from '../src/ordinary-rendered-page-preview.mjs';
import {matchBoundedNativeLineShows} from '../src/native-recovered-line-matching.mjs';

// Actual authored ® geometry from a previously retained native source (text
// synthetic). The first line has an aggregate line height; raw base and raised
// glyph independently prove the exact original SHOW. A second row belongs to
// the same paragraph: singleNativeLine is false, not an ownership failure.
const box={text:'ABCD® EF',x:228.36015,y:428.219976,w:126.5341139999999,h:13.5};
const scope=[228.36015,425.24997071999996,354.8942639999999,440.09999712],view=[0,0,612,792];
const raw=[{str:'ABCD',transform:[10.02,0,0,10.02,228.36015,428.219976],width:77.33984999999998,height:10.02},{str:'® ',transform:[7.98,0,0,7.98,305.7,433.74],width:11.524074000000024,height:7.98},{str:'EF',transform:[10.02,0,0,10.02,317.22407400000003,428.22],width:37.670189999999884,height:10.02}];
const rows=[{i:392,text:'ABCD',bounds:[228.36014508247376,426.01558502349855,305.74561061782833,437.0375855270386],eligible:true},{i:396,text:'®',bounds:[305.70001220703125,431.98439023017886,313.68001222610474,440.7623902511597],eligible:true},{i:400,text:' EF ',bounds:[317.22406683769225,426.0156011199951,354.89425855865477,437.0376011199951],eligible:true}];
const input={rows,scope,line:box,raw,indices:[0,1,2],view};
test('ordinary whole-SHOW source resolves independently owned raised glyph without cohort/single-line restriction',()=>{
 assert.deepEqual(matchBoundedNativeLineShows(rows,scope,box.text,{microIdentity:true}),[]);
 const next=ordinary.resolveOrdinaryWholeShowLine??(()=>null),found=next(input);assert.ok(found);assert.deepEqual(found.matches,[[0,1,2]]);assert.equal(found.scope[3],440.7624);assert.equal(found.fi,false);
 const strict=next({...input,scope:found.scope});assert.ok(strict);assert.deepEqual(strict.matches,found.matches);
});
test('ordinary raised retry rejects a foreign, damaged, duplicate or out-of-page SHOW',()=>{
 const next=ordinary.resolveOrdinaryWholeShowLine??(()=>null);assert.ok(next(input));
 assert.equal(next({...input,raw:[...raw,{...raw[1]}]}),null);assert.equal(next({...input,indices:[0,2]}),null);assert.equal(next({...input,rows:[...rows,...rows]}),null);
 assert.equal(next({...input,view:[0,0,612,440.1]}),null);
 const altered=rows.map((r,i)=>i===1?{...r,text:'™'}:r);assert.equal(next({...input,rows:altered}),null);
});
