import test from 'node:test';import assert from 'node:assert/strict';import {protectedSupplementDelta,mergeProtectedSupplementEdits} from '../src/protected-supplement-preview-save.mjs';
test('protected preview Save keeps only already mounted disjoint owner pixels; no full page repaint',()=>{
 const prior=new Uint8ClampedArray([0,0,0,255,255,255,255,255,27,31,46,255]),after=new Uint8ClampedArray([255,255,255,255,0,0,0,255,27,31,46,255]);
 assert.deepEqual(protectedSupplementDelta(prior,after,3,1),new Uint8ClampedArray([255,255,255,255,0,0,0,255,0,0,0,0]));assert.equal(protectedSupplementDelta(prior,prior,3,1),null);after[7]=128;assert.equal(protectedSupplementDelta(prior,after,3,1),null);
});

test('protected native merge accepts only the independently reproduced disjoint original edit and keeps the existing native sibling bytes',()=>{
 const b=x=>Buffer.from(x),s=x=>Buffer.from(x).toString(),source=b('old OWN-A old OWN-B old'),strict=b('old OWN-A old NATIVE-B old'),clean=b('old OWN-X old OWN-B old'),edits=[{offset:4,length:5,value:'OWN-X'}];
 assert.equal(s(mergeProtectedSupplementEdits(source,strict,clean,edits)),'old OWN-X old NATIVE-B old');assert.equal(mergeProtectedSupplementEdits(source,strict,b('old OWN-X old OWN-Z old'),edits),null);assert.equal(mergeProtectedSupplementEdits(source,b('old NATIVE-A old OWN-B old'),clean,edits),null);
});

test('surrounding independent native edits permit only exact uniquely contextual middle source edit; no text-position guessing',()=>{
 const b=x=>Buffer.from(x),s=x=>Buffer.from(x).toString(),original='AA FIRST BB UNIQUE-OWNER CC SECOND DD',strict='AA NATIVE-1 BB UNIQUE-OWNER CC NATIVE-2 DD',p=original.indexOf('OWNER'),edits=[{offset:p,length:5,value:'CHINESE'}],clean=original.slice(0,p)+'CHINESE'+original.slice(p+5);
 assert.equal(s(mergeProtectedSupplementEdits(b(original),b(strict),b(clean),edits)),'AA NATIVE-1 BB UNIQUE-CHINESE CC NATIVE-2 DD');
 assert.equal(mergeProtectedSupplementEdits(b(original),b(strict.replace('UNIQUE-OWNER','UNIQUE-OTHER')),b(clean),edits),null);
});

test('exact native searchable row difference preserves physical repeats separately and rejects a different occurrence',async()=>{
 const {protectedSupplementSearchableDelta}=await import('../src/protected-supplement-preview-save.mjs'),r=(x,text)=>[text,[1,0,0,1,x,10],10,1];
 const a=r(1,'1 ea.'),b=r(20,'1 ea.'),c=r(40,'untouched'),d=r(60,'native replacement'),expected=protectedSupplementSearchableDelta([a,b,c],[b,c]);
 assert.deepEqual(protectedSupplementSearchableDelta([a,b,c,d],[b,c,d]),expected);assert.notDeepEqual(protectedSupplementSearchableDelta([a,b,c,d],[a,c,d]),expected);assert.equal(protectedSupplementSearchableDelta([a,b,c],[c,b]),null);
});

test('all current disjoint retained source-owner deltas combine once in original source order; duplicate source owner cannot substitute elsewhere',async()=>{
 const {combineProtectedSupplementReceipts}=await import('../src/protected-supplement-preview-save.mjs'),doc={},mk=(n,t)=>({doc,page:1,current:()=>true,owners:[{ordinals:[n],source:'same',target:t,current:()=>true}],targets:[{ordinal:n,shows:[n+100]}],lines:[{ownerOrdinal:n,text:t}],target:t});const x=mk(2,'甲'),y=mk(0,'乙'),r=combineProtectedSupplementReceipts([x,y]);assert.ok(r);assert.deepEqual(r.ordinals,[0,2]);assert.equal(r.target,'乙甲');assert.deepEqual(r.layers,[x,y]);assert.equal(combineProtectedSupplementReceipts([x,mk(2,'另')]),null);assert.equal(combineProtectedSupplementReceipts([x,{...y,targets:[{ordinal:2,shows:[102]}]}]),null);
});

