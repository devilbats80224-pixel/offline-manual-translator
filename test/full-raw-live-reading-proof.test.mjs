import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {verifyExpectedFullRawMainOwners,verifyExpectedCanonicalRawGroups,verifyExpectedPendingCanonicalOwners} from './full-raw-live-reading-proof.mjs';
test('whole raw reading is held if an exact main owner is wrong, independently translated or already resolved',()=>{
 const H=x=>createHash('sha256').update(x).digest('hex'),a=H('Invented original A'),b=H('Invented original B'),expectedOwners=new Map([[0,a],[2,b]]);
 const rows=[{ordinal:0,sourceSHA:a,targetSHA:a,unchanged:true,han:false},{ordinal:2,sourceSHA:b,targetSHA:b,unchanged:true,han:false,rawUnresolved:true}];
 const observation={bodySourceCount:3,bodyTargetCount:3,owners:rows},args={observation,expectedOwners,expectedBodyCount:3};
 assert.equal(verifyExpectedFullRawMainOwners(args),true);
 const withRows=owners=>verifyExpectedFullRawMainOwners({...args,observation:{...observation,owners}});
 assert.equal(withRows([rows[0],{...rows[1],sourceSHA:a,targetSHA:a}]),false);
 assert.equal(withRows([rows[0],{...rows[1],targetSHA:H('獨立譯文'),unchanged:false,han:true}]),false);
 assert.equal(withRows([rows[0],{...rows[1],rawUnresolved:false}]),false);
 assert.equal(withRows([rows[0],{...rows[1],ordinal:0}]),false);
 assert.equal(withRows([rows[0]]),false);
 assert.equal(withRows([...rows,{...rows[1],ordinal:1}]),false);
 assert.equal(verifyExpectedFullRawMainOwners({...args,observation:{...observation,bodyTargetCount:2}}),false);
});

test('canonical role card must display exact logical source and approved target, with wrong prior raw drafts absent',()=>{
 const H=x=>createHash('sha256').update(x).digest('hex'),raw=H('Invented raw ABC'),logical=H('Invented logical ABC'),target=H('正確譯文'),bad=H('錯誤譯文');
 const expected=new Map([[raw,{role:'invented-closed-role',logicalSourceSHA:logical,targetSHA:target,badTargetSHA:bad,ordinals:[0,2]}]]);
 const row={rawSourceSHA:raw,role:'invented-closed-role',logicalSourceSHA:logical,targetSHA:target,displaySourceSHA:logical,displayTargetSHA:target,ordinals:[0,2],sourceOnly:true,paintAuthority:false,automaticStore:false,provisional:true};
 const run=(canonicalRows=[row],rawRows=[])=>verifyExpectedCanonicalRawGroups({canonicalRows,rawRows,expected});
 assert.equal(run(),true);
 assert.equal(run([{...row,displayTargetSHA:bad}]),false);
 assert.equal(run([{...row,displaySourceSHA:raw}]),false);
 assert.equal(run([{...row,ordinals:[0,1]}]),false);
 assert.equal(run([{...row,paintAuthority:true}]),false);
 assert.equal(run([{...row,automaticStore:true}]),false);
 assert.equal(run([row,row]),false);
 assert.equal(run([row,{...row,rawSourceSHA:H('another owner')}]),false);
 assert.equal(run([row],[{sourceSHA:raw,targetSHA:bad}]),false);
 assert.equal(run([row],[{sourceSHA:H('another raw'),targetSHA:bad}]),false);
 assert.equal(run([row],[{sourceSHA:H('another raw'),targetSHA:H('other target')}]),true);
 assert.equal(run([]),false);
});

test('pending canonical card requires every independent exact original member hash, not completed body claims',()=>{
 const H=x=>createHash('sha256').update(x).digest('hex'),raw=H('Invented whole raw'),logical=H('Invented logical'),target=H('核對譯文'),bad=H('錯誤譯文'),a=H('Owner A'),b=H('Owner B');
 const expected=new Map([[raw,{role:'invented-role',ordinals:[0,2],logicalSourceSHA:logical,targetSHA:target,badTargetSHA:bad}]]),expectedOwners=new Map([[0,a],[2,b]]);
 const row={rawSourceSHA:raw,role:'invented-role',ordinals:[0,2],logicalSourceSHA:logical,targetSHA:target,displaySourceSHA:logical,displayTargetSHA:target,sourceOnly:true,paintAuthority:false,automaticStore:false,provisional:true,memberSourceSHAs:[a,b]};
 const run=(canonicalRows=[row])=>verifyExpectedPendingCanonicalOwners({canonicalRows,expected,expectedOwners});
 assert.equal(run(),true);assert.equal(run([{...row,memberSourceSHAs:[b,a]}]),false);assert.equal(run([{...row,memberSourceSHAs:[a]}]),false);assert.equal(run([{...row,memberSourceSHAs:[a,H('foreign')]}]),false);assert.equal(run([{...row,ordinals:[0,3]}]),false);
});
