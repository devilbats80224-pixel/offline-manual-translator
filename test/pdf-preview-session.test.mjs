import {test} from 'node:test';
import assert from 'node:assert/strict';
import {pdfPreviewSession} from '../src/pdf-preview-session.mjs';

function fixture(options={}){
  const event=[];
  const blob=(id)=>({async arrayBuffer(){event.push('read '+id);return id;}});
  const s=pdfPreviewSession({
    originalBytes:()=> 'original',
    open(bytes){
      event.push('open '+bytes);
      return {promise:Promise.resolve(bytes),async destroy(){event.push('close '+bytes);}};
    },
    async paint(bytes,page,c){
      event.push('paint '+bytes+' '+page);
      await options.paint?.(bytes,page);
      c.pixel=bytes+':'+page;
    }
  });
  return {s,event,blob};
}
test('same export flips 1→2→1 with just two document opens',async()=>{
  const {s,event,blob}=fixture(),exported=blob('translation');
  for(const p of [1,2,1]){
    const c=[{},{}];
    assert.equal(await s.render(p,c,exported),true);
    assert.deepEqual(c.map(x=>x.pixel),['original:'+p,'translation:'+p]);
  }
  assert.deepEqual(event.filter(x=>x.startsWith('open')),['open original','open translation']);
  assert.deepEqual(event.filter(x=>x.startsWith('read')),['read translation']);
  assert.equal(event.filter(x=>x.startsWith('close')).length,0);
  await s.close();
  assert.equal(event.filter(x=>x.startsWith('close')).length,2);
});

test('corrected export invalidates both PDF tasks; close and reopen do not retain them',async()=>{
  const {s,event,blob}=fixture(),initial=blob('old'),changed=blob('with-repair');
  const c=[{},{}];
  await s.render(1,c,initial);
  await s.render(1,c,changed);
  assert.equal(c[1].pixel,'with-repair:1');
  assert.deepEqual(event.filter(x=>x.startsWith('close')).sort(),['close old','close original']);
  await s.close();
  await s.render(1,c,changed);
  assert.equal(event.filter(x=>x==='read with-repair').length,2);
  await s.close();
  assert.equal(event.filter(x=>x.startsWith('close')).length,6);
});

test('rapid flips skip queued stale pages and close suppresses an in-flight paint',async()=>{
  let entered,unblock;
  const started=new Promise(r=>{entered=r;});
  const stalled=new Promise(r=>{unblock=r;});
  const {s,event,blob}=fixture({async paint(bytes,page){
    if(bytes==='original'&&page===1){entered();await stalled;}
  }});
  const pdf=blob('translation'),old=s.render(1,[{},{}],pdf);
  await started;
  const middle=s.render(2,[{},{}],pdf);
  const lastCanvases=[{},{}],last=s.render(3,lastCanvases,pdf);
  unblock();
  assert.deepEqual(await Promise.all([old,middle,last]),[false,false,true]);
  assert.deepEqual(lastCanvases.map(q=>q.pixel),['original:3','translation:3']);
  assert.deepEqual(event.filter(x=>x.startsWith('open')),['open original','open translation']);
  const stale=s.render(2,[{},{}],pdf),closing=s.close();
  assert.equal(await stale,false);
  await closing;
  assert.equal(event.filter(x=>x.startsWith('close')).length,2);
});

test('failed PDF load releases both tasks and permits retry',async()=>{
  let fail=true,closed=0;
  const s=pdfPreviewSession({
    originalBytes:()=>1,
    open:bytes=>({promise:bytes===2&&fail?Promise.reject(Error('broken PDF')):Promise.resolve(bytes),destroy(){closed++;}}),
    paint:async()=>{}
  });
  const pdf={arrayBuffer:async()=>2};
  await assert.rejects(s.render(1,[{},{}],pdf),/broken PDF/);
  assert.equal(closed,2);
  fail=false;
  assert.equal(await s.render(1,[{},{}],pdf),true);
  await s.close();
  assert.equal(closed,4);
});
