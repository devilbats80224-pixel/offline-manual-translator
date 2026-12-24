import test from 'node:test';
import assert from 'node:assert/strict';
import {createReviewedBrowserPool,bindReviewedFixture} from './reviewed-browser-pool.mjs';
test('reviewed CI bundles compile once per mode and bind independent fixture values',async()=>{
 const pool=createReviewedBrowserPool();
 let compiled=0;
 const compile=()=>{compiled++;return 'const fixture=Object.freeze("MARKER");';};
 const [a,b,c]=await Promise.all([pool.compile('lite',compile),pool.compile('lite',compile),pool.compile('full',compile)]);
 assert.equal(compiled,2);
 assert.equal(bindReviewedFixture(a,[['"MARKER"',[1]]]),'const fixture=Object.freeze([1]);');
 assert.equal(bindReviewedFixture(b,[['"MARKER"',[2]]]),'const fixture=Object.freeze([2]);');
 assert.equal(c,'const fixture=Object.freeze("MARKER");');
 assert.throws(()=>bindReviewedFixture(a,[['"ABSENT"',[]]]),/non-unique/);
 assert.throws(()=>bindReviewedFixture(a+a,[['"MARKER"',[]]]),/non-unique/);
 await pool.close();
 await pool.compile('lite',compile);
 assert.equal(compiled,3);
});

test('shared original probe compiled once in lite mode still reads current full-OCR graphics at invocation',async()=>{
 const {readFile}=await import('node:fs/promises');
 const fixture=await readFile(new URL('./reviewed-pack-browser.mjs',import.meta.url),'utf8');
 const start=fixture.indexOf('window.inspectFixture=async'),end=fixture.indexOf('`',start);
 assert.ok(start>=0&&end>start);
 const probe=fixture.slice(start,end);
 // Exercise the exact probe template first compiled in lite mode. Its
 // dependencies are small stand-ins only; required browser CI invokes the
 // unchanged real PDF.js/openLayout path with genuine synthetic originals.
 const pool=createReviewedBrowserPool();
 const compile=fullOcr=>Function('fullOcr','return `'+probe+'`;')(fullOcr);
 const lite=await pool.compile('probe',()=>compile(false)),full=await pool.compile('probe',()=>compile(true));
 assert.equal(lite,full,'same cached probe bytes must service both modes');
 const window={},calls=[];
 const native={p:1,units:[{text:'Original'}]},inventory={vector:true,needsQuickScan:true,annotationUnknown:false,rasterCount:0};
 const pdfjs={getDocument:()=>({promise:Promise.resolve({numPages:1,getPage:async()=>({view:[0,0,300,400],rotate:0,getTextContent:async()=>({items:[]})})}),destroy:async()=>{}})};
 const openLayout=async(_file,_progress,options)=>{calls.push(options.allowOcr);return {sections:[native],graphicInventoryAt:()=>inventory};};
 Function('window','pdfjs','openLayout','publicPdfIdentity','normalizeSourcePage','reviewedPdfPageProof',full)(window,pdfjs,openLayout,()=> 'edition',x=>x,()=>['visual']);
 const a=await window.inspectFixture([1],false),b=await window.inspectFixture([1],true);
 assert.equal(a.graphics,undefined,'lite probe retains its old receipt shape');
 assert.deepEqual(b.graphics,[inventory],'full probe must capture actual source inventory');
 assert.deepEqual(calls,[false,true]);
 assert.match(fixture,/window\.inspectFixture\(bytes,allowOcr\)[\s\S]{0,80}allowOcr:fullOcr/u);
 await pool.close();
});
