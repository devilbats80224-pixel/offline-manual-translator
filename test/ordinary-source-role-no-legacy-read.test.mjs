import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {prepareNativeLocalMultilinePreview} from '../src/pdf-local-multiline-preview.mjs';
test('source-only probe without a verified ordinary scene does not query legacy raw text',async()=>{
 const orig='View “How to” instructional videos on http://www.foamtecintlwcc.com/flash/',target='觀看操作教學影片：http://www.foamtecintlwcc.com/flash/';
 let reads=0;
 const result=await prepareNativeLocalMultilinePreview({unit:{orig,tr:target,boxes:[{text:orig,h:12,x:1,y:1,w:80}]},source:new Uint8Array(16),edition:'a'.repeat(64),page:{rotate:0,getTextContent:async()=>{reads++;return {items:[]};}},list:{},OPS:{},before:{width:100,height:100},target:{canvas:{width:100,height:100}},viewport:{rotation:0,scale:1},current:()=>true,ordinaryVisual:true,sourceRoleOnly:true});
 assert.equal(result,null);assert.equal(reads,0,'no source-only success is possible without an ordinary scene');
});
test('ordinary source-only mixed/URL proof does not enter the unrelated strict font parser if no admitted role exists',async()=>{
 const src=await readFile(new URL('../src/pdf-local-multiline-preview.mjs',import.meta.url),'utf8'),start=src.indexOf('const mixed=exactMixed||flexible;'),end=src.indexOf('const role=mixed?',start);assert.ok(start>=0&&end>start);
 let parses=0;const run=new Function('sourceRoleOnly','exactMixed','flexible','trailingUrl','ordinaryRoleProof','proveAdaptiveAuthoredShowFonts','hold','requireOrdinaryAuthoredInline','return (async()=>{const source={},edition="test",page={pageNumber:1},list={},OPS={},ids=[],raster=[],retainedSource=false,sourceSession=null,current=()=>true,ordinaryScene=false;'+src.slice(start,end)+'return authored;})()');
 const hold=()=>null,parser=async()=>{parses++;return {legacy:true};};
 // Missing roles cannot pass the final source-role-only check in either version.
 const absent=await run(true,null,null,null,null,parser,hold);
 assert.equal(absent,null);assert.equal(parses,0);
 const proof={current:()=>true},mixed={current:()=>true};assert.equal(await run(true,mixed,null,null,proof,parser,hold,false),proof);
 assert.equal(await run(true,mixed,null,null,proof,parser,hold,true),null);assert.equal(parses,0);
});
