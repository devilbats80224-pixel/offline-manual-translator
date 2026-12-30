import test from 'node:test';
import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {parseGlossary,glossarySeed,renderText} from '../src/core.mjs';
import {readBoundMaintenanceFigureCaption} from '../src/supply-labels.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {conditionScreen,exactBrandOrder} from '../src/whole-source-operational-screen.mjs';
import {resolveRetainedKnownBodyReading} from '../src/retained-missing-body-reading.mjs';
import {boundedSourceSHA256 as sha} from '../src/bounded-source-sha.mjs';
const cases=[['foamtec-06',5,12,5,'9','使用棉棒去除塞孔中的殘留物。'],['foamtec-33',2,19,12,'1','鐘擺閥步進馬達仍保留原位。']];
test('actual two native unrendered captions recover exact source-qualified complete reading without provider',async()=>{
 for(const [id,page,i,anchor,figure,body] of cases){const p=packs.find(q=>q.id===id),b=p.body[page-1],source=b.lines[i],terms=parseGlossary(glossarySeed),lines=b.lines.slice(),context={maintenanceContext:true,nativePageLines:lines,documentDigest:p.rawSHA,sourcePage:page,sourceOrdinal:i,allowInstructionRetry:false,allowSentenceRetry:false};assert.equal(readBoundMaintenanceFigureCaption(source,figure,source.split(': ')[1],lines,terms),body);
  let calls=0;const draft=await renderText(source,terms,()=>{calls++;throw Error('no provider');},context);assert.equal(calls,0);assert.equal(draft.text,'圖 '+figure+'：'+body);assert.equal(draft.review,false);assert.ok(printedNumericInvariant(source,draft.text).exact);assert.ok(conditionScreen(source,draft.text));assert.ok(exactBrandOrder(source,draft.text));
  const section=structuredClone(p.nativeSkeleton[page-1]),doc={fileDigest:p.rawSHA,sections:Array.from({length:p.pages},(_,k)=>k===page-1?section:{p:k+1,units:[]})},unit=section.units[i],owner={owner:{role:'native-extraction-source-items-only',sourceSHA:sha(unit.orig),geometrySHA:sha('isolated fixture owner')},current:()=>true};
  const r=await resolveRetainedKnownBodyReading({job:{doc},doc,section,ordinal:i,unit,owner,terms,context,revisionKey:'caption',excluded:false,installedSourceCurrent:()=>true,current:()=>true,ordinary:true});assert.equal(r?.text,draft.text);assert.equal(r?.paintAuthority,false);assert.equal(r?.saveAuthority,false);
  for(const edit of [x=>x[anchor]='Unrelated instruction',x=>x[anchor]=x[anchor].replace('Fig '+figure,'Fig 77'),x=>x.push(x[anchor]),x=>x.push(source)]){const x=lines.slice();edit(x);assert.equal(readBoundMaintenanceFigureCaption(source,figure,source.split(': ')[1],x,terms),null);}
  const custom=parseGlossary(glossarySeed);Object.defineProperty(custom,'userKeys',{value:new Set([id==='foamtec-06'?'plug holes':'stepper motor'])});assert.equal(readBoundMaintenanceFigureCaption(source,figure,source.split(': ')[1],lines,custom),null);
 }
});

test('bound caption roles follow actual figure identity and equivalent named equipment outside installed editions',()=>{
 const terms=parseGlossary(glossarySeed),source='Fig 12: Isolation valve stepper motor remains in place',body='Isolation valve stepper motor remains in place',anchor='Ensure to leave isolation valve stepper motor attached to valve body for the initial portion of PM procedure (See Fig 12)',lines=[anchor,source];
 assert.equal(readBoundMaintenanceFigureCaption(source,'12',body,lines,terms),'隔離閥步進馬達仍保留原位。');
 assert.equal(readBoundMaintenanceFigureCaption(source,'12','Pendulum valve stepper motor remains in place',lines,terms),null);
 assert.equal(readBoundMaintenanceFigureCaption(source,'12',body,[anchor,'Do not leave isolation valve stepper motor attached.',source],terms),null);
 const caption='Fig 3: Using swabs to remove residue in plug holes',step='Using IPA dampen the HT9876-4 swabs. Also use HT9876-4 to remove any process residue in the plug holes (See Fig 3)';
 assert.equal(readBoundMaintenanceFigureCaption(caption,'3',caption.split(': ')[1],[step,caption],terms),'使用棉棒去除塞孔中的殘留物。');
 assert.equal(readBoundMaintenanceFigureCaption(caption,'3',caption.split(': ')[1],[step.replace('use HT9876-4','use HT9999-4'),caption],terms),null);
});
