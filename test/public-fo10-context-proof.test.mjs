import {test} from 'node:test';import assert from 'node:assert/strict';
import {sha} from './public-source-group-proof.mjs';
import {proveFo10ColumnContext,boundedFo10Draft,publishFo10Drafts} from './public-fo10-context-proof.mjs';
const source='e0d1ddd1ce70631d6b9eec37859238098472c962a8028444de849a10c5d07acf';
const view={convertToViewportPoint:(x,y)=>[x,y]};
const a={id:'1:2',sourceSHA:sha('context 1'),sourceLength:9,rawBoxes:[[10,40,30,10]]},b={id:'1:3',sourceSHA:sha('target 2'),sourceLength:8,rawBoxes:[[10,20,30,10]]};
const group={id:'1:3',targetSourceSHA:b.sourceSHA,members:[a,b],columnLane:[10,40],sourceGroupSHA:sha('context 1\ntarget 2')};
const rows=[[{text:'context 1',box:a.rawBoxes[0]}],[{text:'target 2',box:b.rawBoxes[0]}]];
test('each exact public source group member must bind both readers in original same-column order',()=>{
 const proof=proveFo10ColumnContext(rows,rows,group,view,source);
 assert.equal(proof.candidateText,'context 1\ntarget 2');
 assert.equal(proveFo10ColumnContext(rows,rows.slice(1),group,view,source),null);
 assert.equal(proveFo10ColumnContext(rows,rows,{...group,members:[b,a]},view,source),null);
 assert.equal(proveFo10ColumnContext(rows,rows,{...group,columnLane:[20,50]},view,source),null);
 assert.equal(proveFo10ColumnContext(rows,rows,group,view,'f'.repeat(64)),null);
});
test('candidate artifact recomputes source/numeric classification and exact readback marker',async()=>{
 const proof=proveFo10ColumnContext(rows,rows,group,view,source);
 const draft=boundedFo10Draft(proof,'內容 1，目標 2');assert.ok(draft);assert.equal(draft.semanticAccepted,false);
 assert.equal(boundedFo10Draft(proof,'內容 2，目標 1'),null);
 assert.equal(boundedFo10Draft({...proof,candidateText:'foreign'},'內容 1，目標 2'),null);
 let dir=false,data=null,marker=null;
 const ops={mkdir:async()=>{if(dir)throw Error('existing');dir=true;},writeFile:async(_path,v,o)=>{assert.equal(o.flag,'wx');data=v;},readFile:async()=>data};
 await publishFo10Drafts([draft],'/fresh',ops,async s=>marker=s);assert.equal(marker,sha(data));assert.equal(data.includes('context 1'),false);
 marker=null;await assert.rejects(publishFo10Drafts([draft],'/fresh',ops,async s=>marker=s));assert.equal(marker,null);
});
