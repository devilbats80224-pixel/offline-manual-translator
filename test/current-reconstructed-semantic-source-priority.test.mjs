import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import catalogue from '../src/public-reconstructed-body-catalog.json' with {type:'json'};
import pack from '../src/public-draft-result-pack.json' with {type:'json'};
import fixture from './fixtures/current-reconstructed-semantic-source-reproof.json' with {type:'json'};
import {readAcceptedPageAssociation,readPositiveApprovedSense} from '../src/reviewed-accepted-page-associations.mjs';
import {reconstructedCurrentSemanticCandidate} from '../src/public-reconstructed-body-reading.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const oldPrimary=new Map([
 ['tel-lithius-pm:2','TEL LITHIUS CLEANTRACK 定期保養：'],
 ['tel-lithius-pm:12','使烘烤爐（BakeOven）恢復運轉狀態，並對 TEL Cleantrack BakeOven Stack（烘烤爐組）內其餘每座烘烤爐重複步驟 1 – 11。'],
 ['tel-lithius-pm:16','在計劃維修期間,TEL Lithius Cleantrack外部很容易受到汙染。']
]);
test('55 exact current source-role conflicts cannot offer an older target; active current canonical source remains eligible',()=>{
 assert.equal(fixture.rows.length,55);
 for(const q of fixture.rows){
  const d=pack.find(x=>x.rawSHA===q.edition),g=catalogue[q.j],member=g.members[q.k],source=q.ids.map(i=>d.nativeSkeleton[q.page-1].units[i].orig).join(' ');
  assert.equal(H(source),q.sourceSHA);assert.equal(g.edition,q.edition);assert.equal(g.page,q.page);assert.equal(member.sourceSHA,q.sourceSHA);
  const scope={edition:q.edition,page:q.page,kind:q.kind,source},a=readAcceptedPageAssociation(scope),p=readPositiveApprovedSense(source,scope);
  assert.equal(a.targetSHA,q.targetSHA);assert.equal(a.evidenceSHA,q.evidenceSHA);assert.equal(p.scope,'exact-source-origin');assert.equal(p.targetSHA,a.targetSHA);
  assert.equal(reconstructedCurrentSemanticCandidate({...scope,sourceSHA:q.sourceSHA,target:a.translation,targetSHA:a.targetSHA}),true);
  const old=oldPrimary.get(q.id+':'+q.page)??member.target;
  if(oldPrimary.has(q.id+':'+q.page)){assert.equal(member.targetSHA,a.targetSHA);assert.equal(g.primaryGroups[q.k].rows[0].targetSHA,a.targetSHA);}
  else assert.equal(member.targetSHA,q.oldSHA,'independent historical source proof preserved');
  assert.equal(H(old),q.oldSHA);
  assert.equal(reconstructedCurrentSemanticCandidate({...scope,sourceSHA:q.sourceSHA,target:old,targetSHA:q.oldSHA}),false);
  // A different source scope must never inherit this canonical supersession.
  assert.equal(reconstructedCurrentSemanticCandidate({...scope,edition:'0'.repeat(64),sourceSHA:q.sourceSHA,target:old,targetSHA:q.oldSHA}),true);
 }
});
test('actual product source-preparation route removes old semantics before exposing ordinary, reviewed, and primary source choices',async()=>{
 const src=await readFile(new URL('../src/public-reconstructed-body-reading.mjs',import.meta.url),'utf8');
 assert.match(src,/const activePrimaryGroups=primaryGroups\.filter\(p=>activeReading\(readings\[p\.member\]\)\)/);
 assert.match(src,/const activeReviewedGroups=complete\?\.reviewedGroups\.filter\(p=>activeReading\(p\.reading\)\)/);
 assert.match(src,/scope\(readings\.filter\(r=>!declaredLegacy\.has\(r\)&&activeReading\(r\)\),affected\)/);
 assert.match(src,/\.filter\(activeReading\),\[\.\.\.affected,\.\.\.complete\.affected\]/);
 assert.match(src,/primaryGroups:Object\.freeze\(activePrimaryGroups\),primaryWholeReadings:Object\.freeze\(activePrimaryGroups\.map/);
 assert.match(src,/reviewedGroups:activeReviewedGroups/);
});
