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

test('direct source keeps one task through 1→2→3→1 and evicts it on close',async()=>{
  const opens=[],paints=[],closes=[];
  const {pdfDirectSourceSession}=await import('../src/pdf-preview-session.mjs');
  const s=pdfDirectSourceSession({open(){
    const id=opens.push('source');
    return {promise:Promise.resolve(id),async destroy(){closes.push(id);}};
  }});
  for(const page of [1,2,3,1])await s.withDocument(id=>paints.push([id,page]));
  assert.deepEqual(paints,[[1,1],[1,2],[1,3],[1,1]]);
  assert.deepEqual(closes,[]);
  await s.close();
  assert.deepEqual(closes,[1]);
  assert.equal(await s.withDocument(id=>id),2);
  await s.close();
  assert.deepEqual(closes,[1,2]);
});

test('close skips queued stale paints and waits for the active page; failed loads can be retried',async()=>{
  const {pdfDirectSourceSession}=await import('../src/pdf-preview-session.mjs');
  let openCount=0;const closes=[];
  const s=pdfDirectSourceSession({open(){
    const id=++openCount;
    return {promise:id===1?Promise.reject(Error('broken source')):Promise.resolve(id),destroy(){closes.push(id);}};
  }});
  await assert.rejects(s.withDocument(()=>assert.fail('failed load painted')),/broken source/);
  assert.deepEqual(closes,[1]);
  let entered,unblock;
  const inPaint=new Promise(r=>entered=r),stalled=new Promise(r=>unblock=r);
  const active=s.withDocument(async()=>{entered();await stalled;return 'old';});
  await inPaint;
  const queued=s.withDocument(()=>assert.fail('closed session painted'));
  const closing=s.close(),reopened=s.withDocument(id=>id);
  assert.deepEqual(closes,[1]);
  unblock();
  assert.equal(await active,null);
  assert.equal(await queued,null);
  await closing;
  assert.equal(await reopened,3);
  await s.close();
  assert.deepEqual(closes,[1,2,3]);
});
