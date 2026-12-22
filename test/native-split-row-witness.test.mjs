import assert from 'node:assert/strict';
import {test} from 'node:test';
import {bindNativeSplitRow} from '../src/native-split-row-witness.mjs';

const glyph=(index,text,x,y,w,h=12)=>({index,page:7,text,transform:[h,0,0,h,x,y],w});
const fixture=()=>({page:{sourceSha:'a'.repeat(64),number:7,view:[0,0,612,792],rotation:0,orderComplete:true},
 fragments:[glyph(10,'Earlier numbered maintenance block',115,608,260),
 glyph(11,'TOOL RECOVERY:',53,566,125,14),glyph(12,'Follow applicable',89,536,78),
 glyph(13,'tool recovery',171,536,68),glyph(14,'instructions from the named manufacturer.',243,536,250)],
 headingIndex:11,rowIndices:[12,13,14],expectedHeading:'TOOL RECOVERY:',
 expectedRow:'Follow applicable tool recovery instructions from the named manufacturer.',
 graphics:{complete:true,regions:[{page:7,box:[53,564,178,565]}]}});
test('authenticates a bounded same-band native split row without transferring prior-step text',()=>{
 const x=fixture(),r=bindNativeSplitRow(x);
 assert.equal(r?.sourceSha,x.page.sourceSha);
 assert.equal(r?.page,7);
 assert.deepEqual(r?.rowIndices,[12,13,14]);
 assert.deepEqual(r?.rowBox,[89,534,493,548]);
 assert.equal(r?.source,x.expectedRow);
 assert.equal(r?.promotion,false);
 x.fragments[2].text='changed later';
 assert.equal(r?.source,'Follow applicable tool recovery instructions from the named manufacturer.');
});
test('invalid ownership, source, order, geometry or graphics never creates a witness',()=>{
 const changes=[
  x=>{x.fragments[1].text='ANOTHER SECTION:';},x=>{x.fragments[3].transform[5]=520;},
  x=>{x.fragments.push(glyph(15,'Neighboring column',510,536,95));},
  x=>{x.fragments[3].transform[4]=160;},x=>{x.rowIndices.pop();},
  x=>{x.rowIndices.reverse();},x=>{x.fragments[3].index=12;},
  x=>{x.fragments[3].page=6;},x=>{x.graphics.regions[0].page=6;},x=>{x.page.rotation=90;},
  x=>{x.fragments[3].transform[1]=0.25;},x=>{x.fragments[3].transform[4]=Infinity;},
  x=>{x.fragments[3].text='data recovery';},x=>{x.fragments[2].text='Do not follow';},
  x=>{x.graphics.regions.push({page:7,box:[90,533,102,550]});},
  x=>{x.graphics.complete=false;},x=>{x.page.orderComplete=false;}
 ];
 for(const edit of changes){const x=fixture();edit(x);assert.equal(bindNativeSplitRow(x),null);}
});
