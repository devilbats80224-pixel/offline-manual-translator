import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readEarlyBundledDraft} from '../src/reviewed-results-pack.mjs';
import {publicTrailingUrlRows,currentTrailingUrlReading,projectEarlyTrailingUrlBody} from '../src/public-trailing-url-host-intent.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
test('actual installed source cohorts update only the obsolete URL owner before hydration, preserving archive contents and lawful current variants',()=>{
 let corrected=0,unchanged=0;
 for(const p of packs){
  const role=publicTrailingUrlRows(p.rawSHA)?.find(r=>r.kind==='trailing-url-prefix');if(!role)continue;
  const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),row=prior.body[1],i=row.lines.findIndex(v=>H(v)===role.sourceSHA),source=row.lines[i],old=row.result[i],before=JSON.stringify(prior.body);
  assert.ok(i>=0);const shown=projectEarlyTrailingUrlBody(p.rawSHA,prior.body);
  assert.ok(currentTrailingUrlReading(role.kind,source,shown[1].result[i]),p.id);
  assert.equal(JSON.stringify(prior.body),before);
  for(const [n,page] of shown.entries())if(n!==1)assert.equal(page,prior.body[n]);
  for(const [k,target] of shown[1].result.entries())if(k!==i)assert.equal(target,row.result[k]);
  assert.equal(shown[1].unresolved,row.unresolved);
  assert.ok(currentTrailingUrlReading(role.kind,source,old));assert.equal(shown,prior.body);unchanged++;const historic=p.body[1],h=historic.lines.findIndex(v=>H(v)===role.sourceSHA);assert.ok(h>=0);assert.equal(historic.lines[h],source);assert.equal(currentTrailingUrlReading(role.kind,source,historic.result[h]),false);const legacy=structuredClone(prior.body);legacy[1].result[i]=historic.result[h];const legacyBefore=JSON.stringify(legacy),repaired=projectEarlyTrailingUrlBody(p.rawSHA,legacy);assert.notEqual(repaired,legacy);assert.ok(currentTrailingUrlReading(role.kind,source,repaired[1].result[i]));assert.equal(JSON.stringify(legacy),legacyBefore);assert.equal(repaired[1].unresolved,legacy[1].unresolved);assert.ok(repaired[1].result.every((v,j)=>j===i||v===legacy[1].result[j]));assert.ok(repaired.every((v,j)=>j===1||v===legacy[j]));corrected++;
  const alternative=structuredClone(prior.body);alternative[1].result[i]='瀏覽操作教學影片：'+source.match(/https?:\/\/[^\s]+$/u)[0];assert.equal(projectEarlyTrailingUrlBody(p.rawSHA,alternative),alternative);
  const wrong=structuredClone(prior.body);wrong[1].result[i]='不必觀看操作教學影片：https://invalid.example/';assert.equal(projectEarlyTrailingUrlBody(p.rawSHA,wrong),wrong);
  const duplicate=structuredClone(prior.body);duplicate[1].lines.push(source);duplicate[1].result.push(old);assert.equal(projectEarlyTrailingUrlBody(p.rawSHA,duplicate),duplicate);
  assert.equal(projectEarlyTrailingUrlBody('0'.repeat(64),prior.body),prior.body);
 }
 assert.equal(corrected,13);assert.equal(unchanged,13);
});
test('early application display uses the projection without modifying the private archive or bypassing the current frame checks',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 assert.match(app,/readingBody=projectEarlyTrailingUrlBody\(raw.sha,prior.body\)/u);
 assert.match(app,/j.sections=readingBody;j.imageSections=prior.images/u);
 assert.match(app,/readBundledCompletedVisualFrame\(entry.prior,page,\{current:active,body:j.sections\[page-1\]/u);
 assert.match(app,/readBundledCompletedVisualFrame\(prior,page,\{current:live,body:j.sections\[page-1\]/u);
});
