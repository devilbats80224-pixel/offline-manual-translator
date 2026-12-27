import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {verifyReviewedCompleteGroupBrowserReceipt} from './native-reviewed-complete-group-browser-receipt.mjs';
const H=s=>createHash('sha256').update(s).digest('hex'),target='甲乙丙丁戊己',wire={targetSHA:H(target)},faceSHAs=['a'.repeat(64),'b'.repeat(64)];
const plan={lines:[40,30,20,10].map(y=>({x:0,y,h:12})),scopes:[40,30,20,10].map(y=>[0,y-3,100,y+12])};
const emphasis={segments:[{start:0,end:2,bold:false},{start:2,end:4,bold:true},{start:4,end:6,bold:false}],mapped:[{start:2,end:4,targetSHA:H(target.slice(2,4))}]};
const args={wire,faceSHAs,plan,emphasis,target};
const run=(line,start,end,bold,x=.75)=>({start,end,bold,sha:H(target.slice(start,end)),x,y:plan.lines[line].y,size:10,width:10,carrier:10});
const fixture=()=>({stage:'browser-signed-fit-proved',wire,faceSHAs,sourceOnly:true,paintAuthority:false,fontAuthority:false,physicalAcceptance:'held',calls:9,pixelRuns:3,rows:[0,1,2,3].map(i=>{const start=Math.min(i*2,6),end=Math.min(start+2,6),used=end>start;return {line:i,used,scope:plan.scopes[i],start,end,sha:H(target.slice(start,end)),runs:used?[run(i,start,end,i===1)]:[]};})});
test('actual Chromium receipt requires complete typed per-row runs and bounded positive calls',()=>{
 assert.equal(verifyReviewedCompleteGroupBrowserReceipt(fixture(),args),true);
 const partial=fixture();partial.rows[0].runs=[run(0,1,2,false)];assert.equal(verifyReviewedCompleteGroupBrowserReceipt(partial,args),false);
 const foreign=fixture();foreign.rows[0].runs=[run(0,0,1,false)];foreign.rows[1].runs=[run(1,1,2,false),run(1,2,4,true,10.75)];foreign.pixelRuns=4;assert.equal(verifyReviewedCompleteGroupBrowserReceipt(foreign,args),false);
 const wrongRole=fixture();wrongRole.rows[0].runs[0].bold=0;assert.equal(verifyReviewedCompleteGroupBrowserReceipt(wrongRole,args),false);
 const wrongIndex=fixture();wrongIndex.rows[0].runs[0].start=NaN;assert.equal(verifyReviewedCompleteGroupBrowserReceipt(wrongIndex,args),false);
 const unused=fixture();unused.rows[3].runs=[run(3,4,6,false)];unused.pixelRuns=4;assert.equal(verifyReviewedCompleteGroupBrowserReceipt(unused,args),false);
 for(const calls of [NaN,true,0,2,Infinity,72001])assert.equal(verifyReviewedCompleteGroupBrowserReceipt({...fixture(),calls},args),false);
});
