import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText} from '../src/core.mjs';

const digest='fc1db5e63dbbd88707c247779d1a218aec441c8764069e7e9646553e3f3d0e1f';
const caption='Fig 1: ScrubPAD loaded with deposition water';
const nearby=[
  caption,
  'Fig 2: Pull ScrubPAD across a damp UltraSOLV® Sponge',
  'Fig 3: Unloaded ScrubPAD',
  'Using a DI water dampened HT4528D-10 ScrubPAD, scrub a 5”x5” area within the Metal Etch Chamber',
];
const cn='圖 1：沾有濕沉積物的研磨墊。';
const ordinary=async (source,d,lines,page)=>renderText(source,new Map(),async (s)=>s,{documentDigest:d,nativePageLines:lines,sourcePage:page});
test('uses the source-reviewed figure caption without inventing a water instruction',async()=>{
 assert.equal((await ordinary(caption,digest,nearby,2)).text,cn);
});
test('does not reuse a caption for another edition, page, or liquid',async()=>{
 assert.notEqual((await ordinary(caption,'f'.repeat(64),nearby,2)).text,cn);
 assert.notEqual((await ordinary(caption,digest,nearby,1)).text,cn);
 assert.notEqual((await ordinary(caption.replace('water','IPA'),digest,nearby,2)).text,cn);
});
