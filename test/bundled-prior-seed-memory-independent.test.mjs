import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
const start=Math.max(app.indexOf('        const publicSeedReadings='),app.indexOf('        let publicSeedPending=null;'));
const stop=app.indexOf('        // Earlier reviewed backfill',start)>=0?app.indexOf('        // Earlier reviewed backfill',start):app.indexOf('        const batchDraft=',start);
const seam=app.slice(start,stop);
const draftStart=app.indexOf('          let cachedDraft=null;');
const draftEnd=app.indexOf('          if(!a&&coverageDoc.renderComparison',draftStart);
const draftSeam=app.slice(draftStart,draftEnd);
const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
test('fresh browser with optional memory disabled, bundled prior before cached draft, once per page',async()=>{
 const u={text:'source'},v={text:'other'},blocked=new Set(),pairs=new Map();let reads=0,cacheCalls=0,live=true,received;
 const receipt={text:'核准譯文',current:()=>live};
 const factory=new AsyncFunction('syntheticPublic','alternatePageContext','batchOverridden','batchReadings','readReviewedPublicContextualSeedPage','doc','section','scope','profile','terms','context','revision','current','memoryOption',`
 const coverageDoc=doc,s=section,exactScope=scope,j={profile},renderContext=context,automaticRevision=revision,batchCurrent=current,pairCommitCurrent=current,coverageRevision=()=>revision;
 ${seam}
 return {freshPublicSeed,publicSeedReadings:typeof publicSeedReadings==='undefined'?null:publicSeedReadings};
 `);
 const read=async args=>{reads++;received=args;return new Map([[u,receipt],[v,receipt]].filter(([owner])=>!args.blocked(owner)));};
 const revision=[1],context={},sourceProof={},current=()=>true;
 const f=await factory(false,sourceProof,owner=>blocked.has(owner),pairs,read,{}, {},'fab:document-x','fab',[],context,revision,current,{checkbox:{checked:false}});
 assert.equal(await f.freshPublicSeed(u),receipt,'memory-off browser must receive the exact approved target');
 assert.equal(reads,1);assert.equal(received.sourceProof,sourceProof);assert.equal(received.current,current);assert.equal(received.committedCurrent,current);
 const resolve=new AsyncFunction('u','freshPublicSeed','readSourceBoundDraft','remembered','bundledBackfillReadings',`
 const historicalDraftPage=null,coverageDoc={},fullSopOffline=false,syntheticPublic=false,memoryOption={checkbox:{checked:false}},onlineDraftMemory=[];
 const abrasiveBath=null,nativeObjective=null,lexicalLabel=null,builtinText=null,autoHit=null,controlledDraft=null,panelLabel=null,conflict=false,cache=null,cacheKey=null,memoArgs=null,preserveInstruction=()=>false;
 ${draftSeam}
 return {a,cachedDraft};`);
 const cache=()=>{cacheCalls++;return {text:'舊草稿'};};
 const result=await resolve(u,f.freshPublicSeed,cache,null,new Map());
 assert.equal(result.a.text,'核准譯文');assert.equal(result.priorSeedReceipt,receipt);assert.equal(cacheCalls,0);
 assert.equal((await resolve(u,f.freshPublicSeed,cache,'手動覆寫',new Map())).a.text,'手動覆寫');assert.equal(cacheCalls,0);
 blocked.add(u);assert.equal(await f.freshPublicSeed(u),null);assert.equal((await resolve(u,f.freshPublicSeed,cache,null,new Map())).a.text,'舊草稿');
 pairs.set(v,{});assert.equal(await f.freshPublicSeed(v),null);pairs.delete(v);live=false;assert.equal(await f.freshPublicSeed(v),null);
 assert.equal(reads,1);
 for(const [synthetic,proof] of [[true,sourceProof],[false,null]]){const skipped=await factory(synthetic,proof,()=>false,new Map(),read,{}, {},'fab:document-x','fab',[],context,revision,current,{checkbox:{checked:false}});assert.equal(skipped.publicSeedReadings.size,0);}
 assert.equal(reads,1);
 assert.match(app,/const intactLogicalSourceBlocked=.*publicSeedReadings\.has\(u\)/);
 assert.match(app,/const paragraphBlocked=.*publicSeedReadings\.has\(u\)/);
});
