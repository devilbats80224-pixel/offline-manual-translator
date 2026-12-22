import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
const original=readFileSync(new URL('../.github/workflows/verify.yml',import.meta.url),'utf8');
function gate(workflow){
 const [,job]=workflow.split(/^  offline-regression:\s*$/mu);
 assert.ok(job);
 const section=job.split(/^  pages-deploy:\s*$/mu)[0];
 assert.match(section,/^    needs: \[bundle, browser, mobile, mobile-retrieval, folder-backup, public-publisher-save\]$/mu);
 assert.match(section,/^          PUBLIC_SAVE_RESULT: \$\{\{ needs\.public-publisher-save\.result \}\}$/mu);
 const command=section.split('\n').find(l=>l.includes('test "$BUNDLE_RESULT"'))?.trim();
 // Run only this exact static, side-effect-free test-command grammar.
 assert.equal(command,['BUNDLE_RESULT','BROWSER_RESULT','MOBILE_RESULT','RETRIEVAL_RESULT','BACKUP_RESULT','PUBLIC_SAVE_RESULT']
  .map(name=>'test "$'+name+'" = success').join(' && '));
 return command;
}
test('public publisher lane stays bound to original artifact and every existing gate',()=>{
 const section=original.split(/^  public-publisher-save:\s*$/mu)[1]?.split(/^  offline-regression:\s*$/mu)[0];
 assert.ok(section);
 assert.match(section,/^    needs: bundle$/mu);
 assert.match(section,/name: offline-html\s+path: dist\s+[-] name: Verify the same candidate bundle\s+run: node scripts\/verify-dist\.mjs/u);
 assert.match(section,/TMPDIR="\$scratch" node test\/public-publisher-save-browser\.mjs/u);
 assert.doesNotMatch(section,/upload-artifact|continue-on-error/u);
 gate(original);
});
test('release gate rejects missing dependency, omitted result, and unsucceeded lane',()=>{
 for(const mutation of [
  original.replace('folder-backup, public-publisher-save]','folder-backup]'),
  original.replace('&& test "$PUBLIC_SAVE_RESULT" = success',''),
  original.replace('PUBLIC_SAVE_RESULT: ${{ needs.public-publisher-save.result }}','PUBLIC_SAVE_RESULT: success'),
 ])assert.throws(()=>gate(mutation));
 const command=gate(original);
 const env=Object.fromEntries(['BUNDLE_RESULT','BROWSER_RESULT','MOBILE_RESULT','RETRIEVAL_RESULT','BACKUP_RESULT','PUBLIC_SAVE_RESULT'].map(key=>[key,'success']));
 assert.equal(spawnSync('/bin/bash',['-c',command],{env,timeout:1000}).status,0);
 for(const state of ['failure','skipped','cancelled','']){
  assert.equal(spawnSync('/bin/bash',['-c',command],{env:{...env,PUBLIC_SAVE_RESULT:state},timeout:1000}).status,1);
 }
});
