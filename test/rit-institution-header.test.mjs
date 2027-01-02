import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {printedLiteralPolicy,verifiedInstitutionHeaderLiteral} from '../src/printed-literal-policy.mjs';
import {renderText} from '../src/core.mjs';
import {screenReading} from '../src/upload-coverage.mjs';
const digest='5b3e3c74885d505247a36a98916158e555458e61ebc71aae0d40313e8023fbe7';
const lines=Array.from({length:24},(_,i)=>'sample '+i);
lines[0]='RIT';lines[1]='Title: P5000 Chamber A - TEOS';lines[5]='RIT SMFL';
const exact={documentDigest:digest,sourcePage:2,sourceOrdinal:0,nativePageLines:lines};
test('a source-bound repeated institution mark is an exact printed literal, not a model translation',async()=>{
 assert.deepEqual(printedLiteralPolicy('RIT',exact),{role:'verified-institution-header',preserve:true,approved:true});
 let model=0;
 assert.deepEqual(await renderText('RIT',new Map(),()=>{model++;throw Error('no inference');},exact),{text:'RIT',caution:false,review:false});
 assert.equal(model,0);
 assert.deepEqual(screenReading('RIT','RIT',exact),{state:'exact-printed-literal',issues:[]});
});

test('same bare token, wrong source context and changed target never receive the scoped role',()=>{
 const change=(index,value)=>lines.map((x,i)=>i===index?value:x);
 const variants=[{}, {...exact,documentDigest:'0'.repeat(64)}, {...exact,sourcePage:3}, {...exact,sourcePage:9},{...exact,sourceOrdinal:1},{...exact,sourceOrdinal:null},
  {...exact,nativePageLines:change(1,'Title: other equipment')},
  {...exact,nativePageLines:change(5,'SMFL')},
  {...exact,nativePageLines:change(8,'RIT')},
  {...exact,nativePageLines:change(8,lines[1])},
  {...exact,nativePageLines:[...lines,'extra']},
  {...exact,nativePageLines:change(0,'RIT source prose')}];
 for(const context of variants)assert.equal(printedLiteralPolicy('RIT',context).approved,false);
 for(const source of ['rit','RIT.','RIT inspection','Visit RIT','RIT and SMFL'])assert.equal(printedLiteralPolicy(source,exact).approved,false);
 assert.equal(printedLiteralPolicy('RIT SMFL').approved,true);
 assert.equal(printedLiteralPolicy('R · I · T').approved,true);
 assert.deepEqual(screenReading('RIT','RIT'),{state:'unchanged-needs-role-review',issues:[]});
 assert.deepEqual(screenReading('RIT','unverified alternative',exact),{state:'quality-screen',issues:['printed-institution-header-changed']});
});

test('current ordinary, restore and partial reuse bind the exact source ordinal and bypass paint and learning',()=>{
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8');
 assert.match(app,/verifiedInstitutionHeaderLiteral\(u\.text,\{\.\.\.renderContext,sourceOrdinal:s\.units\.indexOf\(u\)\}\)[\s\S]*?sourceInstitutionHeader:true\},remembered:null,builtinText:null,autoHit:null/);
 assert.match(app,/verifiedInstitutionHeaderLiteral\(u\.text,\{\.\.\.restoredContext,sourceOrdinal:k\}\)[\s\S]*?restoredRow\.result\[k\]=u\.text;[\s\S]*?put\(u,null\);continue;/);
 assert.match(app,/verifiedInstitutionHeaderLiteral\(u\.text,\{\.\.\.partialContext,sourceOrdinal:k\}\)[\s\S]*?revisedResults\[k\]=u\.text;revisedUnresolved\[k\]=false;stagedPuts\.push\(\(\)=>u\.put\(null\)\);continue;/);
 assert.doesNotMatch(app,/\$\('learning-collect'\)\.checked/u);
 assert.match(app,/if\(draft\.sourceInstitutionHeader\)\{[\s\S]*?sourceOrdinal:lines\.length[\s\S]*?u\.put\(null\);\s*\}\s*else if\(draft\.primaryOnly/);
});

