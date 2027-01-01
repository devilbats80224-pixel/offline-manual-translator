import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {bindLocalReviewedProbe} from './local-reviewed-probe-blob.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
test('probe bytes are served once in ordered bounded slices to the exact receiver, never the SOP parent or foreign route',async()=>{
 const data=Buffer.alloc(4*1024*1024+7,0x61);data.write('example');data.write('end',data.length-3);
 let reader;const context={exposeBinding:async(name,fn)=>{assert.equal(name,'__qaReadReviewedProbeChunk');reader=fn;}};
 const url='http://127.0.0.1:12345/offline-manual-translator/sop-full.html';
 const install=await bindLocalReviewedProbe(context,data,url),frame={url:()=>url};
 assert.throws(()=>reader({frame:{url:()=>url.replace('/offline-manual-translator/sop-full.html','/sop-browser/')}},H(data),0),/Wrong probe/);
 assert.throws(()=>reader({frame},H(data),1),/Wrong probe/);
 assert.throws(()=>reader({frame},'wrong',0),/Wrong probe/);
 const a=Buffer.from(reader({frame},H(data),0),'base64');assert.equal(a.length,4*1024*1024);
 assert.throws(()=>reader({frame},H(data),0),/Wrong probe/);
 const b=Buffer.from(reader({frame},H(data),1),'base64');assert.equal(b.length,7);
 assert.equal(H(Buffer.concat([a,b])),H(data));
 await install({evaluate:async(fn,args)=>{assert.equal(args.sha,H(data));assert.equal(args.count,2);assert.equal(args.size,data.length);assert.match(fn.toString(),/new Blob\(parts/);assert.match(fn.toString(),/URL.revokeObjectURL/);}});
});
