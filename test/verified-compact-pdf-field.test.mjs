import assert from 'node:assert/strict';
import test from 'node:test';
import * as source from '../src/verified-corpus-terms.mjs';
const sha='f534328bd2d1f3bbb1f85bcb0f025110e3f38e5dc238742ef100488ecfe1a793';

test('verified UI field fits by removing only the identical bilingual gloss',()=>{
  assert.equal(source.verifiedCompactPdfField('Scan Length','掃描長度（Scan Length）',sha,5),'掃描長度');
  assert.equal(source.verifiedCompactPdfField('Scan Data','掃描資料（Scan Data）',sha,6),'掃描資料');
  assert.equal(source.verifiedCompactPdfField('Range/Resolution','量測範圍／解析度（Range/Resolution）',sha,7),'量測範圍／解析度');
  assert.equal(source.verifiedCompactPdfField('Stylus XY','觸針 XY 位置（Stylus XY）',sha,5),'觸針 XY 位置');
});
test('never shorten unmatched meanings, editions, dates or specifications',()=>{
  const compact=source.verifiedCompactPdfField;
  assert.equal(compact('Scan Data','掃描資料（Scan Data）','0'.repeat(64),6),null);
  assert.equal(compact('Scan Data','掃描資料（Scan Data）',sha,5),null);
  assert.equal(compact('Scan Length','掃描寬度（Scan Length）',sha,5),null);
  assert.equal(compact('Scan Length','掃描長度（Scan Length） 400 μm',sha,5),null);
  assert.equal(compact('Scan Length','掃描長度（Scan Data）',sha,5),null);
  assert.equal(compact('Scan Length (400 μm)','掃描長度（Scan Length）',sha,5),null);
  assert.equal(compact('Tencor Profilometer SOP','Tencor 輪廓儀 SOP（Tencor Profilometer SOP）',sha,1),null);
  assert.equal(compact('Stylus XY','觸針位置（Stylus XY）',sha,5),null);
});
