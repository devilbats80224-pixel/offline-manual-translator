import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const repo=fileURLToPath(new URL('../',import.meta.url));
const workflow=readFileSync(new URL('../.github/workflows/verify.yml',import.meta.url),'utf8');
const step=workflow.split('      - name: Ensure Traditional Chinese font for raster regression\n')[1]?.split('\n      - name:')[0];
assert.ok(step);
const command=step.startsWith('        run: |\n')
 ?step.split('\n').slice(1).map(line=>line.slice(10)).join('\n')
 :step.trim().replace(/^run: /,'');
const timeoutPath=spawnSync('bash',['-c','command -v timeout'],{encoding:'utf8'}).stdout.trim();
assert.ok(timeoutPath,'native timeout command is required on hosted Ubuntu');

function run(mode){
 const dir=mkdtempSync(join(tmpdir(),'ubuntu-cjk-font-'));
 try{
  const trace=join(dir,'trace'), marker=join(dir,'installed');
  const stub=(name,script)=>writeFileSync(join(dir,name),'#!/bin/bash\nset -eu\n'+script,{mode:0o700});
  stub('fc-list',`printf 'fc-list:%s\\n' "$*" >> "$TRACE"
test "$#" = 2 && test "$1" = ':lang=zh-tw' && test "$2" = family
if [ "$MODE" = probe-error ]; then exit 9; fi
if [ "$MODE" = present ] || [ -f "$MARKER" ]; then echo 'Synthetic zh-TW family'; fi`);
  stub('sudo',`printf 'sudo:%s\\n' "$*" >> "$TRACE"
# Never invoke real sudo: require the exact root-owned timer first.
test "$1" = timeout
exec "$@"`);
  stub('apt-get',`printf 'apt-get:%s\\n' "$*" >> "$TRACE"
case "$MODE" in
  stalled) exec sleep 15;;
  stalled-kill) trap '' TERM; exec sleep 15;;
  install-error) exit 17;;
  missing-after-install) ;;
  *) touch "$MARKER";;
esac`);
  stub('timeout',`printf 'timeout:%s\\n' "$*" >> "$TRACE"
if { [ "$MODE" = stalled ] || [ "$MODE" = stalled-kill ]; } && [ "$3" = apt-get ]; then
  # Only the fixture shortens the production bound; run a real timed command.
  shift 2
  exec "$REAL_TIMEOUT" --kill-after=1s 1s "$@"
fi
exec "$REAL_TIMEOUT" "$@"`);
  const result=spawnSync('bash',['-e','-o','pipefail','-c',command],{
   cwd:repo,encoding:'utf8',timeout:5000,
   env:{...process.env,PATH:dir+':'+process.env.PATH,TRACE:trace,MARKER:marker,MODE:mode,REAL_TIMEOUT:timeoutPath}
  });
  return {status:result.status,error:result.error,stdout:result.stdout,stderr:result.stderr,trace:readFileSync(trace,'utf8')};
 }finally{rmSync(dir,{recursive:true,force:true});}
}
const probe="timeout:--kill-after=5s 30s fc-list :lang=zh-tw family";
const args='apt-get -o Acquire::http::Timeout=30 -o Acquire::https::Timeout=30 -o Acquire::Retries=2 install -y fonts-noto-cjk';
const install='timeout:--kill-after=10s 180s '+args;
const root='sudo:'+install.replace('timeout:','timeout ');
const apt='apt-get:'+args.slice('apt-get '.length);

test('Ubuntu CJK setup checks exact font and installs only the authenticated same package with bounded native timeout/retry',()=>{
 for(const mode of ['present','install']){
  const r=run(mode);
  assert.equal(r.status,0,r.stderr);
  assert.equal(r.trace.split(probe).length-1,2);
  assert.equal(r.trace.split(install).length-1,mode==='present'?0:1);
  assert.equal(r.trace.split(root+'\n'+install+'\n'+apt).length-1,mode==='present'?0:1);
  assert.match(r.stdout,/font-setup: probe/);
  assert.match(r.stdout,/font-setup: verify/);
  assert.match(r.stdout,/font-setup: ready/);
  if(mode==='install')assert.match(r.stdout,/font-setup: install/);
 }
});

test('Ubuntu CJK setup refuses a stalled download, install error, missing exact font or probe error before later gates',()=>{
 for(const [mode,stage] of [['stalled','install'],['stalled-kill','install'],['install-error','install'],['missing-after-install','verify'],['probe-error','probe']]){
  const r=run(mode);
  assert.equal(r.error,undefined,'must fail from the actual bounded command, not outer test timeout');
  assert.notEqual(r.status,0,mode);
  assert.match(r.stderr,new RegExp('font-setup: '+stage+' failed'));
  assert.doesNotMatch(r.stdout,/font-setup: ready/);
  if(mode==='stalled'||mode==='stalled-kill'){
   assert.ok(r.trace.includes(root+'\n'+install+'\n'+apt));
   assert.match(r.stderr,mode==='stalled'?/exit=124/:/exit=137/);
  }
  if(mode==='install-error')assert.match(r.stderr,/exit=17/);
  if(mode==='missing-after-install')assert.match(r.stderr,/actual=empty/);
  if(mode==='probe-error')assert.match(r.stderr,/exit=9/);
  if(mode==='probe-error')assert.doesNotMatch(r.trace,/sudo:/);
 }
});
