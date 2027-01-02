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

test('actual private uploaded-byte identity hashes once and direct original reuses it without weakening source/task scope',async()=>{
 const {beginPdfUploadIdentity,pdfDirectSourceSession,readPdfDirectOriginalLease}=await import('../src/pdf-preview-session.mjs');
 const source=new TextEncoder().encode('%PDF-1.7 exact synthetic bytes'),rawDigest=crypto.subtle.digest.bind(crypto.subtle);let hashes=0,opens=0;
 const own=Object.getOwnPropertyDescriptor(crypto.subtle,'digest');
 Object.defineProperty(crypto.subtle,'digest',{configurable:true,value:(algorithm,bytes)=>{hashes++;return rawDigest(algorithm,bytes);}});
 try{
  const upload=beginPdfUploadIdentity(source),edition=await upload.digest;assert.match(edition,/^[a-f0-9]{64}$/u);assert.equal(hashes,1);
  const make=(bytes=source.slice(),identity=upload.token)=>pdfDirectSourceSession({sourceBytes:bytes,readEdition:()=>edition,uploadIdentity:identity,open:()=>assert.fail('foreign/held source used fallback'),openSource:()=>({promise:Promise.resolve({id:++opens}),destroy(){}})});
  const bytes=source.slice(),session=make(bytes);
  assert.deepEqual(await session.withDocument((doc,lease)=>{assert.equal(readPdfDirectOriginalLease(lease,{source:bytes,edition}),doc);return doc;}),{id:1});
  assert.equal(hashes,1);await session.close();
  const foreign=source.slice();foreign[0]^=1;assert.equal(await make(foreign).withDocument(()=>assert.fail('foreign bytes painted')),null);
  assert.equal(await make(source.slice(),Object.freeze({})).withDocument(()=>assert.fail('forged token painted')),null);
  const stale=make(source.slice());source[0]^=1;assert.equal(await stale.withDocument(()=>assert.fail('changed upload painted')),null);source[0]^=1;
  assert.equal(await stale.withDocument(()=>assert.fail('restored upload painted')),null);assert.equal(hashes,1);
  // An independent non-upload direct source retains its actual prior hash.
  const legacy=pdfDirectSourceSession({sourceBytes:source,readEdition:()=>edition,open:()=>assert.fail('qualified prior source used fallback'),openSource:()=>({promise:Promise.resolve({id:++opens}),destroy(){}})});
  assert.deepEqual(await legacy.withDocument(doc=>doc),{id:2});assert.equal(hashes,2);await legacy.close();
 }finally{if(own)Object.defineProperty(crypto.subtle,'digest',own);else delete crypto.subtle.digest;}
});
test('upload identity observes mutation in in-flight exact hash input or original backing and never grants its restored source',async()=>{
 const {beginPdfUploadIdentity,pdfDirectSourceSession}=await import('../src/pdf-preview-session.mjs');
 const source=new TextEncoder().encode('%PDF-1.7 exact held synthetic bytes'),native=crypto.subtle.digest.bind(crypto.subtle),own=Object.getOwnPropertyDescriptor(crypto.subtle,'digest');let unblock,entered,hashInput;
 const started=new Promise(r=>entered=r),gate=new Promise(r=>unblock=r);
 Object.defineProperty(crypto.subtle,'digest',{configurable:true,value:async(a,b)=>{hashInput=b;entered();await gate;return native(a,b);}});
 try{const upload=beginPdfUploadIdentity(source);await started;hashInput[0]^=1;unblock();assert.equal(await upload.digest,null);hashInput[0]^=1;
  const session=pdfDirectSourceSession({sourceBytes:source,readEdition:()=> 'a'.repeat(64),uploadIdentity:upload.token,open:()=>assert.fail('held digest fallback'),openSource:()=>assert.fail('held digest original')});
  assert.equal(await session.withDocument(()=>assert.fail('held digest painted')),null);
 }finally{if(own)Object.defineProperty(crypto.subtle,'digest',own);else delete crypto.subtle.digest;}
});

