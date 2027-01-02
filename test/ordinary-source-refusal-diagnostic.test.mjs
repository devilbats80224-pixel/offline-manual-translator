import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {matchBoundedNativeLineShows,matchRecoveredPhysicalLineShows} from '../src/native-recovered-line-matching.mjs';
import {resolveAdaptiveParagraphStyles,resolveRecoveredAdaptiveParagraphStyles,mergeAdaptiveUnderlineStyles} from '../src/pdf-adaptive-paragraph-style.mjs';
const scope=[0,0,20,10],row=(text,bounds=[1,1,9,5],eligible=true)=>({text,bounds,eligible});
test('owner diagnostic exact native line predicate only, existing result unchanged',()=>{
 for(const [rows,q,source,expected] of [
  [[row('Alpha',undefined,false)],scope,'Alpha','m4'],
  [[row('Alpha',[25,1,30,5])],scope,'Alpha','m5'],
  [[row('Quartz')],scope,'Alpha','m6'],
  [[row('Alpha')],scope,'Alpha Beta','m7'],
  [[],scope,'Alpha','m1'],
 ]){
  const notes=[],args={microIdentity:true,onRefusal:c=>notes.push(c)};
  const observed=matchBoundedNativeLineShows(rows,q,source,args);
  assert.deepEqual(observed,matchBoundedNativeLineShows(rows,q,source,{microIdentity:true}));
  assert.deepEqual(notes,[expected]);
  assert.deepEqual(matchBoundedNativeLineShows(rows,q,source,{...args,onRefusal:()=>{throw Error('observer');}}),observed);
 }
 const notes=[];assert.deepEqual(matchRecoveredPhysicalLineShows([row('A')],scope,'A',{onRefusal:c=>notes.push(c)}),[[0]]);assert.deepEqual(notes,[]);
 assert.equal(matchRecoveredPhysicalLineShows([row('A')],scope,'',{onRefusal:c=>notes.push(c)}),null);assert.deepEqual(notes,['m9']);
 notes.length=0;assert.deepEqual(matchBoundedNativeLineShows([row('Alpha'),row('Beta')],scope,'Alpha Beta',{microIdentity:true,onRefusal:c=>notes.push(c)}),[[0,1]]);assert.deepEqual(notes,[]);
});
test('owner diagnostic exact existing style and underline refusal predicates, not color/geometry acceptance',()=>{
 const source='Inspect the inventory of ceramic tiles.',target='檢查陶瓷磚的庫存。',base={ink:'#000000',bold:false,italic:false},args={source,target,runs:[{text:source,...base}],approvedTargetCurrent:()=>true};
 for(const [changed,expected] of [[{runs:[]},'p1'],[{runs:[{text:'Foreign',...base}]},'p2'],[{approvedTargetCurrent:()=>false},'p3'],[{source:'ABCD',runs:[{text:'AB',...base},{text:'CD',...base,bold:true}]},'p4'],[{runs:[{text:source,...base,ink:'#aa0000'}]},'p5']]){
  const notes=[],input={...args,...changed};assert.equal(resolveAdaptiveParagraphStyles({...input,onRefusal:c=>notes.push(c)}),null);assert.equal(resolveAdaptiveParagraphStyles(input),null);assert.deepEqual(notes,[expected]);assert.equal(resolveAdaptiveParagraphStyles({...input,onRefusal:()=>{throw Error('observer');}}),null);
 }
 const notes=[],plan=resolveAdaptiveParagraphStyles({...args,onRefusal:c=>notes.push(c)});assert.ok(plan);assert.deepEqual(notes,[]);
 assert.equal(mergeAdaptiveUnderlineStyles({source,target,plan:null,marks:[],shows:[],onRefusal:c=>notes.push(c)}),null);assert.deepEqual(notes,['u1']);
 notes.length=0;assert.equal(mergeAdaptiveUnderlineStyles({source,target,plan,marks:[{}],shows:[],onRefusal:c=>notes.push(c)}),null);assert.deepEqual(notes,['u2']);
 notes.length=0;assert.equal(mergeAdaptiveUnderlineStyles({source,target,plan,marks:[],shows:[],onRefusal:c=>notes.push(c)}),plan);assert.deepEqual(notes,[]);
 assert.equal(resolveRecoveredAdaptiveParagraphStyles({onRefusal:c=>notes.push(c)}),null);assert.deepEqual(notes,['r1']);
});
test('terminal scope diagnostic contains only exact finite owner hash; no new source authority and closed cache replay',async()=>{
 const src=await readFile(new URL('../src/native-ordinary-primary-adaptive-source.mjs',import.meta.url),'utf8'),start=src.indexOf('  const scopedHold=(aggregate,code,detail=null)=>{'),end=src.indexOf("  if(!stage('ordinary-primary-source-style'))",start);
 assert.ok(start>0&&end>start);const code=src.slice(start,end);
 const sha=x=>createHash('sha256').update(x).digest('hex'),styleSource='Invented known source owner.',expected='asp-m5o-3-'+sha(styleSource);
 let valid=true,notes=[],hold=x=>{notes.push(x);return null;},stage=x=>{notes.push(x);return true;};
 const create=(ordinal,source=styleSource,groupMembers=null)=>new Function('hold','stage','selectedRows','styleSource','sha','live','groupMembers',code+'\nreturn scopedHold;')(hold,stage,[{ordinal}],source,sha,()=>valid,groupMembers);
 const observed=create(2);assert.equal(observed('ordinary-primary-source-line-show-missing','m5'),null);assert.deepEqual(notes,['ordinary-primary-source-line-show-missing',expected]);
 notes=[];assert.equal(observed('ordinary-primary-source-line-show-missing','m7','n10'),null);assert.deepEqual(notes,['ordinary-primary-source-line-show-missing','asp-m7o-3-'+sha(styleSource),'asp-n10o-3-'+sha(styleSource)]);
 notes=[];assert.equal(observed('ordinary-primary-source-line-show-missing','raw private content'),null);assert.deepEqual(notes,['ordinary-primary-source-line-show-missing']);
 notes=[];assert.equal(create(2,styleSource,[2,3])('ordinary-primary-source-line-show-missing','m5'),null);assert.deepEqual(notes,['ordinary-primary-source-line-show-missing','asp-m5g-3-'+sha(styleSource)]);
 notes=[];valid=false;assert.equal(observed('ordinary-primary-source-line-show-missing','m5'),null);assert.deepEqual(notes,['ordinary-primary-source-line-show-missing']);
 valid=true;notes=[];assert.equal(create(6000)('ordinary-primary-source-line-show-missing','m5'),null);assert.deepEqual(notes,['ordinary-primary-source-line-show-missing']);
 const scopeSrc=await readFile(new URL('../src/pdf-preview-scope.mjs',import.meta.url),'utf8'),a=scopeSrc.indexOf('function createCachedAdaptiveObservation('),b=scopeSrc.indexOf('// A no-figure-paint promotion',a);
 assert.ok(a>=0&&b>a);
 const factory=new Function('adaptiveReplayStages',scopeSrc.slice(a,b)+'\nreturn createCachedAdaptiveObservation;')(new Set(['ordinary-primary-source-line-show-missing']));
 const pass=factory(()=>{});pass.emit('ordinary-primary-source-line-show-missing');pass.emit(expected);pass.emit('asp-n10o-3-'+sha(styleSource));pass.emit('asp-n80o-3-'+sha(styleSource));pass.emit('asp-m5o-6001-'+sha(styleSource));pass.emit('asp-x5o-3-'+sha(styleSource));pass.emit('raw private content');const replay=[];assert.equal(pass.rebind(x=>replay.push(x),()=>true),true);assert.deepEqual(replay,['ordinary-primary-source-line-show-missing',expected,'asp-n10o-3-'+sha(styleSource)]);
 assert.match(src,/if\(!identity\)return scopedHold\('ordinary-primary-source-line-show-missing','l1'\)/u);
 assert.match(src,/if\(!semanticRuns\)return scopedHold\('ordinary-primary-source-style-semantic-held','s1'\)/u);
 assert.match(src,/if\(!stylePlan\)return scopedHold\('ordinary-primary-source-style-semantic-held',plainStylePlan\?underlineRefusal/u);
});

test('closed mismatch causal flags distinguish actual prefix path exits without admitting a mismatch',()=>{
 const cases=[
  [[row('ﬁ')],'fi','m6','n01'],
  [[row('AlphaBeta')],'Alpha','m6','n02'],
  [[row('Quartz')],'Alpha','m6','n04'],
  [[row('Alpha'),row('Beta',undefined,false)],'Alpha Beta','m7','n08'],
  [[row('Alpha'),row('Beta',[25,1,30,5])],'Alpha Beta','m7','n10'],
  [[row('Alpha'),row('Quartz')],'Alpha Beta','m7','n24'],
  [[row('Alpha')],'Alpha Beta','m7','n40']
 ];
 for(const [rows,source,reason,detail] of cases){const notes=[];assert.deepEqual(matchBoundedNativeLineShows(rows,scope,source,{microIdentity:true,onRefusal:(c,d)=>notes.push([c,d])}),[]);assert.deepEqual(notes,[[reason,detail]]);assert.deepEqual(matchBoundedNativeLineShows(rows,scope,source,{microIdentity:true}),[]);}
 const notes=[];assert.deepEqual(matchBoundedNativeLineShows([row('Alpha'),row('Beta')],scope,'Alpha Beta',{microIdentity:true,onRefusal:(c,d)=>notes.push([c,d])}),[[0,1]]);assert.deepEqual(notes,[]);
});
