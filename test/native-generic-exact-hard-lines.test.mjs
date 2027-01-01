import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {fitPdfRows,pdfWrapAtoms} from '../src/layout-report.mjs';
const H=s=>createHash('sha256').update(s).digest('hex');
const read=async n=>JSON.parse(await readFile(new URL('../src/'+n,import.meta.url),'utf8'));
test('exact active TEL OXS SOP field paragraph keeps its four approved full lines in source line order',async()=>{
 const p=(await read('public-draft-result-pack.json')).find(x=>x.id==='tel-oxs-sop');
 const owner=p.nativeSkeleton[0].units[3],source=p.body[0].lines[3],sourceSHA=H(source);
 assert.equal(sourceSHA,'1d775cdada12bfbe61748b906f6294ed1a4d018fb95c13425b9dd0cdfbf63d86');assert.equal(owner.boxes.length,4);
 const records=(await read('reviewed-accepted-page-associations.json')).pairs.filter(x=>x.sourceSHA===sourceSHA&&x.origins.some(o=>o.edition===p.rawSHA&&o.page===1&&o.kind==='body'));
 assert.equal(records.length,1);const target=records[0].translation;
 assert.equal(H(target),records[0].targetSHA);assert.equal(H(target),'cb041e79954c0288205dc726fb01182b788a6291cfb8f3290d1da1dd0182a378');
 const expected=target.split('\n');assert.equal(expected.length,4);assert.ok(expected.every(x=>x.trim()===x&&x));
 // Exact actual public native extraction (edition d206f100…; current
 // ordinal 4, retained archive ordinal 3). These source line boundaries
 // and digests are derived from the raw reader, not target rows or inference.
 const lengths=[19,58,51,26],lineSHA=['9c745e6852930b5b78a355cdfa1afa006371fdcb3bb1e280cda7d0552e0c2db0','dc4bd5fed911647f144076504b45d549ab475d1af182a6bfebace313e2a00268','6f2b3510903e57faaaa88f93061aad4fe8db8dd3355ed85abeaa0065bd295939','c4a9c842ebd4818d586984ed56a879ecf15045bfbbe3e7b41395fd0e7752c5fa'];
 let at=0;const boxes=owner.boxes.map((b,i)=>{const text=source.slice(at,at+lengths[i]);assert.equal(H(text),lineSHA[i]);at+=lengths[i];if(i<lengths.length-1){assert.equal(source[at],' ');at++;}return {...b,text};});
 assert.equal(at,source.length);assert.equal(boxes.map(b=>b.text).join(' '),source);
 const ordinal=4,unit={orig:source,text:source,tr:target,boxes},section={units:Array(ordinal).fill(null).concat(unit)},doc={sections:[section],fileDigest:p.rawSHA};
 const fit=fitPdfRows({boxes,glyphs:pdfWrapAtoms(target),scale:2.5,hardLineBreaks:true,measureFor:(_box,size)=>s=>[...s].length*size});
 assert.ok(fit);assert.deepEqual(fit.draw.map(r=>H(r.s)),expected.map(H));assert.ok(fit.draw.every((r,i)=>r.box===boxes[i]));
 const code=await readFile(new URL('../src/native-generic-target-tile.mjs',import.meta.url),'utf8'),start=code.indexOf('export function bindReviewedGenericNativeTargetGroup'),end=code.indexOf('export function reviewedGenericNativeTargetGroupCurrent',start);
 const wrap=await import('../src/layout-report.mjs'),bound=await import('../src/native-generic-target-tile.mjs');
 const compile=new Function('nativeItemOwnershipForDocument','reviewedGenericNativeTileBounds','pdfWrapAtoms','pdfHardLineAtomGroups','renderUnitRevision','nativeSourceGraph','same','groups',code.slice(start,end).replace('export function','function')+'return bindReviewedGenericNativeTargetGroup;');
 const bind=compile(()=>({rows:Array(ordinal).fill(null).concat({role:'native-extraction-source-items-only',lineItemSHAs:lineSHA})}),bound.reviewedGenericNativeTileBounds,pdfWrapAtoms,wrap.pdfHardLineAtomGroups,()=>0,()=>({stable:true}),(a,b)=>JSON.stringify(a)===JSON.stringify(b),new WeakMap());
 const current=()=>true, draw=fit.draw, args={doc,page:1,ordinal,draw,current};
 assert.ok(bind(args));assert.equal(bind({...args,draw:draw.map((x,i)=>i===0?{...x,s:x.s+expected[1]}:x)}),null);
 assert.equal(bind({...args,draw:draw.map((x,i)=>i===1?{...x,s:''}:x)}),null);
 assert.equal(bind({...args,draw:draw.map((x,i)=>i===0?{...x,s:expected[1]}:i===1?{...x,s:expected[0]}:x)}),null);
 assert.equal(bind({...args,current:()=>false}),null);
});

test('visible row custody preserves internal approved line breaks and refuses stale boundary metadata',async()=>{
 const {readVisibleNativeBodyRows}=await import('./native-reviewed-singleton-packaged-split.mjs');
 const rows=['甲','乙\n丙','丁'],textContent=rows.join('\n'),pre={textContent,dataset:{nativeBodyRowLengths:JSON.stringify(rows.map(x=>x.length))}};
 assert.deepEqual(readVisibleNativeBodyRows(pre),rows);
 assert.equal(readVisibleNativeBodyRows({...pre,textContent:'甲\n乙丙丁'}),null);
 assert.equal(readVisibleNativeBodyRows({...pre,dataset:{nativeBodyRowLengths:'[1,-3,1]'}}),null);
 assert.deepEqual(readVisibleNativeBodyRows({...pre,dataset:{nativeBodyProjectedResults:JSON.stringify(rows)}}),rows);
 assert.equal(readVisibleNativeBodyRows({...pre,dataset:{nativeBodyProjectedResults:JSON.stringify(['甲','乙丙','丁'])}}),null);
});
