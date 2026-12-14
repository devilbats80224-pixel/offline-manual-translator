import test from 'node:test';
import assert from 'node:assert/strict';
import {createReviewedBrowserPool,bindReviewedFixture} from './reviewed-browser-pool.mjs';
test('reviewed CI bundles compile once per mode and bind independent fixture values',async()=>{
 const pool=createReviewedBrowserPool();
 let compiled=0;
 const compile=()=>{compiled++;return 'const fixture=Object.freeze("MARKER");';};
 const [a,b,c]=await Promise.all([pool.compile('lite',compile),pool.compile('lite',compile),pool.compile('full',compile)]);
 assert.equal(compiled,2);
 assert.equal(bindReviewedFixture(a,[['"MARKER"',[1]]]),'const fixture=Object.freeze([1]);');
 assert.equal(bindReviewedFixture(b,[['"MARKER"',[2]]]),'const fixture=Object.freeze([2]);');
 assert.equal(c,'const fixture=Object.freeze("MARKER");');
 assert.throws(()=>bindReviewedFixture(a,[['"ABSENT"',[]]]),/non-unique/);
 assert.throws(()=>bindReviewedFixture(a+a,[['"MARKER"',[]]]),/non-unique/);
 await pool.close();
 await pool.compile('lite',compile);
 assert.equal(compiled,3);
});