test('actual RIT restore branch publishes original through the shared staged page commit, and stale proof never writes',()=>{
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8');
 const rowStart=app.indexOf('let storedChecked=false;'),rowEnd=app.indexOf('const safety=',rowStart);
 const roleStart=app.indexOf('if(verifiedInstitutionHeaderLiteral(u.text,{...restoredContext,sourceOrdinal:k}))',rowEnd),roleEnd=app.indexOf('const feed=',roleStart);
 const commitStart=app.indexOf('if(stagedMemory){',app.indexOf('const publicCurrent=publicPending.every(',roleEnd)),commitEnd=app.indexOf('    }\n    // An approved reading',commitStart);
 assert.ok(rowStart>=0&&rowEnd>rowStart&&roleStart>rowEnd&&roleEnd>roleStart&&commitStart>roleEnd&&commitEnd>commitStart);
 // Select only the actual staged commit block, excluding its surrounding loops.
 const commit=app.slice(commitStart,commitEnd);
 assert.ok(commit.includes('for(const commit of stagedPuts)commit();')&&commit.includes('}else receipt[i]=restoredRow;'));
 const run=new Function('verifiedInstitutionHeaderLiteral','state',`
  const {receipt,j,stagedMemory,restoredContext,u}=state,i=0,originalReceipt=receipt[i],reviewedMemory={current:()=>state.live,actions:new Map()},restoreFooterDrafts=[],restoreSplitReadings=[],closedCaption=null;
  const restoreSplitUnits=new Set(),publicPendingUnits=new Set(),restoreFooterUnits=new Set(),builtin=new Map(),restoredIndependent=new Map(),sourcePage={units:[u]};
  const receiptCurrent=()=>receipt[i]===originalReceipt;let provePublicResult=true;
  `+app.slice(rowStart,rowEnd)+`
  for(const [k,unit] of [[0,u]]){const u=unit,trace=state.trace;
  `+app.slice(roleStart,roleEnd)+`
   state.fellThrough=true;
  }
  state.beforeCommit={target:receipt[0].result[0],unresolved:receipt[0].unresolved[0],puts:[...state.puts]};
  `+commit+'if(restoredIndependent.get(restoredRow)?.size!==0)throw Error("foreign independent owner in institution-only fixture");return provePublicResult;');
 const setup=(stagedMemory=true,live=true,restoredContext=exact)=>{
  const state={stagedMemory,live,restoredContext,receipt:[{result:['wrong institution'],unresolved:[true]}],j:{publicResultRevision:'old'},puts:[],fellThrough:false,trace:{stages:[]}};
  state.u={text:'RIT',put:value=>state.puts.push(value)};return state;
 };
 const staged=setup();assert.equal(run(verifiedInstitutionHeaderLiteral,staged),null);
 assert.deepEqual(staged.beforeCommit,{target:'wrong institution',unresolved:true,puts:[]});
 assert.deepEqual(staged.receipt[0],{result:['RIT'],unresolved:[false]});assert.deepEqual(staged.puts,[null]);assert.equal(staged.j.publicResultRevision,undefined);assert.equal(staged.fellThrough,false);assert.deepEqual(staged.trace.stages,['institution-literal']);
 const ordinary=setup(false);assert.equal(run(verifiedInstitutionHeaderLiteral,ordinary),null);assert.deepEqual(ordinary.puts,[null]);assert.equal(ordinary.receipt[0].result[0],'RIT');
 const stale=setup(true,false);assert.throws(()=>run(verifiedInstitutionHeaderLiteral,stale),/已核對譯文來源已變動/);assert.deepEqual(stale.puts,[]);assert.equal(stale.receipt[0].result[0],'wrong institution');assert.equal(stale.receipt[0].unresolved[0],true);
 const foreign=setup(true,true,{...exact,documentDigest:'0'.repeat(64)});assert.equal(run(verifiedInstitutionHeaderLiteral,foreign),true);assert.equal(foreign.fellThrough,true);assert.deepEqual(foreign.trace.stages,[]);assert.deepEqual(foreign.puts,[]);assert.equal(foreign.receipt[0].result[0],'wrong institution');
});
test('actual RIT ASML reticle diagram school marks are two exact printed source identifiers, never translated or duplicated into the diagram',async()=>{
 const {default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),{default:records}=await import('../src/current-zero-raster-vector-reading.json',{with:{type:'json'}}),{boundedSourceSHA256}=await import('../src/bounded-source-sha.mjs');
 const p=packs.find(v=>v.id==='rit-asml'),e=records.entries.find(v=>v.id===p.id&&v.page===2),nativePageLines=p.body[1].lines;
 assert.equal(boundedSourceSHA256(JSON.stringify(nativePageLines)),e.nativeSourceRowsSHA);assert.deepEqual(nativePageLines.flatMap((v,i)=>v==='RIT'?[i]:[]),[15,16]);
 for(const sourceOrdinal of [15,16]){const ctx={documentDigest:p.rawSHA,sourcePage:2,sourceOrdinal,nativePageLines};assert.deepEqual(printedLiteralPolicy('RIT',ctx),{role:'verified-institution-header',preserve:true,approved:true});assert.deepEqual(await renderText('RIT',new Map(),()=>{throw Error('diagram label cannot infer');},ctx),{text:'RIT',caution:false,review:false});assert.deepEqual(screenReading('RIT','RIT 轉',ctx),{state:'quality-screen',issues:['printed-institution-header-changed']});assert.deepEqual(screenReading('RIT','RIT',ctx),{state:'exact-printed-literal',issues:[]});for(const wrong of [{sourcePage:3},{sourceOrdinal:14},{documentDigest:'a'.repeat(64)},{nativePageLines:nativePageLines.map((v,i)=>i===8?v+' foreign':v)}])assert.equal(verifiedInstitutionHeaderLiteral('RIT',{...ctx,...wrong}),false);}
});

test('current independently reviewed exact Yale page-three attribution and Utah dated revision retain original identity without translation',async()=>{
 const {default:docs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),{renderText}=await import('../src/core.mjs'),{screenReading}=await import('../src/upload-coverage.mjs');
 for(const [id,page,ordinal] of [['yale-kla-p7',3,7],['kla-tencor-utah',7,20]]){
  const d=docs.find(x=>x.id===id),nativePageLines=d.nativeSkeleton[page-1].units.map(u=>u.orig),source=nativePageLines[ordinal],ctx={documentDigest:d.rawSHA,sourcePage:page,sourceOrdinal:ordinal,nativePageLines};
  assert.deepEqual(printedLiteralPolicy(source,ctx),{role:'verified-institution-header',preserve:true,approved:true});assert.deepEqual(await renderText(source,new Map(),()=>{throw Error('original public attribution must not infer');},ctx),{text:source,caution:false,review:false});
  assert.equal(screenReading(source,source,ctx).state,'exact-printed-literal');
  for(const bad of [{sourcePage:page+1},{sourceOrdinal:ordinal-1},{documentDigest:'f'.repeat(64)},{nativePageLines:nativePageLines.map((x,i)=>i===0?x+' foreign':x)}])assert.equal(verifiedInstitutionHeaderLiteral(source,{...ctx,...bad}),false);
 }
});
