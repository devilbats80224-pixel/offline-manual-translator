import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mixedVisualDraftPages,mixedVisualDraftReport} from '../src/mixed-visual-draft-route.mjs';
const row=(page,source,translation,extra={})=>({page,source,translation,...extra});
test('a true native special carrier protects only its own page; independently visible ordinary pages retain draft route',()=>{
 const layout=[row(1,'native','原生',{kind:'native-searchable-reviewed-singleton',state:'adjusted'}),row(2,'already','中文',{kind:'native-searchable-review',state:'adjusted'}),row(2,'Edge','邊緣',{state:'image-caption-unplaced'}),row(5,'url','網址',{kind:'native-searchable-url-prefix',state:'adjusted'}),row(6,'unknown','unknown',{state:'image-caption-unplaced'})];
 const overflow=[row(1,'other','另句',{state:'unsupported-layout'}),row(2,'PPE','護目鏡',{state:'unsupported-layout'}),row(4,'figure','圖字',{state:'image-caption-unplaced'}),row(5,'other','另句',{state:'unsupported-layout'})];
 assert.deepEqual(mixedVisualDraftPages({pageCount:6,layout,overflow,known:true,cachedPages:[2]}),[2,4]);
 assert.deepEqual(mixedVisualDraftPages({pageCount:6,layout,overflow,known:false,cachedPages:[],mountedPage:2}),[2]);
 assert.deepEqual(mixedVisualDraftPages({pageCount:6,layout,overflow,known:false,cachedPages:[],mountedPage:5}),[]);
 const mixed=mixedVisualDraftReport({layout,overflow},[{page:2,layout:[row(2,'PPE','護目鏡',{state:'preview-only',previewOnly:true,saveVerified:false}),row(2,'Edge','邊緣',{state:'ocr-image-text-replaced',saveVerified:false})],overflow:[row(2,'PPE','護目鏡',{state:'unsupported-layout'}),row(2,'other','別句',{state:'unsupported-layout'})]}]);
 assert.ok(mixed.layout.includes(layout[0])&&mixed.layout.includes(layout[3]));assert.equal(mixed.layout.some(r=>r.page===2&&r.state==='image-caption-unplaced'),false);assert.equal(mixed.overflow.some(r=>r.page===2&&r.source==='PPE'),false);assert.equal(mixed.overflow.some(r=>r.page===2&&r.source==='other'),true);
});
test('actual app native exporter does not discard authentic ordinary frames of other pages',async()=>{
 const app=await (await import('node:fs/promises')).readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const a=app.indexOf('async function exportResult('),b=app.indexOf('let sopWarmComparison',a);assert.ok(a>=0&&b>a);
 const route=app.slice(a,b);assert.match(route,/mixedVisualDraftPages\(/u);assert.match(route,/composeCurrentVisualDraftPdf\(\{frames,sourceSHA:doc\.fileDigest,current:[\s\S]+nativeBase/u);assert.match(route,/mixedVisualDraftReport\(result,frames,/u);
});
test('independent actual native output search catches silently untranslated pages and requires native target preservation',async()=>{
 const {mixedNativeOutputIncompletePages,mixedFrameRetainsNativeReadings}=await import('../src/mixed-visual-draft-route.mjs');
 const covers=[{page:1,text:'原生 既有英文'},{page:2,text:'甲乙 甲乙'},{page:3,text:'全文'},{page:4,text:'圖字'},{page:5,text:'保留'},{page:6,text:'English'}];
 const body=[[{source:'native',target:'原生'},{source:'other',target:'其他中文'}],[{source:'a',target:'甲乙'},{source:'b',target:'甲乙'}],[{source:'whole',target:'全文'}],[],[{source:'stay',target:'保留'}],[{source:'English',target:'中文'}]];
 const images=[[],[],[],[{source:'label',target:'圖字'}],[{source:'label',target:'另圖',unresolved:true}],[]];
 const nativeLayout=[{page:1,source:'native',translation:'原生',kind:'native-searchable-reviewed-singleton',state:'adjusted'},{page:5,source:'stay',translation:'保留',kind:'native-searchable-atomic-primary',state:'adjusted'}];
 assert.deepEqual(mixedNativeOutputIncompletePages({nativeText:covers,body,images,layout:nativeLayout}),[1,4,6]);
 assert.equal(mixedFrameRetainsNativeReadings({page:1,rows:[{source:'other',translation:'其他中文'}]},nativeLayout,covers),false);
 assert.equal(mixedFrameRetainsNativeReadings({page:1,rows:[{source:'native',translation:'原生'},{source:'other',translation:'其他中文'}]},nativeLayout,covers),true);
 covers[1].text='甲乙';assert.deepEqual(mixedNativeOutputIncompletePages({nativeText:covers,body,images,layout:nativeLayout}),[1,2,4,6]);
});

test('native export can bypass only genuinely captured complete ordinary pages and requires their exact final visual replacement',async()=>{
 const {readFile}=await import('node:fs/promises'),{ordinaryVisualPageComplete}=await import('../src/ordinary-visual-completion.mjs');
 const code=await readFile(new URL('../src/pdf-preview-scope.mjs',import.meta.url),'utf8'),a=code.indexOf('const ordinaryMixedNativeReuses='),b=code.indexOf('const visualDraftDigest=',a);assert.ok(a>=0&&b>a,'private mixed reuse token must exist');
 const doc={fileDigest:'a'.repeat(64),sections:[{p:1},{p:2},{p:3}]},job={doc,sections:Array.from({length:3},()=>({lines:['Source'],result:['中文'],unresolved:[false]})),imageSections:Array.from({length:3},()=>({lines:[],result:[],unresolved:[]}))};let live=true;const reservation={},guard={},leases=new WeakMap([[reservation,{doc,job,reservation:guard,current:()=>live,drained:()=>true}]]),frames=new WeakSet();
 const api=new Function('draftSaveLeases','savePreviewReservation','activePreviewExports','isCapturedVisualDraftFrame','ordinaryVisualPageComplete',code.slice(a,b).replace(/\bexport /gu,'')+'return {captureOrdinaryMixedNativeReuse,readOrdinaryMixedNativeReuse};')(leases,guard,new Set(),f=>frames.has(f),ordinaryVisualPageComplete);
 const row={rowId:0,source:'Source',translation:'中文',boxes:[[0,0,20,20]]},make=page=>Object.freeze({page,sourceSHA:doc.fileDigest,current:()=>true,rows:[row],layout:[],overflow:[],saveVerified:false}),f1=make(1),f2=make(2),f3=make(3);frames.add(f1);frames.add(f2); // f3 not actually captured
 const reuse=api.captureOrdinaryMixedNativeReuse({job,reservation,frames:[f1,f2,f3],protectedSourcePages:[1],current:()=>live});assert.deepEqual(reuse.pages,[2]);assert.equal(api.readOrdinaryMixedNativeReuse(reuse.token,{doc}).pages[0],2);assert.equal(reuse.pageCurrent(1),false);assert.equal(reuse.pageCurrent(2),true);assert.equal(api.readOrdinaryMixedNativeReuse({}, {doc}),null);assert.equal(api.readOrdinaryMixedNativeReuse(reuse.token,{doc:{...doc}}),null);
 job.sections[1].result[0]='不同';assert.equal(reuse.pageCurrent(2),false);assert.equal(api.readOrdinaryMixedNativeReuse(reuse.token,{doc}),null);job.sections[1].result[0]='中文';assert.equal(api.readOrdinaryMixedNativeReuse(reuse.token,{doc}),null);
});