test('ordinary shared leases borrow one exact original task, overlap distinct work, then drain before strict or close',async()=>{
 const {pdfDirectSourceSession,readPdfDirectOriginalLease,beginPdfUploadIdentity}=await import('../src/pdf-preview-session.mjs');
 const {createHash}=await import('node:crypto');const source=new TextEncoder().encode('%PDF-1.7\nprivate original source bytes'),edition=createHash('sha256').update(source).digest('hex'),identity=beginPdfUploadIdentity(source);assert.equal(await identity.digest,edition);
 const doc={pages:7};let opens=0,closes=0;const open=()=>{opens++;return {promise:Promise.resolve(doc),destroy:async()=>{closes++;}};};
 const session=pdfDirectSourceSession({open,sourceBytes:source,readEdition:()=>edition,openSource:open,uploadIdentity:identity.token});
 let initialLease;assert.equal(await session.withDocument((d,l)=>{assert.equal(d,doc);initialLease=l;assert.equal(readPdfDirectOriginalLease(l,{source,edition}),doc);return 7;}),7);assert.equal(readPdfDirectOriginalLease(initialLease,{source,edition}),null);
 const entered=[],finished=[];let active=0,peak=0;const a=Promise.withResolvers(),b=Promise.withResolvers();
 const paint=(id,wait)=>async(d,l)=>{assert.equal(readPdfDirectOriginalLease(l,{source,edition}),doc);entered.push(id);active++;peak=Math.max(peak,active);await wait;active--;finished.push(id);return id;};
 const one=session.withDocumentShared(paint(1,a.promise)),two=session.withDocumentShared(paint(2,b.promise));await new Promise(r=>setTimeout(r,0));assert.deepEqual(entered,[1,2]);assert.equal(peak,2);assert.equal(opens,1);
 let exclusive=false;const strict=session.withDocument(()=>{exclusive=true;assert.equal(active,0);return 'strict';});await new Promise(r=>setTimeout(r,0));assert.equal(exclusive,false);a.resolve();assert.equal(await one,1);assert.equal(exclusive,false);b.resolve();assert.equal(await two,2);assert.equal(await strict,'strict');
 const c=Promise.withResolvers();const pending=session.withDocumentShared(paint(3,c.promise));await new Promise(r=>setTimeout(r,0));const closing=session.close();await new Promise(r=>setTimeout(r,0));assert.equal(closes,0);c.resolve();assert.equal(await pending,null,'close revokes but drains current shared paint');await closing;assert.equal(closes,1);assert.deepEqual(finished,[1,2,3]);
});

test('atomic mounted logical source survives normal parser return only; reopening and changed original are rejected',async()=>{
 const {pdfAtomicHostOriginalSourceSession,readAtomicHostOriginalProof,readPdfDirectOriginalLease}=await import('../src/pdf-preview-session.mjs'),{createHash}=await import('node:crypto');
 const source=new TextEncoder().encode('%PDF-1.7\ncurrent atomic fixture original'),edition=createHash('sha256').update(source).digest('hex');let active=true,opens=0,closes=0,first,firstToken,doc={numPages:1};
 const session=pdfAtomicHostOriginalSourceSession({sourceBytes:source,readEdition:()=>edition,openSource:()=>{opens++;return {promise:Promise.resolve(doc),destroy:async()=>{closes++;}}}});
 const actual=await session.withDocument(()=>active,(d,token)=>{firstToken=token;first=readAtomicHostOriginalProof(token,{doc:d,edition});assert.ok(first?.current());assert.ok(first.mountedInputCurrent?.());assert.equal(readPdfDirectOriginalLease(first.lease,{source,edition}),doc);return 'composed';});assert.equal(actual,'composed');assert.equal(readAtomicHostOriginalProof(firstToken,{doc,edition}),null);assert.equal(readPdfDirectOriginalLease(first.lease,{source,edition}),null);assert.equal(first.current(),false);assert.equal(first.mountedInputCurrent(),true);assert.equal(opens,1);
 let second;await session.withDocument(()=>active,(d,token)=>{second=readAtomicHostOriginalProof(token,{doc:d,edition});assert.ok(second.mountedInputCurrent());assert.equal(first.mountedInputCurrent(),false);return true;});assert.equal(second.mountedInputCurrent(),true);source[0]^=1;assert.equal(second.mountedInputCurrent(),false);source[0]^=1;assert.equal(second.mountedInputCurrent(),false);
 await session.close();assert.equal(closes,1);
 const other=pdfAtomicHostOriginalSourceSession({sourceBytes:source,readEdition:()=>edition,openSource:()=>({promise:Promise.resolve(doc),destroy:async()=>{}})});let final;await other.withDocument(()=>active,(d,token)=>{final=readAtomicHostOriginalProof(token,{doc:d,edition});assert.equal(readAtomicHostOriginalProof(token,{doc:{},edition}),null);assert.equal(readAtomicHostOriginalProof(token,{doc:d,edition:'f'.repeat(64)}),null);return true;});assert.ok(final.mountedInputCurrent());active=false;assert.equal(final.mountedInputCurrent(),false);active=true;assert.equal(final.mountedInputCurrent(),false);await other.close();
});
