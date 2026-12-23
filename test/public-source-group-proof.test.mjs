import {test} from 'node:test';import assert from 'node:assert/strict';
import {sha,findSourceGroup,proveTarget,projectBox,classifyDraft,orientIndependentPage} from './public-source-group-proof.mjs';
const item=(text,x,w)=>({text,box:[x,20,w,12]});
const target={sourceSHA:sha('Whole label'),sourceLength:11,kind:'exact-full-native-reading-group'};
const box=[10,20,58,12], grouped=[[item('Whole',10,25),item('label',38,30)]], combined=[[item('Whole label',10,58)]];
test('exact split and independent combined bound source group',()=>{assert.equal(proveTarget(grouped,combined,target,box).complete,true);});
test('missing tail, wrong source, wrong geometry, duplicate or separate column fail',()=>{
 for(const bad of [[[item('Whole',10,25)]],[[item('Other label',10,58)]],[[item('Whole label',90,58)]],[...combined,...combined],[[item('Whole',10,25),item('label',100,30)]]])assert.equal(findSourceGroup(bad,target,box),null);
});
test('one reader alone, or a fragment, cannot become complete source',()=>{assert.equal(proveTarget(grouped,[],target,box),null);assert.equal(proveTarget(grouped,combined,{...target,kind:'exact-single-source-span'},box).complete,false)});
test('rotation uses four corners, numeric mismatch or no Han stays held',()=>{
 assert.deepEqual(projectBox([10,20,30,40],{convertToViewportPoint:(x,y)=>[y,100-x]}),[20,60,40,30]);
 assert.equal(classifyDraft('內容 10','label 100'),'numeric-mismatch');assert.equal(classifyDraft('label 100','label 100'),'missing-han');assert.equal(classifyDraft('內容 100','label 100'),'candidate-only');
});

test('short exact span translates only independently identical larger context',()=>{
 const short={sourceSHA:sha('label'),sourceLength:5,kind:'exact-single-source-span'};
 const line=[[item('Whole',10,25),item('label',38,30),item('end',71,18)]];
 const same=proveTarget(line,line,short,[38,20,30,12]);
 assert.equal(same.candidateText,'Whole label end');
 const changed=[[item('Other',10,25),item('label',38,30),item('end',71,18)]];
 assert.equal(proveTarget(line,changed,short,[38,20,30,12]).candidateText,null);
 assert.equal(proveTarget([[item('label',38,30)]],[[item('label',38,30)]],short,[38,20,30,12]).candidateText,null);
});
test('disconnected same-y columns cannot supply whole-line context',()=>{
 const short={sourceSHA:sha('label'),sourceLength:5,kind:'exact-single-source-span'};
 const line=[[item('label',10,30),item('foreign-column',100,65)]];
 const proof=proveTarget(line,line,short,[10,20,30,12]);
 assert.equal(proof.candidateText,null);
});


test('asymmetric display anchor: 0/90/180/270 raw headers, never double-rotate',()=>{
 const raw=[0,0,612,792],examples=[
  [0,612,792,(x,y)=>[x,792-y],[10,760,58,12]],
  [90,792,612,(x,y)=>[y,x],[20,10,12,58]],
  [180,612,792,(x,y)=>[612-x,y],[544,20,58,12]],
  [270,792,612,(x,y)=>[792-y,612-x],[580,724,12,58]],
 ];
 for(const [rotation,width,height,convertToViewportPoint,rawBox] of examples){
  const view={width,height,rotation,convertToViewportPoint},pin={...target,id:'t',rawBox};
  assert.deepEqual(projectBox(rawBox,view),box);
  const proof=orientIndependentPage({width:612,height:792,lines:combined},combined,view,raw,[pin]);
  assert.equal(proof.orientation,'display-coordinates');assert.equal(proof.header,'unrotated');assert.deepEqual(proof.matched,['t']);
 }
 const view={width:792,height:612,convertToViewportPoint:(x,y)=>[y,x]},pin={...target,id:'t',rawBox:[20,10,12,58]};
 const rawWords=[[{text:'Whole label',box:[20,724,12,58]}]];
 assert.equal(orientIndependentPage({width:612,height:792,lines:rawWords},combined,view,raw,[pin]).lines,null);
 assert.equal(orientIndependentPage({width:100,height:100,lines:combined},combined,view,raw,[pin]).orientation,'header-mismatch');
 const wrong=orientIndependentPage({width:612,height:792,lines:[[item('Foreign label',10,58)]]},combined,view,raw,[pin]);
 assert.equal(wrong.orientation,'no-exact-anchor');assert.equal(wrong.lines,null);
});
test('diagnostic distinguishes exact text from wrong geometry and missing whole span',async()=>{
 const {inspectSourceCandidates,inspectRawTextHashes}=await import('./public-source-group-proof.mjs');
 const shifted=[[item('Whole label',70,58)]],d=inspectSourceCandidates(shifted,target,box);
 assert.deepEqual({single:d.single,geometry:d.geometry,deltas:d.deltas},{single:1,geometry:0,deltas:[[60,0,60,0]]});
 assert.equal(findSourceGroup(shifted,target,box),null);
 const split=inspectSourceCandidates([[item('Whole',10,25),item('label',100,30)]],target,box);
 assert.equal(split.unconnectedGroup,1);assert.equal(split.geometry,0);
 assert.deepEqual(inspectRawTextHashes([{str:'prefix Whole label suffix'}, {str:'Whole label'}],target),{exact:1,substring:2});
 assert.equal(JSON.stringify(d).includes('Whole label'),false);
});
