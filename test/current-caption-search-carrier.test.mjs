import {test} from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
import {selectCurrentCaptionSearchRows} from '../src/current-caption-search-carrier.mjs';
const sourceSHA='a'.repeat(64),wordmarks=[['Foamtec International','豐美國際'],['Wilshire Contamination Control Division','Wilshire 污染管制部'],['cleaning critical surfaces','清潔關鍵表面']],product=[['UltraSOLV Wipers','UltraSOLV 無塵泡棉擦拭片'],['MiraWIPE Wipers','MiraWIPE 高纖無塵布'],['UltraSOLV Sponge','UltraSOLV 無塵清潔海綿']],pair=[['⇐ Scotchbrite®','Scotchbrite® 清潔用品'],['ScrubPAD ⇒','ScrubPAD 研磨墊']];
const layout=(kind,box,entries)=>entries.map(([source,translation])=>({page:1,kind,state:'image-caption',source,translation,previewOnly:true,saveVerified:false,box}));
const frame=(rows,extra={})=>({page:1,width:612,height:792,rotation:0,canvasWidth:928,canvasHeight:1200,sourceSHA,sourceOnly:true,saveVerified:false,partial:false,rows:[],layout:rows,overflow:[],current:()=>true,...extra});
const page=(x=0,y=0,rotation=0)=>{const r={x,y,width:612,height:792};const p={getMediaBox:()=>r,getCropBox:()=>r,getRotation:()=>({angle:rotation})};p.doc={getPage:n=>n===0?p:null};return p;};
const run=(f,p=page(),owner=true)=>selectCurrentCaptionSearchRows({frame:f,sourcePage:p,sourceSHA,current:()=>true,captured:owner});
test('actual Fo05 and Fo28 layout caption whole-owner shapes produce searchable groups without inventing subrow location',()=>{
 const a=frame(layout('reviewed-adjacent-wordmark',[170.28,706.2,313.50000000000006,750.4200000000001],wordmarks));
 const b=frame(layout('reviewed-adjacent-product-label',[252.78,123.42000000000007,385.44000000000005,153.12],pair));
 const c=frame([...layout('reviewed-adjacent-wordmark',[221.76000000000002,577.5,390.72,622.3800000000001],wordmarks),...layout('reviewed-adjacent-product-label',[363.00000000000006,33,587.4000000000001,77.22],product)]);
 for(const [f,expected] of [[a,[wordmarks]],[b,[pair]],[c,[wordmarks,product]]]){const rows=run(f);assert.equal(rows.length,expected.length);assert.deepEqual(rows.map(r=>r.translation),expected.map(g=>g.map(r=>r[1]).join(' ')));assert.ok(rows.every(r=>r.boxes.length===1));}
 assert.deepEqual(run(a)[0].boxes,[[258,62,476,130]]);
});
test('actual nonzero crop and independently located UI cell source owner preserve real projected caption, no duplicate or foreign rows',()=>{
 const base=layout('reviewed-adjacent-wordmark',[40.92,6484.27,179.52,6509.35],wordmarks),f=frame(base);
 const r=run(f,page(0,5807.11));assert.equal(r.length,1);assert.ok(r[0].boxes[0][1]>0);assert.equal(run(f,page()).length,0);
 const ui={...layout('reviewed-ui-adjacent-source-cell',[12.54,443.52,163.02,452.1],[['Bearing Ratio Cutting Depth','承載率／切割深度']])[0],sourceRowOrdinal:6,sourceOperatorIndex:563,sourceBox:[173.25,428.17,216,443.92],anchor:[167.25,292.42,480.75,582.67]};
 assert.equal(run(frame([ui])).length,1);
 for(const bad of [{...ui,sourceOperatorIndex:undefined},{...ui,sourceBox:[0,0,1,1]},{...ui,page:2},{...ui,state:'image-caption-unplaced'},{...ui,previewOnly:false}])assert.equal(run(frame([bad])).length,0);
 const row=run(frame([ui]))[0];assert.equal(run(frame([ui],{rows:[row]})).length,0);assert.equal(selectCurrentCaptionSearchRows({frame:frame([ui]),sourcePage:page(),sourceSHA,current:()=>true,captured:true,retainedSourceLiterals:[row]}).length,0);assert.equal(run(frame([ui],{rows:[{...row,rowId:'foreign',source:'other',translation:'其他'}]})).length,0);
 assert.equal(run(frame([ui]),page(),false).length,0);assert.equal(run(frame([ui],{current:()=>false})).length,0);assert.equal(run(frame([ui],{sourceSHA:'b'.repeat(64)})).length,0);
 // The original approved unchanged printed date remains an original image
 // literal, never invent text position from row data without source geometry.
 assert.equal(run(frame(layout('reviewed-camera-literal',[5,5,15,15],[['01.12.2006 16:00','01.12.2006 16:00']]))).length,0);
});
test('composer only incorporates current captured frame caption rows from already authenticated original page',async()=>{const s=await readFile(new URL('../src/visual-draft-pdf.mjs',import.meta.url),'utf8');assert.match(s,/selectCurrentCaptionSearchRows\(\{frame:f,sourcePage:originalDoc\.getPage\(ordinalIndex-1\),sourceSHA,current:\(\)=>live\(f\),captured:isCapturedVisualDraftFrame\(f\),retainedSourceLiterals\}\)/u);assert.match(s,/\[\.\.\.f\.rows,\.\.\.retainedSourceLiterals,\.\.\.captionSearchRows\]/u);});
test('actual neighboring caption rectangles sharing a fractional edge are two genuine owners, not a one-pixel overlap failure',()=>{
 const a={...layout('reviewed-ui-inner-source-cell',[236.94,314.82000000000005,473.21999999999997,327.36],[['Roll Off Width Analysis','邊緣滾降寬度分析']])[0],sourceRowOrdinal:12,sourceOperatorIndex:563,sourceBox:[173.25,297.67,215.25,311.92],anchor:[167.25,292.421,480.75,582.67]};
 const b={...a,source:'另一個來源',translation:'另一個目標',sourceRowOrdinal:13,sourceBox:[360,383.17,414,397.42],box:[236.94,302.28000000000003,473.21999999999997,314.82000000000005]};
 assert.equal(run(frame([a,b])).length,2);
 const overlap={...b,box:[236.94,302.28,473.22,320]};assert.equal(run(frame([a,overlap])).length,1,'real physical overlap remains held');
});
test('native PDF independently extracts exact whole-caption Chinese and preserved literal without drawing or exposing English replacement',async()=>{
 const {PDFDocument}=await import('pdf-lib'),{createCanvas}=await import('@napi-rs/canvas'),{getDocument,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs'),{createHash}=await import('node:crypto'),{composeCurrentVisualDraftPdf}=await import('../src/visual-draft-pdf.mjs');
 const d=await PDFDocument.create();d.addPage([612,792]);const raw=new Uint8Array(await d.save()),edition=createHash('sha256').update(raw).digest('hex'),sourcePage=d.getPage(0),c=createCanvas(928,1200),g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);const png=new Uint8Array(c.toBuffer('image/png')),pngSHA=createHash('sha256').update(png).digest('hex');
 const f=frame(layout('reviewed-adjacent-wordmark',[170.28,706.2,313.50000000000006,750.4200000000001],wordmarks),{sourceSHA:edition,png,pngSHA,rows:[{rowId:0,source:'12V',translation:'12V',boxes:[[20,300,80,320]]}]});
 const rows=selectCurrentCaptionSearchRows({frame:f,sourcePage,sourceSHA:edition,current:()=>true,captured:true});assert.equal(rows.length,1);
 const old=await composeCurrentVisualDraftPdf({frames:[f],sourceSHA:edition,current:()=>true}),next=await composeCurrentVisualDraftPdf({frames:[{...f,rows:[...f.rows,...rows]}],sourceSHA:edition,current:()=>true});
 assert.equal(old.selectableRows,1);assert.equal(next.selectableRows,2);
 const task=getDocument({data:new Uint8Array(next.bytes),verbosity:VerbosityLevel.ERRORS});try{const pdf=await task.promise,read=await (await pdf.getPage(1)).getTextContent(),str=read.items.map(i=>i.str).join(' ');for(const [,target]of wordmarks)assert.ok(str.includes(target),str);assert.ok(str.includes('12V'));assert.ok(!str.includes('Foamtec International'));}finally{await task.destroy();}
});
test('R17 actual direct in-image UI source-owner cells are native searchable, same printed word on distinct cells remains two owners',()=>{
 const src={...layout('reviewed-ui-source-cell',[168.96,397.3200000000001,184.8,403.9200000000001],[['START','開始']])[0],state:'ocr-image-text-replaced',sourceRowOrdinal:9,sourceOperatorIndex:1727,sourceBox:[169.2321582733813,396.9441498559078,185.10841726618705,403.68291066282427],anchor:[110.49,147.61,496.68,422.71000000000004]};
 const adjacent={...src,kind:'reviewed-ui-adjacent-source-cell',state:'image-caption',sourceRowOrdinal:21,sourceBox:[220,400,230,409],box:[308.88000000000005,528.6600000000001,430.32000000000005,541.2]};
 const output=run(frame([src,adjacent]));assert.equal(output.length,2);assert.deepEqual(output.map(x=>x.translation),['開始','開始']);
 assert.equal(run(frame([src,{...src}])).length,1,'same exact owner does not duplicate');
 assert.equal(run(frame([src,{...src,box:[210,397,225,405]}])).length,0,'conflicting positions for the exact same source owner cannot create a search carrier');
 assert.equal(run(frame([{...src,sourceOperatorIndex:undefined}])).length,0);
 assert.equal(run(frame([{...src,kind:undefined,sourceFragmentOnly:true,semanticApproved:false,fragmentIndex:0}])).length,0,'unverified fragment is not promoted to a whole native owner');
});
