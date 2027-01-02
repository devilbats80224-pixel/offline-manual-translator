import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createReadStream} from 'node:fs';
import {readFile,readdir} from 'node:fs/promises';
import {liteName,liteManifestName,verifyRetainedLiteArtifact} from './retained-lite-lane.mjs';
const args=process.argv.slice(2);
assert.ok(args.length===0||(args.length===1&&['--full-only','--release'].includes(args[0])),'Expected default CI bundle or explicit --full-only / --release distribution');
const fullOnly=args[0]==='--full-only',release=args[0]==='--release';
const approvedReceipt='approved-derived-model-release.json';
const wantedPublic=await readFile('dist/'+approvedReceipt,'utf8').then(JSON.parse).catch(e=>{if(e.code==='ENOENT')return null;throw e;});
if(wantedPublic){assert.equal(wantedPublic.title,'核對的半導體專業翻譯語料與關聯庫');assert.equal(wantedPublic.wholeManualOriginalsIncluded,false);assert.equal(wantedPublic.wholePageFramesIncluded,false);assert.equal(wantedPublic.unapprovedDraftsIncluded,false);assert.ok(wantedPublic.bundleGraphs?.length&&wantedPublic.bundleGraphs.every(x=>x.blockedArchiveInputs===0));}
const expected=[...(wantedPublic?[approvedReceipt]:[]),'維修手冊_離線翻譯.html','sop-contextual-session-v1.mjs',...(!fullOnly?[liteName,liteManifestName]:[]),...(!fullOnly&&!release?['ci-no-model-test-fixture.html']:[])];
if(fullOnly||release){
 const entries=await readdir('dist',{withFileTypes:true});
 assert.ok(entries.every(e=>e.isFile()),'Explicit distribution must contain regular files only');
 assert.deepEqual(entries.map(e=>e.name).sort(),[...expected,'SHA256SUMS'].sort(),'Explicit distribution contains an unexpected artifact');
}
const manifest=(await readFile('dist/SHA256SUMS','utf8')).trim().split(/\r?\n/u).map(x=>x.match(/^([a-f0-9]{64})  ([^/\\]+\.(?:html|mjs|json))$/u));
assert.equal(manifest.length,expected.length,fullOnly?'Expected exactly full HTML and shared contextual protocol module':release?'Expected exactly full and independently retained Lite distribution':'Expected full HTML, public Lite HTML/provenance, transient CI fixture and contextual protocol module');
assert.ok(manifest.every(Boolean),'SHA256 manifest format differs from the generated artifact');
assert.deepEqual(manifest.map(x=>x[2]).sort(),expected.sort());
for(const [,sha,file] of manifest){
 const h=createHash('sha256');
 for await(const chunk of createReadStream('dist/'+file))h.update(chunk);
 assert.equal(h.digest('hex'),sha,file+': downloaded HTML differs from the Linux build');
}

if(!fullOnly)await verifyRetainedLiteArtifact();