test('actual strict composition chooses exact unique merged bytes once, reuses checked source graph for next write and independently reopens its exact output',async()=>{
 const {readFile}=await import('node:fs/promises'),{PDFDocument,PDFName,PDFArray,PDFRawStream,decodePDFRawStream,StandardFonts}=await import('pdf-lib');
 const app=await readFile(new URL('../src/protected-supplement-preview-save.mjs',import.meta.url),'utf8'),a=app.search(/const candidates=strict\.(?:flatMap|map)/u),z=app.indexOf('const hashRaw=',a);
 assert.ok(a>0&&z>a);
 const run=new Function('strict','raw','native','sourceStream','cleanAll','replacements','mergeProtectedSupplementEdits','live',app.slice(a,z)+'return {ref:chosen.ref,merged};');
 const b=x=>Buffer.from(x),source=b('old OWN-A old OWN-B old'),strict=b('old OWN-A old NATIVE-B old'),clean=b('old OWN-X old OWN-B old'),edits=[{offset:4,length:5,value:'OWN-X'}],native=new Map([['right',strict],['foreign',b('unrelated')],['twin',strict]]);let calls=0;
 const merge=(...args)=>{calls++;return mergeProtectedSupplementEdits(...args);};
 const found=run(['foreign','right'],(d,r)=>d.get(r),native,source,clean,edits,merge,()=>true);assert.equal(found.ref,'right');assert.equal(Buffer.from(found.merged).toString(),'old OWN-X old NATIVE-B old');assert.equal(calls,2,'each strict candidate merge evaluated once, unique winner reused');
 calls=0;assert.equal(run(['right','twin'],(d,r)=>d.get(r),native,source,clean,edits,merge,()=>true),null);assert.equal(calls,2,'duplicate valid candidates remain rejected');assert.equal(run(['right'],(d,r)=>d.get(r),native,source,clean,edits,merge,()=>false),null);
 // Actual independent PDF graph readback is already fresh: after checking
 // decoded raw source stream, use precisely that untouched parsed object.
 const seed=await PDFDocument.create(),page=seed.addPage([200,200]),font=await seed.embedFont(StandardFonts.Helvetica);page.drawText('Original',{x:10,y:40,font});const omittedStrict=await seed.save({useObjectStreams:false});
 const load=x=>PDFDocument.load(x,{updateMetadata:false,throwOnInvalidObject:true}),omittedRead=await load(omittedStrict),refs=p=>{const c=p.node.get(PDFName.of('Contents'));return c instanceof PDFArray?c.asArray():[c];};
 const rawStreams=d=>new Map(d.context.enumerateIndirectObjects().filter(([,x])=>x instanceof PDFRawStream).map(([r,x])=>[String(r),Buffer.from(x.getContents()).toString('hex')]));
 const original=rawStreams(omittedRead),rawSource=Buffer.from(decodePDFRawStream(omittedRead.context.lookup(refs(omittedRead.getPage(0))[0])).decode());assert.ok(rawSource.length>0);
 const w=app.match(/const pdf=(?:await load\(omittedStrict\)|omittedRead),pageOut=pdf.getPage\(receipt.page-1\);/u)?.[0];assert.ok(w);
 let reopens=0;const writer=await new Function('load','omittedStrict','omittedRead','receipt','return (async()=>{'+w+'return pdf;})()')(async x=>{reopens++;return load(x);},omittedStrict,omittedRead,{page:1});assert.equal(reopens,0,'already independently parsed exact same bytes need no second parser');assert.equal(writer,omittedRead);
 const baseline=await load(omittedStrict),append=async d=>{const f=await d.embedFont(StandardFonts.Helvetica);d.getPage(0).drawText('Target',{x:10,y:60,font:f});return d.save({useObjectStreams:false});};
 const expected=await append(baseline),actual=await append(writer);assert.deepEqual(actual,expected);
 const final=await load(actual),finalRaw=rawStreams(final);for(const [ref,bytes]of original)assert.equal(finalRaw.get(ref),bytes,'independent final reopen preserves original raw streams');
});
