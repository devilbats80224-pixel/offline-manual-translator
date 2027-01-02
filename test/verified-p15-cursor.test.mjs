import assert from 'node:assert/strict';
import {test} from 'node:test';
import {p15CursorMatches,p15CursorReading,p15CursorPatchSafe,p15Edition} from '../src/verified-p15-cursor.mjs';
test('P15 cursor permits only the exact edition and visible black lettering with no overlapping leader',()=>{
 assert.ok(p15CursorMatches(p15Edition,7,'Line Cursors'));
 assert.ok(!p15CursorMatches(p15Edition,6,'Line Cursors'));
 assert.ok(!p15CursorMatches('edited',7,'Line Cursors'));
 assert.ok(!p15CursorMatches(p15Edition,7,'— Line Cursors'));
 assert.equal(p15CursorReading(p15Edition,7,'Line Cursors'),'線游標');
 assert.equal(p15CursorReading(p15Edition,7,'— Line Cursors',{image:true}),'線游標');
 assert.equal(p15CursorReading(p15Edition,7,'— Line Cursors'),null);
 assert.equal(p15CursorReading('changed',7,'— Line Cursors',{image:true}),null);
 const blank=new Uint8Array(12*4).fill(255),ink=blank.slice();
 for(let i=0;i<8;i++)ink.set([35,35,35,255],i*4);
 assert.ok(p15CursorPatchSafe(ink,blank));
 assert.ok(!p15CursorPatchSafe(ink,ink));
 assert.ok(!p15CursorPatchSafe(blank,blank));
 ink.set([210,24,24,255],40);
 assert.ok(!p15CursorPatchSafe(ink,blank));
});

test('same verified original P15 cursor ink requires real dark source, not a fixed pixel count',()=>{
 const blank=new Uint8Array(12*4).fill(255),ink=blank.slice();ink.set([35,35,35,255],0);
 assert.ok(p15CursorPatchSafe(ink,blank));assert.equal(p15CursorPatchSafe(blank,blank),false);
 ink.set([210,24,24,255],4);assert.equal(p15CursorPatchSafe(ink,blank),false);
});
