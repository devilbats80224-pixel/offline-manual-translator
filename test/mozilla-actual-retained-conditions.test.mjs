import test from 'node:test';import assert from 'node:assert/strict';
import {renderText,parseGlossary} from '../src/core.mjs';import {defaultTerms} from '../src/glossary.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {conditionScreen} from '../src/whole-source-operational-screen.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
import {rebindMozillaPrintedUnits} from '../src/mozilla-literal-rebind.mjs';
import {normalizeMozillaOperationalReading,exactNegativeUntilBeforeCount,exactSequentialBeforeCount} from '../src/mozilla-operational-equivalence.mjs';
import {sourceLines} from './native-authored-prose-cases.mjs';
const sources=[sourceLines.join(' '),'Do not open the valve until the pressure has dropped below 8 kPa. Record the temperature at 25 °C and inspect the filter for cracks. If the display shows error E-17, stop the pump and keep the protective cover closed.'];
// Actual identical Chromium/WebKit outputs, run52321175647; no model replay.
const drafts=['更換馬達前,請先確認電源是否已斷開,且壓力降至12 kPa以下,然後記錄測量值,並檢查安裝表面是否有磨損跡象,再安裝具有指定5毫米間隙的CEE-200型組件,並保持保護蓋閉合','在壓力降至8kPa以下之前,請勿打開閥門。將溫度記錄在25°C,並檢查濾網是否有裂縫。如果顯示顯示錯誤,E-17 請停止泵並保持保護蓋關閉。'];
test('actual target sequence and fronted negative-until are source-bound equivalent, inversions held',()=>{
 const a=rebindMozillaPrintedUnits(sources[0],drafts[0]),b=rebindMozillaPrintedUnits(sources[1],drafts[1]);
 assert.equal(exactSequentialBeforeCount(sources[0],a),1);assert.ok(conditionScreen(sources[0],a));
 assert.equal(exactNegativeUntilBeforeCount(sources[1],b),0);assert.equal(conditionScreen(sources[1],b),false); // inclusive alias must first be repaired from exact source
 for(const bad of [a.replace('再安裝','先安裝'),a.replace('並檢查安裝表面是否有磨損跡象,',''),a.replace('CEE-200','CEE-201')])assert.equal(exactSequentialBeforeCount(sources[0],bad),0);
 for(const bad of [b.replace('之前','之後'),b.replace('請勿','請'),b.replace('打開閥門','關閉閥門'),b.replace('以下','以上'),b.replace('8 kPa','9 kPa')])assert.equal(exactNegativeUntilBeforeCount(sources[1],normalizeMozillaOperationalReading(sources[1],bad)),0);
 const fixed=normalizeMozillaOperationalReading(sources[1],b);assert.ok(fixed.includes('低於 8 kPa之前，不得打開閥門'));assert.ok(fixed.includes('如果顯示器顯示錯誤 E-17，請停止幫浦並保持防護蓋關閉'));assert.ok(printedNumericInvariant(sources[1],fixed).exact);assert.equal(exactNegativeUntilBeforeCount(sources[1],fixed),1);assert.ok(conditionScreen(sources[1],fixed));
 const foreign=b.replace('E-17','E-18');assert.equal(normalizeMozillaOperationalReading(sources[1],foreign),foreign);
});
test('actual old model output is consumed once or known independent exact grammar bypasses it, never auto approves',async()=>{
 globalThis.__MOZILLA_ENGINE__=true;
 try{for(const [i,source] of sources.entries()){
  let calls=0;const r=await renderText(source,parseGlossary(defaultTerms('fab')),async wire=>{calls++;assert.equal(wire,source);return drafts[i];},{maintenanceContext:true});
  assert.equal(calls,i===0?0:1);assert.equal(r.untranslated,false,r.text);assert.equal(r.review,true);assert.equal(r.verifiedProcedure,false);assert.ok(printedNumericInvariant(source,r.text).exact);assert.ok(conditionScreen(source,r.text));assert.deepEqual(translationIssues(source,r.text,true),[]);
 }}finally{delete globalThis.__MOZILLA_ENGINE__;}
});
