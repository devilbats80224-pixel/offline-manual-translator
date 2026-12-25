import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {translationIssues} from '../src/translation-quality.mjs';
import {boundedSourceSHA256} from '../src/bounded-source-sha.mjs';
import {stripCompoundExponents} from '../src/operation-bindings.mjs';
const mismatch=(source,target)=>translationIssues(source,target,true).includes('number-mismatch');
const dots='.'.repeat(110),sha=x=>createHash('sha256').update(x).digest('hex');
test('unconfirmed visually similar headings never gain a contents-role exception',()=>{
 for(const heading of ['Reference Index','2. Tool Configuration Guide ','Record the result','Enter the value','Pressure Reading','Wait for settling']){
  assert.equal(mismatch(heading+dots+'7','參考索引 7'),true);
 }
 assert.equal(mismatch('Reference Index'+dots+'7','7 參考索引'),true);
 assert.equal(mismatch('2. Tool Configuration Guide '+dots+'14','14. 設備設定指南 2'),true);
});
test('exact role comparison retains terminal page and preceding numeric order',async()=>{
 const code=await readFile(new URL('../src/translation-quality.mjs',import.meta.url),'utf8');
 const a=code.indexOf('const figureTokens='),b=code.indexOf('export const maintenancePM=',a);assert.ok(a>0&&b>a);
 // Copy the actual private functions into an independent test realm. The
 // synthetic pin exists only in this realm; production has no test admission.
 const x=new Function('stripCompoundExponents','boundedSourceSHA256',code.slice(a,b)+'return {shortAsciiSHA256,reviewedContentsNumbers,reviewedContentsSources};')(stripCompoundExponents,boundedSourceSHA256);
 assert.equal(x.reviewedContentsSources.size,7);
 for(const s of ['', 'abc','a'.repeat(55),'b'.repeat(56),'c'.repeat(64),'d'.repeat(164),'e'.repeat(256)])assert.equal(x.shortAsciiSHA256(s),sha(s));
 assert.equal(x.shortAsciiSHA256('漢'),null);assert.equal(x.shortAsciiSHA256('a'.repeat(257)),null);
 const source='2. Tool Configuration Guide '+dots+'14',target='2. 設備設定指南 14';
 assert.equal(x.reviewedContentsNumbers(source,target),null);
 x.reviewedContentsSources.set(source.length,sha(source));
 assert.equal(x.reviewedContentsNumbers(source,target),true);
 assert.equal(x.reviewedContentsNumbers(source,'2. 設備設定指南14'),true);
 assert.equal(x.reviewedContentsNumbers(source,'2. 設備設定指南：14'),true);
 assert.equal(x.reviewedContentsNumbers(source,'2. 設備設定指南'+dots+'14'),true);
 for(const bad of ['14. 設備設定指南 2','2. 設備設定指南 15','2. 設備設定指南','2. 設備設定指南 0.14','2. 14 設備設定指南','3. 設備設定指南 14','2. 設備設定指南 14 附加文字',
  '2. 設備設定指南 -14','2. 設備設定指南 +14','2. 設備設定指南 −14','2. 設備設定指南 ＋14','2. 設備設定指南 －14','2. 設備設定指南 –14','2. 設備設定指南 A14','2. 設備設定指南 _14','2. 設備設定指南 + 14',
  '2. 設備設定指南 α14','2. 設備設定指南 #14','2. 設備設定指南 /14'])assert.equal(x.reviewedContentsNumbers(source,bad),false);
 assert.equal(x.reviewedContentsNumbers(source.replace('Tool','Unit'),target),null);
 const two='2. Reference 3 Checklist'+dots+'14';
 x.reviewedContentsSources.set(two.length,sha(two));
 assert.equal(x.reviewedContentsNumbers(two,'2. 參考 3 檢查表 14'),true);
 assert.equal(x.reviewedContentsNumbers(two,'3. 參考 2 檢查表 14'),false);
});
test('ordinary decimal and non-TOC source numbers are not normalized',()=>{
 assert.equal(mismatch('Measure 0.5 mm.','量測 5 mm。'),true);
 assert.equal(mismatch('Reference Value .5','參考數值 5'),true);
 assert.equal(mismatch('Wait before starting ...5','開始前等待 5'),true);
 assert.equal(mismatch(dots+'7','數值 7'),true);
 assert.equal(mismatch('Reference Gauge 0.5 mm'+dots+'7','參考量規 5 mm 7'),true);
 assert.equal(mismatch('Reference Index'+dots+'7 additional text','參考索引 7 附加文字'),true);
});
