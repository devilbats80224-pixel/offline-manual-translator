import test from 'node:test';
import assert from 'node:assert/strict';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
import {screenReading} from '../src/upload-coverage.mjs';
import {conditionScreen} from '../src/whole-source-operational-screen.mjs';
import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';

test('printed decade prefix is temporal not a negative engineering number',()=>{
 const s='A mid- 1980’s tool uses 436nm light. An early-1990’s era stepper uses 365nm light.',t='1980 年代中期的機台使用 436nm 光。1990 年代初期的步進式曝光機使用 365nm 光。';
 assert.deepEqual(translationIssues(s,t,true),[]);const proof=printedNumericInvariant(s,t);assert.equal(proof.exact,true);assert.equal(proof.rawOrderMatch,true);assert.equal(screenReading(s,t).state,'reading-screen-clear');assert.equal(printedNumericInvariant(s,s).exact,true);
 for(const wrong of [t.replace('中期','末期'),t.replace('中期',''),t.replace('1980','-1980'),t.replace('436nm','436mm'),t.replace('1990','1980')])assert.equal(printedNumericInvariant(s,wrong).exact,false);
 for(const source of ['Apply -1980 V.','Keep - 1980 V.','Use 1980-1990 V.','A mid-1981 tool uses 436nm.'])assert.equal(printedNumericInvariant(source,source.replace(/-/gu,' ')).exact,false);
});
test('actual KLA split procedure sub-threshold and physical fit inability keep exact intended meaning',()=>{
 // Already checked-in, exact public source role; no source data expansion.
 const s='Standard operating procedure for the KLA P-7 Contact Profiler. The KLA P-7 is a stylus contact profiler capable of measuring up to 150 mm scan lengths and sub- 10 nm step heights. The stylus has a 2 μm tip radius and 60° bevel. This system is ideal for measuring thin film step heights, surface roughness, and etch depths. It is not ideal for exceptionally soft substrates (as the stylus may damage the sample), step heights over 440 μm (as this will damage the stylus), and step';
 const tail='heights where the feature width is smaller than 2 μm (as the stylus will not fit into the feature).',lines=['Purpose',s,tail,'Scope'];
 const a=readApprovedDomainRelation(s,lines),b=readApprovedDomainRelation(tail,lines);assert.ok(a&&b);
 assert.equal(printedNumericInvariant(s,a).exact,true);assert.deepEqual(translationIssues(s,a,true),[]);assert.equal(conditionScreen(tail,b),true);assert.equal(screenReading(s,a,{maintenance:true}).state,'reading-screen-clear');assert.equal(printedNumericInvariant(s,s).exact,true);
 for(const replacement of ['10 nm','至少 10 nm','不低於 10 nm','不得低於 10 nm','低於 -10 nm','低於 10 mm','低於 11 nm'])assert.equal(printedNumericInvariant(s,a.replace('低於 10 nm',replacement)).exact,false);
 for(const wrong of [b.replace('無法進入','不得進入'),b.replace('無法進入','可以進入')])assert.equal(conditionScreen(tail,wrong),false);
 assert.equal(conditionScreen('Do not insert the stylus into the feature.','探針無法進入該特徵。'),false);
});
test('lexical threshold only for exact positive dimensional form; true sign/range remains strict',()=>{
 for(const [s,t] of [['A sub-8 nm feature width is measured.','測量小於 8 nm 的特徵寬度。'],['A sub- 2.5 μm step height is measured.','測量低於 2.5 μm 的階差高度。']]){
  assert.equal(printedNumericInvariant(s,t).exact,true);assert.equal(printedNumericInvariant(s,t.replace(/低於|小於/u,'等於')).exact,false);assert.equal(printedNumericInvariant(s,t.replace(/低於|小於/u,'不小於')).exact,false);
 }
 for(const [s,t] of [['Maintain -10 nm step height.','維持 10 nm 階差高度。'],['Maintain 2-10 nm step heights.','維持 2 至 10 nm 階差高度。'],['A SUB-10 nm step height.','低於 10 nm 的階差高度。'],['A sub- -10 nm step height.','低於 10 nm 的階差高度。'],['Use separate 10 nm and sub-10 nm step heights.','使用低於 10 nm 及 10 nm 的階差高度。']])assert.equal(printedNumericInvariant(s,t).exact,false);
});

test('reviewed bilingual decade spelling proves matching Chinese year/phase and original parenthetical temporal label',()=>{
 const source='A late-1990’s tool uses 10W at -2 V.',target='一九九○年代末期（late-1990’s）的機台在 -2 V 時使用 10W。';
 // Order of actual engineering quantities remains mandatory.
 const right='一九九○年代末期（late-1990’s）的機台使用 10W，電壓為 -2 V。';
 assert.equal(printedNumericInvariant(source,right).exact,true);
 assert.equal(printedNumericInvariant(source,right).rawOrderMatch,true);
 assert.equal(printedNumericInvariant(source,target).exact,false);
 for(const wrong of [right.replace('一九九○','一九八○'),right.replace('末期','初期'),right.replace('late-1990','early-1990'),right.replace('late-1990','late-1980'),right.replace('一九九○年代末期',''),right.replace('-2 V','2 V'),right.replace('10W','10mW')])assert.equal(printedNumericInvariant(source,wrong).exact,false);
 for(const s of ['Apply -1990 V.','Use 1980-1990 V.','A late-1990’s tool has -1990 V.'])assert.equal(printedNumericInvariant(s,s.replace(/-1990/gu,'1990')).exact,false);
});
