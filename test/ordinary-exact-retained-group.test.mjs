import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import catalogue from '../src/known-recovered-retained-reading-catalog.json' with {type:'json'};
import pack from '../src/public-draft-result-pack.json' with {type:'json'};
import {recoveredMaintenanceReading} from '../src/recovered-maintenance-reading.mjs';
import {prepareExactRecoveredRetainedGroupReading} from '../src/exact-recovered-retained-body-reading.mjs';
import {bindNativeRecoveredTranslationAuthority} from '../src/native-recovered-translation-authority.mjs';
import {screenReading} from '../src/upload-coverage.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),edition='6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7';
const pin=catalogue.groups.find(x=>x[0]===edition&&x[1]===5&&x[2]===6),old=pack.find(x=>x.rawSHA===edition).body[4];
const source='4.2 Chamber Cleaning(Continued): Once the chamber has been thoroughly cleaned, perform a final wipe down using the HT5790S-EHS MiraSAT™ MiraWIPE®. Continue wiping the chamber surfaces with fresh MiraSAT wipes until no visible residue remains on the wipe. This confirms the completion of the cleaning process.';
test('current exact retained whole group takes precedence over the stale ordinary grammar target without provider or Store authority',async()=>{
 assert.equal(H(source),pin[3]);assert.equal(pin[6].length,2);assert.deepEqual(pin[6].map(m=>H(old.lines[m[0]])),pin[6].map(m=>m[1]));
 const text=catalogue.targets[pin[4]],oldText=recoveredMaintenanceReading(source).text;assert.notEqual(H(oldText),pin[4]);assert.equal(H(text),pin[4]);
 assert.equal(screenReading(source,text,{maintenance:true,nativePageLines:[source]}).state,'reading-screen-clear');
 const runtime=readFileSync(new URL('../src/native-split-clip-runtime.mjs',import.meta.url),'utf8'),begin=runtime.indexOf('export async function translateAdjacentLogicalReading('),end=runtime.indexOf('export function readAdjacentLogicalDraft(',begin);
 const body=runtime.slice(begin,end).replace('export async function','async function'),make=new Function('deps',`const {readAdjacentLogicalReading,adjacentLogicalReadings,adjacentLogicalDrafts,same,exactReviewedReconstructedContext,compatibleExactRecoveredTerms,prepareExactRecoveredRetainedGroupReading,reviewedReconstructedGroup,compatibleReviewedParagraphTerms,detectDocumentProfile,currentReviewedReconstructedCatalogue,recoveredMaintenanceReading,renderText,screenRecoveredStructuredSourceOnlyDraft,screenClosedSourceOnlyDraft,guardDomainSenseDraft,screenReading,boundedSourceSHA256,bindNativeRecoveredTranslationAuthority}=deps;${body};return translateAdjacentLogicalReading;`);
 function fixture({enabled=true,proof=true}={}){
  let current=true,requests=0,called=0;
  const rows=old.lines.map(x=>({orig:x,text:x})),section={p:5,units:rows},doc={fileDigest:edition,sections:[{}, {}, {}, {},section]},token={source,sourceSHA:pin[3]},terms=new Map(),context={documentDigest:edition,sourcePage:5,nativePageLines:old.lines,maintenanceContext:true,documentMaintenanceContext:true};
  const group=new Map([[token,{section,page:5,first:6,count:2}]]),deps={readAdjacentLogicalReading:(t,d)=>current&&t===token&&d===doc?token:null,adjacentLogicalReadings:group,adjacentLogicalDrafts:new Map(),same:(a,b)=>JSON.stringify(a)===JSON.stringify(b),exactReviewedReconstructedContext:()=>proof,compatibleExactRecoveredTerms:()=>proof,prepareExactRecoveredRetainedGroupReading:()=>{called++;return proof?{text,targetSHA:pin[4],sourceSHA:pin[3],current:()=>current}:null},reviewedReconstructedGroup:()=>({text:oldText,targetSHA:H(oldText)}),compatibleReviewedParagraphTerms:()=>true,detectDocumentProfile:()=>'',recoveredMaintenanceReading,screenRecoveredStructuredSourceOnlyDraft:()=>true,screenClosedSourceOnlyDraft:()=>true,guardDomainSenseDraft:()=>({}),screenReading,boundedSourceSHA256:H,bindNativeRecoveredTranslationAuthority};
  const run=make(deps);return {exec:()=>run(token,doc,{terms,context,ordinaryRetainedReading:enabled,current:()=>current,translate:async()=>{requests++;throw Error('unexpected provider')}}),get requests(){return requests},get called(){return called},stale:()=>{current=false},token,doc,terms};
 }
 const f=fixture(),r=await f.exec();assert.equal(r?.targetSHA,pin[4]);assert.equal(r.reviewedRelation.retainedReadingOnly,true);assert.equal(r.semanticAccepted,false);assert.equal(r.paintAuthority,false);assert.equal(r.automaticStore,false);assert.equal(f.requests,0);assert.equal(f.called,1);
 f.stale();assert.equal(await f.exec(),null);
 for(const config of [{enabled:false},{proof:false}]){const g=fixture(config),old=await g.exec();assert.notEqual(old?.targetSHA,pin[4]);assert.equal(g.called,0);}
 assert.equal(prepareExactRecoveredRetainedGroupReading({token:{...f.token},doc:f.doc,terms:f.terms,current:()=>true,blocked:()=>false}),null);
});
