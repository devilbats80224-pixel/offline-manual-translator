import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {verifyReviewedCompleteGroupBrowserReceipt} from './native-reviewed-complete-group-browser-receipt.mjs';
const H=s=>createHash('sha256').update(s).digest('hex'),target='甲乙丙丁戊己',wire={targetSHA:H(target)},faceSHAs=['a'.repeat(64),'b'.repeat(64)];
const plan={lines:[40,30,20,10].map(y=>({x:0,y,h:12})),scopes:[40,30,20,10].map(y=>[0,y-3,100,y+12])};
const emphasis={segments:[{start:0,end:2,bold:false},{start:2,end:4,bold:true},{start:4,end:6,bold:false}],mapped:[{start:2,end:4,targetSHA:H(target.slice(2,4))}]};
const args={wire,faceSHAs,plan,emphasis,target};
const run=(line,start,end,bold,x=.75)=>({start,end,bold,sha:H(target.slice(start,end)),x,y:plan.lines[line].y,size:10,width:10,carrier:10});
const fixture=()=>({stage:'browser-signed-fit-proved',wire,workerSourceWire:wire,faceSHAs,sourceOnly:true,paintAuthority:false,fontAuthority:false,physicalAcceptance:'held',calls:9,pixelRuns:3,rows:[0,1,2,3].map(i=>{const start=Math.min(i*2,6),end=Math.min(start+2,6),used=end>start;return {line:i,used,scope:plan.scopes[i],start,end,sha:H(target.slice(start,end)),runs:used?[run(i,start,end,i===1)]:[]};})});
test('actual Chromium receipt requires complete typed per-row runs and actual positive calls',()=>{
 assert.equal(verifyReviewedCompleteGroupBrowserReceipt(fixture(),args),true);
 const missingWorker=fixture();delete missingWorker.workerSourceWire;assert.equal(verifyReviewedCompleteGroupBrowserReceipt(missingWorker,args),false);assert.equal(verifyReviewedCompleteGroupBrowserReceipt({...fixture(),workerSourceWire:{...args.wire,revision:99}},args),false);
 const partial=fixture();partial.rows[0].runs=[run(0,1,2,false)];assert.equal(verifyReviewedCompleteGroupBrowserReceipt(partial,args),false);
 const foreign=fixture();foreign.rows[0].runs=[run(0,0,1,false)];foreign.rows[1].runs=[run(1,1,2,false),run(1,2,4,true,10.75)];foreign.pixelRuns=4;assert.equal(verifyReviewedCompleteGroupBrowserReceipt(foreign,args),false);
 const wrongRole=fixture();wrongRole.rows[0].runs[0].bold=0;assert.equal(verifyReviewedCompleteGroupBrowserReceipt(wrongRole,args),false);
 const wrongIndex=fixture();wrongIndex.rows[0].runs[0].start=NaN;assert.equal(verifyReviewedCompleteGroupBrowserReceipt(wrongIndex,args),false);
 const unused=fixture();unused.rows[3].runs=[run(3,4,6,false)];unused.pixelRuns=4;assert.equal(verifyReviewedCompleteGroupBrowserReceipt(unused,args),false);
 for(const calls of [NaN,true,0,2,Infinity])assert.equal(verifyReviewedCompleteGroupBrowserReceipt({...fixture(),calls},args),false);
});

test('actual available owner geometry permits varied anchors, short fonts, and complete split bold spans without arbitrary work ceilings',()=>{
 const m=fixture();m.calls=72001;for(const row of m.rows)for(const r of row.runs){r.x=12;r.y+=1;r.size=5;}
 const a=m.rows[1].runs[0];m.rows[1].runs=[{...a,end:3,sha:H(target.slice(2,3))},{...a,start:3,sha:H(target.slice(3,4)),x:32}];m.pixelRuns=4;
 assert.equal(verifyReviewedCompleteGroupBrowserReceipt(m,args),true);
 m.rows[1].runs[1].x=13;assert.equal(verifyReviewedCompleteGroupBrowserReceipt(m,args),false);
 m.rows[1].runs[1].x=99;assert.equal(verifyReviewedCompleteGroupBrowserReceipt(m,args),false);
});
