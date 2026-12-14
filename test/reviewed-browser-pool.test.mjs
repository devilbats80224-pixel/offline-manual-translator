import assert from 'node:assert/strict';
import test from 'node:test';
import {createReviewedBrowserPool} from './reviewed-browser-pool.mjs';

test('six reviewed fixture runs share one launch but each case still controls fresh contexts',async()=>{
 const pool=createReviewedBrowserPool();let launches=0,closed=0;
 const launch=async()=>({close:async()=>closed++});
 const opened=await Promise.all(Array.from({length:6},()=>pool.acquire('profile',async()=>{launches++;return launch();})));
 assert.equal(launches,1);
 assert.ok(opened.every(v=>v===opened[0]));
 await pool.close();assert.equal(closed,1);
 assert.notEqual(await pool.acquire('profile',launch),opened[0]);
 await pool.close();assert.equal(closed,2);
});

test('failed launches can be retried without leaking other owned browsers',async()=>{
 const pool=createReviewedBrowserPool();let closed=0;
 await assert.rejects(pool.acquire('ios',async()=>{throw Error('launch failed');}),/launch failed/u);
 await pool.acquire('ios',async()=>({close:async()=>closed++}));
 await pool.close();assert.equal(closed,1);
});
