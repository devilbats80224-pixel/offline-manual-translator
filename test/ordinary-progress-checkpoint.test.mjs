import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {createCanvas} from '@napi-rs/canvas';import {createOrdinaryProgressCheckpoint} from '../src/ordinary-progress-checkpoint.mjs';
test('one genuine current owner or cohort publishes its already-painted frame, no repeated redraw or count ceiling',async()=>{
 const canvas=createCanvas(20,20),g=canvas.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,20,20);g.fillStyle='#000';const nativeRegion={placements:[]},images=[];let live=true,protectedCurrent=true,guard=true,draws=0;
 const publish=createOrdinaryProgressCheckpoint({read:()=>({direct:true,blob:null,nativeRegion,nativeOrdinaryAdaptiveCurrent:()=>live&&protectedCurrent}),emit:async frame=>{assert.equal(frame.nativeOrdinaryAdaptiveCurrent(),true);images.push({count:frame.nativeRegion.placements.length,pixels:g.getImageData(0,0,20,20).data.slice()});return true;}});
 const paint=(i)=>{draws++;g.fillRect(1,i*3,3,2);nativeRegion.placements.push({rowId:i,source:'Source '+i,translation:'譯文'+i,boxes:[[0,i*3,6,i*3+3]]});};
 assert.equal(await publish(),false);for(let i=0;i<4;i++){paint(i);assert.equal(await publish(),true);assert.equal(await publish(),false);}
 paint(4);guard=false;assert.equal(await publish([()=>guard]),false);guard=true;protectedCurrent=false;assert.equal(await publish([()=>guard]),false);protectedCurrent=true;assert.equal(await publish([()=>guard]),true);
 assert.deepEqual(images.map(x=>x.count),[1,2,3,4,5]);assert.equal(draws,5);assert.ok(images.every((x,i)=>i===0||x.pixels.some((v,k)=>v!==images[i-1].pixels[k])));live=false;paint(5);assert.equal(await publish(),false);assert.equal(images.length,5);
});
test('actual layout wires current checkpoint after committed owner/cohort, not an arbitrary phase or Save reprocess',async()=>{
 const layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 assert.match(layout,/createOrdinaryProgressCheckpoint\(\{/u);assert.match(layout,/finally\{ownerTiming\('owner-end'\);await publishOrdinaryProgress\(\);\}/u);assert.match(layout,/ordinaryGuards\.push\(prepared\.readbackCurrent\);adaptiveNote\('white-paragraph-committed'\);await publishOrdinaryProgress\(ordinaryGuards\.slice\(\)\)/u);assert.match(layout,/adaptiveGuardNames\.set\(fast\.current,'ordinary-fast'\);adaptiveNote\('ordinary-fast-layout-current'\);await publishOrdinaryProgress\(\)/u);assert.match(layout,/!backgroundOrdinaryVisual\|\|!direct\|\|explicitSave/u);assert.doesNotMatch(layout,/const size=ordinaryAdaptiveOperation\?12:fastRows\.length/u);
});
