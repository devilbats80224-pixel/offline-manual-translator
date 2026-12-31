// Only typed stage and owned Playwright process launch/exit receipt leave
// the isolated public synthetic harness. No raw browser/app log forwarding.
import {spawn} from 'node:child_process';
import {createInterface} from 'node:readline';
import assert from 'node:assert/strict';
import {classifySyntheticStartupLine,pairFailureKinds} from './public-synthetic-process-diagnostic.mjs';
const child=spawn(process.execPath,['test/public-synthetic-semantic-paired-browser.mjs'],{env:{...process.env,DEBUG:'pw:browser',FORCE_COLOR:'0'},stdio:['ignore','pipe','pipe']});
const launched=[],exits=[],typed=[];let startupError=null;
for(const stream of [child.stdout,child.stderr])createInterface({input:stream}).on('line',line=>{
 const a=line.match(/<launched> pid=(\d+)\s*$/u),b=line.match(/\[pid=(\d+)\] <process did exit: exitCode=(\d+|null), signal=([A-Z0-9]+|null)>/u);
 if(!launched.length&&startupError===null)startupError=classifySyntheticStartupLine(line);
 if(a&&launched.length<4)launched.push(Number(a[1]));
 if(b&&exits.length<4)exits.push({pid:Number(b[1]),exitCode:b[2]==='null'?null:Number(b[2]),signal:b[3]==='null'?null:b[3]});
 if(!line.startsWith('{"stage":')||line.length>12000)return;
 try{const o=JSON.parse(line);if(typeof o.stage==='string'&&/^(?:actual-[a-z-]+|launch)$/u.test(o.stage)&&typed.length<2){
  const out={stage:o.stage};for(const k of ['parentBody','parentNativeSave','focusBitmap','fullBitmap','childBody','childNativeSave','scopePrompts','storage','network','modelRequests'])if(Number.isSafeInteger(o[k])&&o[k]>=0&&o[k]<=10)out[k]=o[k];
  if(o.production===false)out.production=false;for(const k of ['foreignRefused','oldReadyIgnored','childDropRefused'])if(o[k]===true)out[k]=true;if(o.actual==='failed'){out.actual='failed';if(pairFailureKinds.has(o.failureKind))out.failureKind=o.failureKind;}
  if(Array.isArray(o.trace))out.trace=o.trace.filter(x=>typeof x==='string'&&x.length<=120&&/^(?:PUBLIC_SYNTHETIC_TRACE (?:parent|child) (?:send|receive) sop:(?:public-synthetic-[a-z-]+|full-open):v1|context-close|page-close|page-crash|console-error|page-error-[A-Za-z]+)$/u.test(x)).slice(0,128);
  typed.push(out);
 }}catch{}
});
const timer=setTimeout(()=>child.kill('SIGTERM'),135000);
const result=await new Promise(resolve=>{child.once('error',()=>resolve({code:null,signal:'spawn-error'}));child.once('close',(code,signal)=>resolve({code,signal}));});clearTimeout(timer);
const processProof={launched,exits,childCode:result.code,childSignal:result.signal,startupError:!launched.length&&result.code!==0?(startupError??'unclassified-prelaunch'):null};
const receipt=typed.at(-1);console.log(JSON.stringify({stage:'public-synthetic-owned-browser-receipt',processProof,receipt:receipt??null}));
assert.equal(result.code,0);assert.equal(result.signal,null);assert.equal(launched.length,1);assert.deepEqual(exits,[{pid:launched[0],exitCode:0,signal:null}]);
assert.equal(receipt?.stage,'actual-public-invented-semantic-pair');
for(const k of ['parentBody','parentNativeSave','focusBitmap','fullBitmap','childBody','childNativeSave'])assert.equal(receipt[k],2,k);
for(const k of ['storage','network','modelRequests'])assert.equal(receipt[k],0,k);
assert.equal(receipt.scopePrompts,5);assert.equal(receipt.production,false);assert.equal(receipt.foreignRefused,true);assert.equal(receipt.oldReadyIgnored,true);assert.equal(receipt.childDropRefused,true);
