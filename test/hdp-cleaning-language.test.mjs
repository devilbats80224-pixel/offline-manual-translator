import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText} from '../src/core.mjs';

const terms=new Map();
const unavailable=async()=>null;
const maintenance={documentMaintenanceContext:true};

test('HDP maintenance headings and residue descriptions do not fall back to untreated English or translate film as footage',async()=>{
 for(const [source,expected] of [
  ['200 MM AMAT HDP CHAMBER SCRUB','AMAT 200 mm 高密度電漿（HDP）腔室刷洗'],
  ['200 MM AMAT HDP DOME','AMAT 200 mm 高密度電漿（HDP）腔室的圓頂'],
  ['CHAMBER WALLS','腔室內壁'],
  ['FILM FROM HDP/CVD RESIDUE','高密度電漿化學氣相沉積（HDP/CVD）留下的薄膜'],
 ])assert.equal((await renderText(source,terms,unavailable,maintenance)).text,expected,source);
});

test('the HDP headings preserve alternate source dimensions and do not swallow conditions or product IDs',async()=>{
 assert.equal((await renderText('300 mm AMAT HDP CHAMBER SCRUB',terms,unavailable,maintenance)).text,'AMAT 300 mm 高密度電漿（HDP）腔室刷洗');
 for(const source of ['200 MM AMAT HDP CHAMBER SCRUB only if cool','HDP/CVD-200','200 MM LAM HDP CHAMBER SCRUB']){
  assert.notEqual((await renderText(source,terms,unavailable,maintenance)).verifiedProcedure,true,source);
 }
 assert.notEqual((await renderText('FILM FROM HDP/CVD RESIDUE',terms,unavailable)).verifiedProcedure,true);
});

test('unseen all-capital sentence gets one plain-case local model retry but keeps ID, number, and prohibition',async()=>{
 const source='DO NOT REMOVE THE GUARD PX-82 BEFORE 125 SECONDS.';
 const normalized='Do not remove the guard PX-82 before 125 seconds.';
 const calls=[];
 const r=await renderText(source,terms,async q=>{
  calls.push(q);
  return q===normalized?'在 125 秒前不可拆下 PX-82 護罩。':q;
 },{maintenanceContext:true});
 assert.equal(r.text,'在 125 秒前不可拆下 PX-82 護罩。');
 assert.equal(calls.filter(x=>x===normalized).length,1);
 const wrong=await renderText(source,terms,async q=>q===normalized?'在 120 秒前可拆下 PX-82 護罩。':q,{maintenanceContext:true});
 assert.equal(wrong.untranslated,true);
});

test('coverage catches text omissions without treating valid part numbers as missing prose',async()=>{
 const {untranslatedParagraphs}=await import('../src/core.mjs');
 const lines=['FILTER CASING','PX-82','HDP','The adjustment may take longer.','LOCKING TAB','Ultrasafe™'];
 assert.deepEqual(untranslatedParagraphs([{lines,result:['FILTER CASING','PX-82','HDP','The adjustment may take longer.','','Ultrasafe™']}]),[
  {section:1,unit:1},{section:1,unit:4},{section:1,unit:5}
 ]);
});
