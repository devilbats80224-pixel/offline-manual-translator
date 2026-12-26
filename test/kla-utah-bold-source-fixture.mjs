import {compileLayoutUnitPutHook} from './source-extraction-closure.mjs';
import assert from 'node:assert/strict';
import {readFile,realpath} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {pdfFontTraits,pdfEmphasisPlan,bindReviewedKlaBoldRow} from '../src/pdf-style.mjs';
import {settleNativeWhiteProcedureAttempt} from '../src/native-white-procedure-row.mjs';
import {indexPdfPageFonts} from '../src/pdf-preview-fonts.mjs';
const H=v=>createHash('sha256').update(v).digest('hex');
const rows=[
 [1,5,"fa8aefc6ca7804b748d3589aa1c7d903b94eb471698ba4896d52707e13948f67","1. 適用範圍",3,7,"3b9bd90c9d1788a3364a45d968d5b25a13f73d9d13c90425414688656bb56823"],
 [1,7,"740be661231e1fdf3f8f0656ec0ecfd75a9c2910d232a3a4d39a9def8016715a","2. 目錄",3,5,"4c9dda33d3e13f31629a9c9f61d62dc84fe8158a5dcc84b56c5c83da00fef678"],
 [2,19,"49d0b042903299ac27949412ab24172dae83ce513f5f35790e2b0901fc92df45","3. 參考文件",3,7,"0e1fcee54f8bee51a50aef2998e8461e541505bc5fa14bfe74c09cd8f8d33124"],
 [2,24,"607b00ec180e4d57cb240a6354fc76dcebfcce346443c7cfde3af00c2a0fbc06","4. 設備及／或材料",3,10,"397670b328317607a9d6344eb1c9ed27137e47f98197f782558b9dd904f27da5"],
 [2,28,"66b329cdbaa28dca57ac2ad21df68d81c14d962ce3ed9d7be4d67deb463fd172","6. 設定程序",3,7,"9c4790a785e646252d51bf9e668ea3bfca3bb8f024d71845cd2843af44803445"],
 [4,4,"b90bcb040e5d1a353bcee45a6427a1c8c3d5afc00b1bb092dd665c64f1531a0c","7. 掃描和數據分析程序",3,12,"8053410498c3169fdf669adc041ebae4ede7bb0ef363b23cbf2eb018b37909cc"],
];
export async function verifyKlaUtahBoldSourceFixture(root){
 const filename=path.join(root,'fixtures','kla-tencor-utah.pdf');
 assert.equal(await realpath(filename),filename);
 const bytes=await readFile(filename),edition=H(bytes);
 assert.equal(edition,'f534328bd2d1f3bbb1f85bcb0f025110e3f38e5dc238742ef100488ecfe1a793');
 const task=getDocument({data:new Uint8Array(bytes),disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
 let positive=0,negative=0,stale=0;
 // Exercise the actual existing unit.put revision hook, without a browser.
 const layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const instrument=await compileLayoutUnitPutHook(layout);
 try{
  const doc=await task.promise;
  for(const page of [1,2,4]){
   const pg=await doc.getPage(page),raw=await pg.getTextContent();
   await pg.getOperatorList();
   const {section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:page,OPS});
   const lookup=indexPdfPageFonts(raw.items);
   for(const [p,ordinal,sourceSHA,target,start,end,spanSHA] of rows.filter(r=>r[0]===page)){
    const u=section.units[ordinal-1];assert.equal(H(u.orig),sourceSHA);
    assert.equal(u.boxes.length,1);
    const runs=u.boxes[0].styleRuns.map(r=>{const name=lookup(r);assert.ok(name);return {...r,...pdfFontTraits(pg.commonObjs.get(name))};});
    const context={singleLine:true,source:u.orig,edition,page:p,ordinal};
    assert.equal(pdfEmphasisPlan(runs,target,{singleLine:true,source:u.orig}),null,'old unspecialized plan must remain held');
    const plan=pdfEmphasisPlan(runs,target,context);
    assert.deepEqual(plan,{base:{bold:false,italic:false},spans:[{target:target.slice(start,end),bold:true,italic:false}]});
    assert.equal(H(plan.spans[0].target),spanSHA);
    positive++;
    const deny=(rr=runs,tr=target,ctx=context)=>{assert.equal(pdfEmphasisPlan(rr,tr,ctx),null);negative++;};
    for(const change of [{edition:'0'.repeat(64)},{page:p+1},{ordinal:ordinal+1},{singleLine:false},{source:u.orig+'!'}])deny(runs,target,{...context,...change});
    assert.equal(pdfEmphasisPlan(runs,target,{singleLine:true,source:u.orig,nativePageLines:[u.orig]}),null,'contextual role cannot recertify missing exact reviewed scope');
    deny(runs,target+'!');deny(runs.map((r,i)=>i===1?{...r,x:r.x+.1}:r));
    deny(runs.map((r,i)=>i===1?{...r,y:r.y+.1}:r));
    deny(runs.map((r,i)=>i===1?{...r,w:r.w+.1}:r));
    deny(runs.map((r,i)=>i===1?{...r,text:r.text+'!'}:r));
    deny(runs.map((r,i)=>i===1?{...r,ink:'rgb(90, 90, 90)'}:{...r,ink:'rgb(0, 0, 0)'}));
    // The old plan stays truthy after the same row changes. The actual
    // live binding and shared attempt sentinel must reject both normal and
    // exceptional async completion, and never re-authorize a restored edit.
    for(const mode of ['target','box','run','revision','view','cancel','exception','initial-box','initial-run']){
     const rr={...u,boxes:u.boxes.map(b=>({...b,styleRuns:b.styleRuns.map(r=>({...r}))}))};
     const sec={...section,units:section.units.slice(),view:{rotation:0,viewBox:section.view.viewBox.slice()}};
     sec.units[ordinal-1]=rr;const sections=[];sections[p-1]=sec;
     const revisions=new WeakMap([[rr,0]]);instrument({section:{units:[rr]},klaBoldRevisions:revisions,fo13Revisions:new WeakMap(),contextualStyleRevisions:new WeakMap()});
     rr.put(target);let active=true;
     if(mode==='initial-box')rr.boxes[0].w+=1;
     if(mode==='initial-run')rr.boxes[0].styleRuns[0].w+=1;
     const bound=bindReviewedKlaBoldRow({edition,sections,section:sec,unit:rr,ordinal,revision:()=>revisions.get(rr),current:()=>active});
     if(mode.startsWith('initial-')){assert.equal(bound,null);negative++;continue;}
     assert.ok(bound?.current());
     const sentinel=Symbol('stale');
     const originalBox=rr.boxes[0],originalRun=originalBox.styleRuns[0];
     const outcome=await settleNativeWhiteProcedureAttempt(async()=>{
       await Promise.resolve();
       if(mode==='target'||mode==='exception')rr.tr=target+'!';
       if(mode==='box')originalBox.x+=1;
       if(mode==='run')originalRun.x+=1;
       if(mode==='revision'){rr.put(target+'!');rr.put(target);}
       if(mode==='view')sec.view.viewBox[0]+=1;
       if(mode==='cancel')active=false;
       assert.ok(plan); // unguarded old plan would remain available
       if(mode==='exception')throw Error('synthetic review rejection');
       return plan;
     },[bound.current],sentinel);
     assert.equal(outcome,sentinel);stale++;
     assert.equal(bound.current(),false);
    }
    const inked=runs.map(r=>({...r,ink:'rgb(0, 0, 0)'}));
    assert.deepEqual(pdfEmphasisPlan(inked,target,context),{base:{bold:false,italic:false,ink:'rgb(0, 0, 0)'},spans:[{...plan.spans[0],ink:'rgb(0, 0, 0)'}]});
   }
  }
 }finally{await task.destroy();}
 return {positive,negative,stale,sourceOnly:true,actualPaint:false};
}
