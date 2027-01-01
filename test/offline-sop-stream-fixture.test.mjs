import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {offlineSopStreamFixture} from './offline-sop-stream-fixture.mjs';
import {localSopBundle} from '../scripts/stage-pages.mjs';

test('streaming mobile fixture serves byte-identical offline SOP policy transform and unchanged remainder',async()=>{
 const path='src/shell.html',original=await readFile(path,'utf8'),serve=await offlineSopStreamFixture(path);
 const server=createServer((_,res)=>void serve(res).catch(err=>res.destroy(err)));
 try{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const response=await fetch('http://127.0.0.1:'+server.address().port),buffer=Buffer.from(await response.arrayBuffer());
  assert.deepEqual(buffer,Buffer.from(localSopBundle(original)));
  assert.equal(Number(response.headers.get('content-length')),buffer.length);
 }finally{server.closeAllConnections();await new Promise(r=>server.close(r));}
});
