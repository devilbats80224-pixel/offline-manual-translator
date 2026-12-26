// Hash-only held current ordinary/SOP source roles, both modes observed
// identical pairs in the actual whole-document lane. No raw text retained.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {renderText,parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {maintenanceContext} from '../src/translation-quality.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const candidates=[
 [2,8,'48f881a8d994be87b0f2aa130b46e95100ec75c971515ec56eb123b67465f6ec',2,false],
 [2,10,'7bb53127298213dab426dcfdc9c5b680fc1bbb434b63dccf4369e832b1d76cc9',2,false],
 [2,11,'c45ec67eef907ac8dc4d54a723a79f77b9fff1b59ab25ee8e5c05c0fe50ed75e',1,true],
 [2,12,'be40b3335d5db6d8ac42c51b108c21fc63cb2119e6f9674d6e403d3e26343bd9',1,true],
 [3,10,'93520e9d494e6ce996b943ca143f3c077da8e3f9ca14f92904c897972be8b6d1',2,false],
 [3,14,'56e3a71de4005314e85511d6fb1ada5bf8313fabc8e6651b1b6dad632fa18432',1,true],
 [4,6,'a9ed42f39252d6db9f0e0f1749637d9aca22b906ba54250af1e7428822fe1442',2,false],
 [4,13,'5b1156e8a45adeeea5b7bdaa2f406b4acb4f6d19a4ed5be4376aa05bb27fd8dc',2,false],
 [4,14,'036be2c7b03a0c35ebbfd5677cf15b23b9464aebee535fd38f845b0841ddeb50',1,true],
 [5,6,'640dd78203a66073bbdfc076aeef191dca23b295eaf8fc9c92410543bc6a73d1',2,false],
 [5,10,'5fa8b8f841ef4552f033e6d242815a7d90aeb9ba7445ce7e4b4954d5d8012607',3,false],
 [5,12,'8229ec1aff902ac0ca3df33e73366122df618a4d1967668d10c01072449caad9',2,true],
 [6,6,'4e0b5bbc0c2fb9ee9068c787dc35e3dc65a34379068d4d6020a28b6bf861a988',2,false],
 [6,16,'3f2cafac683f637af14ac78ff1d31f625e50a8b2c209f9cf52bc5aa5b77f78d2',2,true],
 [7,6,'fd89f6f123b4eba2b897d3899e14f4053cf8e93de3eba2af1bbfa7a5bee83fe6',2,false],
 [7,11,'ce9b5a28ec1686c2721f830139ad7917d36a6c84698807f0cb69d0b1e18cb720',1,true],
 [8,6,'ede83f2ebfe5c58b7ec3c193849e27d1693137df7e6d965eeecfa10d16eaeac3',2,false],
 [8,16,'51f60d7e41047e6fac301d1be0d7acc517e5938f8cc26bc6dd9d6a9bf17d8a86',1,true],
 [9,6,'e16ace4bab9e5a3142a39e58d14d192d594d50626a0aaf89a7291c81da888e9a',2,false],
 [9,11,'096787e50bb1081048475d51d4fa4595724f2d6577ed948be786b9bbe8f32f84',1,true]
];
export async function proveNovellusFigureAddressSources(sourceSHA,sourcePages){
 assert.equal(sourceSHA,'6402ddbe2e0fc86e6d014b105cf15bbb28aea6693be094a12b25c51d91858722');
 assert.equal(sourcePages.length,9);
 const lines=sourcePages.map((p,i)=>{assert.equal(p.page,i+1);return p.rows.map(r=>r.text);}),first=lines.slice(0,2).flat();
 let distinctRetries=0,unchangedRequests=0;
 for(const [p,o,sourceHash,oldCalls,newRetry] of candidates){
  const source=lines[p-1][o-1];assert.equal(H(source),sourceHash);
  const calls=[],adjacent=i=>lines[i]?{page:i+1,lines:lines[i]}:null;
  const result=await renderText(source,parseGlossary(defaultTerms('fab')),async q=>{calls.push(q);return q;}, {
   nativePageLines:lines[p-1],nativeDocumentLines:first,documentDigest:sourceSHA,sourcePage:p,sourceOrdinal:o-1,
   maintenanceContext:maintenanceContext(lines[p-1]),documentMaintenanceContext:maintenanceContext(first),
   nativeAdjacentPageLines:{prev:adjacent(p-2),next:adjacent(p)}
  });
  // The old actual target was unchanged. A mock echo is not a successful
  // translation. Failed bodies never acquire authority from the new request.
  assert.equal(H(result.text),sourceHash);assert.equal(result.untranslated,true);
  assert.equal(calls.length,oldCalls+Number(newRetry));
  if(newRetry){assert.equal(/^QZXMN0000XZQ\s/u.test(calls.at(-1)),true);assert.ok(!calls.slice(0,-1).includes(calls.at(-1)));distinctRetries++;}
  else unchangedRequests++;
 }
 assert.equal(distinctRetries,9);assert.equal(unchangedRequests,11);
 return {sourceCandidates:candidates.length,controlledDistinctRetries:distinctRetries,unchangedRequests,controlledAllHeld:true,providerInference:false,semanticAcceptance:false};
}
