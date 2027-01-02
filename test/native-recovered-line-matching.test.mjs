import test from 'node:test';
import assert from 'node:assert/strict';
import {matchRecoveredPhysicalLineShows as match,matchBoundedNativeLineShows as matchBounded} from '../src/native-recovered-line-matching.mjs';
const scope=[0,0,300,20];
const fixture=()=>{const rows=Array.from({length:23},(_,i)=>({text:i===22?'ABCD':i.toString(36).padStart(2,'0')+'X',eligible:true,bounds:[1,3,5,12]}));rows.splice(7,0,{text:' ',eligible:false,bounds:[1,1,2,2]});rows.splice(16,0,{text:' ',eligible:false,bounds:[1,1,2,2]});return rows;};
test('actual-shaped 23 selected nonblank shows span 25 transcript positions; exact source search never selects the two blanks',()=>{
 const rows=fixture(),source=rows.map(r=>r.text).join('').replace(/\s/gu,'');assert.equal(source.length,70);assert.equal(rows.length,25);
 const old=rows.slice(0,24).map(r=>r.text).join('').replace(/\s/gu,'');assert.notEqual(old,source);
 const found=match(rows,scope,source);assert.equal(found.length,1);assert.equal(found[0].length,23);assert.equal(found[0].at(-1),24);assert.equal(found[0].includes(7),false);assert.equal(found[0].includes(16),false);
 const withForeign=[...rows,{text:'foreign',eligible:true,bounds:[1,3,5,12]}];assert.deepEqual(match(withForeign,scope,source),found);
});
test('wrong, extra visible, ambiguous, ineligible and outside fail; exact long nonblank source is not capped per line',()=>{
 const original=fixture(),source=original.map(r=>r.text).join('').replace(/\s/gu,'');
 for(const change of [r=>r[24].text='ABCE',r=>r[7].text='X',r=>r[0].eligible=false,r=>r[0].bounds=[1,3,500,12],r=>r.splice(7,1,{text:'BAD',eligible:true,bounds:[1,3,5,12]})]){const rows=fixture();change(rows);assert.equal(match(rows,scope,source).length,0);}
 assert.equal(match([...original,...fixture()],scope,source).length,2);
 const longer=Array.from({length:31},()=>({text:'X',eligible:true,bounds:[1,3,5,12]}));const found=match(longer,scope,'X'.repeat(31));assert.equal(found.length,1);assert.equal(found[0].length,31);
});

test('ordinary exact matching crosses actual bounded transcript rather than 24 positions',()=>{
 const rows=fixture(),source=rows.map(r=>r.text).join('').replace(/\s/gu,'');
 assert.equal(matchBounded(rows,scope,source,{microIdentity:true})?.[0]?.at(-1),24);
 const long=Array.from({length:81},(_,i)=>({text:String(i).padStart(2,'0')+'ABCDE',eligible:true,bounds:[1,3,5,12]})),text=long.map(r=>r.text).join('');
 assert.equal(matchBounded(long,scope,text)?.[0]?.length,81);assert.equal(match(long,scope,text)?.[0]?.length,81);
 const foreign=long.map(r=>({...r}));foreign[28].bounds=[299,3,310,12];assert.equal(matchBounded(foreign,scope,text)?.length,0);
 assert.equal(matchBounded([...long,...long],scope,text)?.length,2);
 const fi=[{text:'\uFB01',eligible:true,bounds:[1,3,5,12]}];assert.equal(matchBounded(fi,scope,'fi',{ligatureFi:true})?.length,1);assert.equal(matchBounded(fi,scope,'fi')?.length,0);
});
