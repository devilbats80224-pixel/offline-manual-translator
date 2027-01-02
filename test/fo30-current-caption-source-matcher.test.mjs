import test from 'node:test';
import assert from 'node:assert/strict';
import {matchBoundedNativeLineShows,matchOwnedShiftedNativeLineShows} from '../src/native-recovered-line-matching.mjs';
// Synthetic registered-mark source with measured relative actual geometry:
// Fo30 p3/p4 glyph 8.04 / base 9.96, separate 5.52 baseline. The neighboring
// complete head is higher but its nominal envelope touches the raised mark.
const mk=(str,x,y,h,w)=>({str,transform:[h,0,0,h,x,y],height:h,width:w});
const raw=[mk('onto BRAND',20,40,9.96,76),mk('®',96,45.52,8.04,7.46),mk('Sponge',107,40,9.96,37.73),mk('Adjacent heading',20,54.04,9.96,140)];
const b={text:'onto BRAND® Sponge',x:20,y:40,w:124.73,h:13.56},scope=[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88],asShow=(r,i)=>({i,text:r.str,eligible:true,bounds:[r.transform[4],r.transform[5]-r.height*.22,r.transform[4]+r.width,r.transform[5]+r.height*.88]}),rows=[asShow(raw[3],0),...raw.slice(0,3).map((r,i)=>asShow(r,i+1))];
test('exact adjacent registered-mark caption source admits measured smaller real glyph without a fixed 80% typography ratio',()=>{
 assert.deepEqual(matchBoundedNativeLineShows(rows,scope,b.text,{microIdentity:true}),[]);
 const resolve=matching=>matchOwnedShiftedNativeLineShows(matching,scope,b,raw,[0,1,2]);
 const proof=resolve(rows);assert.ok(proof);assert.deepEqual(proof.matches,[[1,2,3]]);
 assert.deepEqual(proof.scope,[scope[0],scope[1],scope[2],raw[1].transform[5]+raw[1].height*.88]);
 assert.equal(resolve([...rows,...rows]),null,'duplicate SHOW remains held');
 assert.equal(matchOwnedShiftedNativeLineShows(rows,scope,b,[...raw,{...raw[1]}],[0,1,2]),null,'foreign same mark remains held');
 const drift=rows.map((r,i)=>i===2?{...r,bounds:[r.bounds[0],r.bounds[1],r.bounds[2],r.bounds[3]+1]}:r);assert.equal(resolve(drift),null,'unowned glyph extent held');
 const other=raw.map((r,i)=>i===1?{...r,str:'X'}:r);assert.equal(matchOwnedShiftedNativeLineShows(rows,scope,b,other,[0,1,2]),null);
});
