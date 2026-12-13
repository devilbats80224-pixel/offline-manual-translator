import assert from 'node:assert/strict';
import test from 'node:test';
import {prepareReviewedPreviewAtlas,atlasDigest} from '../src/reviewed-preview-atlas.mjs';
const tag=x=>x.repeat(64);
const asset=new Uint8Array(Buffer.from('UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoCAAIAAkA4JaQAA3AA/vuUAAA=','base64'));
const files=Array.from({length:36},()=>asset);
const all=new Uint8Array(files.flatMap(x=>[...x]));
async function fixture(){
 const sha=await atlasDigest(all);
 return {schema:1,id:'d-example',edition:tag('a'),revision:'2026-12-13-1',distribution:'approved',format:'webp',sha,
  bytes:all.length,pages:Array.from({length:18},(_,i)=>({page:i+1,proof:tag('b'),width:2,height:2,left:asset.length,right:asset.length}))};
}
test('first-time exact content loads all 18 complete source/target pairs without user caches',async()=>{
 const pack=await fixture(),calls=[];
 const result=await prepareReviewedPreviewAtlas({id:pack.id,edition:pack.edition,pages:18,packs:[pack],prove:async()=>pack.pages.map(p=>p.proof),read:async p=>{calls.push(p);return all;}});
 assert.equal(result?.pages.length,18);assert.equal(calls.length,1);
 assert.equal(calls[0].sha,pack.sha);
 assert.equal(result.pages[17].after.size,asset.length);
 assert.equal(result.pages[0].before.type,'image/webp');
});
test('a mismatched revision or missing page never triggers assets; corrupt bytes never mark ready',async()=>{
 const pack=await fixture();let reads=0;
 const invoke=(p,proof=pack.pages.map(x=>x.proof),bytes=all)=>prepareReviewedPreviewAtlas({id:pack.id,edition:pack.edition,pages:18,packs:p,prove:async()=>proof,read:async()=>{reads++;return bytes;}});
 const changed=pack.pages.map(x=>x.proof);changed[2]=tag('c');
 assert.equal(await invoke([pack],changed),null);
 assert.equal(await invoke([{...pack,pages:pack.pages.slice(0,17)}]),null);
 assert.equal(await invoke([pack,{...pack,revision:'other'}]),null);
 assert.equal(await invoke([{...pack,bytes:20_000_000}]),null);
 assert.equal(await invoke([{...pack,distribution:'unreviewed'}]),null);
 assert.equal(reads,0);
 const wrong=all.slice();wrong[wrong.length-1]^=0xff;
 assert.equal(await invoke([pack],undefined,wrong),null);
 assert.equal(reads,1);
});
