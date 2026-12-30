import test from 'node:test';import assert from 'node:assert/strict';import {recoverCanonicalRotatedShows} from '../src/ordinary-rotated-preview-source.mjs';
const v={scale:1,transform:[1,0,0,-1,0,100],convertToViewportPoint:(x,y)=>[x,100-y]},item=(str,x,w)=>({str,dir:'ltr',transform:[10,0,0,10,x,50],width:w}),row=(i,text,l,r,ink='#000000')=>({i,text,ordinaryVisualEligible:true,style:{ink},bounds:[l,47.8,r,58.8]});
test('overlapping damaged extraction must have an exact canonical source subsequence and every redundant SHOW belongs to current raw words on that same line',()=>{
 const items=[item('f',10,5),item('t',25,5),item('from wet',10,20)],trace={out:[row(0,'ft',10,30),row(1,'f',10,15),row(2,'rom we',15,25),row(3,'t',25,30)]},args={items,ids:[0,1,2],trace,viewport:v,source:'from wet'};
 assert.deepEqual(recoverCanonicalRotatedShows(args)?.map(r=>r.i),[0,1,2,3]);
 assert.equal(recoverCanonicalRotatedShows({...args,source:'from dry'}),null);
 assert.equal(recoverCanonicalRotatedShows({...args,trace:{out:[{...trace.out[0],text:'fx'},...trace.out.slice(1)]}}),null);
 assert.equal(recoverCanonicalRotatedShows({...args,trace:{out:[{...trace.out[0],style:{ink:'#123456'}},...trace.out.slice(1)]}}),null);
 assert.equal(recoverCanonicalRotatedShows({...args,ids:[0,2]}),null);
});
