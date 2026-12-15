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

test('maintenance purpose and initial consumable notes use composable equipment and intent, not a manual ID',async()=>{
 const cases=[
  ['TO PM THE 200 MM AMAT HDP CHAMBER IN AN EFFECTIVE AND TIMELY MANNER, WHILE IMPROVING TOOL RECOVERY AND PARTICLE PERFORMANCE','有效且及時地完成 AMAT 200 mm 高密度電漿（HDP）腔室的預防保養，同時改善機台復機狀況與微粒表現。'],
  ['FIRST CLEAN MAY REQUIRE THE USE OF MORE PRODUCTS DUE TO THE CURRENT CONDITION OF THE HDP CHAMBER','視高密度電漿（HDP）腔室目前的狀況，初次清潔可能需要用更多清潔耗材。'],
  ['To perform preventive maintenance on the vacuum chamber in an effective and timely manner, while improving particle performance.','有效且及時地完成真空腔室的預防保養，同時改善微粒表現。'],
  ['Initial cleaning may require more cleaning supplies due to the current condition of the process chamber.','視製程腔室目前的狀況，初次清潔可能需要用更多清潔耗材。'],
 ];
 for(const [line,zh] of cases)assert.equal((await renderText(line,terms,unavailable,maintenance)).text,zh,line);
 for(const changed of [
  'First clean must not use more products due to the current condition of the HDP chamber.',
  'First clean may require more products due to the current condition of the unknown chamber.',
  'To PM the vacuum chamber in an effective and timely manner, while improving particle performance, unless the valve is open.',
 ])assert.notEqual((await renderText(changed,terms,unavailable,maintenance)).verifiedProcedure,true,changed);
});
